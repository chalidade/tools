// <report-card-comments> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/deskripsi-rapor-otomatis@0/dist/element.js"></script>
//   <report-card-comments></report-card-comments>

import { defineToolElement } from '../../_shared/define-element'
import DeskripsiRapor from '@/tools/deskripsi-rapor-otomatis/DeskripsiRapor'
import css from './element.css?inline'

export const DeskripsiRaporElement = defineToolElement({ tag: 'report-card-comments', css, render: () => <DeskripsiRapor /> })
