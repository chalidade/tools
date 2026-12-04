# @chalidade/lorem-ipsum

A placeholder text generator for any website: one `<script>` tag, one element. Paragraphs, sentences or words, in classic Latin or Indonesian-looking filler, optionally wrapped in `<p>`. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Lorem Ipsum](https://lab.covatom.com/lorem-ipsum/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/lorem-ipsum@0/dist/element.js"></script>

<lorem-ipsum></lorem-ipsum>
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
lorem-ipsum {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/lorem-ipsum
```

```js
import '@chalidade/lorem-ipsum/element' // registers <lorem-ipsum>
```

In React, `<lorem-ipsum theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { lorem } from '@chalidade/lorem-ipsum'

lorem({ unit: 'words', count: 6, lang: 'latin', classic: true, seed: 1 })
// [ 'Lorem ipsum dolor sit amet consectetur' ]
```

The same `seed` gives the same text. `lang: 'id'` gives Indonesian-looking filler.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
