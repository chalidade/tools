// <excel-reader> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/excel-reader@0/dist/element.js"></script>
//   <excel-reader></excel-reader>

import { defineToolElement } from '../../_shared/define-element'
import ExcelReader from '@/tools/reader/ExcelReader'
import css from './element.css?inline'

export const ExcelReaderElement = defineToolElement({ tag: 'excel-reader', css, render: () => <ExcelReader /> })
