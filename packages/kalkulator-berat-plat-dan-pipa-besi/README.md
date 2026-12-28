# @chalidade/kalkulator-berat-plat-dan-pipa-besi

A metal weight calculator for any website: one `<script>` tag, one element. Plate, round pipe, box section, angle, flat, round and square bar: weight per metre, per piece and in total, with the cost by the kilo. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Metal Weight Calculator](https://lab.covatom.com/kalkulator-berat-plat-dan-pipa-besi/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kalkulator-berat-plat-dan-pipa-besi@0/dist/element.js"></script>

<metal-weight-calculator></metal-weight-calculator>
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
metal-weight-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/kalkulator-berat-plat-dan-pipa-besi
```

```js
import '@chalidade/kalkulator-berat-plat-dan-pipa-besi/element' // registers <metal-weight-calculator>
```

In React, `<metal-weight-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { pieceKg, section, METALS } from '@chalidade/kalkulator-berat-plat-dan-pipa-besi'

// Shape, a, b, thickness (mm), length (m), density (kg/m³)
pieceKg('plate', 1200, 2400, 2, 0, 7850) // 45.216 kg: a 2 mm sheet; length is not used
pieceKg('box', 40, 40, 1.6, 6, 7850)     // 11.575 kg (rounded): one 6 m bar
pieceKg('pipe', 60.3, 0, 3.9, 1, 7850)   // 5.425 kg (rounded) per metre
section('angle', 40, 40, 4)              // 304 mm²

METALS[1] // { key: 'ss', id: 'Stainless 304', en: 'Stainless 304', density: 7930 }
```

Shapes: `plate`, `pipe` (outside diameter), `box`, `angle`, `flat`, `round` and `square`. Corners are taken as sharp, so box sections and angles can come out 1–3% above mill tables. The element shows the cost in rupiah. Nothing is stored.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
