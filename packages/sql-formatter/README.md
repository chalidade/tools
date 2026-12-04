# @chalidade/sql-formatter

A SQL formatter for any website: one `<script>` tag, one element. Lays out a query with one clause per line for standard SQL, MySQL, PostgreSQL, SQLite, SQL Server or BigQuery, with upper, lower or unchanged keywords, or squeezes it onto one line. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [SQL Formatter](https://lab.covatom.com/sql-formatter/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/sql-formatter@0/dist/element.js"></script>

<sql-formatter></sql-formatter>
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
sql-formatter {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/sql-formatter
```

```js
import '@chalidade/sql-formatter/element' // registers <sql-formatter>
```

In React, `<sql-formatter theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { formatSql } from '@chalidade/sql-formatter'

await formatSql("select id, nama from pelanggan where kota = 'Bandung'", { dialect: 'mysql' })
// SELECT\n  id,\n  nama\nFROM\n  pelanggan\nWHERE\n  kota = 'Bandung'

await formatSql('select a -- note\n from t', { compact: true }) // "SELECT a FROM t"
```

Options: `dialect` (`sql`, `mysql`, `postgresql`, `sqlite`, `transactsql`, `bigquery`), `keywordCase` (`upper`, `lower`, `preserve`), `indent` (spaces) and `compact` (one line, comments dropped). The query is only reformatted, never run. Formatting uses [sql-formatter](https://github.com/sql-formatter-org/sql-formatter) (MIT).

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
