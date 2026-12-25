# @chalidade/tes-reaksi

A reaction time test and three memory games for any website: one `<script>` tag, one element. Five taps averaged in milliseconds, then digit span, tile sequences and visual patterns that grow with every right answer. Personal records are kept, and a result can be saved as an image. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Reaction Time & Memory Test](https://lab.covatom.com/tes-reaksi/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/tes-reaksi@0/dist/element.js"></script>

<reaction-test></reaction-test>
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
reaction-test {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/tes-reaksi
```

```js
import '@chalidade/tes-reaksi/element' // registers <reaction-test>
```

In React, `<reaction-test theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { digits, sequence, pattern, gradePattern, mean, median, rateReaction } from '@chalidade/tes-reaksi'

digits(5)                              // e.g. '17395': no digit twice in a row
sequence(4, 9)                         // e.g. [0, 4, 8, 2]: cells of a 3 × 3 grid to repeat in order
pattern(3, 16)                         // e.g. [7, 11, 13]: different cells of a 4 × 4 grid
gradePattern([1, 4, 7], [1, 4, 8])     // { hit: 2, wrong: 1, missed: 1, perfect: false }

mean([240, 260, 310])                  // 270
median([240, 260, 310])                // 260
rateReaction(270)                      // 'average': under 250 ms is 'fast', from 350 ms 'slow'
```

`digits`, `sequence` and `pattern` take a random function (0 to 1) as their last argument, for repeatable tests. Times include the delay of the screen and the pointer, so they only compare on the same device. Records are kept in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
