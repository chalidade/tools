// <career-interest-quiz> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/angket-minat-bakat-riasec@0/dist/element.js"></script>
//   <career-interest-quiz></career-interest-quiz>

import { defineToolElement } from '../../_shared/define-element'
import AngketRiasec from '@/tools/angket-minat-bakat-riasec/AngketRiasec'
import css from './element.css?inline'

export const AngketRiasecElement = defineToolElement({ tag: 'career-interest-quiz', css, render: () => <AngketRiasec /> })
