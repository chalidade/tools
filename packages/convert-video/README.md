# @chalidade/convert-video

A video format converter for any website: one `<script>` tag, one element. Drop an MP4, MOV, WebM or MKV video and turn it into another of those formats, optionally smaller (1080p down to 360p) and without sound. When the codecs already fit the new container, the video is copied as it is: fast and with identical quality. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Convert Video Format](https://lab.covatom.com/convert-video/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/convert-video@0/dist/element.js"></script>

<convert-video></convert-video>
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
convert-video {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/convert-video
```

```js
import '@chalidade/convert-video/element' // registers <convert-video>
```

In React, `<convert-video theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { probeMedia, convertVideo, canCopy, targetSize, OUTPUTS, hasWebCodecs } from '@chalidade/convert-video'

targetSize(1920, 1080, 720) // { width: 1280, height: 720 }
OUTPUTS.webm.ext // '.webm'

if (hasWebCodecs()) {
  const info = await probeMedia(videoFile)
  canCopy(info, 'mov', 0) // true for an H.264 + AAC MP4: no re-encoding
  const blob = await convertVideo(
    videoFile,
    info,
    { out: 'mov', resolution: 0, quality: 'high', keepAudio: true },
    (p) => console.log(Math.round(p * 100) + '%'),
    (cancel) => {}, // call cancel() to stop
  )
}
```

MP4 and MOV only keep H.264/HEVC video with AAC/MP3 sound as they are, because VP9 or Opus inside MP4 plays badly on iPhones, WhatsApp and many TVs; anything else is re-encoded. AAC and MP3 sound get Mediabunny's wasm encoder where the browser has none. Needs WebCodecs: check `hasWebCodecs()` first. `targetSize`, `canCopy` and `OUTPUTS` also run in Node.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
