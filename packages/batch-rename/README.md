# @chalidade/batch-rename

A batch file renamer for any website: one `<script>` tag, one element. Drop many files, build their new names from a pattern (running number, original name, file date, the photo's EXIF date), change the case, preview every name and save them all in one ZIP. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Batch Rename Files](https://lab.covatom.com/batch-rename/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/batch-rename@0/dist/element.js"></script>

<batch-rename></batch-rename>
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
batch-rename {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/batch-rename
```

```js
import '@chalidade/batch-rename/element' // registers <batch-rename>
```

In React, `<batch-rename theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { renameAll, newName, parseExifDate } from '@chalidade/batch-rename'

const opts = { pattern: 'holiday-{n}', start: 1, step: 1, pad: 3, keepExt: true, caseMode: 'keep' }
renameAll([{ name: 'IMG_0001.JPG', modified: 0 }, { name: 'IMG_0002.jpg', modified: 0 }], opts)
// ['holiday-001.jpg', 'holiday-002.jpg']
renameAll([{ name: 'a.txt', modified: 0 }, { name: 'b.txt', modified: 0 }], { ...opts, pattern: 'same' })
// ['same.txt', 'same (2).txt']: nothing overwrites another

const taken = parseExifDate('2024:05:17 14:03:09')
newName({ name: 'x.HEIC', modified: 0, taken }, 0, { ...opts, pattern: '{photo}_{photo-time}' })
// '2024-05-17_14-03-09.heic'
```

Tokens: `{n}`, `{name}`, `{date}`, `{time}`, `{photo}` (EXIF date, falling back to the file date) and `{photo-time}`; anything else is kept as typed, minus the characters Windows, macOS and Android refuse. A browser cannot rename files on the visitor's disk, so the element saves a ZIP of renamed copies. The naming functions are pure and run anywhere.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
