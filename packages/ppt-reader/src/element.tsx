// <ppt-reader> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/ppt-reader@0/dist/element.js"></script>
//   <ppt-reader></ppt-reader>

import { defineToolElement } from '../../_shared/define-element'
import PptReader from '@/tools/reader/PptReader'
import css from './element.css?inline'

export const PptReaderElement = defineToolElement({ tag: 'ppt-reader', css, render: () => <PptReader /> })
