# @chalidade/image-to-dng

A JPG to DNG converter for any website: one `<script>` tag, one element. Drop JPG, PNG, WebP or HEIC photos and get DNG files that Lightroom, Camera Raw, Capture One and other RAW editors open, ready for a preset workflow. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Image to DNG](https://lab.covatom.com/image-to-dng/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/image-to-dng@0/dist/element.js"></script>

<image-to-dng></image-to-dng>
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
image-to-dng {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/image-to-dng
```

```js
import '@chalidade/image-to-dng/element' // registers <image-to-dng>
```

In React, `<image-to-dng theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { imageToDng, encodeDng } from '@chalidade/image-to-dng'

const { blob, width, height } = await imageToDng(photoFile, (done) => console.log(Math.round(done * 100) + '%'))
// blob.type === 'image/x-adobe-dng'

// Or from pixels you already have (runs in Node too):
const dng = encodeDng({ rgba, width: 300, height: 200, date: new Date() })
```

The DNG holds 16-bit linear sRGB in lossless-JPEG tiles plus a small preview, with a colour matrix for D65 and a neutral white balance, so editors show the picture as it was. It cannot add detail a JPG never had: it makes a JPG editable in a RAW workflow. `imageToDng` decodes in the browser (HEIC through libheif) and encodes in an inline worker; `encodeDng` is plain JavaScript.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
