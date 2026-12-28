# @chalidade/denah-sederhana

A floor plan maker for any website: one `<script>` tag, one element. Drag on a grid to draw rooms, see their sizes and areas, and save a PNG or an A4 PDF at a true standard scale such as 1:100. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Simple Floor Plan Maker](https://lab.covatom.com/denah-sederhana/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/denah-sederhana@0/dist/element.js"></script>

<floor-plan-maker></floor-plan-maker>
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
floor-plan-maker {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/denah-sederhana
```

```js
import '@chalidade/denah-sederhana/element' // registers <floor-plan-maker>
```

In React, `<floor-plan-maker theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { area, snap, planSvg } from '@chalidade/denah-sederhana'

// Metres, from the top left corner of the plot
const plan = {
  title: 'Studio', width: 6, height: 4, grid: 0.5, wall: 0.15,
  rooms: [
    { id: 'a', name: 'Living room', x: 0, y: 0, w: 4, h: 4 },
    { id: 'b', name: 'Bath', x: 4, y: 0, w: 2, h: 2 },
  ],
}
area(plan.rooms[0]) // 16
snap(2.63, 0.5)     // 2.5
const { svg, W, H } = planSvg(plan, 60, { area: 'Room area', scaleNote: 'sketch' })
// W: 504, H: 438 pixels at 60 px per metre; svg: '<svg xmlns="http://www.w3.org/2000/svg" …'
```

`planPdf(plan, { area: 'Room area' })` returns the scaled A4 landscape PDF as a `Blob`; it needs a browser (it draws on a canvas), `planSvg` does not. Rooms are rectangles; there are no doors or windows. For sketches, not construction or permit drawings. The element keeps the plan in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
