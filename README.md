# React + Node.js Todo App (Docker)

A small full-stack todo app with a React/Vite frontend, Express API, and Docker Compose. Todos are stored in a JSON file in a named Docker volume, so they survive container restarts and rebuilds.

## Requirements
- Docker Engine
- Docker Compose v2 (`docker compose`)

## Run
From this project directory:

```bash
docker compose up --build -d
```

Open **http://localhost:3000**.

## Useful commands

```bash
# Follow logs
docker compose logs -f

# Stop containers (keeps saved todos in the volume)
docker compose down

# Stop and remove saved todo data too
docker compose down -v

# Rebuild after changing source
docker compose up --build -d
```

## How it works
- Browser requests `/api/...` from the React app.
- Nginx in the frontend container proxies `/api` to the `backend` service.
- Express exposes CRUD endpoints.
- Todos are saved to `/app/data/todos.json`, backed by the `todo-data` named volume.

## API
- `GET /api/todos` — list todos
- `POST /api/todos` — create `{ "title": "..." }`
- `PATCH /api/todos/:id` — update `{ "completed": true }` or `{ "title": "..." }`
- `DELETE /api/todos/:id` — delete a todo
- `GET /api/health` — health check

The backend is intentionally lightweight for learning. For production, use a database, authentication, input validation, and stronger operational controls.
