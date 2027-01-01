# @chalidade/lembar-kerja-matematika-acak

A math worksheet generator for any website: one `<script>` tag, one element. Random addition, subtraction, multiplication and division by grade level, several sets per class, printed with an answer key. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Math Worksheet Generator](https://lab.covatom.com/lembar-kerja-matematika-acak/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/lembar-kerja-matematika-acak@0/dist/element.js"></script>

<math-worksheet-generator></math-worksheet-generator>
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
math-worksheet-generator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/lembar-kerja-matematika-acak
```

```js
import '@chalidade/lembar-kerja-matematika-acak/element' // registers <math-worksheet-generator>
```

In React, `<math-worksheet-generator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { LEVELS, generate, show, answer } from '@chalidade/lembar-kerja-matematika-acak'

const problems = generate({ ...LEVELS[2].s, count: 4, missing: true }, 'A')
problems.map((p) => show(p, false, '÷'))
// ['242 − 154 = ____', '759 − ____ = 38', '138 + 213 = ____', '30 ÷ 5 = ____']
problems.map(answer) // [88, 721, 351, 6]
```

The same settings and set code always give the same problems, so a key can be printed again later. Divisions always come out whole. The division sign is `:` unless you pass another one.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
