// <contrast-checker> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kontras-warna@0/dist/element.js"></script>
//   <contrast-checker></contrast-checker>

import { defineToolElement } from '../../_shared/define-element'
import KontrasWarna from '@/tools/kontras-warna/KontrasWarna'
import css from './element.css?inline'

export const KontrasWarnaElement = defineToolElement({ tag: 'contrast-checker', css, render: () => <KontrasWarna /> })
