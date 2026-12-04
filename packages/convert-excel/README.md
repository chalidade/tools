# @chalidade/convert-excel

An Excel, CSV and JSON converter for any website: one `<script>` tag, one element. Drop an .xlsx, .csv or .json file and save it as any of the other two: every sheet at once (a workbook with several sheets becomes a ZIP of CSVs or one JSON object), with a comma, semicolon or tab separator for CSV. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Excel ⇄ CSV ⇄ JSON](https://lab.covatom.com/convert-excel/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/convert-excel@0/dist/element.js"></script>

<convert-excel></convert-excel>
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
convert-excel {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/convert-excel
```

```js
import '@chalidade/convert-excel/element' // registers <convert-excel>
```

In React, `<convert-excel theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { readAny, convertTables, UnreadableFileError } from '@chalidade/convert-excel'

const tables = await readAny(new File(['Kode;Nama;Harga\n007;Kopi;15000\n'], 'menu.csv'))
// [{ name: 'menu', headers: ['Kode', 'Nama', 'Harga'], rows: [['007', 'Kopi', 15000]] }]: '007' stays text

const json = await convertTables(tables, 'json', { sep: ',', base: 'menu' })
json.name // 'menu.json'
await json.blob.text() // '[ { "Kode": "007", "Nama": "Kopi", "Harga": 15000 } ]'

const xlsx = await convertTables(tables, 'xlsx', { sep: ',', base: 'menu' }) // { blob, name: 'menu.xlsx' }
```

`readAny` reads .xlsx, .csv and .json (an array of objects, or an object of arrays for several sheets) and throws `UnreadableFileError` for anything else. `typed` turns CSV text back into numbers and booleans but keeps phone numbers and codes with leading zeros as text. `toCsv(table, sep)` and `toJsonRows(table)` give the text of a single sheet.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
