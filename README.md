# UNIVERSE

An astronomy explorer with a React/Vite frontend and an Express/MongoDB API. The public library is seeded from `src/data/` on the first successful database connection; subsequent admin edits and deletions are preserved.

## Local Setup

Requirements: Node.js 20.19+ and MongoDB 7/8 (or Docker).

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and replace `JWT_SECRET` with a random secret of at least 32 characters. For example, run `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"` and paste the output into `.env`.
3. Start MongoDB locally, or run `docker compose up -d mongo`.
4. Start both services with `npm run dev:full`. Alternatively run `npm run server` and `npm run dev` in separate terminals.

Open the Vite address shown in the terminal (usually `http://localhost:5173`). The frontend calls `http://localhost:4000/api` in development. API health is at `http://localhost:4000/api/health`. `npm run dev` by itself starts only Vite, while `npm run dev:full` starts Vite and Express together.

To create an admin account, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12+ characters) in `.env`, then run `node server/scripts/create-admin.js`. Normal registration always creates a standard user. Visit `/admin` after signing in as an admin.

The frontend still shows its built-in educational catalog if the API is offline. Public ISS tracking, NOAA Earth imagery, and NASA image search can use their public sources directly as a limited fallback. Sign-in, saving, community posts, contact delivery, admin tools, and live news require the backend and MongoDB. The contact form only shows success after MongoDB stores the message.

### Fixing “Request failed (404)” on `/live`

A `404` from `/api/live/satellites` means the frontend is not connected to a running UNIVERSE API. It is not a failure of the public ISS service. The live map now automatically uses the public ISS feed in this situation and displays a “Public ISS fallback” label.

For full tracking, start both services with `npm run dev:full` and check that `http://localhost:4000/api/health` returns JSON. Then check `http://localhost:4000/api/live/satellites?track=25544`. If either URL is missing, confirm that `.env` contains a valid `JWT_SECRET`, MongoDB is running, and the API terminal has not exited with an error.

When the frontend and backend are hosted separately, rebuild the frontend with `VITE_API_URL=https://your-api-host/api`. A frontend-only static host cannot provide `/api/live/satellites`; it can only use the public ISS fallback until the Express service is deployed.

If you used the earlier COSMOS version with an existing MongoDB database, set `MONGO_URI` to that database (for example, `mongodb://127.0.0.1:27017/cosmos`) to preserve accounts and content. The new default database name is `universe`. The renamed session cookie requires existing users to sign in again.

## Production

Run `npm run build`, then `NODE_ENV=production node server/index.js`. Express serves `dist/` and `/api` from the same origin. Configure a real `MONGO_URI`, a long random `JWT_SECRET`, `CLIENT_ORIGINS` containing your HTTPS frontend origin, and HTTPS at your reverse proxy. Secure cookies require HTTPS in production. If the frontend is hosted separately, build it with `VITE_API_URL=https://your-api-host/api` and add its origin to `CLIENT_ORIGINS`. Use same-site frontend/API domains for the `SameSite=Lax` session cookie. Set `TRUST_PROXY=1` only if the API runs behind a trusted reverse proxy.

`NASA_API_KEY` is optional; `DEMO_KEY` is the fallback and has lower rate limits. Spaceflight News, NASA's image archive, and CelesTrak's public orbital elements do not need an API key. External services may fail or rate-limit requests; their errors do not prevent the core library from working. Do not commit `.env`.

## Live Map and Imagery

Visit `/live` for an interactive map of the International Space Station, Tiangong, Hubble, and available weather satellites. The backend requests a small selection of Orbit Mean-Elements Message (OMM) JSON records from CelesTrak and propagates them with SGP4. It fetches each orbital group no more frequently than once every two hours, caches the selection in MongoDB across server restarts, and recomputes estimated positions for the current time. The map refreshes about every 15 seconds; orbital estimates are **not** direct telemetry, and a satellite is omitted if its orbital elements are more than three days old. If the backend is unreachable, the frontend can show the ISS alone from the public Where the ISS at API. If no reliable current position is available, it shows an error rather than an invented location.

The Earth imagery panel uses the latest available GOES-19 GeoColor full-disk image from NOAA's GOES-East satellite. Its timestamp comes from the image's HTTP `Last-Modified` header and describes publication, not necessarily the exact capture time. It covers the Western Hemisphere, not the entire globe, and it may be delayed. Daytime imagery approximates visible color; nighttime city lights are a static overlay. Credit: CIRA/NOAA. Browser geolocation on the map is opt-in and is never sent to the UNIVERSE backend; it requires HTTPS except on localhost. Base map data is credited to OpenStreetMap. Follow their tile usage policy for any high-traffic deployment.

For planets, moons, stars, galaxies, black holes, missions, and other topics, the explorer offers dated NASA Image and Video Library records. These are **archive observations, not continuous live streams**. Archive metadata dates may differ from image capture dates. There are no public real-time cameras on every distant object. The NASA image library is publicly accessible and also supports a direct-browser fallback if the backend is offline.

For current **modeled positions** of planets, moons, and deep-space missions, `/live` and `/solar-system` include NASA/JPL's official Eyes on the Solar System 3D viewer. The embed loads only when launched, requires an internet connection and WebGL, and provides a link to open NASA Eyes directly if the embed cannot run. This is a scientific visualization, not a live telescope camera. Source: https://science.nasa.gov/eyes/.

## API

All routes are prefixed with `/api`. JSON errors use `{ "error": { "code": "...", "message": "..." } }`. Auth uses a seven-day HttpOnly session cookie; frontend requests include credentials. Browser mutations are limited to configured origins. Public browse and search routes require no account.

| Area | Endpoints |
| --- | --- |
| Health | `GET /health` |
| Library | `GET /bootstrap`, `GET /content/:type`, `GET /content/:type/:slug`, `GET /search?q=...&category=...` |
| Account | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET/PATCH /auth/me`, `PATCH /auth/password` |
| Personal | `GET/POST /me/favorites`, `DELETE /me/favorites/:type/:slug`, `GET/PUT /me/progress`, `GET /me/comments`, `DELETE /me/comments/:id` |
| Community | `GET/POST /comments/:type/:slug` (posting requires sign-in; comments appear after approval) |
| Contact | `POST /contact` |
| Admin | `GET /admin/stats`, `GET/POST /admin/content/:type`, `PUT/DELETE /admin/content/:type/:slug`, `GET /admin/comments`, `PATCH/DELETE /admin/comments/:id`, `GET /admin/messages`, `PATCH/DELETE /admin/messages/:id` |
| External | `GET /news/live?limit=9`, `GET /nasa/apod?date=YYYY-MM-DD`, `GET /nasa/images?q=...&limit=8` |
| Live | `GET /live/satellites?track=25544`, `GET /live/earth` |

Valid collection types include `planets`, `moons`, `satellites`, `stars`, `galaxies`, `missions`, `astronauts`, `discoveries`, `equations`, `news`, and the supplementary educational collections in `server/catalog.js`. `GET /content/:type` accepts `category`, `q`, `page`, and `limit` (capped at 100). Admin writes accept `{ "data": { ...topic fields... }, "published": true }`; the admin studio provides an editor with a template for each collection.

On first start, `server/seed.js` inserts the initial catalog and records a seed marker. `node server/scripts/seed.js` will not overwrite existing content. Admin deletion also removes related comments, favorites, and progress for that topic.

## Verification

- Frontend bundle: `npm run build`
- Backend unit, orbital calculation, and HTTP smoke tests (no MongoDB required): `npm test`
- Full database integration test using a disposable MongoDB instance: `npm run test:db` (downloads a MongoDB test binary on the first run).
- Live database check: start MongoDB and the API, then request `/api/health`, register a user, and save a planet from the interface.

The API depends on a live MongoDB connection to start. `npm run test:db` runs the database integration flow against an isolated, disposable instance rather than your local database.