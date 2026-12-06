# @chalidade/mockup

A screenshot mockup maker for any website: one `<script>` tag, one element. Drop a screenshot and put it in a browser window, phone or laptop frame on a solid colour, a gradient or your own picture, with a soft shadow and a set aspect ratio, then save a PNG. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Screenshot Mockup](https://lab.covatom.com/mockup/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/mockup@0/dist/element.js"></script>

<screenshot-mockup></screenshot-mockup>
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
screenshot-mockup {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/mockup
```

```js
import '@chalidade/mockup/element' // registers <screenshot-mockup>
```

In React, `<screenshot-mockup theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { drawMockup, RATIOS } from '@chalidade/mockup'

RATIOS['4:5'] // 0.8

const shot = await createImageBitmap(screenshotFile)
const canvas = document.createElement('canvas')
drawMockup(canvas, shot, shot.width, shot.height, {
  frame: 'browser', // 'phone', 'laptop' or 'none'
  dark: false,
  background: '#a3e635,#0ea5e9', // a colour, or a two-stop gradient "a,b"
  backgroundImage: null,
  backgroundSize: null,
  transparent: false,
  shadow: true,
  padding: 0.08,
  ratio: '16:9', // or 'auto'
  url: 'example.com',
})
canvas.toBlob((png) => { /* … */ })
```

The frames are drawn from plain shapes (no brand artwork). `drawMockup` sizes the canvas itself. It needs a 2D canvas, so it runs in browsers (or with an OffscreenCanvas-compatible canvas), not in plain Node.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
