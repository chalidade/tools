# @chalidade/stopwatch

A stopwatch and countdown timers for any website: one `<script>` tag, one element. Laps with the fastest and slowest marked, several named timers at once, and full screen. Time is measured against the clock, so a reload or a background tab loses nothing. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Stopwatch & Timer](https://lab.covatom.com/stopwatch/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/stopwatch@0/dist/element.js"></script>

<stopwatch-timer></stopwatch-timer>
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
stopwatch-timer {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/stopwatch
```

```js
import '@chalidade/stopwatch/element' // registers <stopwatch-timer>
```

In React, `<stopwatch-timer theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { NEW_WATCH, startWatch, lapWatch, pauseWatch, elapsed, splits, parseDuration } from '@chalidade/stopwatch'

let watch = startWatch(NEW_WATCH, 0) // times are Date.now() values; small numbers here
for (const at of [12000, 22000, 37000]) watch = lapWatch(watch, at)
watch = pauseWatch(watch, 40000)
elapsed(watch, 99999) // 40000: paused, so later times don't count
splits(watch.laps)    // { s: [12000, 10000, 15000], best: 1, worst: 2 }

parseDuration('1:30') // 90000 ms
parseDuration('90')   // 5400000 ms: a single number is minutes
```

The state is plain JSON and every function returns a new one. `newCountdown`, `runCountdown`, `pauseCountdown`, `resetCountdown`, `addTime` and `remaining` do the same for a timer. Sounds and notifications only work while the page is open.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
