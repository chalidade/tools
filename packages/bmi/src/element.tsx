// <bmi-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/bmi@0/dist/element.js"></script>
//   <bmi-calculator></bmi-calculator>

import { defineToolElement } from '../../_shared/define-element'
import Bmi from '@/tools/bmi/Bmi.tsx'
import css from './element.css?inline'

export const BmiElement = defineToolElement({ tag: 'bmi-calculator', css, render: () => <Bmi /> })
