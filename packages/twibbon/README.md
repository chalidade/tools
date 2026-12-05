# @chalidade/twibbon

A twibbon maker for any website: one `<script>` tag, one element. Open the event's frame PNG (its transparent window is found automatically) or pick a built-in frame (17 August, Ramadan, Teachers' Day, graduation, school orientation) with editable text, then drop a photo, move, zoom and turn it, and save or share the result. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Twibbon Maker](https://lab.covatom.com/twibbon/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/twibbon@0/dist/element.js"></script>

<twibbon-maker></twibbon-maker>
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
twibbon-maker {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/twibbon
```

```js
import '@chalidade/twibbon/element' // registers <twibbon-maker>
```

In React, `<twibbon-maker theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { findHole, drawTemplate, defaultText, TEMPLATES, SIZE } from '@chalidade/twibbon'

// your own frame: where is its transparent window?
const frame = await createImageBitmap(framePng) // an 800×800 PNG with a round hole
findHole(frame, frame.width, frame.height) // { x: 150, y: 150, w: 500, h: 500 }

// a built-in frame, 1080×1080 (SIZE), as a canvas with a transparent hole
TEMPLATES.map((t) => t.id) // ['17-agustus', 'ramadan', 'hari-guru', 'wisuda', 'mpls']
const text = defaultText('17-agustus')
// { top: 'HAPPY 82ND', title: 'Independence Day', subtitle: '17 August 2027 · Indonesia', name: 'Your name' }
const canvas = drawTemplate('wisuda', { ...defaultText('wisuda'), name: 'Budi Santoso' })

// draw the photo first, then the frame over it
ctx.drawImage(photo, 215, 170, 650, 650) // TEMPLATE_HOLE
ctx.drawImage(canvas, 0, 0)
```

`findHole` returns the largest transparent region that does not touch the edge, or null when the frame has none. `defaultText` follows the language set for the element (`lang`), English by default outside a browser. Browser only, except `defaultText`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
