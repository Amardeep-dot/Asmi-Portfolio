# Deployment and CI/CD

## Continuous integration

The GitHub CI workflow runs on pushes and pull requests, using a clean npm install, production build, automated tests and formatting checks. A successful build uploads a downloadable `dist` artifact. Workflow permissions are read-only.

The release workflow repeats validation for tags matching `v*` (or a manual invocation) and packages a reproducible deployment archive. Production deployment is intentionally separated from CI so a test or unreviewed commit cannot accidentally change the live site's access policy.

## Recording a release

1. Update the package version and lockfile together. Add the changes and any migration steps to [the changelog](../CHANGELOG.md).
2. Run `npm run check` and the manual checks in [Development](DEVELOPMENT.md). Push the reviewed commit to GitHub.
3. Verify **Portfolio CI** for that exact commit. Tag it with the matching version, such as `v2.1.0`, and push the tag. Verify **Release package** and its archive in GitHub Actions.
4. A tag identifies the source permanently. GitHub Actions retains downloadable artifacts according to repository settings. Produce a new version for subsequent fixes.

## ChatGPT Sites production

This project is a server-backed Site. Keep the existing Site project identity and D1/R2 bindings in `.openai/hosting.json` unchanged when releasing to that Site. Use the supported Sites deployment workflow to publish the complete artifact:

- `dist/server/index.js` — self-contained Worker module
- `dist/.openai/hosting.json` — hosting manifest
- `drizzle/` — existing and future D1 migrations (included in the Sites deployment archive)

The build also provides `dist/client/` for reviewing the static frontend; static hosting alone does not provide the authenticated editor, media uploads or persistent project storage.

## Environment configuration

- `ADMIN_EMAIL` — runtime secret in the managed hosting environment, not a client setting.
- `DB` — D1 database binding.
- `BUCKET` — R2 image storage binding.

Do not commit personal admin credentials, access tokens or runtime secret values. The GitHub workflows do not automatically deploy to ChatGPT Sites; publish a reviewed release through the authorized Sites workflow. To deploy independently, replace the Site-ingress authentication adapter with verified independent authentication and provision D1/R2 equivalents, then test access controls before exposing the app.
