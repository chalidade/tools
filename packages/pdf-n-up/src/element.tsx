// <pdf-n-up> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/pdf-n-up@0/dist/element.js"></script>
//   <pdf-n-up></pdf-n-up>

import { defineToolElement } from '../../_shared/define-element'
import PdfNUp from '@/tools/pdf-n-up/PdfNUp'
import css from './element.css?inline'

export const PdfNUpElement = defineToolElement({ tag: 'pdf-n-up', css, render: () => <PdfNUp /> })
