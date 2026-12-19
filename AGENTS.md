# AGENTS.md

## Layout
- `api/` — CommonJS Express + Sequelize backend, entry `api/index.js` (default port 4000).
- `cliente/` — React 18 + Vite frontend, entry `cliente/src/main.jsx`, routes in `cliente/src/App.jsx`.
- Two independent npm projects; there is no root manifest, test suite, or CI config.

## Commands
- API: `cd api && npm run dev` (nodemon) or `npm start`. Node 18.18.0 is pinned in `api/.node-version`.
- Client: `cd cliente && npm run dev` (Vite, `http://localhost:5173`), `npm run build`, `npm run lint` (ESLint with `--max-warnings 0`).

## Backend notes
- Startup calls `sequelize.sync({ alter: false })`; tables come from model definitions and there are no migrations. Adding/changing columns requires a manual DB change or an explicit sync/alter strategy.
- Routes mount under `/api/posts`, `/api/user`, `/api/auth`, `/api/email`.
- Auth uses an httpOnly `access_token` cookie (JWT secret hardcoded as `"jwtkey"` in controllers); protected endpoints read `req.cookies.access_token` and the client must send `withCredentials: true`.
- `api/config.js` reads DB settings from `.env` only when `NODE_ENV=production`, where dialect becomes `mysql`. In dev it hardcodes local PostgreSQL (`localhost:5432`, db `adorandoalrey`, user `postgres`). `api/.env` is tracked despite `api/.gitignore`; never add real secrets to tracked files.
- Associations are declared at the bottom of each model file (e.g. `api/models/Users.js`); models include each other to register relations used by controller `include`s.
- Image uploads go directly from the browser to Firebase Storage via `cliente/src/firebase/config.js` (`UploadImg`, `UploadUserImg`); API only receives the resulting URL in `img`/`image`.

## Known gotchas
- `api/controllers/post.js` does `const DB_DIALECT = require("../config.js")` (the whole config object), so `DB_DIALECT === "postgres"` is always false and title search always uses `Op.like`. Destructure `{ DB_DIALECT }` if fixing it.
- `api/controllers/auth.js` hardcodes `const isProduction = "production"`, so the login cookie is always `Secure; SameSite=None`; expect cookie issues if testing over plain local HTTP on a non-localhost origin.

## Frontend notes
- `cliente/src/config.js` selects `https://api.adorandoalrey.com` in production and `http://localhost:4000` otherwise from Vite `MODE`. Vite has no dev proxy; requests hit `API_URL` directly with `withCredentials`.
- Vercel deployment: root `vercel.json` builds the monorepo (`npm --prefix cliente ci` + `run build`, output `cliente/dist`); `cliente/vercel.json` supports deploying with Root Directory set to `cliente`. Both add the SPA rewrite to `/index.html` and immutable caching for `/assets/*`. Node 22 is pinned via `.nvmrc` files. `cliente/src/App.jsx` lazy-loads pages per route.
- Auth state lives in `cliente/src/context/authContext.jsx`, persisted in localStorage key `user`; `currentUser?.admin` gates write/edit/delete UI.
- Every component/page has a colocated `.scss` imported directly from its JSX. User-visible text and API messages are in Spanish; keep new strings consistent.
