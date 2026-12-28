// <crew-pay-sheet> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/absen-dan-upah-tukang@0/dist/element.js"></script>
//   <crew-pay-sheet></crew-pay-sheet>

import { defineToolElement } from '../../_shared/define-element'
import AbsenTukang from '@/tools/absen-dan-upah-tukang/AbsenTukang'
import css from './element.css?inline'

export const AbsenTukangElement = defineToolElement({ tag: 'crew-pay-sheet', css, render: () => <AbsenTukang /> })
