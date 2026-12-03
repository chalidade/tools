// <pln-token-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/token-listrik@0/dist/element.js"></script>
//   <pln-token-calculator></pln-token-calculator>

import { defineToolElement } from '../../_shared/define-element'
import TokenListrik from '@/tools/token-listrik/TokenListrik'
import css from './element.css?inline'

export const TokenListrikElement = defineToolElement({ tag: 'pln-token-calculator', css, render: () => <TokenListrik /> })
