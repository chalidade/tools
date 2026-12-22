// <number-base-converter> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/basis-bilangan@0/dist/element.js"></script>
//   <number-base-converter></number-base-converter>

import { defineToolElement } from '../../_shared/define-element'
import BasisBilangan from '@/tools/basis-bilangan/BasisBilangan'
import css from './element.css?inline'

export const BasisBilanganElement = defineToolElement({ tag: 'number-base-converter', css, render: () => <BasisBilangan /> })
