# @chalidade/fill-pdf

A PDF form filler for any website: one `<script>` tag, one element. Open a PDF with form fields and type into its text fields, tick its checkboxes, pick from its dropdowns, radio buttons and lists, then save it, still editable or flattened into the page. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Fill PDF Form](https://lab.covatom.com/fill-pdf/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/fill-pdf@0/dist/element.js"></script>

<fill-pdf></fill-pdf>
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
fill-pdf {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/fill-pdf
```

```js
import '@chalidade/fill-pdf/element' // registers <fill-pdf>
```

In React, `<fill-pdf theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { readForm, fillForm, changed } from '@chalidade/fill-pdf'

const info = await readForm(pdfFile)
info.fields.map((f) => [f.name, f.kind, f.options])
// [['name', 'text', []], ['agree', 'check', []], ['city', 'choice', ['Jakarta', 'Malang', 'Surabaya']]]

const values = { name: 'Budi Santoso', agree: true, city: 'Malang' }
changed(info.fields, values).length // 3
const { blob, failed } = await fillForm(pdfFile, info, values, false) // true = flatten
// failed: [] (names of fields that could not take their value)
```

It fills AcroForm fields, the standard kind. A file that also carries an XFA form (Adobe LiveCycle) has `xfa: true`; its XFA part is removed when you fill it so the AcroForm values show. A PDF without fields has an empty `fields` list: use [@chalidade/edit-pdf](https://www.npmjs.com/package/@chalidade/edit-pdf) to type on it instead. Runs in the browser and in Node.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
