# Features

What the app does, screen by screen. How it works is in the other files.

## Header

- **Site name:** the title of the site, always on the left.
- **Language:** English or Russian. The page changes without losing its state, and the choice is kept for a year.
- **Theme:** light, dark or the system one. The choice is kept in the browser.
- **Log in:** one click, no password. You become user 1, Leanne Graham, and the header shows the name and email. A new visitor is a guest.
- **Log out:** you are a guest again.
- On a narrow screen the blocks of the header move to the next row one by one.
- If the language, login or logout request fails, a message appears in the corner for 5 seconds.

## Home page, `/`

- 12 posts. Each card shows the author, the title and the first 10 words of the text.
- The whole card is a link to the post.
- "Show More" loads the next 12 and moves the focus to the first new post. The button disappears after the last page.
- The arrow keys move between post titles, Home and End go to the first and the last one.

| State | What the user sees |
| --- | --- |
| Loading | Empty cards of the same shape |
| First page failed | A message with "Try again" in place of the feed |
| Next page failed | An error above "Show More", the loaded posts stay |
| No posts | "No posts yet." |

## Post page, `/post-{id}`

- The author and the title are above two tabs, "Post" and "Comments". Each tab has its own URL.
- The "Post" tab shows the full text, with its line breaks.
- The "Comments" tab has a counter. It is orange until the comments are opened, then gray. Each user and the guest have their own read posts, until the page is reloaded.

| State | What the user sees |
| --- | --- |
| Loading | An outline of the header, the text and a comment. Each part appears when its data arrives |
| Post failed, comments loaded | A message with "Try again" in place of the title, the comments work |
| Comments failed, post loaded | A message with "Try again" in place of the list, no counter |
| No such post | The "Not found" page |

## Comments, `/post-{id}-comments`

- The form is above the list. It asks for a title and a text, and asks a guest for an email too.
- A guest's name in the list is "Guest" with the part of the email before `@`. All comments from the API belong to guests.
- Once the API accepts a comment, it appears at the end of the list, gets the focus and is highlighted for a moment. The counter grows by one.
- A draft survives a switch to the "Post" tab, and login or logout.
- New comments are lost after a reload: JSONPlaceholder doesn't store them.
- The text of a comment keeps its line breaks.
- A post without comments shows "No comments yet".
- The rules of the form are in [Forms](forms.md).

## Error pages

- **Not found:** an unknown address or post, with a link to the feed.
- **Server error:** a bug in the app, with "Try again" and a link to the feed.

## What to try

- Log in, then log out: the comment form asks only a guest for an email.
- Write a comment, switch to the "Post" tab and back: the draft is still there.
- Put the word "fail" in a comment's title: sending fails on purpose, the text stays and an error appears.
- As a guest, enter `sincere@april.biz`: it is the email of a registered user, so the form rejects it.
- Press Tab until a post title is focused, then use the arrow keys.

## Known limitations

- Author names link to `/users/{id}/profile`. Profiles aren't built yet, so these links open the "Not found" page.
- `/posts/{id}` opens the same page as `/post-{id}`, without a redirect.
- The Content Security Policy isn't merged yet, see [Security](security.md#content-security-policy).
- A missing post, such as `/post-999`, answers with status 200, see [Rendering](rendering.md#2-sections-load-on-their-own).
- Only the logic has automated tests. Components are checked by hand in a browser.
- Sending comments has no rate limit.
