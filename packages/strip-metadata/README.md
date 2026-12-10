# @chalidade/strip-metadata

A document metadata remover for any website: one `<script>` tag, one element. Drop a PDF, Word, Excel or PowerPoint file to see what it says about you (author, last editor, company, software, dates, custom properties, a thumbnail) and save a clean copy, with a warning when comments or tracked changes are still inside. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Strip Metadata](https://lab.covatom.com/strip-metadata/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/strip-metadata@0/dist/element.js"></script>

<strip-metadata></strip-metadata>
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
strip-metadata {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/strip-metadata
```

```js
import '@chalidade/strip-metadata/element' // registers <strip-metadata>
```

In React, `<strip-metadata theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { kindOf, inspect, strip } from '@chalidade/strip-metadata'

kindOf(file) // 'pdf' | 'docx' | 'xlsx' | 'pptx', or null for anything else

const before = await inspect(file)
before.fields.map((f) => [f.label[1], f.value])
// [['Author', 'Jane Doe'], ['Last modified by', 'Bob'], ['Title', 'Q3 plan'],
//  ['Company', 'Acme'], ['Software', 'Microsoft Office Word'], ['Custom properties', '1']]
before.notes // ['changes']: tracked changes are still in the text

const clean = await strip(file) // Blob, same format
;(await inspect(new File([clean], file.name))).fields // []
```

For Office files the `docProps` parts are emptied (core and app properties) and the custom properties and thumbnail are removed; the document's content is not touched, so comments and tracked changes stay (reported in `notes`). For PDFs the Info dictionary and the XMP metadata stream go. Each field's `label` is `[Indonesian, English]`. Password-protected PDFs are refused; PDFs with only print/copy restrictions are decrypted with qpdf first. Runs in the browser and in Node 20+.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
