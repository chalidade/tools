# @chalidade/checklist-inspeksi-k3

A workplace safety inspection checklist for any website: one `<script>` tag, one element. Templates for PPE, fire extinguishers, scaffolding, first-aid boxes, electrical and housekeeping, with photos of findings, a signature and a PDF report. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Safety Inspection Checklist](https://lab.covatom.com/checklist-inspeksi-k3/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/checklist-inspeksi-k3@0/dist/element.js"></script>

<safety-inspection-checklist></safety-inspection-checklist>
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
safety-inspection-checklist {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/checklist-inspeksi-k3
```

```js
import '@chalidade/checklist-inspeksi-k3/element' // registers <safety-inspection-checklist>
```

In React, `<safety-inspection-checklist theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { TEMPLATES, reportPdf } from '@chalidade/checklist-inspeksi-k3'

const { name, items } = TEMPLATES().apar // 'Fire extinguishers', 8 items
items[0] // 'Gauge in the green'

const pdf = await reportPdf({
  title: 'Monthly extinguisher check',
  place: 'Warehouse A',
  inspector: 'Sari',
  date: '2026-12-28',
  items: items.map((text, i) => ({
    id: String(i), text,
    answer: i === 4 ? 'no' : 'ok', // 'ok', 'no', 'na' or ''
    note: i === 4 ? 'Refill overdue' : '',
  })),
}) // Blob, application/pdf
```

Templates: `apd` (PPE), `apar` (fire extinguishers), `scaffold`, `p3k` (first aid), `listrik` (electrical) and `housekeeping`, based on common Indonesian inspection forms. Text comes in Indonesian when the browser prefers Indonesian or Malay, otherwise in English. `photo` (JPEG) and `signature` (PNG) are data URLs. The element keeps answers and photos in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
