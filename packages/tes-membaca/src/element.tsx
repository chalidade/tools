// <reading-speed-test> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/tes-membaca@0/dist/element.js"></script>
//   <reading-speed-test></reading-speed-test>

import { defineToolElement } from '../../_shared/define-element'
import TesMembaca from '@/tools/tes-membaca/TesMembaca'
import css from './element.css?inline'

export const TesMembacaElement = defineToolElement({ tag: 'reading-speed-test', css, render: () => <TesMembaca /> })
