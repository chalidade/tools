// <sample-size-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kalkulator-ukuran-sampel@0/dist/element.js"></script>
//   <sample-size-calculator></sample-size-calculator>

import { defineToolElement } from '../../_shared/define-element'
import UkuranSampel from '@/tools/kalkulator-ukuran-sampel/UkuranSampel'
import css from './element.css?inline'

export const UkuranSampelElement = defineToolElement({ tag: 'sample-size-calculator', css, render: () => <UkuranSampel /> })
