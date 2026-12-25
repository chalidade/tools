// <rep-timer> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/timer-latihan-repetisi@0/dist/element.js"></script>
//   <rep-timer></rep-timer>

import { defineToolElement } from '../../_shared/define-element'
import TimerRepetisi from '@/tools/timer-latihan-repetisi/TimerRepetisi'
import css from './element.css?inline'

export const TimerRepetisiElement = defineToolElement({ tag: 'rep-timer', css, render: () => <TimerRepetisi /> })
