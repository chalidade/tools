# @chalidade/timer-latihan-repetisi

An exercise rep timer for any website: one `<script>` tag, one element. Set the sets, reps, hold time and rests, press start and follow the colors and sounds: one tone to work, another to rest, short beeps for the last three seconds. Made for physiotherapy, planks and strength training. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Exercise Rep Timer](https://lab.covatom.com/timer-latihan-repetisi/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/timer-latihan-repetisi@0/dist/element.js"></script>

<rep-timer></rep-timer>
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
rep-timer {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/timer-latihan-repetisi
```

```js
import '@chalidade/timer-latihan-repetisi/element' // registers <rep-timer>
```

In React, `<rep-timer theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { plan, totalSeconds } from '@chalidade/timer-latihan-repetisi'

// 3 sets of 10 reps, 5 s hold, 3 s between reps, 60 s between sets
const phases = plan(3, 10, 5, 3, 60)
phases.length        // 61
phases[1]            // { kind: 'hold', set: 1, rep: 1, len: 5 }
totalSeconds(phases) // 356
```

The first phase is five seconds to get ready. The screen stays on while the timer runs, where the browser allows it.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
