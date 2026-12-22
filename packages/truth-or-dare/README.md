# @chalidade/truth-or-dare

A truth or dare game for any website: one `<script>` tag, one element. Pick a level (family, friends, couple, office), enter player names if you like, and draw cards turn by turn; no card repeats until the deck runs out. Players can add their own cards. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Truth or Dare](https://lab.covatom.com/truth-or-dare/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/truth-or-dare@0/dist/element.js"></script>

<truth-or-dare></truth-or-dare>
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
truth-or-dare {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/truth-or-dare
```

```js
import '@chalidade/truth-or-dare/element' // registers <truth-or-dare>
```

In React, `<truth-or-dare theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { LEVELS, TRUTHS, DARES } from '@chalidade/truth-or-dare'

LEVELS.map((l) => l.id)   // ['family', 'friends', 'couple', 'office']
TRUTHS.family[0]
// ['Makanan apa yang paling kamu rindukan dari masa kecil?', 'Which food from your childhood do you miss the most?']
DARES.office[0][1]        // 'Pitch an item on your desk as a new product, 30 seconds.'
```

Every card is an `[Indonesian, English]` pair, written for this tool. Player names and custom cards are kept in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
