# @chalidade/konversi-koordinat-utm-lat-long

A UTM and latitude/longitude converter for any website: one `<script>` tag, one element. Decimal degrees or degrees-minutes-seconds on WGS84, one point or a whole list with CSV output. **Everything is converted in the visitor's browser**; nothing is sent anywhere, unless the visitor clicks the map link.

This is the [UTM ⇄ Lat/Long Converter](https://lab.covatom.com/konversi-koordinat-utm-lat-long/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/konversi-koordinat-utm-lat-long@0/dist/element.js"></script>

<utm-converter></utm-converter>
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
utm-converter {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/konversi-koordinat-utm-lat-long
```

```js
import '@chalidade/konversi-koordinat-utm-lat-long/element' // registers <utm-converter>
```

In React, `<utm-converter theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { toUtm, fromUtm, bandOf, parseAngle, toDms, convertLine } from '@chalidade/konversi-koordinat-utm-lat-long'

const p = toUtm(-6.175392, 106.827153)
// { zone: 48, hemi: 'S', easting: 702178.12, northing: 9317060.29 } (rounded)
bandOf(-6.175392)             // 'M'
fromUtm(p)                    // { lat: -6.175392, lon: 106.827153 } (rounded)
parseAngle(`6°10'31"S`)       // -6.17527…
toDms(-6.175392, 'N', 'S')    // '6°10′31.41″S'

// One line of a list; the zone and hemisphere are for lines that have none
convertLine('-7.25, 112.75', 'toUtm', 48, 'S')
// '-7.2500000,112.7500000,49S,693213.88,9198241.89'
convertLine('49M 612345 9212345', 'toGeo', 48, 'S')
// '49S,612345.00,9212345.00,-7.1246749,112.0173679'
```

In a list, `S` after the zone number means the southern hemisphere, not latitude band S. `convertLine` returns `null` for a line it can't read. The special zones around Norway and Svalbard are not applied; pass a zone as the third argument of `toUtm` for those. The element's "Show on a map" link opens openstreetmap.org with the point, only when clicked. Nothing is stored.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
