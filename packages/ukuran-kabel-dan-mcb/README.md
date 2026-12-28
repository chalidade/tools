# @chalidade/ukuran-kabel-dan-mcb

A cable and breaker size calculator for any website: one `<script>` tag, one element. From the load, voltage and cable length it works out the current, the breaker, the copper or aluminium cable size and the voltage drop. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Cable & Breaker Size Calculator](https://lab.covatom.com/ukuran-kabel-dan-mcb/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/ukuran-kabel-dan-mcb@0/dist/element.js"></script>

<cable-size-calculator></cable-size-calculator>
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
cable-size-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/ukuran-kabel-dan-mcb
```

```js
import '@chalidade/ukuran-kabel-dan-mcb/element' // registers <cable-size-calculator>
```

In React, `<cable-size-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { size, ampacity, dropPercent } from '@chalidade/ukuran-kabel-dan-mcb'

const circuit = {
  phase: 1, load: 2200, volts: 220, pf: 0.85, // watts, volts, power factor
  length: 80,    // metres, one way
  metal: 'cu',   // or 'al'
  maxDrop: 5,    // percent
  margin: 25,    // percent of extra current
  ambient: 40,   // °C: 30, 35, 40 or 45
}
size(circuit)
// { ib: 11.76, design: 14.71, breaker: 16, cable: 4, byAmp: 2.5, drop: 4.09 } (rounded)
// 2.5 mm² carries the current, 4 mm² keeps the voltage drop under 5%

ampacity('cu', 2.5, 1, 40)     // 20.88 A
dropPercent(circuit, 10, 2.5)  // 5.56… percent at 10 A
```

Ratings follow IEC 60364-5-52, method B1 (cable in conduit on a wall, PVC insulation). `breaker` is `null` above 125 A and `cable` is `null` when no size up to 120 mm² will do. Grouped, buried or hotter runs need derating. A planning estimate, not a substitute for a licensed electrician and the local code. Nothing is stored.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
