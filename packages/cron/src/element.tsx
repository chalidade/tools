// <cron-explainer> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/cron@0/dist/element.js"></script>
//   <cron-explainer></cron-explainer>

import { defineToolElement } from '../../_shared/define-element'
import Cron from '@/tools/cron/Cron'
import css from './element.css?inline'

export const CronElement = defineToolElement({ tag: 'cron-explainer', css, render: () => <Cron /> })
