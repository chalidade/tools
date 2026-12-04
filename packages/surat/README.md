# @chalidade/surat

A letter generator for any website: one `<script>` tag, one element. Pick a letter (job application, leave or sick note, power of attorney, statement, resignation), fill in the form and see the letter laid out in formal Indonesian, then save it as a PDF or a Word file. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Letter Generator](https://lab.covatom.com/surat/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/surat@0/dist/element.js"></script>

<letter-generator></letter-generator>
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
letter-generator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/surat
```

```js
import '@chalidade/surat/element' // registers <letter-generator>
```

In React, `<letter-generator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { TEMPLATES, headerLine, letterPdf, letterDocx } from '@chalidade/surat'

TEMPLATES.map((t) => t.id) // ['lamaran', 'izin', 'kuasa', 'pernyataan', 'resign']

const letter = TEMPLATES.find((t) => t.id === 'lamaran').build({
  place: 'Bandung', date: '2026-12-04', hrd: 'HRD PT Maju Jaya', position: 'Staf Administrasi', name: 'Ani',
})
letter.subject // 'Lamaran Pekerjaan sebagai Staf Administrasi'
headerLine(letter) // 'Bandung, 4 Desember 2026'

const pdf = await letterPdf(letter) // Blob, application/pdf
const docx = await letterDocx(letter) // Blob, Word document
```

Each template lists its form `fields` (key, Indonesian and English label, kind) and a `build(values)` that returns a `Letter`: plain data you can also render yourself. Empty fields become "…". The letters themselves are in Indonesian; the form labels follow the `lang` attribute.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
