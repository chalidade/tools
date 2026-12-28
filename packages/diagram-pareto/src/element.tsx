// <pareto-chart-maker> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/diagram-pareto@0/dist/element.js"></script>
//   <pareto-chart-maker></pareto-chart-maker>

import { defineToolElement } from '../../_shared/define-element'
import DiagramPareto from '@/tools/diagram-pareto/DiagramPareto'
import css from './element.css?inline'

export const DiagramParetoElement = defineToolElement({ tag: 'pareto-chart-maker', css, render: () => <DiagramPareto /> })
