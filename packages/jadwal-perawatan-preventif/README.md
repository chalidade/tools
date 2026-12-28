# @chalidade/jadwal-perawatan-preventif

A preventive maintenance schedule for any website: one `<script>` tag, one element. List machines, tasks and intervals to see due dates, what is overdue and a 12-month calendar, and save it to Excel. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Preventive Maintenance Schedule](https://lab.covatom.com/jadwal-perawatan-preventif/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/jadwal-perawatan-preventif@0/dist/element.js"></script>

<maintenance-schedule></maintenance-schedule>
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
maintenance-schedule {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/jadwal-perawatan-preventif
```

```js
import '@chalidade/jadwal-perawatan-preventif/element' // registers <maintenance-schedule>
```

In React, `<maintenance-schedule theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { nextDue, dueInMonth, iso } from '@chalidade/jadwal-perawatan-preventif'

// Last done, every, 'day' | 'week' | 'month'
iso(nextDue('2026-12-28', 2, 'week'))  // '2027-01-11'
iso(nextDue('2027-01-31', 1, 'month')) // '2027-02-28': cut to the month's length
nextDue('', 1, 'day')                  // null

// Does the repeating task fall in the month starting on this date?
dueInMonth('2026-12-28', 3, 'month', new Date(2027, 2, 1)) // true: March 2027
dueInMonth('2026-12-28', 3, 'month', new Date(2027, 1, 1)) // false
```

`nextDue` returns a local `Date`. The element does not send reminders; it keeps the schedule in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
