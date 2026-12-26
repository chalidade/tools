# @chalidade/absen-dan-upah-tukang

Attendance and pay for a building crew on any website: one `<script>` tag, one element. Tap full or half days, add overtime and cash advances, and get a pay sheet to save as Excel or print. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Crew Attendance & Pay](https://lab.covatom.com/absen-dan-upah-tukang/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/absen-dan-upah-tukang@0/dist/element.js"></script>

<crew-pay-sheet></crew-pay-sheet>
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
crew-pay-sheet {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/absen-dan-upah-tukang
```

```js
import '@chalidade/absen-dan-upah-tukang/element' // registers <crew-pay-sheet>
```

In React, `<crew-pay-sheet theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { pay, addDays, mondayOf } from '@chalidade/absen-dan-upah-tukang'

pay({
  marks: [1, 1, 0.5, 1, 0, 1],  // 1 full day, 0.5 half day, 0 absent
  overtime: [0, 2, 0, 0, 0, 1.5], // hours
  dayRate: 150000,
  overtimeRate: 20000,
  advance: 100000,
})
// { days: 4.5, overtimeHours: 3.5, gross: 745000, net: 645000 }

mondayOf(new Date(2026, 11, 27)) // '2026-12-21'
addDays('2026-12-28', 7)         // '2027-01-04'
```

The element shows pay in rupiah and keeps the crew and their attendance in the visitor's `localStorage`. "New week" clears attendance, so save the Excel file first. Overtime is a flat rate per hour, not a statutory formula.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
