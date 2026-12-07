# @chalidade/scan

A document scanner for any website: one `<script>` tag, one element. Take a photo of a page with the phone camera or pick one from the gallery: the corners are found for you and can be dragged, the page is straightened, made crisp (colour, grey or black-and-white) and several pages are saved as one PDF. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Document Scanner](https://lab.covatom.com/scan/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/scan@0/dist/element.js"></script>

<document-scanner></document-scanner>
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
document-scanner {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/scan
```

```js
import '@chalidade/scan/element' // registers <document-scanner>
```

In React, `<document-scanner theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { detectDocument, defaultQuad, outputSize, warpQuad, applyScanMode } from '@chalidade/scan'

// `src` is { data, width, height } RGBA, e.g. from getImageData
const corners = detectDocument(src) ?? defaultQuad(src.width, src.height)
const { width, height } = outputSize(corners, 2000)
const page = warpQuad(src, corners, width, height)
applyScanMode(page, 'bw') // in place: 'color', 'gray' or 'bw'
// a 200×150 test picture with a light page from (40,20) to (170,30), (160,130), (30,120):
// detectDocument → [{ x: 41.5, y: 21.5 }, { x: 168.5, y: 30.5 }, { x: 160.5, y: 128.5 }, { x: 31.5, y: 119.5 }]
```

The geometry (`homography`, `warpQuad`, `detectDocument`, `applyScanMode`) is pure JavaScript on RGBA pixels, with no canvas, so it also runs in Node and in workers. Corners are in the order top-left, top-right, bottom-right, bottom-left. The element saves PDFs with pdf-lib.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
