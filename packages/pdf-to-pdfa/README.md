# @chalidade/pdf-to-pdfa

A PDF to PDF/A converter for any website: one `<script>` tag, one element. Turn a PDF into PDF/A-2b, the archival format that e-filing, e-procurement and archive systems ask for. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [PDF to PDF/A](https://lab.covatom.com/pdf-to-pdfa/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/pdf-to-pdfa@0/dist/element.js"></script>

<pdf-to-pdfa></pdf-to-pdfa>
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
pdf-to-pdfa {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/pdf-to-pdfa
```

```js
import '@chalidade/pdf-to-pdfa/element' // registers <pdf-to-pdfa>
```

In React, `<pdf-to-pdfa theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { toPdfA } from '@chalidade/pdf-to-pdfa'

const { blob, made, problems } = await toPdfA(pdfFile, 'auto', (stage) => console.log(stage))
// made: 'vector' (text kept) or 'image' (pages rendered)
// problems: why the text could not be kept, e.g. ['Helvetica'] (a font that is not embedded) or ['CMYK']
```

In `auto` mode the text is kept when every font is embedded and no DeviceCMYK colour is used: the tool adds the XMP metadata, an sRGB output intent and a file ID, and removes what PDF/A forbids (JavaScript and other actions, embedded files, XFA). Otherwise, or with mode `image`, each page is rendered to an image, which is always conformant but no longer has selectable text. Output checked with veraPDF (PDF/A-2B profile). Vector mode also runs in Node; image mode needs a browser.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
