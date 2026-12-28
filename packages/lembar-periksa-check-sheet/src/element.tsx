// <defect-check-sheet> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/lembar-periksa-check-sheet@0/dist/element.js"></script>
//   <defect-check-sheet></defect-check-sheet>

import { defineToolElement } from '../../_shared/define-element'
import CheckSheet from '@/tools/lembar-periksa-check-sheet/CheckSheet'
import css from './element.css?inline'

export const CheckSheetElement = defineToolElement({ tag: 'defect-check-sheet', css, render: () => <CheckSheet /> })
