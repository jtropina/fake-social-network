# Architecture

## Stack

| Tool | Why | Cost |
| --- | --- | --- |
| Next.js 16, React 19 | Server rendering, streaming and Server Actions in one framework | Behavior changes between versions |
| TypeScript 7 | Strict types, a fast compiler | Tools that need the old compiler API, such as `typescript-eslint`, don't work |
| React Aria Components | Accessible behavior without a ready-made look | More JavaScript, every such component runs in the browser |
| Tailwind CSS 4 | Styles on design tokens, no separate style files | Long class lists |
| TanStack Query 5 | Pages of the feed in the browser: cache, retries | A library for one list so far |
| Zod 4 | One tool for API responses, forms and request input | Its code is also sent to the browser with the form |
| next-intl, next-themes | Translations and the theme | Two more providers around the page |
| Vitest | Unit tests | Doesn't check components here |
| Oxlint, Steiger, Prettier, commitlint | Code, architecture, formatting and commit checks | Four configurations |

## Data flow

```mermaid
flowchart LR
  Browser -- "page request" --> SC["Server Components"]
  Browser -- "Show More" --> RH["Route handler /api/posts"]
  Browser -- "new comment" --> SA["Server Action"]
  subgraph Server["Next.js server"]
    SC --> Adapter["API adapter: timeout, schema, error codes"]
    RH --> Adapter
    SA --> Adapter
  end
  Adapter --> API["JSONPlaceholder"]
```

- Server Components read the data for the first render.
- Server Actions only change data. Next.js runs them one at a time, so they don't suit reading.
- The browser reads more data through route handlers in `app/api`.

## Structure

The code follows [Feature-Sliced Design](https://fsd.how/).

New code starts in the `_pages` slice that needs it. It moves down when a second screen needs it.

```text
apps/web/
├── app/            # Next.js routes, no logic: files re-export from src/
└── src/            # layers, from top to bottom
    ├── _app/       # root layout, providers, global styles
    ├── _pages/     # one slice per screen
    ├── widgets/    # large blocks: header, post feed, comment list
    ├── features/   # user actions: add a comment, log in, language, theme
    ├── entities/   # post, comment, user
    └── shared/     # UI kit, API adapters, translations, helpers
```

## Decisions

### 1. Layers with one direction of imports

Imports go only down, and slices of one layer don't import each other. A slice is imported only through its `index.ts`. Steiger checks this.

- **Why:** a change in a slice affects only the layers above it, and there are no import cycles.
- **Cost:** more folders and index files than an app of this size needs. The page has to connect slices that can't see each other: `_pages/post` joins the form and the list.

### 2. Routes apart from the code

`app/` holds only routes. The layers `app` and `pages` of Feature-Sliced Design are named `_app` and `_pages`.

- **Why:** Next.js reserves the names `app` and `pages`. Never create `src/app` or `src/pages`.
- **Cost:** two files per route, and `app/` is easy to confuse with `src/_app/`.

### 3. Server code has its own entry

Server-only code of a slice is exported from `index.server.ts`, which imports `server-only`.

- **Why:** if a Client Component imports it by mistake, the build fails instead of sending server code to the browser.
- **Cost:** a slice may have two public files.

### 4. Only one place calls `fetch`

The linter forbids `fetch` outside `src/shared/api`.

- **Why:** nobody can skip the timeout, the response check and the error codes.
- **Cost:** the rule doesn't see requests made inside libraries.

### 5. A monorepo with one app

The app is in `apps/web`, a pnpm workspace.

- **Why:** a shared package or a second app can be added without moving files.
- **Cost:** one more level of folders now. The root scripts name the package `web`: if it is renamed, they silently do nothing.
