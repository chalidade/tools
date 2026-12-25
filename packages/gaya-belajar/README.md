# @chalidade/gaya-belajar

A learning style quiz for any website: one `<script>` tag, one element. Fifteen everyday questions show a leaning towards visual, auditory or kinesthetic study, with study tips for the result. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Learning Style Quiz](https://lab.covatom.com/gaya-belajar/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/gaya-belajar@0/dist/element.js"></script>

<learning-style-quiz></learning-style-quiz>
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
learning-style-quiz {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/gaya-belajar
```

```js
import '@chalidade/gaya-belajar/element' // registers <learning-style-quiz>
```

In React, `<learning-style-quiz theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { QUESTIONS, scores, leading } from '@chalidade/gaya-belajar'

QUESTIONS.length      // 15
QUESTIONS[0].q[1]     // 'You want to learn a new app. You prefer to…' ([0] is the Indonesian text)
QUESTIONS[0].o.map((o) => o[1])
// ['look at screenshots or an illustrated guide', 'hear someone explain it', 'just try it and click around']

// One pick per question: 0 visual, 1 auditory, 2 kinesthetic, null for no answer
const result = scores([0, 0, 1, 2, 0, 1])  // { visual: 50, auditory: 33, kinesthetic: 17 }
leading(result)                            // ['visual']
```

The questionnaire is our own, not VARK. A preference is not an ability, and the evidence that teaching to a style improves results is limited; the element says so under the result. Answers are not stored.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
