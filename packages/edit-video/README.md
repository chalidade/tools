# @chalidade/edit-video

A simple video editor for any website: one `<script>` tag, one element. Put clips in order, trim each one, rotate, crop to 1:1, 9:16, 16:9, 4:3 or 4:5 and mute, then save one MP4. Good for a quick story, Reel or TikTok without installing an app. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Video Editor](https://lab.covatom.com/edit-video/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/edit-video@0/dist/element.js"></script>

<video-editor></video-editor>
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
video-editor {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/edit-video
```

```js
import '@chalidade/edit-video/element' // registers <video-editor>
```

In React, `<video-editor theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { probeMedia, editVideo, outputSize, placeFrame, rotated } from '@chalidade/edit-video'

const clips = await Promise.all(files.map(async (file, i) => ({ id: String(i), file, info: await probeMedia(file) })))
const { blob, duration, width, height } = await editVideo(
  clips,
  { rotate: 0, aspect: '9:16', mute: false },
  (p) => console.log(Math.round(p * 100) + '%'),
  (cancel) => { /* keep cancel() for a Cancel button */ },
)

// The geometry helpers run anywhere:
outputSize({ width: 1920, height: 1080 }, { rotate: 0, aspect: '9:16' }) // { width: 608, height: 1080 }
rotated(1920, 1080, 90) // { w: 1080, h: 1920 }
placeFrame(1920, 1080, 1080, 1920, false) // { x: 0, y: 656.25, w: 1080, h: 607.5 } (letterboxed)
```

Encoding uses WebCodecs through Mediabunny, so it needs a browser that has it (`hasWebCodecs()`: Chrome, Edge, Safari 26+, recent Firefox). The output size follows the first clip, cropped to the aspect; the other clips are fitted into it. Audio is re-encoded to AAC; where the browser has no AAC encoder, Mediabunny's wasm encoder loads on demand.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
