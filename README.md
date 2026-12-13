# Palma

An investor-demo MVP for browser-based hand movement monitoring. Palma connects an editorial public website, a genuine MediaPipe camera demonstration, and a fictional therapist workspace.

**Prototype only.** Not a diagnostic or treatment tool. Estimated joint angles are not clinically validated. The RTM documentation preview is not validated for insurance billing. Pricing is proposed. All patient identities are fictional.

## Run locally

Use Node.js 22.13+ (Node 24 LTS recommended) and npm.

```sh
npm install
npm run dev
```

Open the printed localhost address (normally `http://localhost:5173`). Camera access requires localhost or HTTPS. A phone visiting a plain HTTP LAN address cannot use the camera; use an HTTPS deployment for phone demonstrations.

Installation copies the matching MediaPipe WASM runtime from the pinned npm package and bundles a classic worker. Fonts and the pinned model are served locally. No environment variables, secrets, accounts, API keys or paid services are required.

```sh
npm run test        # Vitest unit and component tests
npm run test:watch  # Interactive test runner
npm run lint       # ESLint
npm run typecheck  # TypeScript
npm run build      # Prepare/check assets, typecheck, build dist/
npm run preview    # Serve the production build locally
npm run format     # Format source and configuration
```

Vitest disables Node's experimental native Web Storage in test workers so jsdom owns browser storage. This avoids Node 26's unavailable-storage global shadowing jsdom.

## Stack and structure

React 19, TypeScript, Vite 7, Tailwind CSS 4 (Vite plugin and CSS-first `@theme` configuration), React Router, MediaPipe Tasks Vision 0.10.32, Canvas, Recharts, Lucide React, localStorage and Vitest. Exact resolved versions are recorded in `package-lock.json`; use `npm ci` for reproducible installs.

- `src/components`: buttons/metrics, charts, patient table, original hand illustrations and dialog primitives.
- `src/layouts`, `src/pages`: public and dashboard shells, routing and feature screens.
- `src/computer-vision`: camera lifecycle, pinned model loader, inference worker/engine and Canvas rendering.
- `src/biomechanics`: pure vector maths, openness and temporal movement state machine.
- `src/features`: camera/session orchestration and timestamp-based session recorder.
- `src/data`: fictional seed records, shared context, selectors and validated storage adapter.
- `src/types`, `src/utils`, `src/styles`: interfaces, CSV/download helpers and responsive design tokens.
- `src/tests`: maths, state machine, privacy/storage, camera lifecycle and workflow tests.

The palette is chocolate `#3A3121`, lavender `#B9B5EF`, cream `#F3F0E8`, olive `#65675B` and restrained lime `#E0ED59`. Unbounded, DM Sans and IBM Plex Mono are self-hosted through Fontsource. The hand artwork is original SVG, with its illustrative status visible.

## Routes and implemented features

| Route                     | Experience                                                                                                                                          |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                       | Landing page, interactive landmark illustration, locally validated pilot form, privacy information                                                  |
| `/demo`                   | Live camera, one-hand detection, 21 landmarks, left/right category, estimated angles, openness, repetition count, timing, pause/resume/reset/finish |
| `/demo/summary`           | Actual session aggregates, openness plot, repetition history and explicit local saving                                                              |
| `/dashboard`              | Derived fictional KPIs, completion/activity/engagement charts, recent activity and searchable table                                                 |
| `/dashboard/patients`     | Search and monitoring/programme filters                                                                                                             |
| `/dashboard/patients/:id` | Programme assignment, session history/details, metrics, date filters, editable fictional notes and review log                                       |
| `/dashboard/programmes`   | Create/edit programmes, add/reorder/remove tasks, targets/instructions, assign/archive/restore                                                      |
| `/dashboard/monitoring`   | Monthly activity, session logs, timestamped manual reviews and filtered CSV export                                                                  |

New programme assignments use a clearly labelled sample target of 14 sessions. Completion is completed sessions since the current assignment divided by its sample session target, capped at 100%. Overview session KPIs and charts use seeded fictional sessions; actual saved demos are identified separately in activity feeds, patient profiles and monitoring records.

Explicitly saved live summaries attach to the designated fictional `demo-volunteer` patient, once per session ID. There is no patient identity collection. Refreshing an unsaved summary loses it by design. Saved summaries remain accessible in the fictional patient profile, without their transient trajectory/plot.

## Computer vision architecture

1. Start Camera requests `getUserMedia` with `audio: false` and a user-facing camera preference. No permission request occurs on initial page load.
2. Load `/models/hand_landmarker.task` and the matching `/wasm` files, configuring `VIDEO`, `numHands: 1` and confidence thresholds of 0.6.
3. Prefer a classic worker bundle when Worker, OffscreenCanvas and createImageBitmap are available. Classic format supports MediaPipe's runtime script loading. Only one transferred frame is in flight; ImageBitmaps are closed after inference.
4. Fall back to throttled main-thread inference if worker initialisation fails or required APIs are absent. Inference is synchronous; target 20 FPS, reducing frequency with observed inference cost. Duplicate video frames are skipped and React metric updates are limited to roughly 10 Hz.
5. Render normalised image landmarks and connections on a Canvas matching the video's native dimensions. Video and overlay use the same contained layout and CSS mirroring. The handedness category is preserved independently of display mirroring.
6. Use world-landmark vectors for thumb IP and four finger PIP inter-segment angles: `acos(clamp(dot(u,v)/(length(u)*length(v)), -1, 1))`. Missing/non-finite/degenerate data yields unavailable measurements.
7. Map average non-thumb PIP angle from 60–170 degrees into a clamped 0–1 openness index. Apply time-based exponential smoothing (100 ms time constant). Open ≥0.75, closed ≤0.30; require 150 ms dwell and a 600 ms minimum open → closed → open cycle.
8. Tracking gaps over 250 ms, invalid observations, hand-category changes and pause/reset clear incomplete cycles. Reacquisition requires a fresh open state.
9. Session timing uses `performance.now()`. Active duration excludes pauses; tracking availability uses tracked intervals divided by active duration. Long inference gaps are not treated as fully tracked.
10. Pause, finish, reset, navigation, unmount and page hiding stop tracks and inference. Pending camera results are released if they arrive after cancellation. Returning to a paused page requires explicit resume.

The wrist trail, individual frames, raw landmarks and openness time series remain in memory. Persisted summaries contain only duration, tracking time, aggregate range/angles and repetition timing. The summary range is an **openness-index range**, not validated anatomical ROM.

### Model provenance

Official model: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`

Pinned version: float16 / 1. SHA-256:

```text
fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1
```

The model is included in `public/models`. Build verification checks its checksum. Generated WASM and worker files are ignored by Git and recreated during installation/prebuild. If the model is missing, download the exact official URL above into `public/models/hand_landmarker.task`. Respect upstream MediaPipe and Fontsource/font licence notices; dependency licences remain in their packages and bundled third-party notices.

## Privacy and persistence

- No backend, analytics, authentication, cookies, video upload, recording or third-party requests during runtime.
- Camera frames are processed locally in memory and never logged or saved.
- Only allowed demonstration records are stored under the versioned `palma:clinic:v1` localStorage key.
- Storage is schema-validated on read. Corrupt/incompatible data falls back to fresh fictional data with a notice. Storage failures keep the app usable in memory with a notice.
- Use fictional information only in programme instructions and notes. There is no support for real patient data.
- Pilot form values remain in memory. The form explicitly reports that nothing was sent or saved.
- Clear Demo Data removes Palma-prefixed keys only and restores fictional seed data after confirmation.
- Logs contain lifecycle actions and error categories, never frames, landmarks, names, notes or form contents.
- localStorage is per-browser/origin and is not encrypted clinical storage. No HIPAA, Medicare or other compliance claim is made.

## Static deployment

Build with `npm ci && npm run build`; publish `dist/`.

**Vercel:** import the repository, choose Vite, set build command `npm run build` and output directory `dist`. `vercel.json` sends app routes to `index.html` while leaving asset/model/runtime paths intact.

**Netlify:** import the repository. `netlify.toml` specifies the build, output directory and SPA fallback.

For other static hosts, serve existing assets normally and rewrite application routes to `index.html`. Serve `.wasm` as `application/wasm`, scripts with JavaScript MIME types, and enable HTTPS. The app expects deployment at the origin root. Do not frame the demo inside an iframe without camera permission delegation. No hosting account was configured or deployment performed during implementation.

After deployment, directly open and refresh `/demo`, `/dashboard/patients/PT-001` and `/dashboard/monitoring`. Confirm model/WASM requests succeed, then test camera access on the actual pitch device.

## Known limitations and planned features

- One hand at a time; it is not an identity tracker. Switching hands should be done by removing the first hand completely, then introducing the other. Severe occlusion or ambiguous hand switching can affect results.
- Estimates depend on lighting, viewpoint, camera quality, visibility and speed. Thresholds are prototype defaults for healthy-volunteer demonstrations, not clinical calibration.
- Handedness accuracy and alignment must be confirmed on each target camera/browser. Mobile/browser performance varies; main-thread fallback can be less fluid.
- No real remote multi-device sync, authentication, backend or programme delivery. The clinic workflow is local and fictional.
- No automatic exercise prescription, diagnosis, medical compensation scores, outcome predictions, reimbursement calculations or insurance claim submission.
- Posture/shoulder/trunk tracking, compensation research, clinician validation and production integrations are planned, not implemented.
- No service worker/offline-install guarantee. All runtime assets are same-origin, but normal loading still requires access to the site.

## Acceptance checks

Automated tests cover maths, invalid inputs, openness, hysteresis/dwell, repetition counting, duplicate prevention, tracking loss/hand changes, reset, session aggregates, storage recovery, CSV escaping, search, programme creation/assignment/archive, monitoring review/export, form messaging and camera lifecycle failure/cleanup.

Browser checks cover navigation, rendered responsive layouts, patient search, programme assignment/creation and monitoring review/export. A temporary development harness verifies the real local MediaPipe runtime separately from mocked component tests. It is not part of the production application.

Before a live pitch, verify on actual devices:

1. Allow/deny camera permission, cancel a pending request, retry after changing permission, and disconnect/reconnect a camera.
2. Check both hands, mirrored landmark alignment, open–closed–open counting, partial cycles, occlusion and reacquisition.
3. Pause/resume, reset, finish, save and find the summary on Demo volunteer. Verify no partial cycle crosses a pause.
4. Navigate away and hide the tab; confirm the camera indicator turns off.
5. Test current desktop Chrome/Edge, Android Chrome and iOS Safari over HTTPS.

Physical-camera and device tests cannot be inferred from automated mocks or reference-image inference. See the implementation handoff for the checks actually completed.
