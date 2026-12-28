// <bill-of-quantities> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/rab-sederhana@0/dist/element.js"></script>
//   <bill-of-quantities></bill-of-quantities>

import { defineToolElement } from '../../_shared/define-element'
import RabSederhana from '@/tools/rab-sederhana/RabSederhana'
import css from './element.css?inline'

export const RabSederhanaElement = defineToolElement({ tag: 'bill-of-quantities', css, render: () => <RabSederhana /> })
