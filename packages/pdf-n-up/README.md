# @chalidade/pdf-n-up

A PDF imposition tool for any website: one `<script>` tag, one element. Put 2, 4 or 8 pages on each sheet to save paper, or lay the pages out as a booklet that you print double-sided and fold in half, on A4, F4 or Letter. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [PDF N-up & Booklet](https://lab.covatom.com/pdf-n-up/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/pdf-n-up@0/dist/element.js"></script>

<pdf-n-up></pdf-n-up>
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
pdf-n-up {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/pdf-n-up
```

```js
import '@chalidade/pdf-n-up/element' // registers <pdf-n-up>
```

In React, `<pdf-n-up theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { nupPdf, sides, sheetSize } from '@chalidade/pdf-n-up'

const twoUp = await nupPdf(pdfFile, { layout: '2', paper: 'a4', border: true })
const booklet = await nupPdf(pdfFile, { layout: 'booklet', paper: 'a4', border: false }, (done, total) => {})

sheetSize({ layout: '2', paper: 'a4' }) // { w: 841.89, h: 595.28 }: landscape, in points
sides(3, 'booklet') // [[null, 0], [1, 2]]: page indexes per sheet side, null = blank
```

Layouts: `2`, `4`, `8` and `booklet`. For a booklet the page count is padded to a multiple of 4; print double-sided, flipping on the short edge, then fold. Pages are copied as vectors, so text stays sharp and selectable. Runs in the browser and in Node.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
