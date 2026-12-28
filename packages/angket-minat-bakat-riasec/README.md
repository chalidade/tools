# @chalidade/angket-minat-bakat-riasec

A career interest quiz for any website: one `<script>` tag, one element. Forty-two activities to like or dislike give a three-letter interest code on Holland's six types (RIASEC), with matching majors and example jobs, a summary to copy and a result to print for a counselling session. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Career Interest Quiz (RIASEC)](https://lab.covatom.com/angket-minat-bakat-riasec/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/angket-minat-bakat-riasec@0/dist/element.js"></script>

<career-interest-quiz></career-interest-quiz>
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
career-interest-quiz {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/angket-minat-bakat-riasec
```

```js
import '@chalidade/angket-minat-bakat-riasec/element' // registers <career-interest-quiz>
```

In React, `<career-interest-quiz theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { QUESTIONS, TYPES, score } from '@chalidade/angket-minat-bakat-riasec'

QUESTIONS.length  // 42, seven per type
QUESTIONS[0]
// { code: 'R', text: ['Memperbaiki sepeda, kipas angin atau barang yang rusak', 'Fixing a bike, a fan or something broken'] }

// Question index → 0 (dislike), 1 (neutral) or 2 (like)
const answers = {}
QUESTIONS.forEach((q, i) => (answers[i] = q.code === 'I' ? 2 : q.code === 'S' ? 1 : 0))
const result = score(answers)
result.code          // 'ISR'
result.pct           // { R: 0, I: 100, A: 0, S: 50, E: 0, C: 0 }
TYPES.I.name[1]      // 'Investigative (Thinkers)'
TYPES.I.jobs[1]      // 'doctor, researcher, data analyst, programmer, pharmacist, lab scientist'
```

Texts are `[Indonesian, English]` pairs. Types with the same score keep the order R-I-A-S-E-C. The statements are our own, written for secondary students; it is an exploration aid, not a standardized psychological test. The name, class and answers are kept in the visitor's `localStorage` until "Next student".

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
