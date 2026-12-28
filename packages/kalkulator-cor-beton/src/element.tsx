// <concrete-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kalkulator-cor-beton@0/dist/element.js"></script>
//   <concrete-calculator></concrete-calculator>

import { defineToolElement } from '../../_shared/define-element'
import CorBeton from '@/tools/kalkulator-cor-beton/CorBeton'
import css from './element.css?inline'

export const CorBetonElement = defineToolElement({ tag: 'concrete-calculator', css, render: () => <CorBeton /> })
