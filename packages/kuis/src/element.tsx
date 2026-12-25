// <quiz-maker> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kuis@0/dist/element.js"></script>
//   <quiz-maker></quiz-maker>

import { defineToolElement } from '../../_shared/define-element'
import Kuis from '@/tools/kuis/Kuis'
import css from './element.css?inline'

export const KuisElement = defineToolElement({ tag: 'quiz-maker', css, render: () => <Kuis /> })
