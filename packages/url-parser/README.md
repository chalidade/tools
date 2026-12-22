# @chalidade/url-parser

A URL parser for any website: one `<script>` tag, one element. Paste a URL and see its protocol, user, host, port, path, query parameters (decoded, one row each) and fragment; edit any part or the parameter table and copy the rebuilt URL, encoded correctly. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [URL Parser](https://lab.covatom.com/url-parser/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/url-parser@0/dist/element.js"></script>

<url-parser></url-parser>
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
url-parser {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/url-parser
```

```js
import '@chalidade/url-parser/element' // registers <url-parser>
```

In React, `<url-parser theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { parseUrl, buildUrl } from '@chalidade/url-parser'

const p = parseUrl('https://user@example.com:8080/a/b?q=kopi%20susu&x=1#top')
// { protocol: 'https', username: 'user', password: '', host: 'example.com', port: '8080',
//   path: '/a/b', query: [['q', 'kopi susu'], ['x', '1']], hash: 'top' }

p.query.push(['y', 'a b'])
buildUrl(p) // 'https://user@example.com:8080/a/b?q=kopi%20susu&x=1&y=a%20b#top'
```

Query values are decoded in `parseUrl` and percent-encoded again by `buildUrl`; repeated keys stay as separate rows in order. `parseUrl` throws an `Error` for text that is not a URL.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
