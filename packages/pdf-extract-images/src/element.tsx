// <pdf-extract-images> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/pdf-extract-images@0/dist/element.js"></script>
//   <pdf-extract-images></pdf-extract-images>

import { defineToolElement } from '../../_shared/define-element'
import PdfExtractImages from '@/tools/pdf-extract-images/PdfExtractImages'
import css from './element.css?inline'

export const PdfExtractImagesElement = defineToolElement({ tag: 'pdf-extract-images', css, render: () => <PdfExtractImages /> })
