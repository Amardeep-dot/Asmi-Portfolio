# Developer workflow

## Local development

1. Clone the repository.
2. Install Node.js 22+ with npm.
3. Run `npm ci` and `npm run dev`.
4. Edit a component or data definition, rebuild, and refresh.

To test the editor locally, use `ASMI_PREVIEW_ADMIN=1 npm run dev` (PowerShell: `$env:ASMI_PREVIEW_ADMIN='1'; npm run dev`). This creates a synthetic development identity and mock data storage. Never set this flag or publish the preview server in a production environment.

## Adding a component

1. Create `src/client/components/<name>/template.html`, `styles.css` and optionally `index.js`.
2. Reference the template in the page shell using the component's name; the build resolves that include.
3. Import the stylesheet in `styles/index.css`.
4. Initialize any behavior from `src/client/main.js`.
5. Keep data or service clients in the appropriate shared core/data folder.

Use semantic HTML, keyboard-accessible controls, escaped visitor content and visible focus. Feature controllers should own their own DOM and avoid global mutable variables.

## Git workflow

Develop on a feature branch, for example `feature/update-portfolio`. Commit a small, logically complete change; run the checks; create a pull request and review the CI results. Merge to main only after the build and validation tests pass. Use concise commit messages. Tag reviewed releases with semantic versions (e.g. `v2.0.1`).

## Validation

Run `npm run format` before committing, then `npm run check`. Tests cover production asset routes, auth boundaries, project create/read/edit/remove, input validation and uploads. Test actual login using the designated admin account on the hosted site; do not spoof production identity.

Manual QA checklist: desktop and phone widths, gallery controls and swiping, filter controls, case study dialog, service expansion, pointer response, pause/play and reduced-motion settings, contact links, including keyboard focus and admin form save/upload.
