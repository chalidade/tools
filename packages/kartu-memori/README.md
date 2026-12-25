# @chalidade/kartu-memori

A memory matching game for any website: one `<script>` tag, one element. Boards from 4×3 to 6×6, one player against the clock or two taking turns, with built-in pictures or the visitor's own photos, which stay on the device. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Memory Card Game](https://lab.covatom.com/kartu-memori/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kartu-memori@0/dist/element.js"></script>

<memory-card-game></memory-card-game>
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
memory-card-game {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/kartu-memori
```

```js
import '@chalidade/kartu-memori/element' // registers <memory-card-game>
```

In React, `<memory-card-game theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { SIZES, pairsOf, buildDeck, isBetter } from '@chalidade/kartu-memori'

const size = SIZES[1]              // { cols: 4, rows: 4 }
pairsOf(size)                      // 8
buildDeck(36, pairsOf(size))       // 16 shuffled picture indexes, each one twice

isBetter({ moves: 10, seconds: 40 }, { moves: 12, seconds: 30 }) // true: fewer moves win
```

`buildDeck` takes an optional random function, so a deck can be reproduced. If there are fewer pictures than pairs, pictures repeat. Best scores are kept in the visitor's `localStorage`; photos are not stored.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
