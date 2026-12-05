// <fill-pdf> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/fill-pdf@0/dist/element.js"></script>
//   <fill-pdf></fill-pdf>

import { defineToolElement } from '../../_shared/define-element'
import FillPdf from '@/tools/fill-pdf/FillPdf'
import css from './element.css?inline'

export const FillPdfElement = defineToolElement({ tag: 'fill-pdf', css, render: () => <FillPdf /> })
