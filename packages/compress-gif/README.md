# @chalidade/compress-gif

A GIF compressor for any website: one `<script>` tag, one element. Drop an animated GIF and shrink it by making it narrower, using fewer colours or dropping frames, while transparency and timing stay right. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Compress GIF](https://lab.covatom.com/compress-gif/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/compress-gif@0/dist/element.js"></script>

<compress-gif></compress-gif>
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
compress-gif {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/compress-gif
```

```js
import '@chalidade/compress-gif/element' // registers <compress-gif>
```

In React, `<compress-gif theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { compressGif, hasImageDecoder } from '@chalidade/compress-gif'

if (hasImageDecoder()) {
  const { blob, width, height, frames, sourceFrames } = await compressGif(
    gifFile,
    { width: 480, colors: 64, every: 2 }, // 0 keeps the width; keep every 2nd frame
    (stage) => console.log(stage),
  )
}
```

Frames are decoded with the browser's `ImageDecoder` (Chrome, Edge, Firefox 133+, Safari 26+), so check `hasImageDecoder()` first; it is not available in Node. A dropped frame's time is added to the kept one, so the animation keeps its speed. Encoding uses gifenc.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
