# @chalidade/tes-mengetik

A typing speed test for any website: one `<script>` tag, one element. Visitors type random common words for 15, 30 or 60 seconds in English or Indonesian and get words per minute, raw speed and accuracy, with their best score per length kept. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Typing Test](https://lab.covatom.com/tes-mengetik/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/tes-mengetik@0/dist/element.js"></script>

<typing-test></typing-test>
```

### Attributes

| Attribute | Value | Default |
| --- | --- | --- |
| `theme` | `auto` (follows the system), `light`, `dark` | `auto` |
| `lang` | `en` or `id`, the UI language | the visitor's browser language |
| `persist` | `false`: keep no score history | the history is kept (localStorage) |

### Colors

The element uses Shadow DOM, so your site's CSS can't break it (and vice versa).
Change its accent colors with CSS variables:

```css
typing-test {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/tes-mengetik
```

```js
import '@chalidade/tes-mengetik/element' // registers <typing-test>
```

In React, `<typing-test theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { pickWords, score, WORDS_EN, WORDS_ID } from '@chalidade/tes-mengetik'

const words = pickWords(WORDS_EN, 200) // 200 random words, no word twice in a row
score(['the', 'quick', 'brown'], 'the quick brn', 30)
// { wpm: 5, raw: 5, accuracy: 92, correctChars: 12, typedChars: 13 }
```

Speed is counted like most typing tests: correct characters (spaces included) divided by 5, per minute; a word only counts when typed exactly, and the word being typed counts for the letters that already match. The word list starts in the element's language. The history stays in the browser of the site that embeds the element; add `persist="false"` for a shared computer or a kiosk.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
