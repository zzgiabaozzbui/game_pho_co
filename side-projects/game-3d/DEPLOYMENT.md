# Deploy Phố cổ 3D

This app deploys independently from `web/`. It has no database, account secrets, backend API, paid map key, or server write requirement. The built bundle includes geographic data and the source OSM snapshot. Progress stays in the current browser's localStorage and is scoped to its origin; changing domain/port does not transfer saves.

## Local production server

Use Node.js 24 LTS and run from `game-3d`:

```powershell
npm ci
npm test
npm run build
node scripts/serve.mjs
```

Open `http://127.0.0.1:8080`. This serves **dist**, not the Vite development server. To listen on a LAN interface:

```powershell
$env:HOST = '0.0.0.0'
$env:PORT = '8080'
node scripts/serve.mjs
```

`DIST_DIR` optionally selects a different built directory. `/healthz` returns HTTP 200 only after the server has found the built `index.html`. GET and HEAD are supported. The server includes MIME types, streamed gzip, ETags, revalidation for index/data, year-long immutable caching for hashed assets, path containment including symlinks, and browser security headers. Unknown asset URLs return 404; extensionless browser routes receive the SPA shell.

Put HTTPS termination at your hosting provider or reverse proxy. Do not expose the Vite development server for public production traffic. Do not cache HTML indefinitely: deployments must pick up new hashed assets. Serving a new release from an atomic directory or replacing the container avoids clients receiving a partially uploaded build.

## Container

From `game-3d` (this directory is the build context):

```powershell
docker build -t phoco-3d:local .
docker run --rm --name phoco-3d -p 8080:8080 --read-only --cap-drop ALL --security-opt no-new-privileges phoco-3d:local
```

The multistage image installs/builds in its first stage, then runs the dependency-free static server as the non-root `node` user. It needs no volume and no environment credentials. Check `http://localhost:8080/healthz` or `docker inspect --format '{{json .State.Health}}' phoco-3d`. Stop this container with `docker stop phoco-3d`. Choose a different host port if 8080 is in use.

## Static hosting

Upload the **contents of dist/** to a root-domain static site, keeping `assets/`, `data/`, `favicon.svg` and `index.html` together. Use the host's normal build command `npm ci && npm run build` and publish directory `dist`. The present Vite configuration uses absolute root paths; subdirectory hosting requires configuring Vite `base` and verifying the built paths before publishing.

Configure JavaScript/JSON/CSS MIME types, compression and cache policy as above. A suitable Content Security Policy is implemented in `scripts/serve.mjs`: scripts from self only, no embedded objects/frames, self-hosted fonts, data/blob images for generated game textures/photos, and inline styles for dynamic UI. Static hosts should apply equivalent headers; no geolocation, microphone or real camera permission is required.

## Source data and attribution

Keep the visible **© OpenStreetMap contributors** credit and its copyright link. Keep the ODbL notice and raw geographic snapshot available when redistributing map data; see [MAP-SOURCES.md](MAP-SOURCES.md). The Overpass refresh script is a maintainer action, not part of installation/build/runtime. Routine deployments use checked-in snapshots and make no map-provider API calls.

## Acceptance still required for a release

Build/tests and serving checks are separate from product acceptance. Before a public release, verify the actual HTTPS URL, first load and reload, full game progression and reset, narrow touch layouts, WebGL 2 availability, low-end device frame rate, localStorage denial recovery, and CSP/network errors. No production deployment or real-device acceptance is asserted by this document.
