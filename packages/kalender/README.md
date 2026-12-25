# @chalidade/kalender

An Indonesian public holiday calendar for any website: one `<script>` tag, one element. A year calendar with national holidays and collective leave (cuti bersama) from the joint ministerial decree, a list view, long weekends and the bridge days worth taking off, and a print button. **Everything runs in the visitor's browser** and stays there, unless the visitor turns on sync between their own devices: then the data goes, encrypted on the device first, through the relay that lab.covatom.com runs. Nothing is sent before that.

This is the [Indonesian Holiday Calendar](https://lab.covatom.com/kalender/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kalender@0/dist/element.js"></script>

<holiday-calendar></holiday-calendar>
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
holiday-calendar {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/kalender
```

```js
import '@chalidade/kalender/element' // registers <holiday-calendar>
```

In React, `<holiday-calendar theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { YEARS, daysOff, longWeekends, bridgeDays, longDate } from '@chalidade/kalender'

YEARS // [2025, 2026, 2027]
daysOff(2027).length // 26 holidays and leave days
longWeekends(2027, true)[0] // { from: '2027-01-01', to: '2027-01-03', days: 3, names: ['Tahun Baru Masehi'] }
bridgeDays(2027, true).length // 5 working days that join two stretches off
longDate('2027-01-01', true) // 'Friday, 1 January'
```

Dates are ISO strings (`YYYY-MM-DD`). Holiday names are the decree's Indonesian names; `holidayName(name, true)` gives the English one. `holidayListText`, `longWeekendText` and `bridgeText` return plain-text lists. Holiday data is updated with each package release when a new decree is out.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
