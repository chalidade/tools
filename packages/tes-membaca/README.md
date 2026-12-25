# @chalidade/tes-membaca

A reading speed test for any website: one `<script>` tag, one element. The visitor reads a passage in English or Indonesian at one of three levels, answers three questions from memory, and gets words per minute and the effective speed: words per minute times the share of right answers. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Reading Speed Test](https://lab.covatom.com/tes-membaca/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/tes-membaca@0/dist/element.js"></script>

<reading-speed-test></reading-speed-test>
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
reading-speed-test {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/tes-membaca
```

```js
import '@chalidade/tes-membaca/element' // registers <reading-speed-test>
```

In React, `<reading-speed-test theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { PASSAGES, countWords, wpm, effectiveWpm, band, tooFast } from '@chalidade/tes-membaca'

const passage = PASSAGES.en.easy
passage.title                          // 'The Morning Market'
const words = countWords(passage.text) // 130
const speed = wpm(words, 30000)        // 260: read in 30 seconds
const effective = effectiveWpm(speed, 2, 3) // 173: two of three answers right
band(effective)                        // 'average'
tooFast(950)                           // true: skimmed rather than read

passage.questions[0]
// { q: 'What does Mrs. Rina sell?', o: ['Fresh fish', 'Vegetables from her garden', 'Firewood'], a: 1 }
```

The six passages (`id` and `en`; `easy`, `medium`, `hard`) were written for this tool; `a` is the index of the right option. The bands are rough ones for adults reading non-fiction. Nothing is stored.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
