// <report-grade-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/nilai-rapor@0/dist/element.js"></script>
//   <report-grade-calculator></report-grade-calculator>

import { defineToolElement } from '../../_shared/define-element'
import NilaiRapor from '@/tools/nilai-rapor/NilaiRapor'
import css from './element.css?inline'

export const NilaiRaporElement = defineToolElement({ tag: 'report-grade-calculator', css, render: () => <NilaiRapor /> })
