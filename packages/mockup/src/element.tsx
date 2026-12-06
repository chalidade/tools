// <screenshot-mockup> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/mockup@0/dist/element.js"></script>
//   <screenshot-mockup></screenshot-mockup>

import { defineToolElement } from '../../_shared/define-element'
import Mockup from '@/tools/mockup/Mockup'
import css from './element.css?inline'

export const MockupElement = defineToolElement({ tag: 'screenshot-mockup', css, render: () => <Mockup /> })
