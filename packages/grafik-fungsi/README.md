# @chalidade/grafik-fungsi

A function grapher for any website: one `<script>` tag, one element. Plot up to five functions, pan and zoom, and read off roots, intercepts, maxima, minima and intersections, then save a PNG. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Function Grapher](https://lab.covatom.com/grafik-fungsi/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/grafik-fungsi@0/dist/element.js"></script>

<function-grapher></function-grapher>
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
function-grapher {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/grafik-fungsi
```

```js
import '@chalidade/grafik-fungsi/element' // registers <function-grapher>
```

In React, `<function-grapher theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { compile, zeros, extrema } from '@chalidade/grafik-fungsi'

const f = compile('x^2 - 4')
f(3)                 // 5
zeros(f, -10, 10)    // [-2, 2]
extrema(f, -10, 10)  // [{ x: 0, y: -4, max: false }]

compile('sin 2x')(1) === Math.sin(2) // true
compile('2sin x cos x')(1).toFixed(4) // '0.9093'
```

Formulas are parsed, never passed to `eval`. Write them as in a textbook: `2x`, `3(x+1)`, `sin^2 x`, `√(x+1)`, `e^x`, `ln x`. A formula that cannot be read throws `FnError`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
