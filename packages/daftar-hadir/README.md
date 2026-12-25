# @chalidade/daftar-hadir

Attendance sheets and duty rosters for any website: one `<script>` tag, one element. Paste the names or open a CSV, choose signature rows or date columns, add a logo and a signer, and download a print-ready PDF (A4, F4 or Letter) or an Excel file. The roster splits names evenly over the week, in order or at random. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Attendance Sheet](https://lab.covatom.com/daftar-hadir/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/daftar-hadir@0/dist/element.js"></script>

<attendance-sheet></attendance-sheet>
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
attendance-sheet {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/daftar-hadir
```

```js
import '@chalidade/daftar-hadir/element' // registers <attendance-sheet>
```

In React, `<attendance-sheet theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { parseNames, roster, tablePdf, tableXlsx } from '@chalidade/daftar-hadir'

const names = parseNames('Name\n1. Ana\nBen;7A\nCitra')          // ['Ana', 'Ben', 'Citra']
roster(['Ana', 'Ben', 'Citra', 'Dewi', 'Eko'], 3, false)          // [['Ana', 'Dewi'], ['Ben', 'Eko'], ['Citra']]

const table = {
  title: 'Team meeting', subtitle: '4 January 2027', paper: 'a4', landscape: false, rowHeight: 26,
  columns: [{ header: 'No', w: 3, align: 'center' }, { header: 'Name', w: 16 }, { header: 'Signature', w: 11 }],
  rows: names.map((n, i) => [String(i + 1), n, '']),
}
const pdf = await tablePdf(table)    // Blob, application/pdf
const xlsx = await tableXlsx(table)  // Blob
```

`w` is a relative column width and `rowHeight` is in points. The PDF uses Helvetica, so characters outside Western European alphabets print as `?`; the Excel file keeps them. Names and titles are kept in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
