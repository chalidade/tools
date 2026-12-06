# @chalidade/add-music

Put background music under a video, on any website: one `<script>` tag, one element. Drop a video and a song, pick where the song starts, set both volumes, loop it, fade it in and out, and let it dip automatically when someone talks. The result is an MP4 with the picture copied as it is. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Add Music to Video](https://lab.covatom.com/add-music/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/add-music@0/dist/element.js"></script>

<add-music-to-video></add-music-to-video>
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
add-music-to-video {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/add-music
```

```js
import '@chalidade/add-music/element' // registers <add-music-to-video>
```

In React, `<add-music-to-video theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { probeMedia, addMusic, hasWebCodecs, FADE_SECONDS } from '@chalidade/add-music'

FADE_SECONDS // 2

if (hasWebCodecs()) {
  const [info, musicInfo] = await Promise.all([probeMedia(videoFile), probeMedia(songFile)])
  const mp4 = await addMusic(
    videoFile, info, songFile, musicInfo,
    { musicStart: 12, musicVolume: 0.6, originalVolume: 1, loop: true, fade: true, duck: true },
    (p) => console.log(Math.round(p * 100) + '%'),
    (cancel) => {}, // call cancel() to stop
  )
}
```

The video track is copied without re-encoding; only the sound is mixed and encoded to AAC (with Mediabunny's wasm encoder where the browser has none). `duck` lowers the music while the video's own sound is loud. Needs WebCodecs: check `hasWebCodecs()` first.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
