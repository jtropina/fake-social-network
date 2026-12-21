# Forms

The app has one form, the comment form: `src/features/add-comment`.

## Fields

Spaces at the ends don't count. Markup is allowed and is shown as plain text. Line breaks are kept: every kind of them becomes `\n`, the comment is sent with them, and the list of comments shows them.

| Field | Who | Rules |
| --- | --- | --- |
| Title | Everyone | At least 2 characters, no clickable links |
| Comment | Everyone | The same |
| Email | A guest | A valid address, up to 254 characters, not of a registered user |

## What happens on submit

```mermaid
sequenceDiagram
  participant Form
  participant Action as Server Action
  participant API as JSONPlaceholder
  participant List
  Form->>Form: check the fields, wait for the post
  Form->>Action: title, text, email of a guest
  Action->>Action: read the session, check the input again
  Action->>API: is the post there, is the guest's email free
  Action->>API: POST /posts/{id}/comments
  API-->>Action: 201
  Action-->>Form: the comment
  Form->>List: add to the end, focus, scroll, highlight
```

## Decisions: before sending

### 1. An error appears after the user leaves the field

The first error of a field appears when the user leaves it or tries to send the form. After that it updates while typing.

- **Why:** the form doesn't complain about a word that isn't finished, and a fixed error disappears at once.
- **Cost:** React Aria shows errors only on a `change` event, so the field sends that event itself.
- **Code:** `src/shared/ui/text-field/text-field.tsx`

### 2. One schema for the browser and the server

- **Why:** the rules can't differ, and the server action checks everything again: anyone can call it without the form.
- **Cost:** Zod is a part of the JavaScript the browser loads.
- **Code:** `src/features/add-comment/model/comment-form-schema.ts`

### 3. Enter doesn't send the form

In a one-line field Enter does nothing. Only the button sends.

- **Why:** a comment can't be sent by accident before its text is written.
- **Cost:** it differs from the usual behavior of forms.

### 4. A guest can't use a registered email

The server asks the API for that one email, ignoring case.

- **Why:** otherwise the guest's comment would look like the user's.
- **Cost:** the error tells that the email is registered.

## Decisions: while sending

### 1. No double sending

The button shows progress, keeps the focus and ignores new presses. The fields are read-only. The button isn't `disabled`.

- **Why:** a disabled button loses the focus, and a screen reader wouldn't say that the sending has started.
- **Cost:** none for the user. The protection is only in the browser: the server doesn't recognize a repeated request.

### 2. The form waits for the post

The form can be filled in while the post is still loading. A comment sent early waits for it. If the post didn't load, nothing is sent.

- **Why:** the API would accept a comment on a missing post.
- **Cost:** the button may show progress for longer than the sending takes.

### 3. A failure keeps the text

The text stays, and an error appears beside the button. An error of the email appears at its field.

- **Why:** the user doesn't write the comment again.
- **Cost:** none.

### 4. The word "fail" causes an error

A title with this whole word isn't sent and shows the sending error. The placeholder of the title says so.

- **Why:** the error can be seen without breaking the network.
- **Cost:** test behavior in the production app: a real comment with this word can't be sent.
- **Code:** `src/features/add-comment/config/comment-form.ts`

## Decisions: after sending

### 1. The comment appears after the API accepts it

It isn't shown in advance. The title and the text are cleared, a guest's email stays.

- **Why:** the list never shows a comment that then disappears.
- **Cost:** the user waits for the answer.

### 2. The new comment gets the focus

The page scrolls until the comment is in the center. Its background is highlighted for 2 seconds, then fades out in 1 second. With `prefers-reduced-motion` the scroll is instant and the highlight disappears without fading.

- **Why:** the form is above the list, so the new comment may be off the screen. The focus also takes keyboard and screen reader users to it.
- **Cost:** the focus leaves the form. To write a second comment, the user has to go back to it.
- **Code:** `src/widgets/comment-list/ui/comment-list-item.tsx`

### 3. New comments are kept apart from the loaded ones

They live in the state of the post page and get their own ids from 501.

- **Why:** a repeated request returns the old list and would erase them. The API gives all new comments the same id.
- **Cost:** they are lost after a reload or after leaving the post.
- **Code:** `src/_pages/post/ui/just-posted-comments-provider.tsx`
