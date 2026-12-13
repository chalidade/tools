# @chalidade/nilai-rapor

A school report grade calculator for any website: one `<script>` tag, one element. Enter the scores of daily tests, the mid-term and the final exam with their weights, and see the weighted report grade, or the score still needed on the last exam to reach a target. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Report Grade Calculator](https://lab.covatom.com/nilai-rapor/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/nilai-rapor@0/dist/element.js"></script>

<report-grade-calculator></report-grade-calculator>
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
report-grade-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/nilai-rapor
```

```js
import '@chalidade/nilai-rapor/element' // registers <report-grade-calculator>
```

In React, `<report-grade-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { parseScores, weighted, needed } from '@chalidade/nilai-rapor'

const parts = [
  { name: 'Daily tests', weight: 40, scores: parseScores('80, 75 90') },
  { name: 'Mid-term', weight: 30, scores: [78] },
  { name: 'Final', weight: 30, scores: [] },
]
weighted(parts)        // 80.095…: parts without scores yet are left out
needed(parts, 2, 85)   // 96.44…: the final-exam score needed for an 85
```

`parseScores` reads numbers separated by commas, spaces or new lines. Each part's score is the mean of its scores; weights are relative, they need not add up to 100. `needed(parts, lastIndex, target)` treats the part at `lastIndex` as the one still to come.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
