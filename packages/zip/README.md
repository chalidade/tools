# @chalidade/zip

A ZIP tool for any website: one `<script>` tag, one element. Drop files or a whole folder (its paths kept) and save them as one ZIP, stored or compressed; or open a ZIP, see what is inside, and extract one file or everything. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [ZIP: Make & Open](https://lab.covatom.com/zip/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/zip@0/dist/element.js"></script>

<zip-archiver></zip-archiver>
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
zip-archiver {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/zip
```

```js
import '@chalidade/zip/element' // registers <zip-archiver>
```

In React, `<zip-archiver theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { createZip, safePath, uniquePaths } from '@chalidade/zip'

const zip = await createZip([new File(['hello'], 'a.txt'), new File(['hello'], 'a.txt')], 'normal', (pct) => {})
// a Blob (application/zip); the second file is stored as 'a (2).txt'

safePath('../../etc/passwd') // 'etc/passwd': no entry can climb out of its folder
uniquePaths(['a.txt', 'a.txt', 'b/a.txt']) // ['a.txt', 'a (2).txt', 'b/a.txt']
```

Levels: `store` (no compression), `normal` (deflate 6) and `max` (deflate 9). `filePath(file)` gives a dropped file's path inside its folder. Opening and extracting ZIPs is in the element; for that in your own code, use JSZip directly.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
