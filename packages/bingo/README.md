# @chalidade/bingo

A bingo card generator for any website: one `<script>` tag, one element. Make up to 200 cards with numbers 1–75 or your own words, download them as an A4 PDF (two per page), and call numbers without repeats. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Bingo Cards & Caller](https://lab.covatom.com/bingo/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/bingo@0/dist/element.js"></script>

<bingo-card-generator></bingo-card-generator>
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
bingo-card-generator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/bingo
```

```js
import '@chalidade/bingo/element' // registers <bingo-card-generator>
```

In React, `<bingo-card-generator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { numberCard, wordCard, cards, ballLabel, FREE } from '@chalidade/bingo'

numberCard()
// five rows of five, e.g. [['15', '30', '44', '48', '68'], …]; the middle cell is FREE ('')
cards(3, null).length  // 3 number cards

const words = Array.from({ length: 30 }, (_, i) => `word${i}`)
wordCard(words)        // a card from 24 of your own words

ballLabel(7)           // 'B7'
ballLabel(75)          // 'O75'
```

`wordCard` needs at least 24 words. Shuffling uses `crypto.getRandomValues`. The PDF export is part of the element.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
