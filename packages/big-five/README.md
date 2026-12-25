# @chalidade/big-five

The Big Five personality test for any website: one `<script>` tag, one element. Fifty short statements give a score for openness, conscientiousness, extraversion, agreeableness and emotional stability, each with a plain explanation. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Big Five Personality Test](https://lab.covatom.com/big-five/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/big-five@0/dist/element.js"></script>

<big-five-test></big-five-test>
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
big-five-test {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/big-five
```

```js
import '@chalidade/big-five/element' // registers <big-five-test>
```

In React, `<big-five-test theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { ITEMS, scores } from '@chalidade/big-five'

ITEMS.length // 50, ten per factor
ITEMS[0]     // { f: 'E', plus: true, en: 'Am the life of the party.', id: 'Menjadi pusat keramaian di pesta.' }

// One answer per item, 1 (very inaccurate) to 5 (very accurate); null counts as 3
const answers = ITEMS.map((item) => (item.f === 'E' ? (item.plus ? 5 : 1) : 3))
scores(answers) // { E: 50, A: 30, C: 30, S: 30, O: 30 }
```

Factors: `O` openness, `C` conscientiousness, `E` extraversion, `A` agreeableness, `S` emotional stability; each score runs from 10 to 50. The items are the 50-item IPIP Big-Five Factor Markers (Goldberg, 1992) from [ipip.ori.org](https://ipip.ori.org/), in the public domain; the Indonesian translation is our own. For self-understanding only: not a diagnosis, not a hiring tool, and not compared with population norms. Answers are kept in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
