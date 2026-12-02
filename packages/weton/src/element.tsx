// <weton-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/weton@0/dist/element.js"></script>
//   <weton-calculator></weton-calculator>

import { defineToolElement } from '../../_shared/define-element'
import Weton from '@/tools/weton/Weton'
import css from './element.css?inline'

export const WetonElement = defineToolElement({ tag: 'weton-calculator', css, render: () => <Weton /> })
