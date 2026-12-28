# @chalidade/kalkulator-kapasitas-kontainer

A container load calculator for any website: one `<script>` tag, one element. Enter a carton's size and weight to see how many fit in a 20', 40', 40' HC and 45' HC container, and how to stack them. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Container Load Calculator](https://lab.covatom.com/kalkulator-kapasitas-kontainer/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kalkulator-kapasitas-kontainer@0/dist/element.js"></script>

<container-load-calculator></container-load-calculator>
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
container-load-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/kalkulator-kapasitas-kontainer
```

```js
import '@chalidade/kalkulator-kapasitas-kontainer/element' // registers <container-load-calculator>
```

In React, `<container-load-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { CONTAINERS, bestFit } from '@chalidade/kalkulator-kapasitas-kontainer'

const c = CONTAINERS[0]
// { key: '20', name: "20' GP", l: 589, w: 235, h: 239, payload: 28200, door: 228 }

const r = bestFit(c, [60, 40, 35], true) // carton in cm, this side up
// { count: 288, main: [9, 5, 6], extra: 18, o: [60, 40, 35] }
// 9 along × 5 across × 6 high, plus 18 turned in the leftover length

Math.min(r.count, Math.floor(c.payload / 40)) // 288: cartons of 40 kg stay under the payload
```

`bestFit` counts by size only; apply the payload yourself, as above (the element does). Sizes in cm, payload in kg, typical for ISO dry containers; check the plate on the door. `door` is the door opening height, for information. Real loads are often 85–90% of the count. Nothing is stored.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
