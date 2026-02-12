# LevelUpMe — Assignments 2.2 + 3.2

LevelUpMe is a gamified habit/goal tracker. The project includes:
- A production-ready Goals web UI (full CRUD in the browser)
- A MongoDB-backed Goals API (Assignment 3)
- A SQLite-backed Habits API (Assignment 2 Part 2 requirements)

## Team member
- Klyumova Medina

## Environment variables
Local dev uses a `.env` file (do not push it). Production variables must be set in the hosting platform.

Required:
- `PORT`
- `MONGO_URI`

Optional:
- `DB_NAME` (default `levelupme`)
- `SQLITE_PATH` (default `./database/levelupme.sqlite`)

See: `.env.example`

## Run locally
```bash
npm install
npm start
```
Open:
- Web UI (Goals CRUD): `http://localhost:3000/`
- API test page: `http://localhost:3000/api`

## Assignment 3 Part 2 — Production Web UI + Deployment

### Web UI (no Postman needed for defense)
The home page `/` includes a Goals Manager that performs full CRUD using `fetch()` against the backend API:
- Create: POST `/api/goals`
- Read: GET `/api/goals`
- Update: PUT `/api/goals/:id`
- Delete: DELETE `/api/goals/:id`

### MongoDB
Goals are stored in MongoDB (native driver). Configure `MONGO_URI` (and optionally `DB_NAME`) via environment variables.

### Deployment (example)
Deploy the Node/Express app to a platform like Render/Railway/Fly.
Set environment variables on the platform:
- `MONGO_URI`
- `DB_NAME` (optional)
The app listens on `process.env.PORT`.

## Assignment 2 Part 2 — SQLite Habits API (basic)
Habits endpoints:
- GET `/api/habits`
- GET `/api/habits/:id`
- POST `/api/habits`
- PUT `/api/habits/:id`
- DELETE `/api/habits/:id`
