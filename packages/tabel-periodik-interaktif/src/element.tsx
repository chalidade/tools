// <periodic-table> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/tabel-periodik-interaktif@0/dist/element.js"></script>
//   <periodic-table></periodic-table>

import { defineToolElement } from '../../_shared/define-element'
import TabelPeriodik from '@/tools/tabel-periodik-interaktif/TabelPeriodik'
import css from './element.css?inline'

export const TabelPeriodikElement = defineToolElement({ tag: 'periodic-table', css, render: () => <TabelPeriodik /> })
