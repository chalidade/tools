// <stopwatch-timer> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/stopwatch@0/dist/element.js"></script>
//   <stopwatch-timer></stopwatch-timer>

import { defineToolElement } from '../../_shared/define-element'
import Stopwatch from '@/tools/stopwatch/Stopwatch'
import css from './element.css?inline'

export const StopwatchElement = defineToolElement({ tag: 'stopwatch-timer', css, render: () => <Stopwatch /> })
