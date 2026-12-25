# Writes packages/<name>/README.md for a batch: python3 packages/_queue/readme.py batch-N.json batch-N-readme.json
import json, sys, re
specs = json.load(open(sys.argv[1]))
extra = json.load(open(sys.argv[2]))
import os
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..') + '/'
for s in specs:
    n, tag = s['name'], s['tag']
    e = extra[n]
    txt = f"""# @chalidade/{n}

{e['intro']} {e.get('privacy', "**Everything runs in the visitor's browser**; nothing is sent anywhere.")}

This is the [{e['title']}](https://lab.covatom.com/{n}/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/{n}@0/dist/element.js"></script>

<{tag}></{tag}>
```

### Attributes

| Attribute | Value | Default |
| --- | --- | --- |
| `theme` | `auto` (follows the system), `light`, `dark` | `auto` |
| `lang` | `en` or `id`, the UI language | the visitor's browser language |
{''.join(f"| `{a}` | {v} | {d} |\n" for a, v, d in e.get('attributes', []))}
### Colors

The element uses Shadow DOM, so your site's CSS can't break it (and vice versa).
Change its accent colors with CSS variables:

```css
{tag} {{
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}}
```

## Use with npm

```bash
npm install @chalidade/{n}
```

```js
import '@chalidade/{n}/element' // registers <{tag}>
```

In React, `<{tag} theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
{e['code'].strip()}
```
{e.get('notes','')}
## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
"""
    open(root + f'packages/{n}/README.md', 'w').write(txt)
