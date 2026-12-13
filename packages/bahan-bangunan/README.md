# @chalidade/bahan-bangunan

A building materials estimator for any website: one `<script>` tag, one element. Enter a room's size and get how many tiles and boxes, tile cement and sand, litres and cans of wall paint, red bricks or AAC blocks with their mortar, and the cement and sand for plastering, with a waste reserve on top. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Building Materials Calculator](https://lab.covatom.com/bahan-bangunan/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/bahan-bangunan@0/dist/element.js"></script>

<building-materials-calculator></building-materials-calculator>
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
building-materials-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/bahan-bangunan
```

```js
import '@chalidade/bahan-bangunan/element' // registers <building-materials-calculator>
```

In React, `<building-materials-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { floorArea, wallArea, tiles, paint, wall, plaster } from '@chalidade/bahan-bangunan'

const room = { length: 4, width: 3, height: 3, openings: 3 } // metres; openings = m² of doors and windows
floorArea(room) // 12
wallArea(room)  // 39

tiles(12, 60, 60, 4, 10, 25)   // { area: 12, tiles: 37, boxes: 10, cementBags: 6, sandM3: 0.594 }
paint(39, 2, undefined, 5, 10) // { area: 39, litres: 8.58, cans: 2 }
wall(39, 'hebel', 10, 40)      // { area: 39, blocks: 358, cementBags: 0, sandM3: 0, mortarBags: 4 }
plaster(39, true, 10, 40)      // { area: 39, cementBags: 11, sandM3: 1.0296 }
```

Arguments after the area: `tiles(area, sideCm, side2Cm, perBox, reservePct, cementBagKg)`, `paint(area, coats, m2PerLitre, canLitres, reservePct)`, `wall(area, 'bata' | 'hebel', reservePct, cementBagKg, mortarBagKg?)`, `plaster(area, skimCoat, reservePct, cementBagKg)`. The per-m² figures (`BRICK`, `AAC`, `PLASTER`, `SKIM`, `TILE_BED`, `PAINT_M2_PER_L`) follow common Indonesian practice (`DATA_AS_OF`); they are estimates, so buy a little extra.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
