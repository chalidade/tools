// <pdf-grayscale> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/pdf-grayscale@0/dist/element.js"></script>
//   <pdf-grayscale></pdf-grayscale>

import { defineToolElement } from '../../_shared/define-element'
import PdfGrayscale from '@/tools/pdf-grayscale/PdfGrayscale'
import css from './element.css?inline'

export const PdfGrayscaleElement = defineToolElement({ tag: 'pdf-grayscale', css, render: () => <PdfGrayscale /> })
