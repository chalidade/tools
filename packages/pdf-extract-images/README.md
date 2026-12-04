# @chalidade/pdf-extract-images

A PDF image extractor for any website: one `<script>` tag, one element. Pull out the pictures embedded in a PDF at their original resolution, as JPG or PNG, and save them one by one or all at once as a ZIP. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Extract Images from PDF](https://lab.covatom.com/pdf-extract-images/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/pdf-extract-images@0/dist/element.js"></script>

<pdf-extract-images></pdf-extract-images>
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
pdf-extract-images {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/pdf-extract-images
```

```js
import '@chalidade/pdf-extract-images/element' // registers <pdf-extract-images>
```

In React, `<pdf-extract-images theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { extractImages, imageFileName } from '@chalidade/pdf-extract-images'

const { images, skipped } = await extractImages(pdfFile, (done, total) => {})
images.map((im) => [im.page, im.width, im.height, im.ext]) // [[1, 40, 30, 'png']]
imageFileName('report', images[0], 0) // 'report-p1-1.png'
```

JPEG images are saved as they are, without re-encoding; other images are decoded and saved as PNG (with their soft mask as transparency). `skipped` counts images in formats it cannot decode (JPEG 2000, JBIG2, CCITT fax, stencil masks, special colour spaces). It needs a browser (it encodes PNGs with a canvas).

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
