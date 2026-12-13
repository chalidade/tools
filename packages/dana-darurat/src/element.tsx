// <emergency-fund-planner> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/dana-darurat@0/dist/element.js"></script>
//   <emergency-fund-planner></emergency-fund-planner>

import { defineToolElement } from '../../_shared/define-element'
import DanaDarurat from '@/tools/dana-darurat/DanaDarurat'
import css from './element.css?inline'

export const DanaDaruratElement = defineToolElement({ tag: 'emergency-fund-planner', css, render: () => <DanaDarurat /> })
