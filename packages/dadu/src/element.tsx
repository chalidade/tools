// <dice-roller> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/dadu@0/dist/element.js"></script>
//   <dice-roller></dice-roller>

import { defineToolElement } from '../../_shared/define-element'
import Dadu from '@/tools/dadu/Dadu'
import css from './element.css?inline'

export const DaduElement = defineToolElement({ tag: 'dice-roller', css, render: () => <Dadu /> })
