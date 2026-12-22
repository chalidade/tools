# @chalidade/mesh-gradient

A mesh gradient and pattern generator for any website: one `<script>` tag, one element. Drag color points on the canvas, blend them in CIELAB with adjustable sharpness and grain, and download a PNG or copy the CSS; or make a repeating SVG pattern (dots, lines, grid, waves, zigzag, triangles, checker) as CSS or SVG. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Mesh Gradient & Pattern Generator](https://lab.covatom.com/mesh-gradient/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/mesh-gradient@0/dist/element.js"></script>

<mesh-gradient-generator></mesh-gradient-generator>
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
mesh-gradient-generator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/mesh-gradient
```

```js
import '@chalidade/mesh-gradient/element' // registers <mesh-gradient-generator>
```

In React, `<mesh-gradient-generator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { meshCss, drawMesh, patternCss, patternSvg } from '@chalidade/mesh-gradient'

const points = [{ x: 0.2, y: 0.3, color: '#ff0066' }, { x: 0.8, y: 0.7, color: '#00ccff' }]
meshCss(points)
// 'background-color: #ff0066;\nbackground-image:\n  radial-gradient(at 80% 70%, #00ccff 0px, transparent 55%);'

drawMesh(canvas.getContext('2d'), 1920, 1080, { points, grain: 20, sharpness: 2 })

const dots = { kind: 'dots', fg: '#111', bg: '#fff', size: 20, weight: 3 }
patternCss(dots)            // 'background-color: #fff;\nbackground-image: url("data:image/svg+xml,…")'
patternSvg(dots, 800, 600)  // '<svg …>' filled with the tile
```

Point positions are 0–1 of the width and height. `meshCss` is a CSS approximation with stacked radial gradients; `drawMesh` paints the real CIELAB blend (inverse distance weighting) that the PNG export uses. `randomColors(n)` and `randomPoints(n)` are the shuffle the element's dice button uses.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
