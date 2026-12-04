# @chalidade/harga-jual

A selling price and cost of goods (HPP) calculator for any website: one `<script>` tag, one element. Enter what a batch costs (materials, packaging, labour, other) and how many units it makes, pick a target margin, markup or your own price, add marketplace admin and service fees, tax and a discount, and see the price to list, the profit per unit and how many units cover your fixed costs. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Selling Price & HPP Calculator](https://lab.covatom.com/harga-jual/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/harga-jual@0/dist/element.js"></script>

<selling-price-calculator></selling-price-calculator>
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
selling-price-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/harga-jual
```

```js
import '@chalidade/harga-jual/element' // registers <selling-price-calculator>
```

In React, `<selling-price-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { hppPerUnit, solve } from '@chalidade/harga-jual'

const costs = { materials: 500000, packaging: 50000, labor: 200000, other: 50000, quantity: 100 }
hppPerUnit(costs) // 8000 per unit

solve({
  costs, target: 'margin', targetPercent: 30, manualPrice: 0, rounding: 500,
  admin: { value: 8, unit: 'pct' }, service: { value: 1000, unit: 'rp' },
  tax: { value: 0, unit: 'pct' }, discount: { value: 0, unit: 'pct' }, fixed: 1000000,
})
// { ok: true, hpp: 8000, listPrice: 15000, sellPrice: 15000, fees: 2200, net: 12800,
//   profit: 4800, margin: 32, markup: 60, breakEven: 209 }
```

`target` is `margin` (profit ÷ selling price), `markup` (profit ÷ HPP) or `manual` (use `manualPrice`; `evaluate(inputs, price)` does the same for any price). Each fee, tax and discount is an `Adj`: a percent of the price (`pct`) or a fixed amount per order (`rp`). When the percentages eat the whole price, `solve` returns `ok: false` with `problem: 'percent'`; with no units, `problem: 'quantity'`. No marketplace rates are built in: you type them.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
