# @chalidade/arw-to-jpg

A camera RAW to JPG converter for any website: one `<script>` tag, one element. Drop Sony ARW, Canon CR2/CR3, Nikon NEF, Fujifilm RAF, Olympus ORF, Panasonic RW2, DNG and other RAW photos, choose full or half size and the JPG quality, and save them one by one or as a ZIP. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [RAW to JPG](https://lab.covatom.com/arw-to-jpg/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/arw-to-jpg@0/dist/element.js"></script>

<raw-to-jpg></raw-to-jpg>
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
raw-to-jpg {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/arw-to-jpg
```

```js
import '@chalidade/arw-to-jpg/element' // registers <raw-to-jpg>
```

In React, `<raw-to-jpg theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { decodeRaw, embeddedJpeg, isRaw, canDecodeFully, NotRawError } from '@chalidade/arw-to-jpg'

isRaw(file) // true for DSC01234.ARW
canDecodeFully() // can this page run LibRaw's wasm threads?

const out = await decodeRaw(file, { half: true })
if (out.kind === 'pixels') ctx.putImageData(out.image, 0, 0) // developed by LibRaw
else img.src = URL.createObjectURL(out.blob) // the camera's embedded JPG preview

embeddedJpeg(new Uint8Array(await file.arrayBuffer())) // largest JPG inside the RAW, or undefined
```

Developing uses LibRaw compiled to WebAssembly (`libraw-wasm`), which runs in its own worker with wasm threads. A browser only starts that worker from the page's own origin and only where shared wasm memory is allowed, so for full decoding serve `dist/` from your own site (as the WordPress plugin does). Loaded from a CDN, or where threads are unavailable, `decodeRaw` falls back to the full-size JPG preview every RAW file carries. `isRaw` and `embeddedJpeg` also run in Node.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
