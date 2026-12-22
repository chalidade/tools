# @chalidade/playground

A code playground for any website: one `<script>` tag, one element. Three CodeMirror editors (HTML, CSS, JavaScript) with a live preview in a sandboxed iframe and its console, saved in the visitor's browser, and exported as one HTML file or a ZIP with separate files. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [HTML/CSS/JS Playground](https://lab.covatom.com/playground/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/playground@0/dist/element.js"></script>

<code-playground></code-playground>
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
code-playground {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/playground
```

```js
import '@chalidade/playground/element' // registers <code-playground>
```

In React, `<code-playground theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { starterFor, singleHtml } from '@chalidade/playground'

const project = { name: 'Demo', html: '<h1>Hi</h1>', css: 'h1 { color: red }', js: 'console.log(1)' }
singleHtml(project)
// '<!doctype html>\n<html lang="id">\n<head>\n<meta charset="utf-8"> … <style>h1 { color: red }</style> … <script>console.log(1)</script>'

starterFor('en') // { html, css, js }: the example the editor opens with (STARTER / STARTER_EN)
```

`previewDoc(project, token)` builds the document the preview iframe runs: it adds a small script that forwards `console` calls and errors to the parent with `postMessage`, tagged with `token` so messages from other frames are ignored. `zipIndex` is the `index.html` that links `style.css` and `script.js` in the ZIP export. The preview iframe is sandboxed (`allow-scripts allow-modals allow-forms`, no same-origin), so code typed into it cannot reach the host page.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
