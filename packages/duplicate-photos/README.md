# @chalidade/duplicate-photos

A duplicate photo finder for any website: one `<script>` tag, one element. Drop a folder of photos to find exact copies and look-alikes (resized, re-saved, slightly edited), pick which one of each group to keep (the largest is suggested) and save the keepers as a ZIP. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Duplicate Photo Finder](https://lab.covatom.com/duplicate-photos/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/duplicate-photos@0/dist/element.js"></script>

<duplicate-photo-finder></duplicate-photo-finder>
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
duplicate-photo-finder {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/duplicate-photos
```

```js
import '@chalidade/duplicate-photos/element' // registers <duplicate-photo-finder>
```

In React, `<duplicate-photo-finder theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { hashImage, hamming, groupSimilar } from '@chalidade/duplicate-photos'

const hashes = await Promise.all(files.map(async (f) => (await hashImage(f)).hash)) // '0208208104104002', …
hamming('0208208104104002', '0608208104104002') // 1 bit apart: the same picture
groupSimilar(['0208208104104002', 'fdf7df7efbefbffd', '0608208104104002', null], 6)
// [[0, 2]]: indexes that belong together; unreadable photos are null
```

Each photo is reduced to a 64-bit difference hash (9×8 grey, one bit per neighbour comparison), so the comparison ignores size, format and small edits. The element uses 0 bits for "identical", 6 for "similar" and 12 for "loose". `hashImage` needs `createImageBitmap` and `OffscreenCanvas` (browsers, also in a worker; the element hashes in an inline worker). `dhash`, `hamming` and `groupSimilar` are plain functions.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
