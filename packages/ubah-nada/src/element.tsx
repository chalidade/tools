// <pitch-shifter> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/ubah-nada@0/dist/element.js"></script>
//   <pitch-shifter></pitch-shifter>

import { defineToolElement } from '../../_shared/define-element'
import UbahNada from '@/tools/ubah-nada/UbahNada'
import css from './element.css?inline'

export const UbahNadaElement = defineToolElement({ tag: 'pitch-shifter', css, render: () => <UbahNada /> })
