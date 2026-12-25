// <alarm-clock> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/jam@0/dist/element.js"></script>
//   <alarm-clock></alarm-clock>

import { defineToolElement } from '../../_shared/define-element'
import Jam from '@/tools/jam/Jam'
import css from './element.css?inline'

export const JamElement = defineToolElement({ tag: 'alarm-clock', css, render: () => <Jam /> })
