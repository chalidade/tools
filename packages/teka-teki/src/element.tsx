// <puzzle-generator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/teka-teki@0/dist/element.js"></script>
//   <puzzle-generator></puzzle-generator>

import { defineToolElement } from '../../_shared/define-element'
import TekaTeki from '@/tools/teka-teki/TekaTeki'
import css from './element.css?inline'

export const TekaTekiElement = defineToolElement({ tag: 'puzzle-generator', css, render: () => <TekaTeki /> })
