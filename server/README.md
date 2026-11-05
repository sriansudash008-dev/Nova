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

### Split hosting (frontend on Netlify, backend on Render)

1. **Backend (Render):** deploy `server/` per the steps above → you get `https://your-app.onrender.com`.
2. **Frontend (Netlify):** open `frontend/js/config.js` and set:
   ```js
   window.NOVA_API_URL = "https://your-app.onrender.com/api";
   ```
3. Drag the `frontend/` folder into Netlify (make sure `frontend/images/` with the 5 JPGs is included — canonical copies also live in `public/images/`).
4. CORS is already open on the Flask side, so signups/logins/briefs from Netlify land in the Render SQLite database.

**Images broken on the Render URL?** That means `frontend/images/*.jpg` never made it into the deploy
(not committed to git). The server now falls back to `public/images/` automatically — just
`git add -A && git commit -m "assets" && git push` and Render redeploys with everything.
