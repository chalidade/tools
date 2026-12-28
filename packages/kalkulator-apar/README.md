# @chalidade/kalkulator-apar

A fire extinguisher calculator for any website: one `<script>` tag, one element. The floor area and hazard give the number of extinguishers, with suitable types for each fire class and mounting rules. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Fire Extinguisher Calculator](https://lab.covatom.com/kalkulator-apar/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kalkulator-apar@0/dist/element.js"></script>

<fire-extinguisher-calculator></fire-extinguisher-calculator>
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
fire-extinguisher-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/kalkulator-apar
```

```js
import '@chalidade/kalkulator-apar/element' // registers <fire-extinguisher-calculator>
```

In React, `<fire-extinguisher-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { count, NFPA_RATING } from '@chalidade/kalkulator-apar'

// Area per floor (m²), hazard, floors
count(1000, 'ordinary', 2) // { byNfpa: 8, bySpacing: 5, perFloor: 8, total: 16 }
count(1000, 'light', 1)    // { byNfpa: 4, bySpacing: 5, perFloor: 5, total: 5 }
count(0, 'light', 1)       // null

NFPA_RATING.extra // '4-A': minimum rating per unit
```

The larger of two rules wins: at most 15 m between extinguishers (Indonesian rule PER.04/MEN/1980, about 225 m² each) and the NFPA 10 maximum class A area per unit. Hazards are `light`, `ordinary` and `extra`. A planning estimate; local fire codes and a fire safety professional have the last word. Nothing is stored.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
