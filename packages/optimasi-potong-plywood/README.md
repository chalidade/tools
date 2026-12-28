# @chalidade/optimasi-potong-plywood

A sheet cut list optimizer for any website: one `<script>` tag, one element. List the parts, set the sheet size and saw kerf, and see the layout of every sheet, the waste and the cost, ready to print. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Plywood Cut List Optimizer](https://lab.covatom.com/optimasi-potong-plywood/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/optimasi-potong-plywood@0/dist/element.js"></script>

<cut-list-optimizer></cut-list-optimizer>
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
cut-list-optimizer {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/optimasi-potong-plywood
```

```js
import '@chalidade/optimasi-potong-plywood/element' // registers <cut-list-optimizer>
```

In React, `<cut-list-optimizer theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { pack } from '@chalidade/optimasi-potong-plywood'

const parts = [
  { id: '1', name: 'Side', w: 600, h: 1800, count: 2 },
  { id: '2', name: 'Shelf', w: 564, h: 400, count: 5 },
  { id: '3', name: 'Door', w: 300, h: 1790, count: 2 },
]
// Sheet width and length, saw kerf (mm), parts may be turned
const { sheets, tooBig, used } = pack(parts, 1220, 2440, 3, true)
sheets.length    // 2
sheets[0][0]     // { name: 'Side', x: 0, y: 0, w: 600, h: 1800, rotated: false }
used / (sheets.length * 1220 * 2440) // 0.73…: share of the sheets used
tooBig           // []: names of parts larger than a sheet
```

Layouts use the MaxRects method: usually close to the best, not guaranteed. Neighbouring parts are at least one kerf apart. They are not limited to straight through-cuts, so check the order for a panel saw. At most 500 pieces per part are placed. The element shows the cost in rupiah and keeps the list in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
