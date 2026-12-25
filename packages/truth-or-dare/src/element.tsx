// <truth-or-dare> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/truth-or-dare@0/dist/element.js"></script>
//   <truth-or-dare></truth-or-dare>

import { defineToolElement } from '../../_shared/define-element'
import TruthOrDare from '@/tools/truth-or-dare/TruthOrDare'
import css from './element.css?inline'

export const TruthOrDareElement = defineToolElement({ tag: 'truth-or-dare', css, render: () => <TruthOrDare /> })
