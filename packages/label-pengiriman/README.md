# @chalidade/label-pengiriman

A shipping label maker for any website: one `<script>` tag, one element. Type the sender once, add recipients by hand or paste rows straight from Excel or a CSV (name, phone, address, tracking number, contents), and get a print-ready PDF: one label per A6 page, a 100 × 150 mm thermal label, or 6 to 24 labels on an A4 sticker sheet. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Shipping Label Maker](https://lab.covatom.com/label-pengiriman/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/label-pengiriman@0/dist/element.js"></script>

<shipping-label></shipping-label>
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
shipping-label {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/label-pengiriman
```

```js
import '@chalidade/label-pengiriman/element' // registers <shipping-label>
```

In React, `<shipping-label theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { parseRecipients, buildLabels, LAYOUTS } from '@chalidade/label-pengiriman'

const people = parseRecipients('Nama\tHP\tAlamat\nAni\t0812\tJl. Mawar 1, Bandung\tJP123\tBaju\nBudi\t0813\tJl. Melati 2')
// [{ id: 1, name: 'Ani', phone: '0812', address: 'Jl. Mawar 1, Bandung', resi: 'JP123', contents: 'Baju' },
//  { id: 2, name: 'Budi', phone: '0813', address: 'Jl. Melati 2', resi: '', contents: '' }]

LAYOUTS.map((l) => l.id) // ['a6', 'thermal', 'a4-2x3', 'a4-2x4', 'a4-2x5', 'a4-3x8']
const pdf = await buildLabels({ name: 'Toko A', phone: '0811', address: 'Jakarta' }, people, LAYOUTS[0])
// a Blob, application/pdf
```

`parseRecipients` takes tab-, comma- or semicolon-separated text and skips a header row and empty rows. `labelSize(layout)` gives one label's size in mm; `paginate(items, layout)` splits a list into pages. The PDF uses the standard Helvetica font, so text outside Latin-1 is not drawn.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
