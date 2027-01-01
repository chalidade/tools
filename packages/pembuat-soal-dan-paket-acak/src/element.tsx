// <test-version-maker> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/pembuat-soal-dan-paket-acak@0/dist/element.js"></script>
//   <test-version-maker></test-version-maker>

import { defineToolElement } from '../../_shared/define-element'
import PaketSoal from '@/tools/pembuat-soal-dan-paket-acak/PaketSoal'
import css from './element.css?inline'

export const PaketSoalElement = defineToolElement({ tag: 'test-version-maker', css, render: () => <PaketSoal /> })
