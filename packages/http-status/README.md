# @chalidade/http-status

An HTTP status code reference for any website: one `<script>` tag, one element. Every common 1xx to 5xx code with what it means, when you see it and how to handle it, grouped by class and searchable by number or word, in English or Indonesian. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [HTTP Status Codes](https://lab.covatom.com/http-status/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/http-status@0/dist/element.js"></script>

<http-status-codes></http-status-codes>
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
http-status-codes {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/http-status
```

```js
import '@chalidade/http-status/element' // registers <http-status-codes>
```

In React, `<http-status-codes theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { CODES, CLASSES } from '@chalidade/http-status'

CODES.length // 61
const [code, name, , meaning, , when] = CODES.find(([c]) => c === 418)
// 418, "I'm a teapot", 'April Fools joke (RFC 2324): the server is a teapot.',
// 'Sometimes used by bot blockers or as an Easter egg.'

CLASSES[3] // ['4', '4xx · Salah klien', '4xx · Client error']
```

Each `Row` is `[code, name, Indonesian meaning, English meaning, Indonesian when/fix, English when/fix]`. There is no logic to call: the package's headless side is the table itself.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
