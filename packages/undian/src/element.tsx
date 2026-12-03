// <name-draw> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/undian@0/dist/element.js"></script>
//   <name-draw></name-draw>

import { defineToolElement } from '../../_shared/define-element'
import Undian from '@/tools/undian/Undian'
import css from './element.css?inline'

export const UndianElement = defineToolElement({ tag: 'name-draw', css, render: () => <Undian /> })
