# @chalidade/ipk

A GPA (IPK/IPS) calculator for Indonesian universities on any website: one `<script>` tag, one element. Add courses with their credits (SKS) and grades on the A/B/C/D/E scale or the A/AB/B/BC/C one, across several semesters, and see each semester's GPA, the cumulative GPA and the average you need in your remaining credits to reach a target. A second tab averages a school report card. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [GPA Calculator](https://lab.covatom.com/ipk/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/ipk@0/dist/element.js"></script>

<gpa-calculator></gpa-calculator>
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
gpa-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/ipk
```

```js
import '@chalidade/ipk/element' // registers <gpa-calculator>
```

In React, `<gpa-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { tally, gpa, neededAverage, points, reportAverage } from '@chalidade/ipk'

const t = tally('ab', [
  { id: 1, name: 'Calculus', sks: '3', grade: 'A' },
  { id: 2, name: 'Physics', sks: '2', grade: 'B' },
], Number) // { sks: 5, points: 18 }
gpa(t) // 3.6
neededAverage(t, 20, 3.5) // 3.475 in the next 20 credits to finish at 3.5

points('plus', 'B+') // 3.3
reportAverage([{ id: 1, name: 'Math', score: '85', weight: '2' }, { id: 2, name: 'Science', score: '90', weight: '' }], Number) // 86.67
```

Scales: `ab` (A 4, AB 3.5, B 3, BC 2.5, C 2, D 1, E 0) and `plus` (A 4, A− 3.7, B+ 3.3, B 3, B− 2.7, C+ 2.3, C 2, D 1, E 0); see `SCALES`. Credits and scores are strings (as typed) read with the `parse` function you pass. `neededAverage` returns `null` with no remaining credits; above 4 the target can't be reached.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
