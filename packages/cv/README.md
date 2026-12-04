# @chalidade/cv

An ATS-friendly CV / resume builder for any website: one `<script>` tag, one element. Fill in the sections (summary, experience, education, skills, projects, certifications, languages), reorder them, choose a classic, modern or compact layout and headings in Indonesian or English, then save a PDF or Word file, plus a JSON file to keep editing later. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [CV Builder](https://lab.covatom.com/cv/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/cv@0/dist/element.js"></script>

<cv-builder></cv-builder>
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
cv-builder {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/cv
```

```js
import '@chalidade/cv/element' // registers <cv-builder>
```

In React, `<cv-builder theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { sampleCv, buildDoc, parseCv, cvFileName, cvPdf, cvDocx } from '@chalidade/cv'

const data = sampleCv('en')
const doc = buildDoc(data)
doc.name // 'Alex Morgan'
doc.sections.map((s) => s.heading)
// ['Summary', 'Work Experience', 'Education', 'Skills', 'Projects', 'Certifications', 'Languages']

const pdf = await cvPdf(doc, 'modern') // Blob, application/pdf
const docx = await cvDocx(doc, 'classic') // Blob, Word document
cvFileName(data) // 'cv-alex-morgan'

parseCv(JSON.stringify(data))?.name // 'Alex Morgan': reads a saved JSON back
```

`CvData` holds the fields as typed (bullets and skills as text, one per line or comma-separated), `order` (which sections, in which order) and `lang` for the headings. `buildDoc` turns it into a `CvDoc` that both writers share. Layouts: `classic`, `modern`, `compact` (`STYLES`). The PDF uses the standard Helvetica font: one column, real text, no tables, which is what applicant tracking systems read best.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
