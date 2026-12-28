// <safety-inspection-checklist> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/checklist-inspeksi-k3@0/dist/element.js"></script>
//   <safety-inspection-checklist></safety-inspection-checklist>

import { defineToolElement } from '../../_shared/define-element'
import ChecklistK3 from '@/tools/checklist-inspeksi-k3/ChecklistK3'
import css from './element.css?inline'

export const ChecklistK3Element = defineToolElement({ tag: 'safety-inspection-checklist', css, render: () => <ChecklistK3 /> })
