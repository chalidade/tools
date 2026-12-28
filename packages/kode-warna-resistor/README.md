# @chalidade/kode-warna-resistor

A resistor color code calculator for any website: one `<script>` tag, one element. Pick 3 to 6 bands to read the value, tolerance and range, or type a value such as 4k7 to see its colors. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Resistor Color Code Calculator](https://lab.covatom.com/kode-warna-resistor/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kode-warna-resistor@0/dist/element.js"></script>

<resistor-color-code></resistor-color-code>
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
resistor-color-code {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/kode-warna-resistor
```

```js
import '@chalidade/kode-warna-resistor/element' // registers <resistor-color-code>
```

In React, `<resistor-color-code theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { decode, encode, parseOhms, formatOhms, series, nearestE24 } from '@chalidade/kode-warna-resistor'

decode(4, ['yellow', 'violet', 'red', 'gold'])
// { ohms: 4700, tol: 5, min: 4465, max: 4935 } (tcr is undefined without a sixth band)

encode(4700, 4, 'gold')   // ['yellow', 'violet', 'red', 'gold']
encode(4750, 4, 'gold')   // null: needs three digits
encode(4750, 5, 'brown')  // ['yellow', 'violet', 'green', 'brown', 'brown']

parseOhms('4k7')          // 4700
parseOhms('2R2')          // 2.2
formatOhms(4700, 'en-US') // '4.7 kΩ'
series(4750)              // 'E96'
nearestE24(4800)          // 4700
```

Colors are named by key: `black`, `brown`, `red`, `orange`, `yellow`, `green`, `blue`, `violet`, `grey`, `white`, `gold`, `silver`, and `none` for a missing tolerance band. `COLORS` lists them with their values and hex codes (IEC 60062). Nothing is stored.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
