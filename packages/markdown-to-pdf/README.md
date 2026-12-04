# @chalidade/markdown-to-pdf

A Markdown to PDF converter for any website: one `<script>` tag, one element. Type or open Markdown (or HTML, or plain text), see it laid out on A4 or Letter pages, and save it as a PDF or a Word document. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Markdown to PDF](https://lab.covatom.com/markdown-to-pdf/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/markdown-to-pdf@0/dist/element.js"></script>

<markdown-to-pdf></markdown-to-pdf>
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
markdown-to-pdf {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/markdown-to-pdf
```

```js
import '@chalidade/markdown-to-pdf/element' // registers <markdown-to-pdf>
```

In React, `<markdown-to-pdf theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { markdownToDocx, renderMarkdown, pageHtml, PAGE_CSS } from '@chalidade/markdown-to-pdf'

const docx = await markdownToDocx('# Title\n\nSome **bold** text.\n\n- one\n- [x] two', { page: 'a4', marginMm: 20, font: 'sans', breaks: false })
// a .docx Blob with real Word headings, lists, tables and links

const html = await renderMarkdown('# Hi\n\n*ok*', false) // sanitized: '<h1>Hi</h1>\n<p><em>ok</em></p>\n'
const page = pageHtml(html, { page: 'a4', marginMm: 20, font: 'serif', breaks: false }) // style it with PAGE_CSS
```

The HTML is sanitized with DOMPurify: scripts, forms, iframes, `javascript:` links and remote images are removed, so a document never makes the browser fetch anything. `renderHtml` does the same for an HTML file (inline styles kept, `<style>` sheets dropped). `markdownToDocx` runs in the browser and in Node; `renderMarkdown`/`renderHtml` need a DOM. The PDF itself is made by the element (as an image PDF, or through the browser's print dialog for a text PDF).

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
