# @chalidade/minify

A code minifier and beautifier for any website: one `<script>` tag, one element. Minify JavaScript with Terser, CSS with CSSO and HTML (including its inline scripts and styles), or beautify any of the three. It shows the size before and after (gzip too), and syntax errors with their line. The work runs in a worker, so the page stays responsive. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Minify HTML, CSS, JS](https://lab.covatom.com/minify/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/minify@0/dist/element.js"></script>

<code-minifier></code-minifier>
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
code-minifier {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/minify
```

```js
import '@chalidade/minify/element' // registers <code-minifier>
```

In React, `<code-minifier theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { minifyJs, minifyCss, minifyHtml, beautifyCode, CodeError } from '@chalidade/minify'

await minifyJs('function add(first, second) { return first + second }') // "function add(d,n){return d+n}"
minifyCss('a { color: #ff0000; margin: 0px 0px }') // "a{color:red;margin:0}"
await minifyHtml('<div>\n  <p>Hello   world</p>\n</div>') // "<div><p>Hello world</p></div>"
beautifyCode('css', 'a{color:red;margin:0}', 2) // "a {\n  color: red;\n  margin: 0\n}\n"

try { await minifyJs('let = ;') } catch (e) { e instanceof CodeError && e.line } // 1
```

Comments starting with `/*!`, `@license` or `@preserve` are kept. Uses [Terser](https://github.com/terser/terser) (BSD-2-Clause), [CSSO](https://github.com/css/csso) (MIT) and [js-beautify](https://github.com/beautifier/js-beautify) (MIT).

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
