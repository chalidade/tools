# @chalidade/cron

A cron explainer for any website: one `<script>` tag, one element. Type an expression and it says in plain words when it runs and lists the next runs in the visitor's time zone and UTC; a builder writes common schedules for you. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Cron Expression](https://lab.covatom.com/cron/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/cron@0/dist/element.js"></script>

<cron-explainer></cron-explainer>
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
cron-explainer {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/cron
```

```js
import '@chalidade/cron/element' // registers <cron-explainer>
```

In React, `<cron-explainer theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { parseCron, describe, nextRuns } from '@chalidade/cron'

const p = parseCron('*/15 9-17 * * 1-5')
describe(p) // "Every 15 minutes, hour 9 through 17, day of week Monday through Friday."
nextRuns(p, new Date(), 5) // the next five Date objects
```

Standard 5-field crontab, plus a 6th seconds field as in Quartz and node-cron, `*/n`, ranges, lists, names (`JAN`, `MON`) and `@daily`/`@hourly`. Invalid input throws `CronError`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
