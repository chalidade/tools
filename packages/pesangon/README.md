# @chalidade/pesangon

An Indonesian severance (pesangon) calculator for any website: one `<script>` tag, one element. Pick the reason for termination, enter the monthly wage, years of service and unused leave, and see the severance pay, long-service pay (UPMK) and compensation pay under UU 27/2026, with the article that applies. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Severance Calculator](https://lab.covatom.com/pesangon/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/pesangon@0/dist/element.js"></script>

<severance-calculator></severance-calculator>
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
severance-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/pesangon
```

```js
import '@chalidade/pesangon/element' // registers <severance-calculator>
```

In React, `<severance-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { severance, REASONS } from '@chalidade/pesangon'

const reason = REASONS.find((r) => r.id === 'tutup-rugi') // Pasal 237: 1 × pesangon, 1 × UPMK
severance(10_000_000, 7 * 12 + 2, reason, 4, 0)
// { years: 7, pesangonBase: 8, upmkBase: 3, pesangon: 80000000, upmk: 30000000, pisah: 0, leave: 1600000, other: 0, total: 111600000 }
```

`severance(wage, serviceMonths, reason, leaveDays, other)`: leave is paid at wage ÷ 25 per day, `other` is any further entitlement you add. `REASONS` (15 cases, each with Indonesian and English labels and its article) sets the multipliers; resignation, absence and detention that caused a loss get entitlements plus `pisah`, the 1-month legal minimum of separation pay. Rules as of `RULES_AS_OF` (UU 27/2026), for terminations from `RULES_SINCE`; earlier ones follow PP 35/2021.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
