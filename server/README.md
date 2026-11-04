# NOVA® Backend + Database (Python)

Python **Flask** + **SQLite** (stdlib `sqlite3`, one file, zero external services). Handles **accounts (signup/login with JWT, werkzeug-hashed passwords)** and **project briefs**, and serves the vanilla **HTML/CSS/JS frontend** from `../frontend` so the whole site ships as **one app on one port**.

## Database

Auto-created at `server/nova.db` (override with `DB_PATH`):

| Table    | Columns                                                           |
| -------- | ----------------------------------------------------------------- |
| `users`  | id, name, email (unique), password_hash (PBKDF2), created_at      |
| `briefs` | id, user_id (FK), name, description, email, services (JSON), created_at |

## API

| Method | Route              | Auth   | Body / Returns                                    |
| ------ | ------------------ | ------ | ------------------------------------------------- |
| GET    | `/api/health`      | —      | `{ ok: true }`                                    |
| POST   | `/api/auth/signup` | —      | `{name,email,password}` → `201 {token,user}`      |
| POST   | `/api/auth/login`  | —      | `{email,password}` → `{token,user}`               |
| GET    | `/api/auth/me`     | Bearer | → `{user}`                                        |
| POST   | `/api/briefs`      | opt.   | `{name,description,email,services[]}` → `{ok,id}` |
| GET    | `/api/briefs`      | Bearer | → `{briefs[]}`                                    |

## Run locally

```bash
cd server
python -m venv .venv && source .venv/bin/activate   # optional but nice
pip install -r requirements.txt
cp .env.example .env                                # set JWT_SECRET (or export it)
python app.py                                       # → http://localhost:4000
```

Open **http://localhost:4000** — the site and the API live on the same origin.

## Deploy (Render / Railway / Fly / VPS)

No build step needed — the frontend is static vanilla HTML/CSS/JS.

- **Build command:** `cd server && pip install -r requirements.txt`
- **Start command (prod):** `cd server && gunicorn -w 2 -b 0.0.0.0:$PORT app:app`
- **Dev/single dyno alternative:** `python server/app.py`
- **Env vars:** `JWT_SECRET` (required), `PORT` (provided by most hosts), optionally `DB_PATH` — mount a volume so `nova.db` persists across redeploys.

### API only (frontend hosted separately)

Host `server/` anywhere, then serve `frontend/` from any static host. In `frontend/js/api.js`,
set `window.NOVA_API_URL` (or edit `API_BASE`) to your backend, e.g. `https://your-api.onrender.com/api`.
