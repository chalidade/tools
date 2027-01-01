// <math-worksheet-generator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/lembar-kerja-matematika-acak@0/dist/element.js"></script>
//   <math-worksheet-generator></math-worksheet-generator>

import { defineToolElement } from '../../_shared/define-element'
import LkMatematika from '@/tools/lembar-kerja-matematika-acak/LkMatematika'
import css from './element.css?inline'

export const LkMatematikaElement = defineToolElement({ tag: 'math-worksheet-generator', css, render: () => <LkMatematika /> })
