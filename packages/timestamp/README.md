# @chalidade/timestamp

A Unix timestamp converter for any website: one `<script>` tag, one element. Paste seconds, milliseconds, microseconds or nanoseconds (the digit count decides) or any date text, and see it in WIB, WITA, WIT, UTC and the visitor's own zone; or pick a date and time in a zone and get its timestamp. A live clock shows the current one. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Unix Timestamp Converter](https://lab.covatom.com/timestamp/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/timestamp@0/dist/element.js"></script>

<unix-timestamp></unix-timestamp>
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
unix-timestamp {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/timestamp
```

```js
import '@chalidade/timestamp/element' // registers <unix-timestamp>
```

In React, `<unix-timestamp theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { parseInput, inZone, relative, fromWallClock, wallClock } from '@chalidade/timestamp'

const p = parseInput('1700000000') // { date: 2023-11-14T22:13:20.000Z, unit: 'seconds' }
inZone(p.date, 'Asia/Jakarta') // "Wednesday, November 15, 2023 at 05:13:20"
relative(p.date, Date.now()) // "3 years ago"

fromWallClock('2026-12-02T07:00:00', 'Asia/Jakarta') // 2026-12-02T00:00:00.000Z
wallClock(new Date('2026-12-02T00:00:00Z'), 'Asia/Jayapura') // "2026-12-02T09:00:00"
```

`parseInput` returns `null` for text it does not recognise. Text and units follow the UI language (`lang` attribute, or English by default in Node).

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
