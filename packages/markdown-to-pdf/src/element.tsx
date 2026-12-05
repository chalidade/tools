// <markdown-to-pdf> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/markdown-to-pdf@0/dist/element.js"></script>
//   <markdown-to-pdf></markdown-to-pdf>

import { defineToolElement } from '../../_shared/define-element'
import MarkdownToPdf from '@/tools/markdown-to-pdf/MarkdownToPdf'
import css from './element.css?inline'

export const MarkdownToPdfElement = defineToolElement({ tag: 'markdown-to-pdf', css, render: () => <MarkdownToPdf /> })
