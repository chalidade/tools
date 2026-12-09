# @chalidade/teleprompter

A teleprompter for any website: one `<script>` tag, one element. Paste a script and it scrolls at a steady speed with a 3-2-1 countdown, adjustable speed, font size and margins, and a mirror mode for beam-splitter glass. Full screen on a phone or tablet, with keyboard control. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Teleprompter](https://lab.covatom.com/teleprompter/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/teleprompter@0/dist/element.js"></script>

<web-teleprompter></web-teleprompter>
```

### Attributes

| Attribute | Value | Default |
| --- | --- | --- |
| `theme` | `auto` (follows the system), `light`, `dark` | `auto` |
| `lang` | `en` or `id`, the UI language | the visitor's browser language |
| `persist` | `false`: keep no script or settings | the script and settings are kept (localStorage) |

### Colors

The element uses Shadow DOM, so your site's CSS can't break it (and vice versa).
Change its accent colors with CSS variables:

```css
web-teleprompter {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/teleprompter
```

```js
import '@chalidade/teleprompter/element' // registers <web-teleprompter>
```

In React, `<web-teleprompter theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { wordCount, advance, scrollMinutes, clampSpeed, restoreSettings } from '@chalidade/teleprompter'

wordCount('  Good evening,\n and welcome  ') // 4
clampSpeed(400) // 300 (px per second, 5–300)
advance(100, 40, 0.016) // 100.64: the next scroll position after one 60 Hz frame
advance(100, 40, 5) // 104: a long pause counts as 0.1 s, so the text never jumps
scrollMinutes(9600, 40) // 4
restoreSettings({ text: 'Hi', speed: 60 }) // { text: 'Hi', speed: 60, size: 48, margin: 12, mirror: false }
```

Scrolling follows frame time, so the speed is the same on 60 and 120 Hz screens, and the screen is kept awake while it runs. Keys: Space starts and pauses, ↑/↓ change the speed, R rewinds; on someone else's page they only act while focus is inside the element, so the page keeps its own keys. The script stays in the browser of the site that embeds the element; `persist="false"` turns that off.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
