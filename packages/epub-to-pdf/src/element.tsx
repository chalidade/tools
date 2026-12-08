// <epub-to-pdf> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/epub-to-pdf@0/dist/element.js"></script>
//   <epub-to-pdf></epub-to-pdf>

import { defineToolElement } from '../../_shared/define-element'
import EpubToPdf from '@/tools/epub-to-pdf/EpubToPdf'
import css from './element.css?inline'

export const EpubToPdfElement = defineToolElement({ tag: 'epub-to-pdf', css, render: () => <EpubToPdf /> })
