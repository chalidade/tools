# @chalidade/kebiasaan

A habit tracker for any website: one `<script>` tag, one element. Daily habits or a number of times a week, streaks, a 20-week calendar, reminders, and a Quran reading plan that works out the pages per day and the expected finish. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Habit Tracker](https://lab.covatom.com/kebiasaan/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kebiasaan@0/dist/element.js"></script>

<habit-tracker></habit-tracker>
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
habit-tracker {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/kebiasaan
```

```js
import '@chalidade/kebiasaan/element' // registers <habit-tracker>
```

In React, `<habit-tracker theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { streak, longestStreak, rate, khatamStats } from '@chalidade/kebiasaan'

const habit = { id: '1', createdAt: 0, name: 'Read', freq: 'daily', perWeek: 7, days: ['2027-01-01', '2027-01-02', '2027-01-03'], remind: '' }
streak(habit, '2027-01-04')  // 3: today is still open, so it does not break the streak
longestStreak(habit)         // 3
rate(habit, '2027-01-04')    // 0.1: 3 of the last 30 days

const plan = { id: 'k', createdAt: 0, times: 1, start: '2027-01-01', target: '2027-01-30', before: 0,
  log: [{ date: '2027-01-01', pages: 20 }, { date: '2027-01-02', pages: 24 }] }
const s = khatamStats(plan, '2027-01-02')
s.left       // 560 of 604 pages
s.pace       // 22 pages a day
s.eta        // '2027-01-28'
s.currentJuz // 3
```

Dates are `YYYY-MM-DD` strings. The reading plan counts 604 pages. Reminders are notifications that only work while the page is open. Data is kept in the visitor's IndexedDB, on their device only, with backup to a file.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
