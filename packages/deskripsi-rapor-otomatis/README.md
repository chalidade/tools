# @chalidade/deskripsi-rapor-otomatis

A report card comment generator for any website: one `<script>` tag, one element. Learning objectives and a table of scores become two sentences per student, ready to copy or save to Excel. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Report Card Comment Generator](https://lab.covatom.com/deskripsi-rapor-otomatis/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/deskripsi-rapor-otomatis@0/dist/element.js"></script>

<report-card-comments></report-card-comments>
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
report-card-comments {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/deskripsi-rapor-otomatis
```

```js
import '@chalidade/deskripsi-rapor-otomatis/element' // registers <report-card-comments>
```

In React, `<report-card-comments theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { describe } from '@chalidade/deskripsi-rapor-otomatis'

describe(
  'Emma',
  ['Finding the main idea', 'Writing descriptions', 'IPA spelling.'],
  [92, 70, 80],
  { kktp: 75, high: 90, prefix: true, lang: 'en' },
)
// 'Emma shows very good mastery in finding the main idea. Needs support in writing descriptions.'
```

The strongest objective is praised and the weakest named as needing support (below the pass mark `kktp`) or room to improve, the pattern of Indonesia's Kurikulum Merdeka reports. `lang` is `en` or `id`. Use NaN for a missing score.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
