"""
NOVA(R) API — Python/Flask backend.
Accounts (JWT sessions) + project briefs, serving the vanilla frontend
from ../frontend so the whole site ships as ONE app on ONE port.
"""
import datetime
import json
import os
import re
from functools import wraps
from pathlib import Path

import jwt
from flask import Flask, g, jsonify, request, send_from_directory
from flask_cors import CORS
from werkzeug.security import check_password_hash, generate_password_hash

from db import connect, init_db

PORT = int(os.environ.get("PORT", "4000"))
JWT_SECRET = os.environ.get("JWT_SECRET", "nova-dev-secret-change-me")
EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"

app = Flask(__name__, static_folder=None)
CORS(app)

init_db()


# ------------------------------- helpers ---------------------------------- #

def public_user(row):
    return {"id": row["id"], "name": row["name"], "email": row["email"]}


def sign(user_id: int, email: str) -> str:
    payload = {
        "uid": user_id,
        "email": email,
        "exp": datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(days=7),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")


def read_token():
    header = request.headers.get("Authorization", "")
    if not header.startswith("Bearer "):
        return None
    token = header[7:]
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
    except jwt.PyJWTError:
        return None


def require_auth(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        auth = read_token()
        if auth is None:
            return jsonify({"message": "Missing or expired token — sign in again."}), 401
        g.auth = auth
        return fn(*args, **kwargs)

    return wrapper


def fail(message: str, status: int):
    return jsonify({"message": message}), status


# -------------------------------- routes ---------------------------------- #

@app.get("/api/health")
def health():
    return jsonify({
        "ok": True,
        "service": "nova-api",
        "time": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    })


@app.post("/api/auth/signup")
def signup():
    body = request.get_json(silent=True) or {}
    name = str(body.get("name", "")).strip()
    email = str(body.get("email", "")).strip().lower()
    password = str(body.get("password", ""))

    if len(name) < 2:
        return fail("Name needs at least 2 characters.", 400)
    if not EMAIL_RE.match(email):
        return fail("That email doesn't look right.", 400)
    if len(password) < 6:
        return fail("Password must be at least 6 characters.", 400)

    with connect() as conn:
        exists = conn.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
        if exists:
            return fail("This email is already registered — sign in instead.", 409)
        cur = conn.execute(
            "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
            (name, email, generate_password_hash(password)),
        )
        user_id = cur.lastrowid

    return jsonify({
        "token": sign(user_id, email),
        "user": {"id": user_id, "name": name, "email": email},
    }), 201


@app.post("/api/auth/login")
def login():
    body = request.get_json(silent=True) or {}
    email = str(body.get("email", "")).strip().lower()
    password = str(body.get("password", ""))

    with connect() as conn:
        user = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()

    if user is None or not check_password_hash(user["password_hash"], password):
        return fail("Invalid email or password.", 401)

    return jsonify({"token": sign(user["id"], user["email"]), "user": public_user(user)})


@app.get("/api/auth/me")
@require_auth
def me():
    with connect() as conn:
        user = conn.execute(
            "SELECT id, name, email FROM users WHERE id = ?", (g.auth["uid"],)
        ).fetchone()
    if user is None:
        return fail("Account not found.", 404)
    return jsonify({"user": public_user(user)})


@app.post("/api/briefs")
def create_brief():
    auth = read_token()  # briefs may arrive from signed-in or anonymous users
    body = request.get_json(silent=True) or {}

    name = str(body.get("name", "")).strip()
    description = str(body.get("description", "")).strip()
    email = str(body.get("email", "")).strip()
    services = body.get("services", [])
    services = [str(s) for s in services][:8] if isinstance(services, list) else []

    if len(name) < 2:
        return fail("Project name needs at least 2 characters.", 400)
    if len(description) < 10:
        return fail("Description needs at least 10 characters.", 400)
    if not EMAIL_RE.match(email):
        return fail("That email doesn't look right.", 400)

    with connect() as conn:
        cur = conn.execute(
            "INSERT INTO briefs (user_id, name, description, email, services) VALUES (?, ?, ?, ?, ?)",
            (auth["uid"] if auth else None, name, description, email, json.dumps(services)),
        )
    return jsonify({"ok": True, "id": cur.lastrowid}), 201


@app.get("/api/briefs")
@require_auth
def list_briefs():
    with connect() as conn:
        rows = conn.execute(
            """SELECT b.*, u.name AS author_name
               FROM briefs b LEFT JOIN users u ON u.id = b.user_id
               ORDER BY b.id DESC"""
        ).fetchall()
    return jsonify({
        "briefs": [
            {
                "id": r["id"],
                "user_id": r["user_id"],
                "name": r["name"],
                "description": r["description"],
                "email": r["email"],
                "services": json.loads(r["services"] or "[]"),
                "created_at": r["created_at"],
                "author_name": r["author_name"],
            }
            for r in rows
        ]
    })


# ------------------------ serve the vanilla frontend ---------------------- #

PUBLIC_DIR = Path(__file__).resolve().parent.parent / "public"


@app.get("/")
def index():
    index_file = FRONTEND_DIR / "index.html"
    if index_file.is_file():
        return send_from_directory(FRONTEND_DIR, "index.html")
    return fail("Frontend not deployed with this service — API only.", 404)


@app.get("/<path:path>")
def spa(path: str):
    if path.startswith("api/") or path == "api":
        return fail("Not found.", 404)

    # 1) primary: frontend/ (images/, css/, js/ …)
    target = FRONTEND_DIR / path
    if target.is_file():
        return send_from_directory(FRONTEND_DIR, path)

    # 2) fallback: public/ — keeps artwork working even if frontend/images
    #    wasn't committed; public/images holds the same generated art.
    alt = PUBLIC_DIR / path
    if alt.is_file():
        return send_from_directory(PUBLIC_DIR, path)

    # 3) SPA fallback
    index_file = FRONTEND_DIR / "index.html"
    if index_file.is_file():
        return send_from_directory(FRONTEND_DIR, "index.html")
    return fail("Not found.", 404)


if __name__ == "__main__":
    print(f"\n  NOVA(R) api -> http://localhost:{PORT}\n")
    app.run(host="0.0.0.0", port=PORT, debug=os.environ.get("FLASK_DEBUG") == "1")
