# @chalidade/hitung-mundur

An event countdown for any website: one `<script>` tag, one element. Count down to your own dates or ready-made ones (New Year, Ramadan, Eid, Christmas), show it full screen, copy a link that opens the same event, or save it as a PNG image. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Event Countdown](https://lab.covatom.com/hitung-mundur/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/hitung-mundur@0/dist/element.js"></script>

<event-countdown></event-countdown>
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
event-countdown {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/hitung-mundur
```

```js
import '@chalidade/hitung-mundur/element' // registers <event-countdown>
```

In React, `<event-countdown theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { parseAt, remaining, nextIslamic, formatAt, shareQuery } from '@chalidade/hitung-mundur'

const now = new Date(2027, 0, 1, 12, 0)
remaining(parseAt('2027-01-03T18:30'), now)
// { past: false, ms: 196200000, days: 2, hours: 6, minutes: 30, seconds: 0 }
parseAt('2027-02-31T00:00')          // null: no such date

formatAt(nextIslamic(10, 1, now))    // '2027-03-09T00:00', Eid al-Fitr
shareQuery({ name: 'Launch day', at: '2027-03-01T09:00' })
// 'n=Launch+day&at=2027-03-01T09%3A00'
```

The element opens an event from the page's own address (`?n=<name>&at=<YYYY-MM-DDTHH:mm>`), which is what its Copy link button makes. Times are local. Islamic dates use the Umm al-Qura calendar; official dates can differ by a day. Events are kept in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
