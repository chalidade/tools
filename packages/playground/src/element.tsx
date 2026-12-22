// <code-playground> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/playground@0/dist/element.js"></script>
//   <code-playground></code-playground>

import { defineToolElement } from '../../_shared/define-element'
import Playground from '@/tools/playground/Playground'
import css from './element.css?inline'

export const PlaygroundElement = defineToolElement({ tag: 'code-playground', css, render: () => <Playground /> })
