# @chalidade/latihan-psikotes

Aptitude test practice for any website: one `<script>` tag, one element. Number and letter series, synonyms, antonyms, analogies, syllogisms, quick arithmetic and figure patterns, made fresh for every session, with a time limit per part and an explanation for each answer. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Aptitude Test Practice](https://lab.covatom.com/latihan-psikotes/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/latihan-psikotes@0/dist/element.js"></script>

<aptitude-practice></aptitude-practice>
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
aptitude-practice {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/latihan-psikotes
```

```js
import '@chalidade/latihan-psikotes/element' // registers <aptitude-practice>
```

In React, `<aptitude-practice theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { SUBTESTS, makeQuestions, setLanguage } from '@chalidade/latihan-psikotes'

setLanguage('en') // or 'id'
SUBTESTS.map((s) => s.name[1])
// ['Number series', 'Letter series', 'Synonyms', 'Antonyms', 'Analogies', 'Syllogisms', 'Quick arithmetic', 'Figure patterns']

const [question] = makeQuestions('hitung', 1) // random, for example:
// {
//   prompt: '454 + 288 − 99 = …',
//   options: ['643', '646', '648', '656', '641'],
//   answer: 0,
//   why: '454 + 288 = 742; 742 − 99 = 643',
// }
```

The subtest ids are `deret-angka`, `deret-huruf`, `sinonim`, `antonim`, `analogi`, `silogisme`, `hitung` and `pola`. Figure questions carry `frames` (the series) and `figures` (one per option) as shape, rotation and number of dots, for you to draw. All questions are our own, and the result is right answers and time, not an IQ score. The last 30 sessions are kept in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
