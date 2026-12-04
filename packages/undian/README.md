# @chalidade/undian

A name draw for any website: one `<script>` tag, one element. Paste a list of names and draw one at random, or run an arisan, where each name wins once per round and the round restarts when everyone has won. Picks use the browser's cryptographic random generator, and every draw is kept in a history you can copy. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Name Draw](https://lab.covatom.com/undian/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/undian@0/dist/element.js"></script>

<name-draw></name-draw>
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
name-draw {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/undian
```

```js
import '@chalidade/undian/element' // registers <name-draw>
```

In React, `<name-draw theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { parseNames, uniqueNames, eligible, currentRound, pick } from '@chalidade/undian'

const names = uniqueNames(parseNames('Ani\nBudi\nani\nCici')) // ['Ani', 'Budi', 'Cici']
const history = [{ name: 'Ani', at: Date.now(), round: 1 }]

currentRound(names, history) // 1
eligible(names, history, 'arisan', 1) // ['Budi', 'Cici']: Ani already won this round
pick(eligible(names, history, 'arisan', 1)) // 'Budi' or 'Cici'
```

`parseNames` splits on new lines, commas and semicolons and trims; `uniqueNames` drops repeats ignoring case. `randomInt(n)` is an unbiased 0…n−1 from `crypto.getRandomValues`. In `random` mode every name stays eligible.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
