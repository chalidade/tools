// <batch-rename> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/batch-rename@0/dist/element.js"></script>
//   <batch-rename></batch-rename>

import { defineToolElement } from '../../_shared/define-element'
import BatchRename from '@/tools/batch-rename/BatchRename'
import css from './element.css?inline'

export const BatchRenameElement = defineToolElement({ tag: 'batch-rename', css, render: () => <BatchRename /> })
