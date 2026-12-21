# Fake Social Network

A social network on the data of [JSONPlaceholder](https://jsonplaceholder.typicode.com/): posts, post pages and comments. Changes are not saved: JSONPlaceholder accepts them but does not store them. The server reads the live API, so the app needs internet access.

## Requirements

- Node.js 26, the version in `.nvmrc`
- pnpm 12, the version in the `packageManager` field of `package.json`

## Quick start

```sh
pnpm install
pnpm dev
```

Then open http://localhost:3000.

## Docker

The production image is built from the repository root:

```sh
docker build --file apps/web/Dockerfile --tag fake-social-network-web .
docker run --rm --publish 3000:3000 fake-social-network-web
```

## Scripts

Run from the repository root.

| Script | What it does |
| --- | --- |
| `pnpm dev` | Starts the development server |
| `pnpm build` | Builds the production server into `apps/web/.next/standalone` |
| `pnpm start` | Starts the production server from the last build on port 3000 |
| `pnpm format`, `pnpm format:check` | Formats files with Prettier, or only checks them |
| `pnpm lint` | Lints the code with Oxlint |
| `pnpm lint:fsd` | Checks Feature-Sliced Design boundaries with Steiger |
| `pnpm typecheck` | Checks types |
| `pnpm test` | Runs unit tests with Vitest |
| `pnpm test:coverage` | Runs unit tests and checks coverage against the thresholds |

## Structure

- `apps/web` — the Next.js app. `app/` holds only routes, `src/` holds the Feature-Sliced Design layers.
- `packages/` — shared packages, none yet.
