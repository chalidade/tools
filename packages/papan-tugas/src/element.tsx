// <task-board> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/papan-tugas@0/dist/element.js"></script>
//   <task-board></task-board>

import { defineToolElement } from '../../_shared/define-element'
import PapanTugas from '@/tools/papan-tugas/PapanTugas'
import css from './element.css?inline'

export const PapanTugasElement = defineToolElement({ tag: 'task-board', css, render: () => <PapanTugas /> })
