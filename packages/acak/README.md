# @chalidade/acak

A random picker for any website: one `<script>` tag, one element. Numbers in a range (with or without repeats), picks from a list, a shuffled order, yes or no, a coin and up to ten dice, with a history of results. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Random Picker](https://lab.covatom.com/acak/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/acak@0/dist/element.js"></script>

<random-picker></random-picker>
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
random-picker {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/acak
```

```js
import '@chalidade/acak/element' // registers <random-picker>
```

In React, `<random-picker theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { between, numbers, pickFrom, shuffle } from '@chalidade/acak'

between(1, 6)                         // e.g. 2, both ends included
numbers(1, 49, 6, true)               // six different numbers, e.g. [39, 30, 38, 35, 34, 47]
numbers(1, 3, 5, true)                // null: not enough numbers without repeats
pickFrom(['a', 'b', 'c'], 2, true)    // two different items
shuffle([1, 2, 3])                    // a new array in random order
```

Everything draws from `crypto.getRandomValues` with rejection sampling, so there is no modulo bias.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
