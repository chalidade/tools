// <redact-pdf> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/redact-pdf@0/dist/element.js"></script>
//   <redact-pdf></redact-pdf>

import { defineToolElement } from '../../_shared/define-element'
import RedactPdf from '@/tools/redact-pdf/RedactPdf'
import css from './element.css?inline'

export const RedactPdfElement = defineToolElement({ tag: 'redact-pdf', css, render: () => <RedactPdf /> })
