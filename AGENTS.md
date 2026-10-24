# AGENTS.md

## Repo layout
- Monorepo with two packages: `backend/` (Express + TypeScript) and `frontend/` (Create React App + React 18 + MUI v5).
- Root orchestrates both via `concurrently`.

## Quick start
- Install all deps: `npm run install:all` (runs npm install in backend and frontend).
- Dev (both): `npm run dev` (backend on :3001 via ts-node-dev, frontend on :3000 with proxy to backend).
- Build all: `npm run build` (backend `tsc` -> `dist/`, frontend CRA build).
- Run separately: `npm run start:backend`, `npm run start:frontend`.

## Backend
- Entry: `backend/src/index.ts`. API routes:
  - `GET /api/activities`, `POST /api/activities`, `PUT /api/activities/:id`, `DELETE /api/activities/:id`
  - `GET /api/completions/:weekStartDate`, `POST /api/completions/toggle` (body `{activityId, weekStartDate}`)
  - `GET /api/all`
- Types: `backend/src/types.ts`. `dayOfWeek` is `0 = Sunday, 1 = Monday, ..., 6 = Saturday` (shared convention).
- Persistence: `backend/src/db.ts` uses JSON file at `backend/data/db.json` (created if missing). Directory `data/` is gitignored; deleting it resets DB.
- Build: `tsc` with `rootDir: ./src`, `outDir: ./dist`. Start with `node dist/index.js` (PORT defaults 3001).

## Frontend
- CRA app in `frontend/`. API calls go to `/api/*` via `frontend/package.json` `"proxy": "http://localhost:3001"`.
- Week logic: `frontend/src/utils/dateUtils.js` treats Monday as start of week (`startOfWeek` with `weekStartsOn: 1`). `getWeekDays()` returns 7 days Mon-Sun; it maps indices to `dayOfWeek` as `i===6 ? 0 : i+1` so Sunday becomes `0` to match backend.
- Completions are tracked per `(activityId, weekStartDate)` where `weekStartDate` is `YYYY-MM-DD` of Monday. Toggling creates completion if missing (sets completed true) or flips existing.
- State flows through `App.js` fetching activities + completions for `currentWeekStart` on week change.

## Gotchas
- Day-of-week mapping must stay consistent between frontend’s Mon-Sun grid and backend’s `0=Sun..6=Sat`. When changing either side, verify `getWeekDays()` and `ActivityForm` day options.
- Deleting an activity also removes its completions (see `DELETE /api/activities/:id`).
- Backend DB writes are synchronous and overwrite `backend/data/db.json` with pretty JSON; no migrations.
- `concurrently` is only at root devDependency.
