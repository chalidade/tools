# @chalidade/hash

A checksum tool for any website: one `<script>` tag, one element. MD5, SHA-1, SHA-256, SHA-384 and SHA-512 of text or of files of any size (hashed in pieces in a worker, so multi-GB files never sit in memory), and a box to compare against a published checksum. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Hash Generator](https://lab.covatom.com/hash/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/hash@0/dist/element.js"></script>

<hash-generator></hash-generator>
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
hash-generator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/hash
```

```js
import '@chalidade/hash/element' // registers <hash-generator>
```

In React, `<hash-generator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { hashText, hashers } from '@chalidade/hash'

(await hashText('abc'))['SHA-256']
// "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"

const h = await hashers() // feed bytes in pieces
h.update(chunk); h.digest() // { MD5, 'SHA-1', 'SHA-256', 'SHA-384', 'SHA-512' }
```

MD5 and SHA-1 are no longer safe for security (signatures, passwords); use them only to check that a file is intact. Hashing uses [hash-wasm](https://github.com/Daninet/hash-wasm) (MIT).

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
