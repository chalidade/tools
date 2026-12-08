# @chalidade/encrypt-file

A file encryptor for any website: one `<script>` tag, one element. Lock any file with a password and unlock it again later. The original file name is kept inside the locked file. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Encrypt File](https://lab.covatom.com/encrypt-file/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/encrypt-file@0/dist/element.js"></script>

<encrypt-file></encrypt-file>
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
encrypt-file {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/encrypt-file
```

```js
import '@chalidade/encrypt-file/element' // registers <encrypt-file>
```

In React, `<encrypt-file theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { encryptBytes, decryptBytes, isEncrypted, BadPasswordError } from '@chalidade/encrypt-file'

const data = new TextEncoder().encode('hello secret')
const locked = await encryptBytes(data, 'note.txt', 'pw123') // Uint8Array, 77 bytes
isEncrypted(locked) // true

const { name, data: plain } = await decryptBytes(locked, 'pw123')
name // 'note.txt'

try {
  await decryptBytes(locked, 'wrong')
} catch (err) {
  err instanceof BadPasswordError // true
}
```

AES-256-GCM with a key from PBKDF2-SHA-256 (600,000 iterations, random 16-byte salt). The header (magic `TWLENC1`, iteration count, salt, IV) is authenticated too, so a changed byte anywhere fails to decrypt. Uses WebCrypto: runs in the browser and in Node 20+. There is no way to recover a forgotten password.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
