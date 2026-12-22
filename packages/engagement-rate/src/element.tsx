// <engagement-rate-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/engagement-rate@0/dist/element.js"></script>
//   <engagement-rate-calculator></engagement-rate-calculator>

import { defineToolElement } from '../../_shared/define-element'
import EngagementRate from '@/tools/engagement-rate/EngagementRate'
import css from './element.css?inline'

export const EngagementRateElement = defineToolElement({ tag: 'engagement-rate-calculator', css, render: () => <EngagementRate /> })
