// <csv-json> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/csv-json@0/dist/element.js"></script>
//   <csv-json></csv-json>

import { defineToolElement } from '../../_shared/define-element'
import CsvJson from '@/tools/csv-json/CsvJson'
import css from './element.css?inline'

export const CsvJsonElement = defineToolElement({ tag: 'csv-json', css, render: () => <CsvJson /> })
