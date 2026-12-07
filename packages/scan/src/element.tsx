// <document-scanner> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/scan@0/dist/element.js"></script>
//   <document-scanner></document-scanner>

import { defineToolElement } from '../../_shared/define-element'
import Scan from '@/tools/scan/Scan'
import css from './element.css?inline'

export const ScanElement = defineToolElement({ tag: 'document-scanner', css, render: () => <Scan /> })
