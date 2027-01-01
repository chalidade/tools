# @chalidade/pembuat-soal-dan-paket-acak

A test version maker for any website: one `<script>` tag, one element. Paste a numbered question bank and get shuffled versions A, B, C with an answer key, as a Word file or a printout. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Test Version Maker](https://lab.covatom.com/pembuat-soal-dan-paket-acak/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/pembuat-soal-dan-paket-acak@0/dist/element.js"></script>

<test-version-maker></test-version-maker>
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
test-version-maker {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/pembuat-soal-dan-paket-acak
```

```js
import '@chalidade/pembuat-soal-dan-paket-acak/element' // registers <test-version-maker>
```

In React, `<test-version-maker theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { parseBank, makePackage, hash, LETTERS } from '@chalidade/pembuat-soal-dan-paket-acak'

const bank = parseBank(`1. The capital of Australia is ...
A. Sydney
*B. Canberra
C. Melbourne
2. Which are prime?
A. 2
B. 3
C. 4
*D. A and B
3. Name three herbivores.`)

const version = makePackage(bank, hash('week 1') + 1, true, true)
version[0].options // ['Sydney', 'Melbourne', 'Canberra']
version.map((q) => (q.answer < 0 ? 'essay' : LETTERS[q.answer])) // ['C', 'D', 'essay']
```

Mark the right option with `*`; a question without options is an essay and goes last. The same seed always gives the same version. "All of the above" stays last, and a question with an option like "A and B" keeps its option order. The element keeps its content in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
