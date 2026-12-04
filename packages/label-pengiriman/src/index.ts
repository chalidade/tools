// The headless API. The source lives with the site (src/tools/label-pengiriman/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  LAYOUTS,
  MM,
  labelSize,
  paginate,
  parseRecipients,
  type Recipient,
  type Sender,
  type Layout,
} from '@/tools/label-pengiriman/labels'
export {
  buildLabels,
} from '@/tools/label-pengiriman/pdf'
