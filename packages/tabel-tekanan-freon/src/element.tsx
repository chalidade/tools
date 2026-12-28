// <refrigerant-pt-chart> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/tabel-tekanan-freon@0/dist/element.js"></script>
//   <refrigerant-pt-chart></refrigerant-pt-chart>

import { defineToolElement } from '../../_shared/define-element'
import TekananFreon from '@/tools/tabel-tekanan-freon/TekananFreon'
import css from './element.css?inline'

export const TekananFreonElement = defineToolElement({ tag: 'refrigerant-pt-chart', css, render: () => <TekananFreon /> })
