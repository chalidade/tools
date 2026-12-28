// <aptitude-practice> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/latihan-psikotes@0/dist/element.js"></script>
//   <aptitude-practice></aptitude-practice>

import { defineToolElement } from '../../_shared/define-element'
import LatihanPsikotes from '@/tools/latihan-psikotes/LatihanPsikotes'
import css from './element.css?inline'

export const LatihanPsikotesElement = defineToolElement({ tag: 'aptitude-practice', css, render: () => <LatihanPsikotes /> })
