# @chalidade/yaml-json

A YAML to JSON (and back) converter for any website: one `<script>` tag, one element. Errors point at the line and column, several YAML documents split by `---` become one array, and anchors and aliases are expanded. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [YAML ↔ JSON](https://lab.covatom.com/yaml-json/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/yaml-json@0/dist/element.js"></script>

<yaml-json></yaml-json>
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
yaml-json {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/yaml-json
```

```js
import '@chalidade/yaml-json/element' // registers <yaml-json>
```

In React, `<yaml-json theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { yamlToJson, jsonToYaml } from '@chalidade/yaml-json'

(await yamlToJson('name: toowl\ntools:\n  - pdf', 2)).out
// '{\n  "name": "toowl",\n  "tools": [\n    "pdf"\n  ]\n}'

await yamlToJson('a: 1\n---\nb: 2', 0) // { out: '[{"a":1},{"b":2}]', docs: 2 }
(await jsonToYaml('{"tools":["pdf"]}')).out // 'tools:\n  - pdf\n'
```

Both functions throw an `Error` whose message starts with `Line N, column M:` on input they cannot read. An indent of `0` gives one-line JSON. YAML comments are dropped, because JSON has none. Parsing uses [yaml](https://github.com/eemeli/yaml) (ISC).

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
