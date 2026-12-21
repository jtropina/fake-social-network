# Accessibility and translations

## Accessibility

Everything works from the keyboard. When a focused element disappears or new content appears, the focus is moved on purpose.

| Action | Where the focus goes |
| --- | --- |
| A comment is sent | To the new comment |
| "Show More" | To the title of the first new post |
| A successful "Try again" | To the section that was loaded again |
| Up and down arrows, Home, End in the feed | To the title of another post |
| Left and right arrows on the tabs | To the other tab, which opens at once |

### 1. The new comment gets the focus

The page scrolls to it, and its background is highlighted. The details are in [Forms](forms.md#2-the-new-comment-gets-the-focus).

- **Why:** a screen reader reads the comment, so the user knows that it was sent. A person who uses the keyboard continues from it.
- **Cost:** the focus leaves the form.

### 2. "Show More" moves the focus

- **Why:** the button may disappear after the last page, and the focus would be lost. Reading continues with the first new post.
- **Cost:** to load one more page, a keyboard user passes the new posts first.
- **Code:** `src/widgets/post-feed/ui/post-feed.tsx`

### 3. "Try again" passes the focus to its section

- **Why:** after a success the button disappears together with the focus.
- **Cost:** each section with such a button needs `tabIndex={-1}`, and nothing checks that it is there.
- **Code:** `src/shared/ui/retry-button/retry-button.tsx`

### 4. The tabs follow the standard

The tabs of a post are links with their own URLs and behave like tabs in the WAI-ARIA pattern: Tab goes to the active tab and then to its content, the arrows switch tabs.

- **Why:** a screen reader announces "tab, 1 of 2", and its user expects arrows. A tab can be shared as a link.
- **Cost:** a user who doesn't know about the arrows may not find the second tab from the keyboard. Each switch adds an entry to the browser history.
- **Code:** `src/_pages/post/ui/post-tabs.tsx`

### 5. Other rules

The linter checks the markup with the `jsx-a11y` rules. There is no automatic check of the rendered pages yet.

- Errors have `role="alert"`, so a screen reader reads them at once.
- Scrolling, highlights and loading animations respect `prefers-reduced-motion`.
- In the page order the title of a post comes before its author, though the author is shown first: a list of titles is easier to go through.
- Pages are checked at 360px and in both languages: nothing scrolls sideways.

## Translations

The interface is in English and Russian. The texts are in `src/shared/i18n/messages`.

### 1. The language isn't in the URL

It comes from a cookie, then from the browser's `Accept-Language`, then it is English.

- **Why:** the URLs of the app are fixed by the requirements, and a link opens in the reader's own language.
- **Cost:** a search engine sees only one language, and a page can't be cached for everyone.
- **Code:** `src/shared/i18n/locale.ts`

### 2. The compiler checks the keys

A wrong key or a missing argument is a type error. A test checks that both dictionaries have the same keys and arguments.

- **Why:** a missing translation is found before the app runs.
- **Cost:** the types are generated, so on a fresh clone `pnpm typecheck` goes first.

### 3. The browser gets only the texts it needs

Client Components get the namespaces listed in `CLIENT_NAMESPACES`.

- **Why:** the rest of the dictionary isn't sent to the browser.
- **Cost:** a new namespace has to be added to the list by hand.
- **Code:** `src/_app/i18n/intl-provider.tsx`

### 4. What isn't translated

- Posts and comments: they come from the API.
- The font is loaded only with Latin letters, so Russian text uses the system font.
