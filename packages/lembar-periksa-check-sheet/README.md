# @chalidade/lembar-periksa-check-sheet

A defect check sheet for any website: one `<script>` tag, one element. Tally defects by type and time slot with one tap, see totals, the defect rate and a Pareto chart, and save to Excel. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Defect Check Sheet](https://lab.covatom.com/lembar-periksa-check-sheet/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/lembar-periksa-check-sheet@0/dist/element.js"></script>

<defect-check-sheet></defect-check-sheet>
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
defect-check-sheet {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/lembar-periksa-check-sheet
```

```js
import '@chalidade/lembar-periksa-check-sheet/element' // registers <defect-check-sheet>
```

In React, `<defect-check-sheet theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { summarize, cell } from '@chalidade/lembar-periksa-check-sheet'

summarize({
  defects: [{ id: 'a', name: 'Scratch' }, { id: 'b', name: 'Dent' }],
  slots: ['07–09', '09–11'],
  counts: { 'a:0': 3, 'a:1': 5, [cell('b', 1)]: 2 }, // '<defect id>:<slot index>'
  checked: { 0: '200', 1: '300' },                   // units checked per slot
})
// { byDefect: [8, 2], bySlot: [3, 7], total: 10, checked: 500, dppm: 20000 }
```

`dppm` is defects per million units checked, or `null` when nothing was checked. For the Pareto figures, see `@chalidade/diagram-pareto`. The element keeps the sheet in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
