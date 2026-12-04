# @chalidade/ubah-huruf

A text case changer for any website: one `<script>` tag, one element. UPPERCASE, lowercase, Title Case and Sentence case, plus tidying: collapse extra spaces, remove blank lines, join lines. With undo. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Change Text Case](https://lab.covatom.com/ubah-huruf/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/ubah-huruf@0/dist/element.js"></script>

<text-case></text-case>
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
text-case {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/ubah-huruf
```

```js
import '@chalidade/ubah-huruf/element' // registers <text-case>
```

In React, `<text-case theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { apply, ACTIONS, titleCase } from '@chalidade/ubah-huruf'

apply('title', 'the quick brown fox') // "The Quick Brown Fox"
ACTIONS.map((a) => a.id)
// [ 'upper', 'lower', 'title', 'sentence', 'collapse-spaces', 'remove-blank-lines', 'join-lines' ]
```

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
