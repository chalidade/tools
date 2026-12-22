# @chalidade/chmod

A chmod calculator for any website: one `<script>` tag, one element. Tick read, write and execute for user, group and others (plus setuid, setgid and the sticky bit) and get the octal mode, the `rwxr-xr-x` form and a ready-to-copy `chmod` command; or type either form and see the boxes fill in. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [chmod Calculator](https://lab.covatom.com/chmod/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/chmod@0/dist/element.js"></script>

<chmod-calculator></chmod-calculator>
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
chmod-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/chmod
```

```js
import '@chalidade/chmod/element' // registers <chmod-calculator>
```

In React, `<chmod-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { parseMode, octal, symbolic, toGrid, fromGrid } from '@chalidade/chmod'

const m = parseMode('rwxr-xr-x') // 493 (0o755)
octal(m)                       // '755'
symbolic(0o4755)               // 'rwsr-xr-x'
parseMode('644')               // 420
toGrid(0o750)                  // [[true, true, true], [true, false, true], [false, false, false]]
octal(fromGrid(toGrid(0o750), 0b001)) // '1750': sticky bit on
```

`fromGrid(grid, special)` takes the special bits as a 3-bit number (4 = setuid, 2 = setgid, 1 = sticky). `parseMode` reads `755`, `0755`, `rwxr-xr-x` or `ls -l`'s `-rwxr-xr-x` and returns `null` for anything else. `ROLES` and `BITS` are the row and column names.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
