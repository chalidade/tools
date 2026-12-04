// The headless API. The source lives with the site (src/tools/sql-formatter/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  compact,
  formatSql,
  type Dialect,
  type Case,
  type SqlOptions,
} from '@/tools/sql-formatter/format'
