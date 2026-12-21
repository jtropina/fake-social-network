# Security

## Decisions

### 1. The login is an imitation

Login sets the cookie `session` for 30 days. It is `HttpOnly`, `SameSite=Lax` and `Secure` in production. There is no password.

- **Why:** the app needs both a guest and a user, and JSONPlaceholder has no authentication. The flags are the ones a real session needs: scripts can't read the cookie.
- **Risk:** the cookie isn't signed, so anyone can create it. Nothing is behind it: anyone can log in anyway. A real login needs a signed or server-side session.
- **Cost:** over plain HTTP the login works only on localhost.
- **Code:** `src/entities/user/api/session.ts`

### 2. Requests from other sites are rejected

Next.js checks the origin of Server Actions. `/api/session` checks `Sec-Fetch-Site`, and `Origin` in older browsers.

- **Why:** another site can't log the user in or out, or send a comment (CSRF).
- **Cost:** a request without both headers is rejected, so `curl` has to send one of them.
- **Code:** `src/shared/api/http/same-origin-request.ts`

### 3. The server doesn't trust the browser

The comment action and the route handler of the feed check their input with a schema, and the language action accepts only a known language. The email of a logged-in user comes from the profile, not from the request.

- **Why:** anyone can call them with any data, without the interface.
- **Cost:** the same checks run twice.

### 4. Text is shown as text

React escapes the text of comments, and the app never inserts HTML. Control characters, characters that change the direction of text and invisible characters are removed before sending. Clickable links are rejected.

- **Why:** a script in a comment doesn't run. A comment can't look different from what it contains, and it can't lead to a harmful site.
- **Cost:** the text changes without a warning, and a useful link can't be shared.
- **Code:** `src/shared/lib/text/safe-text.ts`

### 5. Little personal data in the browser

The schemas drop all user fields except the id and the name. Responses that depend on the session have `Cache-Control: no-store`.

- **Why:** the browser can't leak what it doesn't get, and a shared cache doesn't keep one user's answer for another.
- **Risk:** the email of the only user who can log in is a constant, and it is a part of the JavaScript that guests get too. The emails of comment authors are public by design.

### 6. Untrusted input in a request to the API

A guest's email goes into a regular expression filter. It is limited to 254 characters and escaped.

- **Why:** special characters can't change the filter. The answer isn't cached, so bots can't fill the cache.
- **Cost:** one more request for each comment of a guest.
- **Code:** `src/shared/api/jsonplaceholder/users.ts`

### 7. A container with few rights

The server runs as a non-root user and can write only its cache. The base image is pinned by its digest, and packages have exact versions.

- **Why:** a break-in gives less, and a build is repeatable.
- **Cost:** security updates don't arrive by themselves. CI fails on a known high or critical vulnerability in the packages, see [Development](development.md#4-dependencies-are-checked-for-vulnerabilities).

## Content Security Policy

**Status: ready in the branch `csp_nonce`, not merged yet.** The app doesn't send these headers now.

- Each request gets a new nonce, a random value. Only scripts and style tags with this nonce run, and the scripts they load.
- Everything else is limited to the site itself: images, fonts, requests. Frames, plugins and workers are off, and other sites can't embed the app.
- The other headers: `Referrer-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` and a `Permissions-Policy` that turns off the camera, geolocation and other features.
- **Why:** a second line of defense. If a script gets into the page anyway, the browser doesn't run it.
- **Cost and risk:**
  - A new nonce for each request means that pages can't be static or cached. They already are rendered for every request.
  - Style attributes stay allowed (`style-src-attr 'unsafe-inline'`): React Aria hides elements with them, and an attribute can't have a nonce.
  - Zod tries `Function("")` once and works without it. The policy blocks this and leaves a message in the console.
  - Nobody collects reports about violations.
  - A new external script, image host or frame needs a change of the policy.

## What is missing

- A limit on how often comments are sent.
- A real login.
