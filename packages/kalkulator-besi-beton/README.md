# @chalidade/kalkulator-besi-beton

A rebar calculator for any website: one `<script>` tag, one element. From a cut list it works out how many 12 m bars to buy, the cutting pattern of every bar, the weight and the cost. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Rebar Calculator](https://lab.covatom.com/kalkulator-besi-beton/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kalkulator-besi-beton@0/dist/element.js"></script>

<rebar-calculator></rebar-calculator>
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
rebar-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/kalkulator-besi-beton
```

```js
import '@chalidade/kalkulator-besi-beton/element' // registers <rebar-calculator>
```

In React, `<rebar-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { DIAMETERS, STOCK_LENGTH, kgPerM, cutPlan } from '@chalidade/kalkulator-besi-beton'

DIAMETERS                 // [6, 8, 10, 12, 13, 16, 19, 22, 25, 29, 32]
kgPerM(10)                // 0.6165…
kgPerM(10) * STOCK_LENGTH // 7.398…: one 12 m bar of 10 mm

// Pieces in metres
cutPlan([4, 4, 4, 4, 0.9, 0.9, 13])
// {
//   bars: [{ pieces: [4, 4, 4], waste: 0 }, { pieces: [4, 0.9, 0.9], waste: 6.2 }], // waste rounded here
//   tooLong: 1, // longer than a bar: left out
// }
cutPlan([4, 4, 4], 12, 0.003).bars.length // 2: a 3 mm saw cut per piece
```

Bars are filled longest piece first, which is close to the best plan but not always the best. Weights are nominal (steel at 7,850 kg/m³); lap splices are not included. The element shows costs in rupiah and keeps the list in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
