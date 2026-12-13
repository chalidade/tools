# @chalidade/kalender-cetak

A printable calendar maker for any website: one `<script>` tag, one element. Make a year or month-per-page calendar as a vector PDF (A4 or A3, portrait or landscape) with Indonesian holidays in red, optional Hijri and Javanese pasaran dates, weeks starting on Monday or Sunday, and your own photo or logo in the header. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Printable Calendar Maker](https://lab.covatom.com/kalender-cetak/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kalender-cetak@0/dist/element.js"></script>

<printable-calendar></printable-calendar>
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
printable-calendar {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/kalender-cetak
```

```js
import '@chalidade/kalender-cetak/element' // registers <printable-calendar>
```

In React, `<printable-calendar theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { buildCalendarPdf, monthCells, monthGrid, isRed, SUPPORTED_YEARS } from '@chalidade/kalender-cetak'

SUPPORTED_YEARS // [2025, 2026, 2027]
const march = monthCells(2027, 3, { hijri: true, pasaran: true })
march[9] // { day: 10, iso: '2027-03-10', weekday: 3, holiday: 'Idul Fitri 1448 H', cuti: false, hijri: 2, pasaran: 'Legi' }
march.filter(isRed).length // Sundays plus holidays
monthGrid(march, true).length // 5 week rows, Monday first

const pdf = await buildCalendarPdf({ year: 2027, scope: 'year', size: 'a4', landscape: true, mondayFirst: true, extras: { hijri: true, pasaran: false }, title: '2027', lang: 'en' })
// Blob, application/pdf (one page for scope 'year', twelve for 'months')
```

Months are 1–12. `header` takes a JPEG data URL plus its pixel size for the photo above the grid. jsPDF is loaded only when a PDF is built. `buildCalendarPdf` also runs in Node (no DOM needed without `header`).

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
