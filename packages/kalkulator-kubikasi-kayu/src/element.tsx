// <timber-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kalkulator-kubikasi-kayu@0/dist/element.js"></script>
//   <timber-calculator></timber-calculator>

import { defineToolElement } from '../../_shared/define-element'
import KubikasiKayu from '@/tools/kalkulator-kubikasi-kayu/KubikasiKayu'
import css from './element.css?inline'

export const KubikasiKayuElement = defineToolElement({ tag: 'timber-calculator', css, render: () => <KubikasiKayu /> })
