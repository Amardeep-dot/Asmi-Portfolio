# Application architecture

The client is framework-independent, built using ES modules, HTML component templates and CSS. This keeps the runtime small and allows each component to be replaced individually. The build uses esbuild to produce two frontend bundles and a self-contained Worker.

## Component contract

Each folder under `src/client/components/` owns its own template, presentation styles and controller as applicable. The page shell includes its template at build time; `styles/index.css` imports the component stylesheet; `main.js` initializes its controller. No component should directly modify another component's internal DOM.

Component responsibilities:

| Component  | Responsibility                                                      |
| ---------- | ------------------------------------------------------------------- |
| navigation | Floating links, compact menu, active anchors and keyboard dismissal |
| hero       | Mountain scene with animated clouds and wind                        |
| showcase   | Featured project, swipe and previous/next controls                  |
| projects   | Filterable case study index                                         |
| about      | Portrait, professional experience, training and contact             |
| services   | Kanit typography, expertise list, deliverables                      |
| contact    | Wildflower meadow, petals, configured social and contact links      |
| case-study | Accessible project dialog                                           |
| admin      | Authentication, dashboard and isolated project/contact forms        |
| toast      | Transient interaction status                                        |

## Shared motion

`core/motion.js` schedules visible canvases with one animation clock and pauses when the page is hidden. It caps backing buffers and handles pointer input, reduced motion, and manual pause. `core/meadow.js` draws the outdoor scenes. `core/scroll.js` batches scroll and resize events and controls the transition into About.

## Data flow

`main.js` subscribes to the central state. The store loads `GET /api/content`, then renders projects, gallery and contact. With no saved record, explicitly illustrative defaults are shown. Admin changes call the content API; only successful writes update the shared state.

## API contract

| Method | Route        | Authentication                                         |
| ------ | ------------ | ------------------------------------------------------ |
| GET    | /api/content | Site access policy                                     |
| GET    | /api/admin   | Site access policy; reports administrative identity    |
| PUT    | /api/content | Designated admin, same origin                          |
| POST   | /api/upload  | Designated admin, same origin; 5 MB raster image limit |
| GET    | /media/:key  | Site access policy                                     |

The existing D1 table is retained: a singleton JSON record with an update time. R2 stores uploaded image objects. Existing production content survives source releases. Changes to schema must use a new migration; do not edit the deployed migration.

## Security boundary

The production identity adapter trusts user identity headers provided by the **ChatGPT Sites ingress**, not arbitrary browser input. Administrative authorization compares the verified email with the runtime `ADMIN_EMAIL` secret. The API never returns that secret. All editable data is validated, stored through prepared SQL and escaped before rendering. Uploads are size checked and restricted to supported raster signatures. Direct deployment outside the managed ingress requires a replacement identity adapter; do not expose the current Worker unauthenticated.
