# Urban Sync · 3D Twin

The interactive 3D digital twin of the Jeedimetla study area (Hyderabad), on its own.
It is the `/twin` page of the Urban Sync web app with every feature kept:

- Procedural city with construction sites and recovery-facility compounds
- Incidents, air-quality sensors, facilities, tasks, dust-risk zones and site equipment
- Layer panel, camera presets, clustering, detail panel, list fallback without WebGL
- Animated C&D equipment (water sprinkler, conveyor belt, mobile shredder, jaw crusher)
  with visual-only start/stop
- "Follow the debris" walkthrough: 14 steps in 4 chapters, speed control, keyboard shortcuts

Streets, buildings and equipment positions are approximate demo geometry. Sensors, risk
zones and equipment are labelled simulated data. Equipment animations are visual only and
never send commands to real devices.

## Run it

Needs Node 24.

```bash
npm install
cp .env.example .env    # then set VITE_SERVER_URL if the server is not on localhost:8080
npm run dev             # http://localhost:5175
```

- With the Urban Sync Serverpod server running, the twin shows its incidents, facilities
  and tasks. Without it, the twin says the server is unreachable and shows the labelled
  simulated scene. `?demo=1` forces simulated data.
- `?story=1` starts the walkthrough. `?select=incident-3` selects and focuses a record.

Checks: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.

## Merge it into another React app

Requirements in the host app: React 19, `react-router` (v7 or later API), `@tanstack/react-query`,
and Tailwind CSS 4. Add the twin's packages:

```bash
npm install three @react-three/fiber @react-three/drei lucide-react
npm install -D @types/three
```

1. Copy everything in `src/` **except `main.tsx`** into the host, for example under `src/twin3d/`.
   The folders only import each other with relative paths, so they can move as one block.
2. Mount the page on a route inside the host's router and `QueryClientProvider`:

   ```tsx
   const TwinPage = lazy(() => import('./twin3d/pages/TwinPage'));
   // { path: 'twin', element: <Suspense fallback={null}><TwinPage /></Suspense> }
   ```

   Give it a parent with a height (it fills `h-full w-full`).
3. Styles: the twin uses Tailwind utility classes and the colour tokens in `src/index.css`.
   Merge that file's `@theme` block and the `@keyframes story-fill` rule into the host's
   Tailwind CSS file (or import `index.css` once).
4. Server address: set `VITE_SERVER_URL` in the host's `.env` (see `.env.example`). It is
   public; never put secrets in `VITE_*` variables.
5. "Open record" in the detail panel navigates to the console routes
   `/incidents/:id`, `/facilities/:id` and `/tasks/:id`. If the host uses other paths,
   change `routeForRecord` in `twin/serverScene.ts`. (In this standalone build those links
   fall back to the twin.)

`api/generated.ts` is generated from the Urban Sync server's models by the main repo's
`npm run gen:api`. Regenerate it there and copy it over if the server's models change.

## Layout

```text
src/
  pages/TwinPage.tsx   the page: canvas, overlays, panels
  scene/ city/ camera/ the 3D scene, procedural city, camera rig
  markers/ overlay/    3D markers and their screen labels
  story/               the walkthrough
  ui/                  layer, detail and story panels, HUD, states
  state/               small external store (no state library)
  twin/                loads the scene from the server, or the simulated fixture
  mock/                labelled simulated data
  api/ contracts/ geo/ Serverpod client, record types, map projection
  main.tsx             standalone host only
```
