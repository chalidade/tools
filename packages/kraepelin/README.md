# @chalidade/kraepelin

Practice for the Kraepelin and Pauli tests for any website: one `<script>` tag, one element. Add neighbouring digits column by column against the clock, on screen or with the keyboard, then see a chart with speed, accuracy, steadiness and endurance. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Kraepelin / Pauli Practice](https://lab.covatom.com/kraepelin/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kraepelin@0/dist/element.js"></script>

<kraepelin-test></kraepelin-test>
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
kraepelin-test {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/kraepelin
```

```js
import '@chalidade/kraepelin/element' // registers <kraepelin-test>
```

In React, `<kraepelin-test theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { digits, summarize } from '@chalidade/kraepelin'

digits(5) // five random digits, e.g. [3, 9, 0, 4, 7]

summarize([
  { answered: 12, wrong: 1 }, // one entry per column
  { answered: 14, wrong: 0 },
  { answered: 13, wrong: 2 },
  { answered: 15, wrong: 0 },
])
// { speed: 13.5, wrong: 3, wrongRate: 0.0556, steadiness: 1.6667, range: 3, trend: 0.8, total: 54 }
```

`steadiness` is the average difference between neighbouring columns (lower is steadier) and `trend` the slope of the counts (zero or above: no slowing down). This is practice feedback, not an official score; every organisation has its own norms. The last 30 sessions are kept in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
