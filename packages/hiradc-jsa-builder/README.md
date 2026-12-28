# @chalidade/hiradc-jsa-builder

A job safety analysis (JSA) and HIRADC builder for any website: one `<script>` tag, one element. Break a job into steps, score each hazard on a 5×5 matrix, add controls from elimination to PPE, and save the form to Excel or print it. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [JSA & HIRADC Builder](https://lab.covatom.com/hiradc-jsa-builder/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/hiradc-jsa-builder@0/dist/element.js"></script>

<risk-assessment-builder></risk-assessment-builder>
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
risk-assessment-builder {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/hiradc-jsa-builder
```

```js
import '@chalidade/hiradc-jsa-builder/element' // registers <risk-assessment-builder>
```

In React, `<risk-assessment-builder theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { level, levelName, LEVEL_COLOR, LIKELIHOOD, CONTROLS } from '@chalidade/hiradc-jsa-builder'

level(3 * 5)        // 'high': likelihood 3 × severity 5
levelName('high')   // 'High'
LEVEL_COLOR.high    // '#f97316'
LIKELIHOOD()[2]     // '3 Possible'
CONTROLS().map(([key]) => key) // ['elim', 'subst', 'eng', 'admin', 'ppe']
```

Scores 1–4 are low, 5–9 medium, 10–16 high and 20–25 extreme. Names come in Indonesian when the browser prefers Indonesian or Malay, otherwise in English. Adjust the criteria to your own procedure. The element keeps the form in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
