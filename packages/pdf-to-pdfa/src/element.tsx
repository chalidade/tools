// <pdf-to-pdfa> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/pdf-to-pdfa@0/dist/element.js"></script>
//   <pdf-to-pdfa></pdf-to-pdfa>

import { defineToolElement } from '../../_shared/define-element'
import PdfToPdfa from '@/tools/pdf-to-pdfa/PdfToPdfa'
import css from './element.css?inline'

export const PdfToPdfaElement = defineToolElement({ tag: 'pdf-to-pdfa', css, render: () => <PdfToPdfa /> })
