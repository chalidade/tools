# @chalidade/kalkulator-pengenceran-larutan

A dilution calculator for any website: one `<script>` tag, one element. Solve C₁V₁ = C₂V₂ for whichever value is missing, plan a serial dilution tube by tube, or weigh out a percent w/v solution. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Dilution Calculator](https://lab.covatom.com/kalkulator-pengenceran-larutan/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kalkulator-pengenceran-larutan@0/dist/element.js"></script>

<dilution-calculator></dilution-calculator>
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
dilution-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/kalkulator-pengenceran-larutan
```

```js
import '@chalidade/kalkulator-pengenceran-larutan/element' // registers <dilution-calculator>
```

In React, `<dilution-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { solveDilution, serial, soluteGrams } from '@chalidade/kalkulator-pengenceran-larutan'

// Any three of the four; the missing one is worked out
solveDilution({ c1: 70, c2: 10, v2: 100 }) // { c1: 70, v1: 14.2857…, c2: 10, v2: 100 }
solveDilution({ c1: 70, v1: 5, c2: 10 })   // { c1: 70, v1: 5, c2: 10, v2: 35 }
solveDilution({ c1: 0, c2: 10, v2: 100 })  // null: values must be above zero

// Start, factor per step, tubes, final volume per tube
serial(1000, 10, 3, 1)[1] // { tube: 2, conc: 10, total: 100, transfer: 0.1, diluent: 0.9 }

soluteGrams(0.9, 500)     // 4.5 g for 500 mL of 0.9% w/v
```

Both concentrations share one unit, and so do both volumes. `solveDilution` does not check that c2 is below c1; the element says so when it isn't. Nothing is stored.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
