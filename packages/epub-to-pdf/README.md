# @chalidade/epub-to-pdf

An EPUB to PDF converter for any website: one `<script>` tag, one element. Drop an EPUB e-book (or an ODT document) and get a paged A4 or Letter PDF with its chapters, headings and pictures, ready to print or read on any device. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [EPUB to PDF](https://lab.covatom.com/epub-to-pdf/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/epub-to-pdf@0/dist/element.js"></script>

<epub-to-pdf></epub-to-pdf>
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
epub-to-pdf {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/epub-to-pdf
```

```js
import '@chalidade/epub-to-pdf/element' // registers <epub-to-pdf>
```

In React, `<epub-to-pdf theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { readEpub, readOdt, NotEpubError } from '@chalidade/epub-to-pdf'

try {
  const book = await readEpub(epubFile, (done, total) => console.log(`${done}/${total} chapters`))
  book.title       // 'Test Book'
  book.chapters[0] // '<h1>Chapter One</h1><p>Hello <b>world</b>.</p>' (sanitized HTML)
} catch (err) {
  if (err instanceof NotEpubError) console.log('not an EPUB')
}

const doc = await readOdt(odtFile) // same { title, chapters } shape
```

Chapters are sanitized with DOMPurify: the book's scripts, its own CSS and remote images are dropped, and pictures inside the book become `data:` URLs, so opening a book never makes the browser fetch anything. `readEpub` and `readOdt` need a DOM (browser only). The PDF itself is made by the element, as an image PDF or through the browser's print dialog for a text PDF.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
