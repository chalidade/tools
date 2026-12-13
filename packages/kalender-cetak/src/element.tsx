// <printable-calendar> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kalender-cetak@0/dist/element.js"></script>
//   <printable-calendar></printable-calendar>

import { defineToolElement } from '../../_shared/define-element'
import KalenderCetak from '@/tools/kalender-cetak/KalenderCetak'
import css from './element.css?inline'

export const KalenderCetakElement = defineToolElement({ tag: 'printable-calendar', css, render: () => <KalenderCetak /> })
