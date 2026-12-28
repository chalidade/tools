// <metal-weight-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kalkulator-berat-plat-dan-pipa-besi@0/dist/element.js"></script>
//   <metal-weight-calculator></metal-weight-calculator>

import { defineToolElement } from '../../_shared/define-element'
import BeratBesi from '@/tools/kalkulator-berat-plat-dan-pipa-besi/BeratBesi'
import css from './element.css?inline'

export const BeratBesiElement = defineToolElement({ tag: 'metal-weight-calculator', css, render: () => <BeratBesi /> })
