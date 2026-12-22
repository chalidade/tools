# @chalidade/curl

A cURL converter for any website: one `<script>` tag, one element. Paste a cURL command (for example "Copy as cURL" from the browser's DevTools) and get the same request as fetch, axios, Python requests, Go net/http or PHP cURL; edit the method, headers and body and build a cURL command back. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [cURL to Code](https://lab.covatom.com/curl/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/curl@0/dist/element.js"></script>

<curl-converter></curl-converter>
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
curl-converter {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/curl
```

```js
import '@chalidade/curl/element' // registers <curl-converter>
```

In React, `<curl-converter theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { parseCurl, toFetch, toPython, toCurl } from '@chalidade/curl'

const req = parseCurl(`curl 'https://api.example.com/users' -X POST -H 'Content-Type: application/json' --data-raw '{"name":"Ana"}'`)
// { method: 'POST', url: 'https://api.example.com/users', headers: [['Content-Type', 'application/json']],
//   body: '{"name":"Ana"}', form: [], user: null, insecure: false }

toFetch(req)  // const res = await fetch("https://api.example.com/users", { method: "POST", … body: JSON.stringify({ "name": "Ana" }) })
toPython(req) // response = requests.post(url, headers=headers, json=payload)
toCurl(req)   // curl 'https://api.example.com/users' \
              //   -H 'Content-Type: application/json' \
              //   --data-raw '{"name":"Ana"}'
```

`parseCurl` understands `-X`, `-H`, `-d`/`--data*`, `--data-urlencode`, `--json`, `-F` form fields, `-u` basic auth, `-A`, `-e`, `-b` cookies, `-k`, `-I` and `-G`, with shell quoting and line continuations (`tokenize`); flags that don't change the request (`-L`, `-s`, `-o`, …) are skipped. A JSON body is written as an object in fetch/axios/Python. `TARGETS` lists the outputs the element offers (`toAxios`, `toGo`, `toPhp` too). Throws an `Error` when the text holds no URL.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
