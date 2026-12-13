// <holiday-calendar> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kalender@0/dist/element.js"></script>
//   <holiday-calendar></holiday-calendar>

import { defineToolElement } from '../../_shared/define-element'
import Kalender from '@/tools/kalender/Kalender'
import css from './element.css?inline'

export const KalenderElement = defineToolElement({ tag: 'holiday-calendar', css, render: () => <Kalender /> })
