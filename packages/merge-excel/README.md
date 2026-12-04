# @chalidade/merge-excel

A tool to merge and split spreadsheets for any website: one `<script>` tag, one element. Drop several Excel (XLSX) or CSV files and stack every sheet into one table, with columns matched by their titles and an optional column saying where each row came from; or split one table into sheets or separate files by the values of a column. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Merge & Split Excel/CSV](https://lab.covatom.com/merge-excel/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/merge-excel@0/dist/element.js"></script>

<merge-excel></merge-excel>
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
merge-excel {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/merge-excel
```

```js
import '@chalidade/merge-excel/element' // registers <merge-excel>
```

In React, `<merge-excel theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { parseCsv, toTable, mergeTables, splitByColumn, buildWorkbook, readFile } from '@chalidade/merge-excel'

const a = toTable('a.csv', parseCsv('Name,City\nAni,Bandung\nBudi,Jakarta'))
const b = toTable('b.csv', parseCsv('city,name,Age\nSurabaya,Cici,30'))
const m = mergeTables([a, b], { byTitle: true, sourceColumn: 'File' })
// { headers: ['File', 'Name', 'City', 'Age'],
//   rows: [['a.csv', 'Ani', 'Bandung', null], ['a.csv', 'Budi', 'Jakarta', null], ['b.csv', 'Cici', 'Surabaya', '30']] }

splitByColumn({ name: 'all', ...m }, 2).map((g) => g.value) // ['Bandung', 'Jakarta', 'Surabaya']

const xlsx = await buildWorkbook([{ name: 'All', ...m }]) // Blob, .xlsx
await readFile(new File([xlsx], 'all.xlsx')) // [{ name: 'all', headers: [...], rows: [...] }], one per sheet
```

`readFile` reads .xlsx and .csv (`UnreadableFileError` for anything else or a broken file) and returns one `Table` per sheet. `buildCsv` writes one sheet as CSV with a BOM (so Excel shows accents right); `buildZip(sheets, 'xlsx' | 'csv')` puts one file per sheet in a ZIP. Old .xls files are not supported.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
