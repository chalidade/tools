# @chalidade/kalkulator-kimia

A chemistry calculator for any website: one `<script>` tag, one element. Molar mass and mass percentages from a formula, moles, molarity, dilution (M₁V₁ = M₂V₂) and the pH of strong and weak acids and bases. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Chemistry Calculator](https://lab.covatom.com/kalkulator-kimia/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kalkulator-kimia@0/dist/element.js"></script>

<chemistry-calculator></chemistry-calculator>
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
chemistry-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/kalkulator-kimia
```

```js
import '@chalidade/kalkulator-kimia/element' // registers <chemistry-calculator>
```

In React, `<chemistry-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { atoms, molarMass, ph, FormulaError } from '@chalidade/kalkulator-kimia'

molarMass('CuSO4·5H2O').mass.toFixed(3) // '249.677'
atoms('Ca(OH)2').get('O')               // 2

ph('strong-acid', 0.01).toFixed(2)          // '2.00'
ph('strong-base', 0.01, 2).toFixed(2)       // '12.30', Ca(OH)2 gives 2 OH⁻
ph('weak-acid', 0.1, 1, 1.8e-5).toFixed(2)  // '2.88'

try { atoms('Xx2') } catch (e) { e instanceof FormulaError } // true
```

Hydrates may be written with `·`, `.` or `*`. pH is for 25 °C; the weak acid and base formulas solve the equilibrium exactly instead of using √(K·C).

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
