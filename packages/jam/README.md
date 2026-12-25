# @chalidade/jam

A clock with alarms and world time for any website: one `<script>` tag, one element. Digital or analog face, 12 or 24 hours, a dim night mode and full screen, alarms that repeat on chosen days with a five-minute snooze, and the local time of any city. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Clock & Alarm](https://lab.covatom.com/jam/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/jam@0/dist/element.js"></script>

<alarm-clock></alarm-clock>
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
alarm-clock {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/jam
```

```js
import '@chalidade/jam/element' // registers <alarm-clock>
```

In React, `<alarm-clock theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { isDue, minutesUntil, zoneOffset, cityOf } from '@chalidade/jam'

const alarm = { id: 'a', time: '07:00', label: 'Wake up', days: [1, 2, 3, 4, 5], on: true }
isDue(alarm, new Date(2027, 0, 4, 7, 0))         // true: Monday, 07:00
isDue(alarm, new Date(2027, 0, 3, 7, 0))         // false: Sunday
minutesUntil(alarm, new Date(2027, 0, 1, 22, 0)) // 3420: Friday 22:00 to Monday 07:00

zoneOffset('Asia/Tokyo', new Date())             // 540 minutes ahead of UTC
cityOf('Asia/Kuala_Lumpur')                      // 'Kuala Lumpur'
```

Days are numbers, 0 = Sunday; an empty list means the alarm rings once. Sounds and notifications only work while the page is open. Alarms and cities are kept in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
