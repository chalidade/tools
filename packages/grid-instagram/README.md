# @chalidade/grid-instagram

An Instagram grid splitter for any website: one `<script>` tag, one element. Drop one photo and split it into a 3×1, 3×2 or 3×3 profile grid or a seamless carousel, in 1:1, 4:5 or 3:4 tiles of 1080 px, move the crop, and save each tile or a ZIP, numbered in the order to post them. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Split Photo for Grid & Carousel](https://lab.covatom.com/grid-instagram/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/grid-instagram@0/dist/element.js"></script>

<instagram-grid></instagram-grid>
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
instagram-grid {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/grid-instagram
```

```js
import '@chalidade/grid-instagram/element' // registers <instagram-grid>
```

In React, `<instagram-grid theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { planTiles, tileName } from '@chalidade/grid-instagram'

const plan = planTiles(4000, 3000, 'grid', 3, 3, '1:1')
plan.crop // { sx: 500, sy: 0, sw: 3000, sh: 3000 }
plan.tiles[0] // { index: 0, col: 0, row: 0, sx: 500, sy: 0, sw: 1000, sh: 1000, w: 1080, h: 1080, order: 9 }
plan.tiles.map((t) => t.order) // [9, 8, 7, 6, 5, 4, 3, 2, 1]
tileName('photo', plan.tiles[0], 9, 'jpg') // 'photo-9.jpg'

planTiles(4000, 3000, 'carousel', 3, 1, '4:5').tiles.map((t) => [t.w, t.h, t.order])
// [[1080, 1350, 1], [1080, 1350, 2], [1080, 1350, 3]]

// cut a tile
for (const t of plan.tiles) ctx.drawImage(photo, t.sx, t.sy, t.sw, t.sh, 0, 0, t.w, t.h)
```

A grid is posted last tile first (`order` 1 is the bottom-right one), so the profile ends up in order; a carousel goes left to right. The last two arguments move the crop (0–1 per axis, 0.5 = centred). Pure functions: they run in Node too.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
