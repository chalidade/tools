# @chalidade/rambu-dan-poster-k3

A safety sign maker for any website: one `<script>` tag, one element. Pick a ready-made sign or write your own, in ISO 7010 shapes and colours, and save an A4 PDF or a PNG. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Safety Sign Maker](https://lab.covatom.com/rambu-dan-poster-k3/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/rambu-dan-poster-k3@0/dist/element.js"></script>

<safety-sign-maker></safety-sign-maker>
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
safety-sign-maker {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/rambu-dan-poster-k3
```

```js
import '@chalidade/rambu-dan-poster-k3/element' // registers <safety-sign-maker>
```

In React, `<safety-sign-maker theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { PRESETS, KIND_COLOR, wrapText } from '@chalidade/rambu-dan-poster-k3'

PRESETS.length // 16
PRESETS[4]
// { kind: 'warning', icon: 'Zap', id: ['AWAS', 'Bahaya listrik tegangan tinggi'],
//   en: ['DANGER', 'High voltage'] }

KIND_COLOR.warning // { bg: '#F9A800', fg: '#111' }
wrapText('Wear a safety helmet and gloves', 18) // ['Wear a safety', 'helmet and gloves']
```

Kinds are `warning`, `mandatory`, `prohibition`, `safe` and `fire`; `icon` is a [lucide](https://lucide.dev) icon name. Drawing the sign itself needs the element. The pictograms are generic icons, not the official ISO artwork: buy certified signs where an audit requires them. Nothing is stored.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
