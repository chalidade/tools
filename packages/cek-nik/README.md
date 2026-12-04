# @chalidade/cek-nik

An Indonesian NIK (KTP number) reader for any website: one `<script>` tag, one element. From the 16 digits it shows the province, regency and district (official 2025 region table, bundled), sex, birth date and age. It reads only the number's structure: it does not look anyone up and cannot tell whether a NIK is registered. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [NIK Checker](https://lab.covatom.com/cek-nik/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/cek-nik@0/dist/element.js"></script>

<nik-checker></nik-checker>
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
nik-checker {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/cek-nik
```

```js
import '@chalidade/cek-nik/element' // registers <nik-checker>
```

In React, `<nik-checker theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { loadWilayah, parseNik, cleanNik } from '@chalidade/cek-nik'

const regions = await loadWilayah() // the region table (~140 KB chunk)
parseNik(cleanNik('3273.0156.0895.0001'), regions)
// { provinceName: 'Jawa Barat', regencyName: 'Kota Bandung', districtName: 'Sukasari',
//   day: 16, month: 8, yy: 95, female: true, sequence: '0001', dateValid: true, … }
```

`parseNik` returns `null` unless the input is 16 digits; pass `null` as the table to skip region names. `birthCandidates(info, year)` gives the possible birth years (the NIK only has two digits) and `ageOn(y, m, d, now)` the age. Region codes from [cahyadsn/wilayah](https://github.com/cahyadsn/wilayah) (MIT).

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
