# @chalidade/kalkulator-cor-beton

A concrete calculator for any website: one `<script>` tag, one element. Columns, beams, slabs, pad footings and bored piles become a volume, then bags of cement, sand, gravel and water for grades K-100 to K-300. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Concrete Calculator](https://lab.covatom.com/kalkulator-cor-beton/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kalkulator-cor-beton@0/dist/element.js"></script>

<concrete-calculator></concrete-calculator>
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
concrete-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/kalkulator-cor-beton
```

```js
import '@chalidade/kalkulator-cor-beton/element' // registers <concrete-calculator>
```

In React, `<concrete-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { MIXES, volume, materials } from '@chalidade/kalkulator-cor-beton'

volume('plat', 3, 2, 12)   // 0.72 m³: a 3 × 2 m slab, 12 cm thick
volume('kolom', 15, 15, 3.5) * 12 // 0.945 m³: twelve 15 × 15 cm columns, 3.5 m tall

const mix = MIXES.find((m) => m.grade === 'K-225')
// { grade: 'K-225', fc: 19.3, cement: 371, sand: 698, gravel: 1047, water: 215 } per m³
materials(0.945, mix, 50, 5) // 50 kg bags, 5% waste
// { volume: 0.99225, cementKg: 368.12, bags: 8, sandM3: 0.4947, gravelM3: 0.7695, waterL: 213.33 } (rounded)
```

Shapes: `kolom` (column) and `balok` (beam) take a section in cm and a length in m; `plat` (slab) and `footplat` (pad footing) take metres and a thickness in cm; `silinder` (bored pile) takes a diameter in cm and a depth in m as the third number. Mixes come from the Indonesian standard SNI 7394:2008. A shopping estimate, not a structural design. The element keeps its inputs in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
