# @chalidade/kalkulator-ukuran-sampel

A sample size calculator for any website: one `<script>` tag, one element. Slovin, Krejcie–Morgan and Cochran side by side, sample size for a mean, and a proportional split across strata. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Sample Size Calculator](https://lab.covatom.com/kalkulator-ukuran-sampel/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kalkulator-ukuran-sampel@0/dist/element.js"></script>

<sample-size-calculator></sample-size-calculator>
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
sample-size-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/kalkulator-ukuran-sampel
```

```js
import '@chalidade/kalkulator-ukuran-sampel/element' // registers <sample-size-calculator>
```

In React, `<sample-size-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { slovin, krejcie, cochran, forMean, allocate } from '@chalidade/kalkulator-ukuran-sampel'

slovin(1200, 0.05)               // 300
Math.round(krejcie(1200, 0.95))  // 291
Math.ceil(cochran(0.95, 0.05).n) // 385, population unknown
Math.ceil(forMean(0.95, 15, 2))  // 217, σ = 15, ±2

allocate(300, [420, 400, 380])   // [105, 100, 95]
```

Margins of error and confidence levels are fractions (0.05, 0.95); `forMean` takes the margin in data units. Results are not rounded, except `allocate`, whose parts always add up to n.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
