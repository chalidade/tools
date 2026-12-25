# @chalidade/pomodoro

A Pomodoro timer for any website: one `<script>` tag, one element. Focus sessions with short and long breaks, your own lengths, the next session started automatically if you like, the task you are working on, and a chart of the last seven days. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Pomodoro Timer](https://lab.covatom.com/pomodoro/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/pomodoro@0/dist/element.js"></script>

<pomodoro-timer></pomodoro-timer>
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
pomodoro-timer {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/pomodoro
```

```js
import '@chalidade/pomodoro/element' // registers <pomodoro-timer>
```

In React, `<pomodoro-timer theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { DEFAULT_LENGTHS, lengthOf, nextPhase } from '@chalidade/pomodoro'

DEFAULT_LENGTHS                    // { focus: 25, short: 5, long: 15, every: 4 }
lengthOf('long', DEFAULT_LENGTHS)  // 900000 ms

nextPhase('focus', 0, 4) // { phase: 'short', done: 1 }
nextPhase('focus', 3, 4) // { phase: 'long', done: 4 }
nextPhase('long', 4, 4)  // { phase: 'focus', done: 0 }
```

`done` counts the focus sessions finished in the cycle; pass it back in each time. Sounds and notifications only work while the page is open. Settings and history are kept in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
