# @chalidade/ukuran-sosmed

A social media image resizer for any website: one `<script>` tag, one element. Load one photo and fit it to every common size for Instagram, TikTok, Facebook, X, LinkedIn, YouTube and WhatsApp by cropping around a focus point, on a blurred copy of itself, or on a solid color, then download one size or all of them as a ZIP. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Social Media Image Resizer](https://lab.covatom.com/ukuran-sosmed/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/ukuran-sosmed@0/dist/element.js"></script>

<social-image-resizer></social-image-resizer>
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
social-image-resizer {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/ukuran-sosmed
```

```js
import '@chalidade/ukuran-sosmed/element' // registers <social-image-resizer>
```

In React, `<social-image-resizer theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { SIZES, coverSource, containRect, drawFitted } from '@chalidade/ukuran-sosmed'

SIZES[0] // { id: 'ig-square', group: 'Instagram', label: ['Feed 1:1', 'Feed 1:1'], w: 1080, h: 1080 }

// which part of a 4000×3000 photo a 1080×1920 story keeps, centred
coverSource(4000, 3000, 1080, 1920, 0.5, 0.5) // { sx: 1156.25, sy: 0, sw: 1687.5, sh: 3000 }
containRect(4000, 3000, 1080, 1920)           // { x: 0, y: 555, w: 1080, h: 810 }

const s = SIZES.find((s) => s.id === 'ig-story')
const canvas = new OffscreenCanvas(s.w, s.h)
drawFitted(canvas.getContext('2d'), img, img.width, img.height, s.w, s.h, { mode: 'blur', fx: 0.5, fy: 0.5, color: '#000' })
```

`CHECKED` is the date the size list was last checked against the networks' own help pages. `round: true` marks profile photos that the network shows as a circle. `drawFitted` works on a normal or an offscreen canvas.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
