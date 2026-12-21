# Development

## Scripts

Run from the repository root. Node.js and pnpm versions are pinned in `.nvmrc` and in `packageManager`.

| Script | What it does |
| --- | --- |
| `pnpm dev` | Starts the development server on port 3000 |
| `pnpm build` | Builds the production server into `apps/web/.next/standalone` |
| `pnpm start` | Starts the production server from the last build on port 3000 |
| `pnpm typecheck` | Checks types, also generates route and dictionary types |
| `pnpm lint` | Lints the code with Oxlint, warnings are errors |
| `pnpm lint:fsd` | Checks Feature-Sliced Design boundaries with Steiger |
| `pnpm test` | Runs unit tests with Vitest |
| `pnpm test:coverage` | Runs them and measures the coverage |
| `pnpm format`, `pnpm format:check` | Formats files with Prettier, or only checks them |

- On a fresh clone run `typecheck` before `lint`: the linter needs the types it generates.
- The build needs internet access: it downloads the font.

## Tests

- Tests run in Node.js and lie next to the code: `name.test.ts`.
- Tests never use the network. An unexpected `fetch` fails the test; answer it with `respondToFetch` from `@/shared/lib/test`.
- There are no component or end-to-end tests yet, so interface changes are checked in a browser. Scripts drive a headless Chrome against the production build: they click, type, press keys, switch tabs and reload, check the width at 360px in both languages, and take screenshots. The scripts are not part of this repository.

### 1. Why the network is blocked

- **Why:** the result doesn't depend on JSONPlaceholder, and a forgotten request is noticed at once.
- **Cost:** a test describes the response itself. If the real API changes, the tests still pass.

## TypeScript

- Strict mode, no `any`. A type assertion needs a comment with the reason.
- Derive types with `Pick`, `Omit`, `Extract`, `satisfies` and `z.output`.
- Props get a named type above the component.

## Dependencies

Versions are exact, without `^`.

- **Why:** every computer and the Docker image get the same code.
- **Cost:** updates are made by hand.

## Docker

`apps/web/Dockerfile` has three stages: `base` holds Node.js and pnpm, `build` installs packages and builds, `runner` gets only the standalone server.

- **Why:** the image has no sources and no development packages. Packages are installed before the code is copied, so a change of the code doesn't install them again.
- **Cost:** Next.js leaves `public` and `.next/static` out of the standalone server, so the `build` script copies them.

## Continuous integration

GitHub Actions runs on every pull request and on each push to `main` and `dev`. A new push to a pull request stops the run of its previous commit. `main` and `dev` take changes only through a pull request whose `format`, `typecheck`, `lint`, `fsd`, `audit`, `test` and `image` passed, and nobody can bypass this rule.

The jobs go in three stages, and the jobs of one stage run in parallel:

1. `format`, `typecheck`, `lint`, `fsd`, `audit`.
2. `test`.
3. `coverage` and `image`.

### 1. A later stage waits for the earlier one

- **Why:** there is no point in testing code that doesn't pass the linter, or in building an image of code whose tests fail.
- **Cost:** a failure in the first stage hides the problems of the later ones until it is fixed.

### 2. Coverage only warns

The thresholds are 80% of lines and branches, and 100% of branches in `model` and `lib` segments of the layers above `shared` and in `src/shared/api`.

- **Why:** low coverage is shown on every pull request but doesn't stop a fix.
- **Cost:** coverage can fall step by step without anyone noticing the warnings.

### 3. The image is checked by running it

The job builds the Docker image, checks that its public files have no source maps, starts the container and checks the answers: 200 for `/`, `/post-1`, `/post-1-comments` and a stylesheet, 404 for `/unknown`.

- **Why:** a build alone doesn't show that the server starts and serves its files. These pages answer 200 also when JSONPlaceholder fails, so its failures can't fail the job.
- **Cost:** only the status codes are checked, not what the pages show.

### 4. Dependencies are checked for vulnerabilities

The `audit` job runs `pnpm audit --audit-level=high`: it fails on a known high or critical vulnerability in the packages. Lower levels are neither shown nor counted.

- **Why:** a known vulnerability must not reach `dev` or `main`.
- **Cost:** a new advisory may turn any pull request red, also one that didn't change the dependencies.

### 5. Actions are pinned by their commit

Each action from GitHub's marketplace is named by the hash of its commit, with the version in a comment.

- **Why:** a changed or hijacked tag can't run other code in the pipeline.
- **Cost:** updates are made by hand.

## Commits

- Conventional Commits with a required scope and body, checked by commitlint: `feat(ui): add PostCard`. The header has at most 100 characters.
- Scopes: `ui`, `api`, `lang`, `layout`, `rout`, `sec`, `dev`, `build`, `infra`.
- One small change per commit, and every check passes after it.
- The body lists what changed, then gives the reason in a `Why:` line.
- A pre-commit hook formats and lints the staged files. Don't skip hooks with `--no-verify`.
