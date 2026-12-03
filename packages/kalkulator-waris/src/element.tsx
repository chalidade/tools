// <inheritance-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kalkulator-waris@0/dist/element.js"></script>
//   <inheritance-calculator></inheritance-calculator>

import { defineToolElement } from '../../_shared/define-element'
import KalkulatorWaris from '@/tools/kalkulator-waris/KalkulatorWaris'
import css from './element.css?inline'

export const KalkulatorWarisElement = defineToolElement({ tag: 'inheritance-calculator', css, render: () => <KalkulatorWaris /> })
