# @chalidade/bmi

A BMI and ideal weight calculator for any website: one `<script>` tag, one element. Enter weight and height and see the BMI with its category under the Asia-Pacific, Indonesian Ministry of Health (Kemenkes) or WHO cut-offs, the healthy weight range for that height, and the basal metabolic rate and daily calories by activity level. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [BMI & Ideal Weight](https://lab.covatom.com/bmi/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/bmi@0/dist/element.js"></script>

<bmi-calculator></bmi-calculator>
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
bmi-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/bmi
```

```js
import '@chalidade/bmi/element' // registers <bmi-calculator>
```

In React, `<bmi-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { bmi, classify, idealRange, bmr, ACTIVITY } from '@chalidade/bmi'

const v = bmi(70, 170) // 24.22
classify(v, 'asia') // { upTo: 25, label: ['Berat berlebih (berisiko)', 'Overweight (at risk)'], tone: 'warn' }
classify(v, 'who').label[1] // 'Normal'
idealRange(170, 'asia') // [53.46, 66.18] kg

bmr(70, 170, 30, true) // 1617.5 kcal/day (Mifflin-St Jeor)
ACTIVITY.map((a) => a.factor) // [1.2, 1.375, 1.55, 1.725, 1.9]: multiply BMR for daily needs
```

Standards (`STANDARDS`): `asia` (Asia-Pacific, overweight from 23), `kemenkes` (Indonesian Ministry of Health) and `who`. Each band has an Indonesian and English label. A screening number for adults, not a diagnosis.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
