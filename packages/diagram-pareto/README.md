# @chalidade/diagram-pareto

A Pareto chart maker for any website: one `<script>` tag, one element. Paste categories and counts for sorted bars, a cumulative line and the 80% mark, then save a PNG or an Excel file. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Pareto Chart Maker](https://lab.covatom.com/diagram-pareto/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/diagram-pareto@0/dist/element.js"></script>

<pareto-chart-maker></pareto-chart-maker>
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
pareto-chart-maker {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/diagram-pareto
```

```js
import '@chalidade/diagram-pareto/element' // registers <pareto-chart-maker>
```

In React, `<pareto-chart-maker theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { parseLines, pareto } from '@chalidade/diagram-pareto'

parseLines('Scratch 48\nDent;21\nColour\t1,200')
// [{ label: 'Scratch', value: 48 }, { label: 'Dent', value: 21 }, { label: 'Colour', value: 1200 }]

const bars = pareto(parseLines('Other 6\nScratch 48\nDent 21\nColour 64\nCrack 30'), 80)
bars.map((b) => b.label) // ['Colour', 'Scratch', 'Crack', 'Dent', 'Other']
bars[2]                  // { label: 'Crack', value: 30, share: 17.75, cum: 84.02, vital: true } (rounded)
bars[3].vital            // false: past the 80% line
```

Bars are sorted largest first, with "Other" kept last (pass your own names as the third argument). `vital` marks the bars up to the cut-off. Three digits after a separator are read as thousands: `1,200` and `1.200` are 1200. Nothing is stored.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
