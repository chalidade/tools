# @chalidade/template-skripsi

An Indonesian thesis (skripsi) template maker for any website: one `<script>` tag, one element. Set the margins, font, spacing and chapters your campus asks for and get a Word file with a cover, roman-numbered front matter and an automatic table of contents. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Thesis Template Maker](https://lab.covatom.com/template-skripsi/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/template-skripsi@0/dist/element.js"></script>

<thesis-template-maker></thesis-template-maker>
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
thesis-template-maker {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/template-skripsi
```

```js
import '@chalidade/template-skripsi/element' // registers <thesis-template-maker>
```

In React, `<thesis-template-maker theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { buildDocx, PRESETS } from '@chalidade/template-skripsi'

const file = await buildDocx(
  { kind: 'Skripsi', title: 'Pengaruh Media Digital', name: 'Budi', nim: '123', prodi: 'Informatika', faculty: 'Teknik', university: 'Universitas Contoh', city: 'Bandung', year: '2027', advisors: 'Dr. A\nDr. B', purpose: '' },
  { top: 4, left: 4, bottom: 3, right: 3, font: 'Times New Roman', size: 12, spacing: 2, indent: 1.25, pageNum: 'bottom-center', subStyle: 'decimal' },
  { approval: true, statement: true, preface: true, abstractId: true, abstractEn: true, toc: true, tables: true, figures: true, appendices: true },
  PRESETS.kuanti, // or kuali, ta, or your own [{ title, subs }]
  null,           // campus logo: { data, type, w, h }
) // Blob, .docx
```

The document is in Indonesian (BAB I, DAFTAR ISI, …) whatever the UI language. Word fills in the table of contents when it opens the file and asks to update fields. The element keeps its content in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
