# @chalidade/subnet

An IP subnet calculator for any website: one `<script>` tag, one element. Enter an IPv4 address with a CIDR prefix or a netmask and get the network, broadcast, usable host range, host count, mask and wildcard; split the network into smaller subnets; or paste an IPv6 address to expand, compress and see its prefix range. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [IP Subnet Calculator](https://lab.covatom.com/subnet/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/subnet@0/dist/element.js"></script>

<subnet-calculator></subnet-calculator>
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
subnet-calculator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/subnet
```

```js
import '@chalidade/subnet/element' // registers <subnet-calculator>
```

In React, `<subnet-calculator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { parseCidr4, info4, split4, v4, prefixFromMask, parseCidr6, info6, compressV6 } from '@chalidade/subnet'

const { ip, prefix } = parseCidr4('192.168.1.10/26')
const net = info4(ip, prefix)
v4(net.network)   // '192.168.1.0'
v4(net.broadcast) // '192.168.1.63'
net.hosts         // 62
v4(net.wildcard)  // '0.0.0.63'
prefixFromMask('255.255.255.0') // 24

split4(net.network, 26, 28).rows.map((r) => v4(r.network))
// ['192.168.1.0', '192.168.1.16', '192.168.1.32', '192.168.1.48']

const a = parseCidr6('2001:db8::1/64')
const n6 = info6(a.ip, a.prefix)
compressV6(n6.network) // '2001:db8::'
n6.count               // 18446744073709551616n
n6.kind                // 'Documentation (2001:db8::/32)'
```

IPv4 addresses are unsigned 32-bit numbers and IPv6 addresses are BigInts; `v4`, `expandV6` and `compressV6` (RFC 5952) turn them back into text. `parseCidr4` also takes a netmask instead of the prefix (`10.0.0.1 255.255.0.0` or `10.0.0.1/255.255.0.0`). `split4` caps the rows at `limit` (256) and reports the full `total`. Parse functions throw an `Error` with a readable message on bad input.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
