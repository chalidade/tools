// The headless API. The source lives with the site (src/tools/strip-metadata/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  kindOf,
  inspect,
  strip,
  type Kind,
  type Field,
  type Inspected,
} from '@/tools/strip-metadata/strip'
