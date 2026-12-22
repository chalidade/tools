// <chmod-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/chmod@0/dist/element.js"></script>
//   <chmod-calculator></chmod-calculator>

import { defineToolElement } from '../../_shared/define-element'
import Chmod from '@/tools/chmod/Chmod'
import css from './element.css?inline'

export const ChmodElement = defineToolElement({ tag: 'chmod-calculator', css, render: () => <Chmod /> })
