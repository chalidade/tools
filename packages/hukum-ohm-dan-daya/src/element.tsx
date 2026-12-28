// <ohms-law-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/hukum-ohm-dan-daya@0/dist/element.js"></script>
//   <ohms-law-calculator></ohms-law-calculator>

import { defineToolElement } from '../../_shared/define-element'
import HukumOhm from '@/tools/hukum-ohm-dan-daya/HukumOhm'
import css from './element.css?inline'

export const HukumOhmElement = defineToolElement({ tag: 'ohms-law-calculator', css, render: () => <HukumOhm /> })
