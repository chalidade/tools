# @chalidade/palet-warna

A color palette extractor for any website: one `<script>` tag, one element. Drop a photo and get its dominant colors (k-means in CIELAB, in a worker) with the share of each, lock colors you want to keep, and copy them as CSS variables, a Tailwind config or JSON, or download an Adobe ASE swatch file. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Color Palette from Image](https://lab.covatom.com/palet-warna/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/palet-warna@0/dist/element.js"></script>

<image-color-palette></image-color-palette>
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
image-color-palette {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/palet-warna
```

```js
import '@chalidade/palet-warna/element' // registers <image-color-palette>
```

In React, `<image-color-palette theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { kmeansPalette, toCss, toTailwind, toAse } from '@chalidade/palet-warna'

// RGBA pixels, e.g. from canvas getImageData().data
const swatches = kmeansPalette(pixels, 5)
// [{ rgb: { r: 220, g: 30, b: 30 }, share: 0.7 }, { rgb: { r: 20, g: 40, b: 200 }, share: 0.3 }, …]

const colors = swatches.map((s) => s.rgb)
toCss(colors)     // ':root {\n  --color-1: #dc1e1e;\n  --color-2: #1428c8;\n}\n'
toTailwind(colors)
toAse(colors)     // Blob, application/octet-stream (Adobe Swatch Exchange 1.0)
```

`kmeansPalette(data, k, seed, fixed)` is deterministic for a given `seed`; colors in `fixed` stay as centres, so the free ones settle around them. Fixed colors come first, in the order given. `rgbToLab`/`labToRgb` are the CIELAB conversions it uses, and `parseColor` reads HEX, `rgb()`, `hsl()` or `oklch()` text.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
