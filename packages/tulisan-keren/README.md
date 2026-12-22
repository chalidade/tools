# @chalidade/tulisan-keren

A fancy text generator for any website: one `<script>` tag, one element. Type once and see the text in 20 Unicode styles (bold, italic, script, double-struck, bubble, small caps, strikethrough and more), each with a copy button, to paste into bios, captions and names. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Fancy Text Generator](https://lab.covatom.com/tulisan-keren/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/tulisan-keren@0/dist/element.js"></script>

<fancy-text-generator></fancy-text-generator>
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
fancy-text-generator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/tulisan-keren
```

```js
import '@chalidade/tulisan-keren/element' // registers <fancy-text-generator>
```

In React, `<fancy-text-generator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { STYLES } from '@chalidade/tulisan-keren'

STYLES.length // 20
STYLES.map((s) => s.convert('Hello 123')).slice(0, 4)
// ['𝐇𝐞𝐥𝐥𝐨 𝟏𝟐𝟑', '𝐻𝑒𝑙𝑙𝑜 123', '𝑯𝒆𝒍𝒍𝒐 123', '𝗛𝗲𝗹𝗹𝗼 𝟭𝟮𝟯']

const bold = STYLES.find((s) => s.id === 'bold')
bold.convert('Toowl') // '𝐓𝐨𝐨𝐰𝐥'
```

Each style has an `id`, a `label` (`[Indonesian, English]`) and `convert`. Characters a style has no Unicode form for are kept as they are. Screen readers may read these characters letter by letter, so keep important text plain.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
