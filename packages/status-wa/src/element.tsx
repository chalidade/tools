// <whatsapp-status-splitter> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/status-wa@0/dist/element.js"></script>
//   <whatsapp-status-splitter></whatsapp-status-splitter>

import { defineToolElement } from '../../_shared/define-element'
import StatusWa from '@/tools/status-wa/StatusWa'
import css from './element.css?inline'

export const StatusWaElement = defineToolElement({ tag: 'whatsapp-status-splitter', css, render: () => <StatusWa /> })
