# @chalidade/pdf-grayscale

A PDF grayscale converter for any website: one `<script>` tag, one element. Turn a colour PDF into grayscale or pure black and white, with an option to whiten a tinted paper background, so it prints cheaper and cleaner. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [PDF Grayscale](https://lab.covatom.com/pdf-grayscale/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/pdf-grayscale@0/dist/element.js"></script>

<pdf-grayscale></pdf-grayscale>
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
pdf-grayscale {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/pdf-grayscale
```

```js
import '@chalidade/pdf-grayscale/element' // registers <pdf-grayscale>
```

In React, `<pdf-grayscale theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { grayscalePdf, convertPixels } from '@chalidade/pdf-grayscale'

const blob = await grayscalePdf(pdfFile, { mode: 'gray', threshold: 128, whiteBg: true }, 150, (done, total) => {})

// the pixel step on its own (RGBA, in place)
const px = new Uint8ClampedArray([200, 30, 30, 255])
convertPixels(px, { mode: 'bw', threshold: 128, whiteBg: false }) // px → [0, 0, 0, 255]
```

`mode` is `gray` or `bw` (black and white at `threshold`, 0–255). `whiteBg` pushes near-white to white in gray mode. Pages are rendered at the DPI you pass (`DPI_VALUES`: 100, 150, 200) and rebuilt as images, so text is no longer selectable. Pass `{ cancelled: true }` through the last argument to stop. `grayscalePdf` needs a browser.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
