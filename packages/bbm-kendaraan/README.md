# @chalidade/bbm-kendaraan

A vehicle running-cost calculator for any website: one `<script>` tag, one element. Work out a trip's fuel cost per person from the distance, your car's or motorbike's consumption and Indonesian pump prices, and estimate the yearly motor vehicle tax (PKB with the regional opsen, SWDKLLJ insurance, and the five-yearly STNK and plate fees) per province. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Fuel & Vehicle Tax Calculator](https://lab.covatom.com/bbm-kendaraan/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/bbm-kendaraan@0/dist/element.js"></script>

<vehicle-cost-calculator></vehicle-cost-calculator>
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
vehicle-cost-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/bbm-kendaraan
```

```js
import '@chalidade/bbm-kendaraan/element' // registers <vehicle-cost-calculator>
```

In React, `<vehicle-cost-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { tripCost, vehicleTax, FUELS, PRESETS } from '@chalidade/bbm-kendaraan'

tripCost(150, 40, 10_000, 2, true)
// { litres: 7.5, cost: 75000, perPerson: 37500, perKm: 250 }: 150 km each way, 40 km/l, two riders

const dki = PRESETS[0] // { id: 'dki', name: …, rates: [2, …], opsen: 0 }
vehicleTax(200_000_000, 'mobil', 1, dki.rates, dki.opsen)
// { base: 210000000, pkb: 4200000, opsen: 0, swdkllj: 143000, yearly: 4343000, fiveYear: 4643000, rate: 2 }

FUELS.length // 7 pump prices, as of FUEL_AS_OF
```

`tripCost(km, kmPerL, price, people, roundTrip, extra?)`: `extra` is tolls or parking added to the total before it is split. `vehicleTax(njkb, kind, order, rates, opsenPct)`: `order` is 1 for the first vehicle in the owner's name, 2 for the second and so on (progressive rates); `base` is NJKB times the weight in `BOBOT`. Fuel prices (`FUEL_AS_OF`) and provincial rates (`TAX_AS_OF`) change; check them against the official tables before you rely on them.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
