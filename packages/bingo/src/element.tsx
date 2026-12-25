// <bingo-card-generator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/bingo@0/dist/element.js"></script>
//   <bingo-card-generator></bingo-card-generator>

import { defineToolElement } from '../../_shared/define-element'
import Bingo from '@/tools/bingo/Bingo'
import css from './element.css?inline'

export const BingoElement = defineToolElement({ tag: 'bingo-card-generator', css, render: () => <Bingo /> })
