# @chalidade/status-wa

A WhatsApp Status video splitter for any website: one `<script>` tag, one element. Drop a long video and cut it into equal 15, 30 or 60 second parts, each re-encoded to an MP4 that fits under WhatsApp's size limit, then save them one by one or as a ZIP. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Split Video for WhatsApp Status](https://lab.covatom.com/status-wa/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/status-wa@0/dist/element.js"></script>

<whatsapp-status-splitter></whatsapp-status-splitter>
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
whatsapp-status-splitter {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/status-wa
```

```js
import '@chalidade/status-wa/element' // registers <whatsapp-status-splitter>
```

In React, `<whatsapp-status-splitter theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { probeMedia, planSegments, cutSegment, statusSize, hasWebCodecs } from '@chalidade/status-wa'

planSegments(70, 30) // [{ start: 0, end: 23.33 }, { start: 23.33, end: 46.67 }, { start: 46.67, end: 70 }]
statusSize(1920, 1080) // { width: 1280, height: 720 }

if (hasWebCodecs()) {
  const info = await probeMedia(videoFile)
  for (const range of planSegments(info.duration, 30)) {
    const mp4 = await cutSegment(videoFile, info, range, (p) => {}, (cancel) => {})
  }
}
```

Parts are equal in length, never a 1-second leftover. Each part is re-encoded to H.264 (or the first codec the browser can encode) with its bitrate set by `videoBitrateFor` to stay under `MAX_BYTES` (14 MiB), short side at most 720 px; audio becomes AAC, through Mediabunny's wasm encoder where the browser has none. Needs WebCodecs: check `hasWebCodecs()` first. `planSegments`, `statusSize` and `videoBitrateFor` also run in Node.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
