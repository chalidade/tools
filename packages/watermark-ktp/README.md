# @chalidade/watermark-ktp

An ID-photo watermarker for any website: one `<script>` tag, one element. Open a photo of an ID card, passport or driving licence and cover it with a repeated diagonal “only for verification of …” line with today's date, so a copy sent to one company cannot be reused anywhere else. The photo is re-saved without EXIF. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [ID Document Watermark](https://lab.covatom.com/watermark-ktp/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/watermark-ktp@0/dist/element.js"></script>

<id-watermark></id-watermark>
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
id-watermark {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/watermark-ktp
```

```js
import '@chalidade/watermark-ktp/element' // registers <id-watermark>
```

In React, `<id-watermark theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { drawIdWatermark, watermarkText, tileCenters } from '@chalidade/watermark-ktp'

const text = watermarkText('BPJS registration', '5 December 2026', 'Only for')
// 'Only for BPJS registration · 5 December 2026'

const img = await createImageBitmap(photoFile)
const canvas = document.createElement('canvas')
drawIdWatermark(canvas, { source: img, width: img.width, height: img.height }, 1, {
  text, size: 5, angle: -30, opacity: 45, spacing: 30, color: 'gray',
})
const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.92))

// where the text tiles go
tileCenters(1000, 630, 300, 40, 36, 36).length // 189
```

`size` is the font size as % of the picture's shorter side, `angle` in degrees, `opacity` and `spacing` 0–100. `color` is `gray`, `black`, `white` or `red` (`ID_MARK_COLORS`); the last three get a thin contrasting outline. `scale` resizes the picture (the element previews at up to 1200 px and saves at 1). The canvas may be an `OffscreenCanvas`. Browser only; `watermarkText` and `tileCenters` also run in Node.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
