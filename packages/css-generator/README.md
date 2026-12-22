# @chalidade/css-generator

A CSS generator for any website: one `<script>` tag, one element. Build linear, radial and conic gradients, layered box-shadows, border-radius blobs, glassmorphism cards and color palettes (harmonies, shades and tints with contrast ratios) with a live preview, then copy plain CSS or Tailwind arbitrary values. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [CSS Generator](https://lab.covatom.com/css-generator/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/css-generator@0/dist/element.js"></script>

<css-generator></css-generator>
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
css-generator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/css-generator
```

```js
import '@chalidade/css-generator/element' // registers <css-generator>
```

In React, `<css-generator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { gradientCss, shadowCss, randomBlob, blobRadius, glassCss, parseColor, harmony, hex, ratio, tw } from '@chalidade/css-generator'

gradientCss('linear', 90, [{ color: '#ff0000', pos: 0 }, { color: '#0000ff', pos: 100 }])
// 'linear-gradient(90deg, #ff0000 0%, #0000ff 100%)'
shadowCss([{ x: 0, y: 4, blur: 12, spread: 0, color: '#000000', opacity: 0.25, inset: false }])
// '0px 4px 12px 0px rgba(0, 0, 0, 0.25)'
const { h, v } = randomBlob(3)
blobRadius(h, v) // '39% 61% 52% 48% / 65% 61% 35% 39%'
glassCss(10, 0.2, '#ffffff', 1) // 'background: rgba(255, 255, 255, 0.2);\nbackdrop-filter: blur(10px); …'

const blue = parseColor('#3b82f6')
harmony(blue, 'triadic').map(hex) // ['#3b82f6', '#f63b82', '#82f63b']
ratio(blue, { r: 255, g: 255, b: 255 }) // 3.68…: WCAG contrast against white
tw('box-shadow', '0 4px 12px #0003') // '[box-shadow:0_4px_12px_#0003]'
```

`harmony` kinds: `'complementary' | 'analogous' | 'triadic' | 'split' | 'tetradic' | 'mono'`. `shades(color, n)` returns `n` darker shades and lighter tints. `withAlpha(color, alpha)` turns any color `parseColor` reads into `rgba()`. `randomBlob(seed)` is deterministic, so a seed in your URL reproduces a shape.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
