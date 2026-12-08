# @chalidade/papan-skor

A scoreboard for any website: one `<script>` tag, one element. Two to six teams with their own names and colours, tap or swipe to score, sets won, and a stopwatch or a countdown with a buzz at the end. Full screen turns a phone or a TV into a big board for futsal, badminton, quiz nights or class games. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Scoreboard](https://lab.covatom.com/papan-skor/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/papan-skor@0/dist/element.js"></script>

<game-scoreboard></game-scoreboard>
```

### Attributes

| Attribute | Value | Default |
| --- | --- | --- |
| `theme` | `auto` (follows the system), `light`, `dark` | `auto` |
| `lang` | `en` or `id`, the UI language | the visitor's browser language |
| `persist` | `false`: start fresh on every visit | the board is kept (localStorage) |

### Colors

The element uses Shadow DOM, so your site's CSS can't break it (and vice versa).
Change its accent colors with CSS variables:

```css
game-scoreboard {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/papan-skor
```

```js
import '@chalidade/papan-skor/element' // registers <game-scoreboard>
```

In React, `<game-scoreboard theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { freshBoard, addPoints, winSet, leaders, shownSeconds, clock } from '@chalidade/papan-skor'

const board = freshBoard() // teams 'Team A' and 'Team B', stopwatch, round 1
let teams = addPoints(board.teams, 0, 3) // scores [3, 0]; a score never drops below 0
leaders(teams) // [0]
teams = winSet(teams, 0) // Team A gets a set, scores back to 0

clock(shownSeconds(600, 125.4)) // '07:54' left on a 10-minute countdown
```

The clock is read from `performance.now()`, so a throttled background tab keeps the right time, and the screen is kept awake (Wake Lock) while the clock runs or the board is full screen. In full screen, tap a team's card for +1 and swipe down for −1. The board stays in the browser of the site that embeds the element; `persist="false"` turns that off.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
