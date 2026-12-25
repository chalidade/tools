# @chalidade/imsakiyah

A Ramadan timetable for any website: one `<script>` tag, one element. Imsak and the prayer times for every day of the month, for 48 Indonesian cities or the visitor's own location, with a heading for your mosque, to print on one page or save as an image. **Everything runs in the visitor's browser**; nothing is sent anywhere. The location, when the visitor allows it, stays on the device.

This is the [Ramadan Timetable](https://lab.covatom.com/imsakiyah/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/imsakiyah@0/dist/element.js"></script>

<ramadan-timetable></ramadan-timetable>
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
ramadan-timetable {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/imsakiyah
```

```js
import '@chalidade/imsakiyah/element' // registers <ramadan-timetable>
```

In React, `<ramadan-timetable theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { currentRamadan, addDaysISO, prayerTimes, clock } from '@chalidade/imsakiyah'

const ramadan = currentRamadan('2027-01-04')
// { hijri: 1448, start: '2027-02-08', days: { pemerintah: 30, muhammadiyah: 29 } }

const [y, m, d] = addDaysISO(ramadan.start, 1).split('-').map(Number) // the second day
const times = prayerTimes(y, m, d, { lat: -6.2088, lng: 106.8456, tz: 7 }) // Jakarta
clock(times.imsak)   // '04:28'
clock(times.maghrib) // '18:19'
```

The dates are Indonesia's: `pemerintah` is the government calendar, `muhammadiyah` the Muhammadiyah one, and the first day is a prediction until the government announces it, so the element lets the visitor change it. Times use the Kemenag RI method, with imsak 10 minutes before Fajr; `prayerTimes` takes another method as its last argument.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
