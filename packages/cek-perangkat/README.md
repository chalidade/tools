# @chalidade/cek-perangkat

A phone and laptop tester for any website: one `<script>` tag, one element. Check a device step by step before buying or selling it: dead pixels, touch screen, keyboard, speakers, microphone, camera, vibration and motion sensors, then copy a summary for the listing or the chat. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Device Test](https://lab.covatom.com/cek-perangkat/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/cek-perangkat@0/dist/element.js"></script>

<device-test></device-test>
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
device-test {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/cek-perangkat
```

```js
import '@chalidade/cek-perangkat/element' // registers <device-test>
```

In React, `<device-test theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { buildSummary, keyLabel, coverage, cellAt } from '@chalidade/cek-perangkat'

keyLabel('ArrowUp') // '↑'
coverage(new Set([1, 2, 3]), 12) // 0.25 of the touch grid
cellAt(50, 10, 100, 100, 4, 4) // 2: the cell a touch at (50, 10) lands in

buildSummary(
  [{ label: 'Touch screen', verdict: 'pass' }, { label: 'Speaker', verdict: 'fail' }],
  [['Screen', '1920×1080']],
  { title: 'Device test', pass: 'OK', fail: 'Problem', skip: 'Skipped', pending: 'Not tested' },
)
// 'Device test\n\n✔ Touch screen: OK\n✘ Speaker: Problem\n\n1/2 ok, 1 problem\n\nScreen: 1920×1080'
```

The microphone and camera tests ask the visitor for permission; they need HTTPS, and inside an iframe the frame needs `allow="camera; microphone"`. Vibration is not available in Safari on iPhone, and iPhones ask before sharing motion sensors. Nothing is recorded or kept: the microphone plays back on the device and the camera only shows a live preview. The headless helpers run anywhere.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
