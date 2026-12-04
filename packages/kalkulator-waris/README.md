# @chalidade/kalkulator-waris

An Islamic inheritance (faraid) calculator for any website: one `<script>` tag, one element. Enter the estate, funeral costs, debts and bequest (capped at a third) and the surviving relatives, and get each heir's share as an exact fraction and an amount, with the reason for each share, who is blocked and by whom, and any 'awl or radd. It follows the majority (jumhur) Sunni rules. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Islamic Inheritance Calculator](https://lab.covatom.com/kalkulator-waris/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kalkulator-waris@0/dist/element.js"></script>

<inheritance-calculator></inheritance-calculator>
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
inheritance-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/kalkulator-waris
```

```js
import '@chalidade/kalkulator-waris/element' // registers <inheritance-calculator>
```

In React, `<inheritance-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { faraid, netEstate } from '@chalidade/kalkulator-waris'

faraid({ wife: 1, son: 1, daughter: 1 }, 'male').shares.map((s) => [s.heir, `${s.total.n}/${s.total.d}`])
// [['wife', '1/8'], ['son', '7/12'], ['daughter', '7/24']]

const r = faraid({ husband: 1, mother: 1, fullSister: 2 }, 'female')
r.aul // { from: 6, to: 8 }: shares added up to more than the whole
r.shares.map((s) => `${s.heir} ${s.total.n}/${s.total.d}`) // ['husband 3/8', 'mother 1/8', 'fullSister 1/2']

netEstate(100e6, 5e6, 10e6, 0) // { afterDebts: 85000000, bequest: 0, bequestCapped: false, net: 85000000 }
```

Heirs are counted by key (`husband`, `wife`, `son`, `daughter`, `father`, `mother`, `fullSister`, …; see `Heir` and `MAX` for the limits per key). Each share has the group `total` and the per-person `each` as fractions of the net estate, a `basis` (fixed share or residuary) and a `rule` id; `blocked` lists the heirs who get nothing and why. A calculator, not a fatwa: for a real case, check with a religious scholar or the religious court.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
