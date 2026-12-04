# @chalidade/kontras-warna

A WCAG 2.2 contrast checker for any website: one `<script>` tag, one element. Pick a text and a background colour (HEX, rgb(), hsl(), oklch() or the screen eyedropper), preview them, see the ratio and AA/AAA for normal and large text, and get the nearest text colour that passes each level. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Color Contrast Checker](https://lab.covatom.com/kontras-warna/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kontras-warna@0/dist/element.js"></script>

<contrast-checker></contrast-checker>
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
contrast-checker {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/kontras-warna
```

```js
import '@chalidade/kontras-warna/element' // registers <contrast-checker>
```

In React, `<contrast-checker theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { parseColor, ratioOf, formatRatio, nearestPassing, LEVELS, toHex } from '@chalidade/kontras-warna'

const fg = parseColor('#7a7a7a'), bg = parseColor('#fff')
const ratio = ratioOf(fg, bg)
formatRatio(ratio) // "4.29"
LEVELS.map((l) => ratio >= l.min) // [false, false, true, false]: AA, AAA normal; AA, AAA large
toHex(nearestPassing(fg, bg, 7)) // "#595959", same hue, passes AAA
```

The ratio is truncated, never rounded up, so 4.496 never shows as a passing 4.5. `nearestPassing` keeps the text colour's hue and saturation and returns `null` if no lightness reaches the target.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
