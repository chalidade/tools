# @chalidade/tabel-tekanan-freon

A refrigerant pressure-temperature chart for any website: one `<script>` tag, one element. Saturation pressure for eight refrigerants in psig, bar or kPa, plus superheat and subcooling from a gauge reading and the pipe temperature. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Refrigerant Pressure Chart](https://lab.covatom.com/tabel-tekanan-freon/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/tabel-tekanan-freon@0/dist/element.js"></script>

<refrigerant-pt-chart></refrigerant-pt-chart>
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
refrigerant-pt-chart {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/tabel-tekanan-freon
```

```js
import '@chalidade/tabel-tekanan-freon/element' // registers <refrigerant-pt-chart>
```

In React, `<refrigerant-pt-chart theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { GASES, pressureAt, tempAt, fromAbs, toAbs } from '@chalidade/tabel-tekanan-freon'

GASES.map((g) => g.key)
// ['R32', 'R410A', 'R22', 'R134a', 'R290', 'R600a', 'R404A', 'R407C']

const bar = pressureAt('R32', 5, 0) // 9.514 bar absolute at 5 °C
fromAbs(bar, 'psig')                // 123.3 (rounded)
tempAt('R32', toAbs(130, 'psig'), 1) // 6.54 °C (rounded)

// Blends have two pressures: 0 bubble (liquid), 1 dew (vapour)
pressureAt('R407C', 5, 0) // 6.66
pressureAt('R407C', 5, 1) // 5.469
pressureAt('R32', 90, 0)  // null: outside -40 to 65 °C
```

The table holds one value per °C, computed with CoolProp, and is interpolated between them. Units are `psig`, `barg` and `kpa` (absolute); gauge units are relative to sea level. Use the dew side for superheat and the bubble side for subcooling. Check the maker's data before charging a system. Nothing is stored.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
