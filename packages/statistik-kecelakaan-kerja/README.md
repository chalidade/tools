# @chalidade/statistik-kecelakaan-kerja

A workplace injury rate calculator for any website: one `<script>` tag, one element. Hours worked and case counts give the frequency rate (LTIFR), severity rate, average days charged, TRIR, TRIFR and AIFR. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Injury Rate Calculator](https://lab.covatom.com/statistik-kecelakaan-kerja/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/statistik-kecelakaan-kerja@0/dist/element.js"></script>

<injury-rate-calculator></injury-rate-calculator>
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
injury-rate-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/statistik-kecelakaan-kerja
```

```js
import '@chalidade/statistik-kecelakaan-kerja/element' // registers <injury-rate-calculator>
```

In React, `<injury-rate-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { rates } from '@chalidade/statistik-kecelakaan-kerja'

// Hours, lost-time, first aid, restricted work, medical treatment, fatalities, days lost
rates(600000, 2, 12, 1, 4, 0, 37)
// { fr: 3.33, sr: 61.67, asr: 18.5, trir: 2.33, trifr: 11.67, aifr: 31.67,
//   recordable: 7, charged: 37 } (rounded)

rates(1000000, 0, 0, 0, 0, 1, 0).sr // 6000: a fatality is charged 6,000 days
rates(0, 0, 0, 0, 0, 0, 0)          // null: needs hours
```

`fr`, `sr`, `trifr` and `aifr` are per million hours, `trir` per 200,000 hours (OSHA). `days` leaves out fatalities, which are charged automatically. Nothing is stored.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
