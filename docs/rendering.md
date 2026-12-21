# Rendering, routes and cache

## Routes

Links are built with `ROUTES` from `src/shared/config/routes.ts`.

| URL | Route folder | Content |
| --- | --- | --- |
| `/` | `app/page.tsx` | The feed |
| `/post-{id}` | `app/posts/[postId]` | The post page, "Post" tab |
| `/post-{id}-comments` | `app/posts/[postId]/comments` | The post page, "Comments" tab |
| `/api/posts` | `app/api/posts` | The next pages of the feed |
| `/api/me`, `/api/session` | `app/api/me`, `app/api/session` | The current user, login and logout without the interface |

## Decisions

### 1. Pages are rendered on the server for every request

The first HTML already has the posts, the text and the comments.

- **Why:** the content is visible before JavaScript loads. The language and the login come from cookies, so the HTML depends on the request.
- **Cost:** the server works on every request, and a CDN can't cache the pages.

### 2. Sections load on their own

The post and its comments are requested at the same time. Each section is inside `Suspense` and is sent when its data arrives.

- **Why:** a slow comments request doesn't hold up the post.
- **Cost:** the response starts before the API answers, so its status is always 200. A missing post shows the "Not found" page with `noindex` but without a 404 status. An invalid id, such as `/post-abc`, gets a real 404.
- **Code:** `src/_pages/post/ui/post-page.tsx`

### 3. Rewrites give the required URLs

`rewrites` in `next.config.ts` connect `/post-{id}` with the folder `posts/[postId]`.

- **Why:** Next.js can't make only a part of a folder name dynamic, so a folder `post-[id]` isn't possible.
- **Cost:** the inner address `/posts/{id}` works too, so a page has two addresses.

### 4. Both tabs share one layout

`app/posts/[postId]/layout.tsx` renders the header, the tabs and both panels. It stays mounted when the tab changes, and the hidden panel stays on the page.

- **Why:** the draft of a comment and the new comments survive a switch between tabs.
- **Cost:** the comments are requested on `/post-{id}` too, before the user opens them. The counter on the tab needs them anyway.

### 5. The comments page doesn't send the text of the post

The text is rendered by `page.tsx` of the "Post" tab, not by the layout. The form gets only a flag that the post is loaded.

- **Why:** everything passed to a Client Component goes to the browser, also when it isn't shown.
- **Cost:** opening the "Post" tab from the comments needs one more request to the server.

### 6. The feed starts on the server and continues in the browser

The server puts the first page into the TanStack Query cache under the same key the browser uses. "Show More" adds the next pages.

- **Why:** the browser doesn't request the first page again.
- **Cost:** the first page is sent twice: as HTML and as data for the cache.
- **Code:** `src/_pages/home/ui/post-feed-server.tsx`, `src/entities/post/api/queries.ts`

### 7. Three levels of cache

| Where | What | How long |
| --- | --- | --- |
| Next.js server | A page of posts | 10 minutes |
| Next.js server | One post | 1 hour |
| Next.js server | Comments of a post | 5 minutes |
| Browser, TanStack Query | The feed | Fresh for 5 minutes, kept for 10 after leaving the page |
| Browser, Next.js router | Visited pages and their loading state | 5 minutes |

- **Why:** the data doesn't change, so a visit doesn't mean a request to the API. Without the last level each return to a tab showed the loading state again.
- **Cost:** with a live backend the data could be out of date for these times. The router setting, `staleTimes`, is experimental in Next.js. A successful response of a wrong shape is cached too, so "Try again" doesn't help until the time is over.

### 8. One request per render

`getPost` is wrapped in React `cache`: the tab title, the header, the text and the page state ask for the same post.

- **Why:** each component asks for what it needs, and the API gets one request.
- **Cost:** none. The result lives only during one render.
- **Code:** `src/_pages/post/api/get-post.ts`
