# @chalidade/uji-statistik-dasar

Everyday statistics tests for any website: one `<script>` tag, one element. Paste numbers from a spreadsheet for one-sample, independent and paired t-tests, chi-square, and Pearson and Spearman correlation, with a conclusion to copy. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Basic Statistics Tests](https://lab.covatom.com/uji-statistik-dasar/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/uji-statistik-dasar@0/dist/element.js"></script>

<statistics-tests></statistics-tests>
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
statistics-tests {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/uji-statistik-dasar
```

```js
import '@chalidade/uji-statistik-dasar/element' // registers <statistics-tests>
```

In React, `<statistics-tests theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { parseNumbers, independent, chiSquare, correlation } from '@chalidade/uji-statistik-dasar'

const a = parseNumbers('78 82 75 90 85 88 79 84 91 77 83 86')
const b = parseNumbers('72 75 70 80 78 74 69 76 81 73 71 77')

const r = independent(a, b)
r.levene.p.toFixed(3) // '0.324', equal variances: use pooled, else r.welch
r.pooled.t.toFixed(3) // '4.562'
r.pooled.p.toFixed(5) // '0.00015', two-tailed

chiSquare([[20, 15, 5], [10, 25, 25]]).chi.toFixed(3) // '15.799'
correlation(a, b).pearson.r.toFixed(3)                // '0.831'
```

Levene's test is centred on the mean. `oneSample(x, mu)` and `paired(x, y)` return the same shape as `pooled`. All of them return null when there is too little data.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
