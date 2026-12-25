// <pomodoro-timer> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/pomodoro@0/dist/element.js"></script>
//   <pomodoro-timer></pomodoro-timer>

import { defineToolElement } from '../../_shared/define-element'
import Pomodoro from '@/tools/pomodoro/Pomodoro'
import css from './element.css?inline'

export const PomodoroElement = defineToolElement({ tag: 'pomodoro-timer', css, render: () => <Pomodoro /> })
