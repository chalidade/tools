// <merge-excel> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/merge-excel@0/dist/element.js"></script>
//   <merge-excel></merge-excel>

import { defineToolElement } from '../../_shared/define-element'
import MergeExcel from '@/tools/merge-excel/MergeExcel'
import css from './element.css?inline'

export const MergeExcelElement = defineToolElement({ tag: 'merge-excel', css, render: () => <MergeExcel /> })
