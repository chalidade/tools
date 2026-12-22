# @chalidade/json-to-types

A JSON-to-types generator for any website: one `<script>` tag, one element. Paste a JSON sample (an API response, a config file) and get TypeScript interfaces, a Zod schema, Go structs, Python dataclasses or Pydantic models, Kotlin data classes or C# classes. Arrays of objects are merged, so keys missing from some items become optional. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [JSON to Code Types](https://lab.covatom.com/json-to-types/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/json-to-types@0/dist/element.js"></script>

<json-to-types></json-to-types>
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
json-to-types {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/json-to-types
```

```js
import '@chalidade/json-to-types/element' // registers <json-to-types>
```

In React, `<json-to-types theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { generate } from '@chalidade/json-to-types'

const sample = { id: 1, name: 'Ana', items: [{ sku: 'x', qty: 2 }, { sku: 'y' }] }
generate(sample, { lang: 'ts', root: 'User', optional: true, nullable: true, tsType: false, pydantic: false })
// export interface User {
//   id: number
//   name: string
//   items: Item[]
// }
//
// export interface Item {
//   sku: string
//   qty?: number
// }
```

`lang` is `'ts' | 'zod' | 'go' | 'python' | 'kotlin' | 'csharp'`. `optional` marks keys missing from some array items as optional; `nullable` keeps `null` in a key's type when some items have it (`b: null | string`; off, the `null` is dropped); `tsType` writes `type X = {…}` instead of interfaces; `pydantic` writes `BaseModel` classes instead of dataclasses. `infer` and `merge` expose the type tree (`T`) the generator works from.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
