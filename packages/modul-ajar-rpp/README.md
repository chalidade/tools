# @chalidade/modul-ajar-rpp

A lesson plan maker for any website: one `<script>` tag, one element. Fill in the objectives, activities and assessment and get a tidy lesson plan (Indonesian modul ajar / RPP) as a Word file or a printout. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Lesson Plan Maker](https://lab.covatom.com/modul-ajar-rpp/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/modul-ajar-rpp@0/dist/element.js"></script>

<lesson-plan-maker></lesson-plan-maker>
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
lesson-plan-maker {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/modul-ajar-rpp
```

```js
import '@chalidade/modul-ajar-rpp/element' // registers <lesson-plan-maker>
```

In React, `<lesson-plan-maker theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { blank, planBlocks, docxBlob } from '@chalidade/modul-ajar-rpp'

const plan = {
  ...blank(),                // an example plan
  subject: 'Maths',
  topic: 'Fractions',
  dims: ['Kolaborasi'],      // Indonesian names, see DIMENSIONS
}
const blocks = planBlocks(plan)
blocks[0] // { kind: 'title', text: 'LESSON PLAN: MATHS — FRACTIONS' }

const file = await docxBlob(blocks) // Blob, .docx
```

Frames: `pm` (Pembelajaran Mendalam, 2025) and `km` (Kurikulum Merdeka). Text comes in Indonesian when the browser prefers Indonesian or Malay, otherwise in English. The element keeps its content in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
