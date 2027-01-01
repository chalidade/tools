// <chemistry-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kalkulator-kimia@0/dist/element.js"></script>
//   <chemistry-calculator></chemistry-calculator>

import { defineToolElement } from '../../_shared/define-element'
import KalkulatorKimia from '@/tools/kalkulator-kimia/KalkulatorKimia'
import css from './element.css?inline'

export const KalkulatorKimiaElement = defineToolElement({ tag: 'chemistry-calculator', css, render: () => <KalkulatorKimia /> })
