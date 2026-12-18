import type { Section } from '@/lib/line-items'
import { tr } from '@/lib/i18n'
import { rowId } from '@/lib/use-saved'

// A small starting estimate so the table isn't empty. Prices are round
// illustrations, not a price list.
export function example(): Section[] {
  const it = (name: string, qty: string, unit: string, price: string) => ({ id: rowId(), name, qty, unit, price })
  return [
    {
      id: rowId(),
      name: tr('Pekerjaan persiapan', 'Preparation'),
      items: [it(tr('Pembersihan lahan', 'Site clearing'), '60', 'm²', '15000'), it(tr('Pengukuran & bouwplank', 'Setting out'), '32', "m'", '45000')],
    },
    {
      id: rowId(),
      name: tr('Pekerjaan pasangan', 'Masonry'),
      items: [it(tr('Pasangan bata merah ½ bata 1:4', 'Half-brick wall 1:4'), '85', 'm²', '165000'), it(tr('Plesteran 1:4 tebal 15 mm', 'Plaster 1:4, 15 mm'), '170', 'm²', '75000')],
    },
  ]
}
