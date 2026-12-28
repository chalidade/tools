# @chalidade/hukum-ohm-dan-daya

An Ohm's law and power calculator for any website: one `<script>` tag, one element. Any two of voltage, current, resistance and power give the other two; AC mode covers single and three phase loads with a power factor. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Ohm's Law & Power Calculator](https://lab.covatom.com/hukum-ohm-dan-daya/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/hukum-ohm-dan-daya@0/dist/element.js"></script>

<ohms-law-calculator></ohms-law-calculator>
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
ohms-law-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/hukum-ohm-dan-daya
```

```js
import '@chalidade/hukum-ohm-dan-daya/element' // registers <ohms-law-calculator>
```

In React, `<ohms-law-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { solveDc, solveAc } from '@chalidade/hukum-ohm-dan-daya'

solveDc({ V: 220, P: 1000 }) // { V: 220, I: 4.545…, R: 48.4, P: 1000 }
solveDc({ R: 100, P: 25 })   // { V: 50, I: 0.5, R: 100, P: 25 }
solveDc({ V: 5 })            // null: needs two values

// Phase, volts, power factor, what is known ('P' watts or 'I' amps), its value
solveAc(1, 220, 0.85, 'P', 2200) // { I: 11.76, P: 2200, S: 2588, Q: 1363 } (rounded)
solveAc(3, 380, 0.8, 'I', 10)    // { I: 10, P: 5265, S: 6582, Q: 3949 } (rounded)
```

`S` is apparent power in VA and `Q` reactive power in VAR. For three phases, the voltage is between lines. With more than two values, `solveDc` uses the first two. Nothing is stored.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
