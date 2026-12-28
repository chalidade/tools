// <floor-plan-maker> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/denah-sederhana@0/dist/element.js"></script>
//   <floor-plan-maker></floor-plan-maker>

import { defineToolElement } from '../../_shared/define-element'
import DenahSederhana from '@/tools/denah-sederhana/DenahSederhana'
import css from './element.css?inline'

export const DenahSederhanaElement = defineToolElement({ tag: 'floor-plan-maker', css, render: () => <DenahSederhana /> })
