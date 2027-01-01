# @chalidade/uji-validitas-dan-reliabilitas

A questionnaire validity and reliability check for any website: one `<script>` tag, one element. Paste answers from a spreadsheet for each item's correlation with the total, Cronbach's alpha and alpha if the item is deleted, with an Excel export. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Cronbach's Alpha Calculator](https://lab.covatom.com/uji-validitas-dan-reliabilitas/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/uji-validitas-dan-reliabilitas@0/dist/element.js"></script>

<cronbach-alpha-calculator></cronbach-alpha-calculator>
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
cronbach-alpha-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/uji-validitas-dan-reliabilitas
```

```js
import '@chalidade/uji-validitas-dan-reliabilitas/element' // registers <cronbach-alpha-calculator>
```

In React, `<cronbach-alpha-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { parseGrid, analyse, alphaLabel, rCrit } from '@chalidade/uji-validitas-dan-reliabilitas'

// One row per respondent, one column per item.
const { head, rows } = parseGrid(`Item 1\tItem 2\tItem 3
4\t5\t4
3\t4\t3
5\t5\t4
2\t3\t2
4\t4\t5
3\t3\t3`)

const r = analyse(rows, 0.05)
r.alpha.toFixed(3)            // '0.908'
alphaLabel(r.alpha)[1]        // 'excellent'
r.rTable.toFixed(3)           // '0.811', critical r for 6 respondents
r.items[0].r.toFixed(3)       // '0.968'
r.items[0].valid              // true
rCrit(0.05, 30).toFixed(3)    // '0.361'
```

An item counts as valid when its correlation with the total score exceeds the two-tailed critical r. Rows must hold numbers only.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
