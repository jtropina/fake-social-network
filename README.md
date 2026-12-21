# Fake Social Network

A small social network on the data of [JSONPlaceholder](https://jsonplaceholder.typicode.com/): a feed of posts, post pages and comments. It is a test assignment, built with Next.js 16, React 19 and TypeScript.

## Requirements

- The data comes from JSONPlaceholder: `posts`, `posts/{id}`, `posts/{id}/comments`.
- `/` lists 12 posts with short snippets. A "Show More" button loads the next 12.
- `/post-{id}` shows the full text of the post and a button that leads to its comments.
- `/post-{id}-comments` lists the comments and has a form for a new one. The form sends `POST /posts/{id}/comments`, then the new comment appears on the page.
- TypeScript, Next.js, a library of ready-made components, a Dockerfile.

Two details of the implementation:

- **Home page:** the feed leaves out the posts of user 1, the user you log in as. It is a feed of other people's posts.
- **Comments button:** it is a tab, not a separate button. For the user a tab is a button too: the comments aren't shown on `/post-{id}` until it is clicked. The click opens `/post-{id}-comments`.

## Documentation

Each decision has its reason and its cost.

- [Features](docs/features.md): what the app does, what to try, known limitations
- [Architecture](docs/architecture.md): stack, data flow, code structure, routes
- [Rendering](docs/rendering.md): server rendering, routes, cache
- [API and error handling](docs/api-error-handling.md): the external API, input checks, errors
- [Forms](docs/forms.md): validation, sending, what happens after it
- [Security](docs/security.md): login, requests from other sites, text, Content Security Policy
- [Interface](docs/ui.md): components, design tokens
- [Accessibility and translations](docs/a11y-and-i18n.md): keyboard, focus, languages
- [Development](docs/development.md): scripts, tests, continuous integration, commits
- [AGENTS.md](AGENTS.md): instructions for coding agents

## Quick start

You need Node.js 26 (the version in `.nvmrc`), pnpm 12 and internet access. There are no environment variables to set.

```sh
npm install --global pnpm@12.29.0   # if you don't have pnpm
pnpm install
pnpm dev
```

Then open http://localhost:3000.

## Docker

Run from the repository root:

```sh
docker build --file apps/web/Dockerfile --tag fake-social-network-web .
docker run --rm --publish 3000:3000 fake-social-network-web
```

Open http://localhost:3000, not an IP address: over plain HTTP the login works only on localhost.
