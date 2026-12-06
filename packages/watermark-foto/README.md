# @chalidade/watermark-foto

A bulk photo watermarker for any website: one `<script>` tag, one element. Drop dozens of photos, put your text or logo in a corner, the centre or repeated across the photo, pick the opacity, size and output size, then save them one by one or as a ZIP. Metadata (GPS, camera) is left out of the result. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Bulk Photo Watermark](https://lab.covatom.com/watermark-foto/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/watermark-foto@0/dist/element.js"></script>

<photo-watermark></photo-watermark>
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
photo-watermark {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/watermark-foto
```

```js
import '@chalidade/watermark-foto/element' // registers <photo-watermark>
```

In React, `<photo-watermark theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { processPhoto, loadLogo, placeMarks, fitSize } from '@chalidade/watermark-foto'

const mark = { kind: 'text', text: '© Toko Budi', color: 'white', size: 30, opacity: 70, position: 'br', margin: 3, spacing: 50, angle: -30 }
const blob = await processPhoto(photoFile, { mark, maxSide: 800, format: 'auto', quality: 0.9 }, null)
// a 1200×800 JPEG → an 800×533 image/jpeg

// with a logo instead of text
const logo = await loadLogo(logoFile)
const marked = await processPhoto(photoFile, { mark: { ...mark, kind: 'logo' }, maxSide: 0, format: 'png', quality: 0.92 }, logo)
logo.close()

// the layout on its own
fitSize(4000, 3000, 2048) // { w: 2048, h: 1536 }
placeMarks(1000, 800, 200, 50, { position: 'br', margin: 3, spacing: 50, angle: -30 }) // [{ x: 876, y: 751, angle: 0 }]
placeMarks(1000, 800, 200, 50, { position: 'tile', margin: 3, spacing: 50, angle: -30 }).length // 51
```

`position` is one of `tl tc tr ml mc mr bl bc br` (`POSITIONS`) or `tile` for a repeated pattern turned by `angle` degrees. `size` is the width of one mark as % of the photo's width, `opacity` 0–100, `margin` % of the shorter side. `maxSide: 0` keeps the original size. `format: 'auto'` keeps PNG as PNG and makes everything else JPEG. `processPhoto` uses `OffscreenCanvas`, so it also runs inside a Web Worker (the element processes the batch in one); `renderMarked(ctx, photo, W, H, mark, logo)` draws onto a canvas you already have. Browser only.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
