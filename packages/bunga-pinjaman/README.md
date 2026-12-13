# @chalidade/bunga-pinjaman

A loan interest checker for any website: one `<script>` tag, one element. Enter what a bank, leasing company or online lender offers (a flat or effective rate per month or year, or simply "borrow 1 million, repay 1.3 million in 30 days") and see the installment, the total cost, the real effective yearly rate and an amortization table, checked against the OJK caps for consumer and productive online loans. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Loan Interest Checker](https://lab.covatom.com/bunga-pinjaman/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/bunga-pinjaman@0/dist/element.js"></script>

<loan-interest-checker></loan-interest-checker>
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
loan-interest-checker {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/bunga-pinjaman
```

```js
import '@chalidade/bunga-pinjaman/element' // registers <loan-interest-checker>
```

In React, `<loan-interest-checker theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { monthlyOffer, dailyOffer, OJK_CAP } from '@chalidade/bunga-pinjaman'

const r = monthlyOffer({ principal: 10_000_000, ratePct: 1.5, per: 'month', basis: 'flat', months: 12, upfront: 0 })
r.payment   // 983333.33…
r.apr       // 0.3172…: a 1.5%/month flat rate is about 31.7% a year effective
r.rows.length // 12

dailyOffer({ principal: 1_000_000, repay: 1_300_000, days: 30, upfront: 0 }).apr // 3.206…: 320.6% a year
OJK_CAP // { konsumtif: 0.1, produktif: 0.067 }: daily cost caps, in percent per day
```

`upfront` is money taken off the loan when it is paid out (admin or provision fees); it raises the effective rate because you receive less. `solveRate(pv, payment, n)` is the monthly rate that turns `pv` into `n` equal payments. Both offer functions return `null` for empty or impossible input. `RULES_AS_OF` is the date the OJK caps were checked.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
