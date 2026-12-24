# @chalidade/buku-resep

A recipe book for any website: one `<script>` tag, one element. Paste the ingredients as they are, change the number of servings and every amount follows, cook step by step in full screen with timers read from the text, and merge several recipes into one shopping list. Share as text, image or print. **Everything runs in the visitor's browser** and nothing is sent anywhere by itself. The WhatsApp button opens WhatsApp with the text filled in; the visitor sends it.

This is the [Recipe Book](https://lab.covatom.com/buku-resep/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/buku-resep@0/dist/element.js"></script>

<recipe-book></recipe-book>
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
recipe-book {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/buku-resep
```

```js
import '@chalidade/buku-resep/element' // registers <recipe-book>
```

In React, `<recipe-book theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { parseIngredient, scaleIngredient, detectTimers, mergeShopping, shoppingText } from '@chalidade/buku-resep'

const salt = parseIngredient('1½ tsp salt')
scaleIngredient(salt, 2, '.')                              // '3 tsp salt'
scaleIngredient(parseIngredient('3 cloves garlic'), 2)     // '6 cloves garlic'

detectTimers('Bake 20-25 minutes, rest 1.5 hours')
// [{ label: '20-25 minutes', seconds: 1500 }, { label: '1.5 hours', seconds: 5400 }]

const list = mergeShopping([
  { ing: parseIngredient('800 g flour'), factor: 1 },
  { ing: parseIngredient('0.5 kg flour'), factor: 1 },
  { ing: salt, factor: 2 },
])
shoppingText(list, 'Shopping', '.')                        // 'Shopping\n\n☐ 1⅓ kg flour\n☐ 3 tsp salt'
```

English and Indonesian units are understood. Amounts are shown as the nearest kitchen fraction; the last argument is the decimal mark (a comma by default). Data is kept in the visitor's IndexedDB, on their device only, with backup to a file.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
