# @chalidade/utang-piutang

A tracker for money lent and borrowed for any website: one `<script>` tag, one element. One entry per person with installments, due dates and proof photos, totals of what is owed each way, ready-made polite reminders for WhatsApp, and export to Excel. **Everything runs in the visitor's browser** and nothing is sent anywhere by itself. The WhatsApp button opens WhatsApp with the message filled in; the visitor sends it.

This is the [Debt Tracker](https://lab.covatom.com/utang-piutang/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/utang-piutang@0/dist/element.js"></script>

<debt-tracker></debt-tracker>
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
debt-tracker {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/utang-piutang
```

```js
import '@chalidade/utang-piutang/element' // registers <debt-tracker>
```

In React, `<debt-tracker theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { balance, totals, templates } from '@chalidade/utang-piutang'

const ana = {
  id: '1', createdAt: 0, name: 'Ana', phone: '', side: 'piutang', due: '2027-02-01', // 'piutang': they owe me
  entries: [
    { id: 'a', date: '2027-01-01', type: 'pinjam', amount: 500000, note: '' }, // borrowed
    { id: 'b', date: '2027-01-10', type: 'bayar', amount: 200000, note: '' },  // paid back
  ],
}
balance(ana)                 // { lent: 500000, paid: 200000, left: 300000, over: 0 }
totals([ana], '2027-02-02')  // { piutang: 300000, utang: 0, overdue: 1 }
templates(ana, true, true)[1]
// ['Due date', 'Hi Ana, a reminder that the remaining Rp300.000 is due on February 1, 2027. Please settle it when you can. Thank you.']
```

Amounts are in Indonesian rupiah. `templates(person)` gives Indonesian labels and texts; the second argument turns the labels to English, the third the texts. Data is kept in the visitor's IndexedDB, on their device only, with backup to a file.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
