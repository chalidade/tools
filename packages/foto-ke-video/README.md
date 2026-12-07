# @chalidade/foto-ke-video

A photo slideshow maker for any website: one `<script>` tag, one element. Drop some photos and a song and get an MP4 for a story, Reels or TikTok (9:16, 1:1 or 16:9), with a set time per photo, cross-fades and a slow zoom. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Photos to Video](https://lab.covatom.com/foto-ke-video/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/foto-ke-video@0/dist/element.js"></script>

<photo-slideshow></photo-slideshow>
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
photo-slideshow {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/foto-ke-video
```

```js
import '@chalidade/foto-ke-video/element' // registers <photo-slideshow>
```

In React, `<photo-slideshow theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { decodeImage, makeSlideshow, layersAt, totalSeconds, SIZES, hasWebCodecs } from '@chalidade/foto-ke-video'

const o = { seconds: 3, fade: 0.5, zoom: 0.1 }
totalSeconds(5, o) // 15
SIZES['9:16'] // [720, 1280]
layersAt(3.2, 5, o) // photo 0 at full, photo 1 fading in: alpha 0.4

if (hasWebCodecs()) {
  const photos = await Promise.all(files.map(decodeImage))
  const mp4 = await makeSlideshow(
    { ...o, photos, ratio: '9:16', fps: 30, music: { file: songFile, start: 0, loop: true } },
    (p) => console.log(Math.round(p * 100) + '%'),
    () => false, // return true to cancel
  )
  photos.forEach((p) => p.close())
}
```

Photos are drawn to fill the frame (cropped like CSS `cover`) with their EXIF rotation applied; the song fades in briefly and out over the last second. Needs WebCodecs: check `hasWebCodecs()` first. The timing helpers (`layersAt`, `totalSeconds`, `effectiveFade`, `coverSource`, `gainAt`) are pure and also run in Node.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
