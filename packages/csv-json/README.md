# @chalidade/csv-json

A CSV to JSON (and back) converter for any website: one `<script>` tag, one element. It detects the separator (comma, semicolon from Excel in decimal-comma locales, tab), reads quoted fields and line breaks inside quotes, and can keep numbers and true/false as their own type. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [CSV ↔ JSON](https://lab.covatom.com/csv-json/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/csv-json@0/dist/element.js"></script>

<csv-json></csv-json>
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
csv-json {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/csv-json
```

```js
import '@chalidade/csv-json/element' // registers <csv-json>
```

In React, `<csv-json theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { csvToJson, jsonToCsv, parseCsv } from '@chalidade/csv-json'

csvToJson('a,b\n1,x', { sep: ',', header: true, types: true }, 2).json
// [ { "a": 1, "b": "x" } ]

jsonToCsv('[{"a":1}]', ',').csv // "a\r\n1"
parseCsv('"x, y",z') // [["x, y", "z"]]
```

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
