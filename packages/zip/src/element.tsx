// <zip-archiver> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/zip@0/dist/element.js"></script>
//   <zip-archiver></zip-archiver>

import { defineToolElement } from '../../_shared/define-element'
import Zip from '@/tools/zip/Zip.tsx'
import css from './element.css?inline'

export const ZipElement = defineToolElement({ tag: 'zip-archiver', css, render: () => <Zip /> })
