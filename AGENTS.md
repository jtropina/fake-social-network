# AGENTS.md

Instructions for coding agents. The project is a pnpm monorepo with one Next.js 16 app in `apps/web`, a small social network on the data of JSONPlaceholder.

## Commands

Run them from the repository root.

- Install and start: `pnpm install`, `pnpm dev`
- Before you call a change done: `pnpm typecheck`, `pnpm lint`, `pnpm lint:fsd`, `pnpm format:check`, `pnpm test`
- Also `pnpm build` if you touched routes, configuration or dependencies

## Read before you change

| You change | Read |
| --- | --- |
| Folders, imports | [docs/architecture.md](docs/architecture.md) |
| Pages, routes, cache | [docs/rendering.md](docs/rendering.md) |
| Requests, Server Actions, route handlers, errors | [docs/api-error-handling.md](docs/api-error-handling.md) |
| Session, user input, headers | [docs/security.md](docs/security.md) |
| Forms | [docs/forms.md](docs/forms.md) |
| Components, styles | [docs/ui.md](docs/ui.md) |
| Focus, keyboard, interface text | [docs/a11y-and-i18n.md](docs/a11y-and-i18n.md) |
| Tests, types, commits | [docs/development.md](docs/development.md) |
| What the user sees | [docs/features.md](docs/features.md) |

## Always

- This Next.js version differs from older ones. Read its guide in `apps/web/node_modules/next/dist/docs/` before you use an API.
- Imports go only down the layers, and a slice is imported only through its public file.
- The browser never calls JSONPlaceholder. Only `src/shared/api` may call `fetch`.
- An expected failure is a `Result` value, not an exception.
- `p-4` is 4px here, not 16px: the spacing scale is in pixels.
- A route handler that changes something checks `isSameOriginRequest`.
- `next dev` writes `apps/web/AGENTS.md`. Don't edit it.
- Interface text comes from the dictionaries, in English and Russian.
- Update the file in `docs/` that describes what you changed.

## Ask first

- Adding a dependency, an external service or an environment variable
- Changing the public URLs, the error codes or the folder structure
