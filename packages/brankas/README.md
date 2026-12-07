# @chalidade/brankas

A private file vault for any website: one `<script>` tag, one element. Visitors lock a vault with a password, add photos and documents (ID cards, certificates, receipts), and open them later on the same device. Everything is encrypted before it is stored, and the whole vault can be saved as one encrypted backup file. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [File Vault](https://lab.covatom.com/brankas/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/brankas@0/dist/element.js"></script>

<file-vault></file-vault>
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
file-vault {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/brankas
```

```js
import '@chalidade/brankas/element' // registers <file-vault>
```

In React, `<file-vault theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { createVault, unlockVault, sealItem, openItem, buildBackup, parseBackup, BadPasswordError } from '@chalidade/brankas'

const { meta, key } = await createVault('vault-pw') // store `meta` anywhere; it holds no secret
const rec = await sealItem(key, { name: 'id.jpg', type: 'image/jpeg', added: Date.now(), data: bytes })
const item = await openItem(key, rec) // { id, name: 'id.jpg', type, added, data }

const backup = buildBackup(meta, [rec]) // one Uint8Array, still encrypted
const restored = parseBackup(backup)
const key2 = await unlockVault(restored.meta, 'vault-pw') // throws BadPasswordError on a wrong password
```

AES-256-GCM, key from PBKDF2-SHA-256 (600,000 iterations); each file is sealed with its own IV, and a small encrypted marker proves the password. The element keeps the vault in the browser's IndexedDB (database `toowl-brankas`) on the site where it is embedded, so a vault stays on that device and that site; files up to 25 MB each (`MAX_FILE`). The headless API runs in the browser and in Node 20+ and leaves storage to you.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
