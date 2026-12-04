# @chalidade/regex

A regular-expression tester for any website: one `<script>` tag, one element. Matches are highlighted as you type, with numbered and named groups, a replace preview and a cheat sheet. Each run happens in a worker that is stopped after 1.5 s, so a runaway pattern can't freeze the page. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Regex Tester](https://lab.covatom.com/regex/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/regex@0/dist/element.js"></script>

<regex-tester></regex-tester>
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
regex-tester {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/regex
```

```js
import '@chalidade/regex/element' // registers <regex-tester>
```

In React, `<regex-tester theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { runRegex, groupNames } from '@chalidade/regex'

const r = runRegex({ pattern: '(?<d>\\d+)/(\\d+)', flags: 'g', text: 'on 17/08 and 1/2', replace: '$2-$1' })
// { matches: [{ index: 3, text: '17/08', groups: ['17', '08'], named: { d: '17' } }, …],
//   capped: false, replaced: 'on 08-17 and 2-1' }

groupNames('(?<d>\\d+)/(\\d+)') // ['d', undefined]
runRegex({ pattern: '(', flags: '', text: '', replace: null }) // { error: 'Invalid regular expression: …' }
```

The headless `runRegex` runs on the thread that calls it and returns at most 2000 matches (`capped: true` beyond that). For patterns typed by users, call it inside a worker you can terminate, as the element does.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
