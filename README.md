# Asmi — Creative Portfolio

A cinematic personal portfolio for a creative strategist, graphic designer, marketer and customer executive. Built with modular browser-native components, interactive landscapes, a featured project gallery and a protected content editor.

[Release history](CHANGELOG.md) · [Version 2.1.0](https://github.com/Amardeep-dot/Asmi-Portfolio/tree/v2.1.0)

## Quick start

Requires Node.js 22+ and npm. No application framework or runtime dependencies.

```bash
npm ci
npm run dev
```

Visit `http://localhost:3000`. The development server uses an in-memory database and file store; refresh works, but restarting resets changes.

| Command          | Purpose                                                    |
| ---------------- | ---------------------------------------------------------- |
| `npm run build`  | Bundle browser assets and the production Cloudflare Worker |
| `npm run dev`    | Build and serve a local development preview                |
| `npm test`       | Run API and validation tests after building                |
| `npm run format` | Format source, tests, documentation and workflows          |
| `npm run check`  | Production build, tests and formatting check               |

## Architecture

```text
assets/
  hero/       Mountain landscape
  about/      Personal photo
  contact/    Meadow landscape
  brand/      Brand assets
  fonts/      Self-hosted font files and license
src/
  client/
    components/   One folder per UI section (template, CSS, controller)
    core/         Store, DOM utilities, API client, scroll scheduler
    data/         Illustrative project, service and social definitions
    pages/        Page shell (build-time component includes)
    styles/       Shared design tokens and stylesheet entry
    main.js       Application composition
  server/
    lib/          HTTP, trusted identity and input validation
    routes/       Content, media and asset handlers
    storage/      D1 data access
    index.js      Worker route dispatch
drizzle/          Existing database schema and migration history
scripts/          Production build and local preview
tests/            Worker and validation tests
docs/             Development, design, content and deployment guides
.github/workflows/  CI and release artifacts
```

## How to maintain the portfolio

- **Content:** use Admin login in the footer to manage projects and public contact links.
- **Appearance:** edit CSS in the relevant component, or shared tokens in `src/client/styles/tokens.css`.
- **Services and defaults:** edit `src/client/data/`; database-backed projects override illustrative defaults.
- **Hero:** swap assets in `assets/hero/` and update the component CSS/template if necessary.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Developer setup and contribution workflow](docs/DEVELOPMENT.md)
- [Design system and motion](docs/DESIGN_SYSTEM.md)
- [Content editor guide](docs/CONTENT_EDITOR.md)
- [Deployment and release pipeline](docs/DEPLOYMENT.md)
- [Assets and references](docs/REFERENCES.md)

The production site uses ChatGPT Sites authentication, D1 and R2. Never deploy the development preview server publicly. The samples are labelled illustrative and should be replaced with verified work before public launch.
