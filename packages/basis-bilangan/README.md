# @chalidade/basis-bilangan

A number base converter for any website: one `<script>` tag, one element. Type a number in binary, octal, decimal, hexadecimal or any base from 2 to 36 and see it in every other base at once, exact far beyond 64 bits (BigInt), with digits grouped for reading and a two's complement view for 8, 16, 32 and 64 bits. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Number Base Converter](https://lab.covatom.com/basis-bilangan/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/basis-bilangan@0/dist/element.js"></script>

<number-base-converter></number-base-converter>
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
number-base-converter {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/basis-bilangan
```

```js
import '@chalidade/basis-bilangan/element' // registers <number-base-converter>
```

In React, `<number-base-converter theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { parseBase, toBase, group, twos } from '@chalidade/basis-bilangan'

const n = parseBase('ff', 16) // 255n
toBase(n, 2)                  // '11111111'
group(toBase(n, 2), 4)        // '1111 1111'
toBase(parseBase('18446744073709551617', 10), 16) // '10000000000000001': exact past 2^64

twos(-5n, 8)
// { bits: 8, min: -128n, max: 127n, fits: true, unsigned: 251n, asSigned: -5n }
```

`parseBase` ignores spaces and underscores between digits, accepts a leading `-` or `+`, and drops a `0x`/`0b`/`0o` prefix when it matches the base you pass (`PREFIX_BASE`). It throws an `Error` with a readable message for a digit that does not belong to the base. `WIDTHS` lists the two's complement widths the element shows.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
