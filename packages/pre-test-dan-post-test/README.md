# @chalidade/pre-test-dan-post-test

A pre-test and post-test analysis tool for any website: one `<script>` tag, one element. Paste scores before and after a training to get the N-gain, pass counts and a paired t-test, with an Excel export. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Pre-test and Post-test Analysis](https://lab.covatom.com/pre-test-dan-post-test/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/pre-test-dan-post-test@0/dist/element.js"></script>

<pre-post-test-analysis></pre-post-test-analysis>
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
pre-post-test-analysis {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/pre-test-dan-post-test
```

```js
import '@chalidade/pre-test-dan-post-test/element' // registers <pre-post-test-analysis>
```

In React, `<pre-post-test-analysis theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { parseScores, evaluate, nGain, gainBand } from '@chalidade/pre-test-dan-post-test'

const rows = parseScores(`Andi\t55\t80
Budi\t60\t75
Citra\t45\t85
Dewi\t70\t90
Eko\t65\t70
Fajar\t50\t78
Gita\t40\t72
Hana\t75\t95`)

const r = evaluate(rows, 100, 70) // maximum score, pass mark
r.meanPre     // 57.5
r.meanPost    // 80.625
r.g           // 0.5441176470588235
gainBand(r.g) // 'medium'
r.passedPost  // 8
r.t           // { t: 6.099742979826362, df: 7, p: 0.0004912059362140193 }

nGain(100, 100, 100) // null: nothing left to gain
```

N-gain follows Hake (1998): 0.7 and up is high, 0.3 to 0.7 medium, below 0.3 low. Decimal commas are fine in tab- or semicolon-separated rows.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
