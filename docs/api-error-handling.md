# API and error handling

## Endpoints

| Request | Used for |
| --- | --- |
| `GET /posts` | The feed, 12 posts per page, with their authors, without the posts of user 1 |
| `GET /posts/{id}` | The post with its author. Also checked before a comment is sent |
| `GET /posts/{id}/comments` | The comments |
| `POST /posts/{id}/comments` | A new comment |
| `GET /users` | Only checks if a guest's email belongs to a registered user |

JSONPlaceholder has traps:

- It answers 200 with `[]` to comments of a missing post, and 201 to a comment on a missing post.
- It gives every new comment the same `id` and stores nothing. Don't refetch after a write: the new comment would disappear.
- The comment field `name` is a title, not the author. The schema renames it to `title`.
- It ignores an unknown filter and returns everything. The types of the adapter don't allow a wrong field.

## Error codes

Defined in `src/shared/lib/errors/errors.ts`.

| Failure | Code | Status |
| --- | --- | --- |
| The record doesn't exist | `not_found` | 404 |
| Wrong input | `invalid_input` | 400 |
| No session | `unauthorized` | 401 |
| A request from another site | `forbidden` | 403 |
| No answer within 5 seconds | `external_api_timeout` | 504 |
| Network failure, 5xx or 429 | `external_api_unavailable` | 502 |
| The response has another shape | `external_api_invalid_response` | 502 |
| Any other status | `external_api_rejected_request` | 500 |

## What the post page shows

The page requests the post and its comments at the same time. An empty list of comments doesn't prove that the post exists, so the answer about the post decides.

| Post | Comments | The page shows |
| --- | --- | --- |
| Loaded | Loaded | The post and its comments |
| Loaded | Failed | The post, and an error with "Try again" in place of the comments |
| Not found | Any | The "Not found" page |
| Came in a wrong shape | Any | An error in place of the title. The comments, or their error |
| Failed | At least one comment | An error in place of the title. The comments prove that the post exists |
| Failed | None, or failed | An error in place of the title and in place of the comments |

## Decisions

### 1. One adapter on the server

The browser never calls JSONPlaceholder. All requests go through `src/shared/api`.

- **Why:** the timeout, the checks and the cache are in one place, and another backend would replace one folder. The browser also gets only the fields it needs.
- **Cost:** the browser's request goes through one more server.

### 2. Every response is checked with a schema

A Zod schema checks the data and drops unknown fields. Types are derived from the schema.

- **Why:** a change in the API gives one clear error instead of a broken page. A user's phone and address never leave the server.
- **Cost:** one wrong record fails the whole response, and its section shows an error.
- **Code:** `src/shared/api/jsonplaceholder/schemas.ts`

### 3. An expected failure is a value

Functions return `Result`: either a value or an error with a code. Exceptions are only for bugs and open the "Server error" page.

- **Why:** the compiler shows an error that wasn't handled, and plain data passes from the server to the browser.
- **Cost:** more early returns. TanStack Query needs a rejected promise, so `fetchInBrowser` throws the same code as an exception.
- **Code:** `src/shared/lib/result/result.ts`

### 4. A 4xx from the API is our own bug

Any 4xx except 404 and 429 becomes a 500 and is written to the server log.

- **Why:** the user's input is checked earlier, so the app itself built a wrong request. Passing a 400 on would blame the user.
- **Cost:** the reason is visible only in the log.

### 5. Timeouts and retries

The server waits 5 seconds. The browser waits 10 seconds, so that the server answers first, and repeats a failed "Show More" up to 3 times. It repeats only failures that can pass: a timeout, an unavailable API, a lost connection.

- **Why:** nobody waits forever, and a wrong request isn't repeated.
- **Cost:** during a long outage the error appears only after all the attempts. The server doesn't retry at all: the user has the "Try again" button.
- **Code:** `src/shared/api/http/server-fetch.ts`, `src/shared/api/http/browser-fetch.ts`

### 6. A failure costs one section

`ErrorFallback` with "Try again" takes the place of the section whose request failed. The button requests the page again and keeps drafts and new comments.

- **Why:** a post is still readable when its comments fail.
- **Cost:** the page answers with 200, so monitoring by status doesn't see the failure.
- **Code:** `src/shared/ui/error-fallback/error-fallback.tsx`

### 7. The post is checked apart from its comments

The page doesn't trust an empty list until the post is known to exist, and `sendComment` requests the post before it sends a comment.

- **Why:** the API answers the same way for a post without comments and for a missing post.
- **Cost:** one more request before sending. It is usually answered from the cache.
- **Code:** `src/_pages/post/model/post-page-state.ts`, `src/features/add-comment/api/send-comment.ts`

### 8. Features of the API save requests

`_expand=user` adds the author to a post, and the `X-Total-Count` header tells if there is a next page.

- **Why:** without them each page of the feed would need the users too.
- **Cost:** another backend may not have them, and then the adapter changes.
