# Interface

Keyboard, focus and languages are in [Accessibility and translations](a11y-and-i18n.md).

## Decisions

### 1. Behavior from React Aria, look from Tailwind

Buttons, links, tabs, fields, selects and toasts are React Aria Components. Before you write behavior, look for a prop that already does it. States are styled with its data attributes: `data-hovered`, `data-focus-visible`, `data-pending`.

- **Why:** the keyboard, the focus and screen readers work without our own code, and the look stays our own.
- **Cost:** even a simple button runs in the browser. Toasts use an API that React Aria still marks as unstable.

### 2. Semantic design tokens

Components use names by purpose: `bg-background-secondary`, `text-text-secondary`. The tokens are in `src/_app/styles/globals.css` and refer to the Tailwind palette.

The side spacing of pages gets smaller below 1024px. Below 640px the spacing of pages and posts and the main heading get smaller too. Both are done in one place, by changing the tokens.

| Group | Examples |
| --- | --- |
| Colors | `background-primary`, `text-secondary`, `border-light`, `accent`, `error` |
| Spacing | `page-inline`, `card-block`, `form-field`, `list-item` |
| Sizes | `avatar-medium`, `icon-small`, `height-header` |
| Shape and text | `radius-card`, `radius-control`, `heading-primary` |

- **Why:** the dark theme changes the values of the tokens, and components don't know about themes. There are no `dark:` classes.
- **Cost:** one more set of names to learn. The palette classes still work, and nothing stops their use by mistake.

### 3. Spacing in pixels

`p-4` is 4px, not 16px. The steps are 0, 4, 8, 12, 16, 24, 32, 40, 48, 64. The values are in `rem`, so they grow with the browser's font size.

- **Why:** the number in the class is the size in the design, and only the steps of the scale exist.
- **Cost:** it goes against the habit of Tailwind users: copied code gets spacing four times smaller. A number outside the scale silently produces no CSS.

### 4. `cn` doesn't know the tokens

`cn` joins classes and removes conflicting ones with `tailwind-merge`, without a configuration for the custom tokens.

- **Risk:** it keeps both classes in `rounded-control rounded-full` and drops the first in `text-heading-primary text-accent`. Check the result when you override a token class.
- **Code:** `src/shared/lib/style/cn.ts`

### 5. The theme doesn't flash

A small inline script from `next-themes` sets the theme before the content is painted. The choice is in `localStorage`, the default is the theme of the system.

- **Why:** the server doesn't know the theme. Without the script a dark page would start with a white flash.
- **Cost:** without JavaScript the page is always light. The switch shows the selected theme only after the page becomes interactive. With a Content Security Policy the script needs a nonce.
- **Code:** `src/_app/theme/theme-provider.tsx`

### 6. Placeholders of the same shape

While data is loading, a section shows gray outlines instead of a spinner. Buttons show a spinner and keep their width.

- **Why:** the page moves less when the data arrives.
- **Cost:** each outline repeats the layout of its component and has to change with it. A title of several lines still moves the tabs.

### 7. Blocks wrap one by one

The layout of the header has no breakpoints: a block moves to the next row when it doesn't fit. Cards of the feed react to the width of the feed, not of the window.

- **Why:** the Russian text is longer than the English one, so one fixed width doesn't suit both.
- **Cost:** the header is up to three rows high on a phone.
- **Code:** `src/widgets/header/ui/header.tsx`
