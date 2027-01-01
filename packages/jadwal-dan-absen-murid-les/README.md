# @chalidade/jadwal-dan-absen-murid-les

A tutoring schedule and attendance tracker for any website: one `<script>` tag, one element. Weekly slots per student, one-tap attendance, prepaid sessions left and a monthly summary in Excel. **Everything runs in the visitor's browser**; nothing is sent anywhere, except that the optional "Remind on WhatsApp" link opens wa.me with the message when it is clicked.

This is the [Tutoring Schedule & Attendance](https://lab.covatom.com/jadwal-dan-absen-murid-les/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/jadwal-dan-absen-murid-les@0/dist/element.js"></script>

<tutoring-attendance></tutoring-attendance>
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
tutoring-attendance {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/jadwal-dan-absen-murid-les
```

```js
import '@chalidade/jadwal-dan-absen-murid-les/element' // registers <tutoring-attendance>
```

In React, `<tutoring-attendance theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { scheduled, setMark, remaining, monthSummary } from '@chalidade/jadwal-dan-absen-murid-les'

let data = {
  students: [{
    id: 'r', name: 'Raka', subject: 'Maths', phone: '', fee: 75000,
    slots: [{ day: 1, time: '16:00' }], // 0 = Sunday
    paid: 8,
  }],
  marks: [],
  alpaCounts: true, // an unexcused absence uses up a session
}
data = setMark(data, 'r', '2026-12-28', 'hadir') // present
data = setMark(data, 'r', '2026-12-21', 'alpa')  // absent

scheduled(data, '2026-12-28')[0].time   // '16:00'
remaining(data, data.students[0])       // 6
monthSummary(data, '2026-12')[0].amount // 150000
```

Statuses: `hadir` (present), `izin` (excused), `alpa` (absent) and `libur` (day off). The element shows fees in rupiah and keeps students and attendance in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
