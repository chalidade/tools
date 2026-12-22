# @chalidade/engagement-rate

An engagement rate calculator for any website: one `<script>` tag, one element. Enter followers and the likes, comments, shares and saves of a post to get the engagement rate by followers and by reach, how it compares with the usual rate for the account's follower tier, and an estimated rate card per post format in IDR or USD. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Engagement Rate Calculator](https://lab.covatom.com/engagement-rate/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/engagement-rate@0/dist/element.js"></script>

<engagement-rate-calculator></engagement-rate-calculator>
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
engagement-rate-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/engagement-rate
```

```js
import '@chalidade/engagement-rate/element' // registers <engagement-rate-calculator>
```

In React, `<engagement-rate-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { erFollowers, erReach, tierOf, erLabel, estimate } from '@chalidade/engagement-rate'

const m = { followers: 12000, likes: 480, comments: 35, shares: 20, saves: 45, reach: 6000 }
erFollowers(m)   // 0.0483 (4.8%)
erReach(m)       // 0.0967
const tier = tierOf(m.followers) // { id: 'micro', name: 'Micro', min: 10000, typicalEr: 0.025, … }
erLabel(erFollowers(m), tier)     // 'good'

estimate(m, 'reels', 'idr')
// { tier, adj: 1.93, low: 870000, high: 2784000 }: estimated fee per reel
```

Rates are ratios (0.048 = 4.8%). `estimate` scales the tier's fee range by how the account's rate compares with the tier's typical rate and by `FORMAT_FACTOR` for the format; it is a starting point for negotiation, not a market price. `RATES_CHECKED` is the date the tier figures were last reviewed.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
