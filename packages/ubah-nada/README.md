# @chalidade/ubah-nada

A pitch shifter for any website: one `<script>` tag, one element. Drop a song, hear a short preview and save it up to 12 semitones higher or lower at the same speed, as MP3, M4A or WAV. The original key is detected and the new one shown, handy for singers and karaoke. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Change Song Key](https://lab.covatom.com/ubah-nada/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/ubah-nada@0/dist/element.js"></script>

<pitch-shifter></pitch-shifter>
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
pitch-shifter {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/ubah-nada
```

```js
import '@chalidade/ubah-nada/element' // registers <pitch-shifter>
```

In React, `<pitch-shifter theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { probeMedia, shiftPitch, detectKey, shiftedKey, shiftAll, pitchRatio } from '@chalidade/ubah-nada'

const info = await probeMedia(file)
const key = await detectKey(file) // e.g. { tonic: 9, minor: true }, or null
if (key) shiftedKey(key.tonic, key.minor, 2, { major: 'major', minor: 'minor' }) // 'B minor'

const mp3 = await shiftPitch(file, info, -2, 'mp3', (p) => console.log(p), (cancel) => {})

// On raw samples (runs in Node too): a 440 Hz tone one octave up
pitchRatio(12) // 2
const [up] = shiftAll([sine440], 44100, 12) // measures 880 Hz, same length
```

The shift is a WSOLA time-stretch followed by a resample, so the length stays the same. Saving decodes and encodes with Mediabunny (WebCodecs; MP3 and, where missing, AAC come from its wasm encoders). Key detection runs the chromagram analysis of `@chalidade/bpm-key` in an inline worker and returns null for clips shorter than 8 seconds or with no clear key.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
