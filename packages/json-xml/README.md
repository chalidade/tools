# @chalidade/json-xml

An XML to JSON (and back) converter for any website: one `<script>` tag, one element. Attributes become `@name` keys, text next to child elements becomes `#text`, and repeated elements become arrays. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [JSON ↔ XML](https://lab.covatom.com/json-xml/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/json-xml@0/dist/element.js"></script>

<json-xml></json-xml>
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
json-xml {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/json-xml
```

```js
import '@chalidade/json-xml/element' // registers <json-xml>
```

In React, `<json-xml theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { xmlToJson, jsonToXml } from '@chalidade/json-xml'

xmlToJson('<a n="1">hi</a>', { typed: true, indent: 2 })
jsonToXml('{"a":1}', { indent: 2, root: 'root' })
// <?xml version="1.0" encoding="UTF-8"?>\n<a>1</a>
```

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
