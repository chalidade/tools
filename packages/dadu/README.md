# @chalidade/dadu

A dice roller for any website: one `<script>` tag, one element. Roll one to six dice from d4 to d20, flip a coin, play rock-paper-scissors against the device, or decide who pays with a finger picker or a name wheel. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Dice, Coin & Who Pays](https://lab.covatom.com/dadu/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/dadu@0/dist/element.js"></script>

<dice-roller></dice-roller>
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
dice-roller {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/dadu
```

```js
import '@chalidade/dadu/element' // registers <dice-roller>
```

In React, `<dice-roller theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { roll, rpsResult, SIDES } from '@chalidade/dadu'

roll(6, 2)    // two six-sided dice, e.g. [4, 3]
SIDES         // [4, 6, 8, 10, 12, 20]

rpsResult('rock', 'scissors') // 1: the first player wins
rpsResult('rock', 'paper')    // -1: the second player wins
rpsResult('rock', 'rock')     // 0: a tie
```

Rolls use `crypto.getRandomValues` with rejection sampling, so every side is equally likely.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
