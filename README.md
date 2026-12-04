# Face Capture

Browser-only POC that guides a user through five head poses (straight, left,
right, up, down) and captures a photo automatically once each pose is held.
Built with React 19, TypeScript, Vite, Tailwind CSS v4 and MediaPipe Face
Landmarker (fully local WASM inference — no server, no network calls).

## Features

- Camera capture with a face oval guide and direction arcs
- Pose detection from 468 face landmarks (yaw/pitch) + gaze-at-camera check
- Auto-capture after a configurable hold; success checkmark animation
- Optional session video recording (MediaRecorder, webm) with download
- Photo gallery, live tuning panel (delay, sensitivities, strictness)
- Debug mode: sparse face mesh overlay + yaw/pitch/oval/gaze HUD
- Responsive: centered form on desktop, gallery strip below video on mobile

## Development

```sh
pnpm install
pnpm dev      # http://localhost:5173
pnpm build    # type-check + production build
pnpm lint     # oxlint
```

Camera access requires `localhost` or HTTPS.

## Structure

```
src/
  lib/        poses catalog, pose math, tuning constants/defaults
  hooks/      camera, landmarker loop, capture sequence, mesh, recorder
  components/ screens and presentation (CaptureView is composition only)
  types.ts    shared domain types
public/mediapipe/  vendored model + WASM (offline)
```

## Deployment notes

For subpath hosting (e.g. GitHub Pages) set `base` in `vite.config.ts`;
MediaPipe assets resolve against `import.meta.env.BASE_URL`. Serve
`/mediapipe/*` with long-lived cache headers where the host allows it.