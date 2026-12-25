// <snippet-board> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/papan-klip@0/dist/element.js"></script>
//   <snippet-board></snippet-board>

import { defineToolElement } from '../../_shared/define-element'
import PapanKlip from '@/tools/papan-klip/PapanKlip'
import css from './element.css?inline'

export const PapanKlipElement = defineToolElement({ tag: 'snippet-board', css, render: () => <PapanKlip /> })
