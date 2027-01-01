# @chalidade/buku-prestasi-iqro-tahfidz

A Quran memorization log for any website: one `<script>` tag, one element. Record Iqro pages and memorized verses per student with a grade, see verses and juz completed and a progress chart, and print the progress book. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Iqro & Quran Memorization Log](https://lab.covatom.com/buku-prestasi-iqro-tahfidz/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/buku-prestasi-iqro-tahfidz@0/dist/element.js"></script>

<quran-progress-book></quran-progress-book>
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
quran-progress-book {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/buku-prestasi-iqro-tahfidz
```

```js
import '@chalidade/buku-prestasi-iqro-tahfidz/element' // registers <quran-progress-book>
```

In React, `<quran-progress-book theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { memorized, juzOf, SURAH_NAMES, TOTAL_AYAT } from '@chalidade/buku-prestasi-iqro-tahfidz'

// [surah, first verse, last verse]; overlaps count once.
const m = memorized([[78, 1, 40], [78, 30, 40], [112, 1, 4]])
m.count                // 44 of TOTAL_AYAT (6236)
m.surah[77]            // 1, An-Naba' is complete
m.juz[29].toFixed(3)   // '0.078', share of juz 30

juzOf(2, 255)          // 3
SURAH_NAMES[77]        // "An-Naba'"
```

Verse counts follow the Hafs numbering. Some printed editions start a few juz one verse earlier or later. The element keeps its records in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
