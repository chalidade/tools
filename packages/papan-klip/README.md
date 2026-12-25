# @chalidade/papan-klip

A board of text snippets for any website: one `<script>` tag, one element. Save replies, addresses and message templates, group, pin and search them, and copy with one tap. Blanks such as `{{name}}` are asked for while copying; `{{date}}`, `{{time}}` and `{{day}}` fill themselves. **Everything runs in the visitor's browser** and stays there, unless the visitor turns on sync between their own devices: then the data goes, encrypted on the device first, through the relay that lab.covatom.com runs. Nothing is sent before that.

This is the [Clipboard Snippets](https://lab.covatom.com/papan-klip/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/papan-klip@0/dist/element.js"></script>

<snippet-board></snippet-board>
```

### Attributes

| Attribute | Value | Default |
| --- | --- | --- |
| `theme` | `auto` (follows the system), `light`, `dark` | `auto` |
| `lang` | `en` or `id`, the UI language | the visitor's browser language |

### Colors

The element uses Shadow DOM, so your site's CSS can't break it (and vice versa).
Change its accent colors with CSS variables:

```css
snippet-board {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/papan-klip
```

```js
import '@chalidade/papan-klip/element' // registers <snippet-board>
```

In React, `<snippet-board theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { placeholders, fill, looksSecret } from '@chalidade/papan-klip'

const text = 'Hi {{name}}, your {{item}} shipped on {{date}}.'
placeholders(text)                          // ['name', 'item']: date fills itself
fill(text, { name: 'Ana', item: 'mug' })    // 'Hi Ana, your mug shipped on December 23, 2026.'

looksSecret('password: hunter2')            // true
looksSecret('4111 1111 1111 1111')          // true: a valid card number
looksSecret('See you at 9')                 // false
```

The element warns when a snippet looks like a password, PIN or card number, because snippets are not encrypted on the device. They are kept in the visitor's IndexedDB, with backup to a file. Sync needs an https page.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
