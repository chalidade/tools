# @chalidade/tabel-periodik-interaktif

An interactive periodic table for any website: one `<script>` tag, one element. All 118 elements with atomic mass, group, period, block, electron configuration, electrons per shell and a Bohr model; search and filter by category. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Interactive Periodic Table](https://lab.covatom.com/tabel-periodik-interaktif/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/tabel-periodik-interaktif@0/dist/element.js"></script>

<periodic-table></periodic-table>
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
periodic-table {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/tabel-periodik-interaktif
```

```js
import '@chalidade/tabel-periodik-interaktif/element' // registers <periodic-table>
```

In React, `<periodic-table theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { elements, bySymbol, findElement, periodOf, groupOf, blockOf } from '@chalidade/tabel-periodik-interaktif'

const fe = findElement('iron') // or 'Fe', '26', 'besi'
fe.mass       // 55.845
fe.config     // '[Ar] 3d6 4s2'
fe.shells     // [2, 8, 14, 2]
periodOf(fe)  // 4
groupOf(fe)   // 8
blockOf(fe)   // 'd'

bySymbol.get('Au').name // ['Emas', 'Gold']
elements.length         // 118
```

Masses are standard atomic weights; where none exists, `mass` is the mass number of a long-lived isotope and `isMassNumber(e)` is true.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
