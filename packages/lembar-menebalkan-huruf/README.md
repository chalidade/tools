# @chalidade/lembar-menebalkan-huruf

A letter tracing worksheet maker for any website: one `<script>` tag, one element. Letters, numbers, words or a child's name become dotted outlines on guide lines, ready as an A4 PDF. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Letter Tracing Worksheet Maker](https://lab.covatom.com/lembar-menebalkan-huruf/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/lembar-menebalkan-huruf@0/dist/element.js"></script>

<letter-tracing-worksheet></letter-tracing-worksheet>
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
letter-tracing-worksheet {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/lembar-menebalkan-huruf
```

```js
import '@chalidade/lembar-menebalkan-huruf/element' // registers <letter-tracing-worksheet>
```

In React, `<letter-tracing-worksheet theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { drawSheets } from '@chalidade/lembar-menebalkan-huruf'

const pages = drawSheets({
  lines: ['A a', 'B b'],
  sizeMm: 14,        // letter height
  repeat: 3,         // rows per line
  title: 'Letters',
  showName: true,
  font: 'Arial',
  labels: { name: 'Name', date: 'Date' },
}) // one canvas per A4 page, 1240 × 1754 px (150 dpi)
document.body.append(...pages)
```

`drawSheets` draws on canvas, so it needs a browser. Items of one to three characters repeat along the row; longer words and names appear once per row.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
