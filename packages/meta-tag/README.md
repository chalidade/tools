# @chalidade/meta-tag

A meta tag generator for any website: one `<script>` tag, one element. Fill in the title, description, URL and share image and get the `<title>`, description, canonical, Open Graph and Twitter card tags, with Google, WhatsApp/Facebook and X previews and length warnings, plus robots.txt and sitemap.xml builders. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Meta Tag Generator](https://lab.covatom.com/meta-tag/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/meta-tag@0/dist/element.js"></script>

<meta-tag-generator></meta-tag-generator>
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
meta-tag-generator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/meta-tag
```

```js
import '@chalidade/meta-tag/element' // registers <meta-tag-generator>
```

In React, `<meta-tag-generator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { metaHtml, checks, crumbs, robotsTxt, sitemapXml } from '@chalidade/meta-tag'

const meta = {
  title: 'Toowl: free browser tools', description: 'Hundreds of tools that run in your browser.',
  url: 'https://example.com/blog/post', image: 'https://example.com/og.png',
  siteName: 'Example', twitter: '@example', lang: 'en', type: 'article',
}
metaHtml(meta)    // '<title>Toowl: free browser tools</title>\n<meta name="description" …'
checks(meta).filter((w) => !w.ok).map((w) => w.en)
// ['Description is 43 characters (ideal 70–160; cut around 160).']
crumbs(meta.url)  // 'example.com › blog › post'

robotsTxt({ allowAll: true, disallow: ['/admin'], sitemap: 'https://example.com/sitemap.xml' })
// 'User-agent: *\nDisallow: /admin\n\nSitemap: https://example.com/sitemap.xml\n'
sitemapXml(['https://example.com/'], '2026-12-22', 'weekly') // '<?xml version="1.0" …'
```

Each `checks()` item has `ok` and the message in Indonesian (`id`) and English (`en`). Values are HTML-escaped in `metaHtml`. `host` and `clip` are the helpers the previews use to show the domain and cut text the way search results do.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
