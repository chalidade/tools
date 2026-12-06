# @chalidade/compress-office

A Word, PowerPoint and Excel compressor for any website: one `<script>` tag, one element. Drop a DOCX, PPTX or XLSX (or ODT, ODP, ODS) and get the same file back, smaller: the pictures inside are scaled down and re-encoded, while the text and layout stay exactly as they were. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Compress Word, PowerPoint & Excel](https://lab.covatom.com/compress-office/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/compress-office@0/dist/element.js"></script>

<compress-office></compress-office>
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
compress-office {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/compress-office
```

```js
import '@chalidade/compress-office/element' // registers <compress-office>
```

In React, `<compress-office theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { compressOffice, LEVELS, OFFICE_ACCEPT, NotOfficeError } from '@chalidade/compress-office'

LEVELS.medium // { maxSide: 1600, quality: 0.75, colors: 256 }

const { blob, before, after, pictures } = await compressOffice(file, 'medium', (stage) => console.log(stage))
// a 30 KB DOCX with no pictures: before 30365, after 432, pictures { found: 0, shrunk: 0 }
```

Each picture keeps its name and format, so nothing else in the file has to change; a picture is only replaced when it got smaller. JPEGs are re-encoded, PNGs reduced to a palette with UPNG.js (transparency kept). The rest is re-zipped at the highest DEFLATE level. A file that is not an Office/OpenDocument ZIP throws `NotOfficeError`. Pictures are re-encoded with a canvas, so they need a browser; files without pictures also work in Node. Use `OFFICE_ACCEPT` as a file input's `accept`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
