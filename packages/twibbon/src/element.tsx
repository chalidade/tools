// <twibbon-maker> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/twibbon@0/dist/element.js"></script>
//   <twibbon-maker></twibbon-maker>

import { defineToolElement } from '../../_shared/define-element'
import Twibbon from '@/tools/twibbon/Twibbon'
import css from './element.css?inline'

export const TwibbonElement = defineToolElement({ tag: 'twibbon-maker', css, render: () => <Twibbon /> })
