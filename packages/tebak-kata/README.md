# @chalidade/tebak-kata

A forehead word guessing game for any website: one `<script>` tag, one element. Hold the phone on your forehead, let friends give clues, tilt down for correct and up to skip. Rounds of 60 or 90 seconds, five built-in categories or your own words, and a recap after each round. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Word Guess (forehead game)](https://lab.covatom.com/tebak-kata/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/tebak-kata@0/dist/element.js"></script>

<word-guess-game></word-guess-game>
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
word-guess-game {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/tebak-kata
```

```js
import '@chalidade/tebak-kata/element' // registers <word-guess-game>
```

In React, `<word-guess-game theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { CATEGORIES, faceUp } from '@chalidade/tebak-kata'

CATEGORIES.map((c) => c.label[1]) // ['Food', 'Places', 'Animals', 'Jobs', 'Culture']
CATEGORIES[2].words[0]            // ['Kucing', 'Cat']

// beta and gamma from a deviceorientation event
faceUp(0, 0)    // 1: screen to the ceiling (skip)
faceUp(180, 0)  // -1: screen to the floor (correct)
faceUp(90, 0)   // about 0: upright on the forehead
```

Labels and words are `[Indonesian, English]` pairs. Tilting needs an https page (browsers hide the motion sensor on http) and, on iPhone, the visitor's permission; without it the on-screen buttons do the same. Own words are kept in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
