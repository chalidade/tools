# @chalidade/analisis-butir-soal

A test item analysis tool for any website: one `<script>` tag, one element. Paste students' answers from a spreadsheet to get difficulty, discrimination, point-biserial, distractor counts and KR-20, with an Excel export. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Test Item Analysis](https://lab.covatom.com/analisis-butir-soal/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/analisis-butir-soal@0/dist/element.js"></script>

<test-item-analysis></test-item-analysis>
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
test-item-analysis {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/analisis-butir-soal
```

```js
import '@chalidade/analisis-butir-soal/element' // registers <test-item-analysis>
```

In React, `<test-item-analysis theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { parseSheet, analyse, difficulty, discrimination } from '@chalidade/analisis-butir-soal'

const r = analyse(parseSheet(`Name\t1\t2\t3
Key\tA\tC\tB
Ann\tA\tC\tB
Ben\tA\tC\tD
Cara\tA\tB\tB
Dan\tB\tA\tD`))

r.totals // [3, 2, 2, 0]
r.kr20   // 0.6315789473684212
const item = r.items[1]
item.p                 // 0.5
difficulty(item.p)     // 'medium'
item.d                 // 1
discrimination(item.d) // 'excellent'
item.opts.C            // { all: 2, upper: 1, lower: 0 }
```

Difficulty: below 0.30 hard, above 0.70 easy. Discrimination compares the upper and lower 27% (pass another share as the second argument) on Ebel's bands. Without a key row, use 1 and 0 for right and wrong.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
