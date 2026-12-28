# @chalidade/kalkulator-kubikasi-kayu

A timber volume calculator for any website: one `<script>` tag, one element. Thickness, width, length and number of pieces become cubic metres, pieces per cubic metre, waste and cost. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Timber Volume Calculator](https://lab.covatom.com/kalkulator-kubikasi-kayu/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kalkulator-kubikasi-kayu@0/dist/element.js"></script>

<timber-calculator></timber-calculator>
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
timber-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/kalkulator-kubikasi-kayu
```

```js
import '@chalidade/kalkulator-kubikasi-kayu/element' // registers <timber-calculator>
```

In React, `<timber-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { pieceM3, timberTotal } from '@chalidade/kalkulator-kubikasi-kayu'

// Thickness and width in cm, length in m
pieceM3(5, 7, 4)     // 0.014
1 / pieceM3(5, 7, 4) // 71.4 pieces per m³

timberTotal([
  { thickness: 5, width: 7, length: 4, count: 40 },
  { thickness: 2, width: 3, length: 4, count: 80 },
], 5, 4500000) // 5% waste, price per m³
// { volumes: [0.56, 0.192], net: 0.752, gross: 0.7896, cost: 3553200 } (rounded)
```

Sizes are nominal; planed timber is slightly smaller. The element shows the cost in rupiah and keeps the list in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
