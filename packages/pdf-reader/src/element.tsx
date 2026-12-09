// <pdf-reader> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/pdf-reader@0/dist/element.js"></script>
//   <pdf-reader></pdf-reader>

import { defineToolElement } from '../../_shared/define-element'
import PdfReader from '@/tools/reader/PdfReader'
import css from './element.css?inline'

export const PdfReaderElement = defineToolElement({ tag: 'pdf-reader', css, render: () => <PdfReader /> })
