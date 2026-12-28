// <fire-extinguisher-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kalkulator-apar@0/dist/element.js"></script>
//   <fire-extinguisher-calculator></fire-extinguisher-calculator>

import { defineToolElement } from '../../_shared/define-element'
import KalkulatorApar from '@/tools/kalkulator-apar/KalkulatorApar'
import css from './element.css?inline'

export const KalkulatorAparElement = defineToolElement({ tag: 'fire-extinguisher-calculator', css, render: () => <KalkulatorApar /> })
