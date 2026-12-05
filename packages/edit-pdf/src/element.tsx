// <edit-pdf> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/edit-pdf@0/dist/element.js"></script>
//   <edit-pdf></edit-pdf>

import { defineToolElement } from '../../_shared/define-element'
import EditPdf from '@/tools/edit-pdf/EditPdf'
import css from './element.css?inline'

export const EditPdfElement = defineToolElement({ tag: 'edit-pdf', css, render: () => <EditPdf /> })
