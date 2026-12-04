// <convert-excel> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/convert-excel@0/dist/element.js"></script>
//   <convert-excel></convert-excel>

import { defineToolElement } from '../../_shared/define-element'
import ConvertExcel from '@/tools/convert-excel/ConvertExcel'
import css from './element.css?inline'

export const ConvertExcelElement = defineToolElement({ tag: 'convert-excel', css, render: () => <ConvertExcel /> })
