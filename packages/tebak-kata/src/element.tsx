// <word-guess-game> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/tebak-kata@0/dist/element.js"></script>
//   <word-guess-game></word-guess-game>

import { defineToolElement } from '../../_shared/define-element'
import TebakKata from '@/tools/tebak-kata/TebakKata'
import css from './element.css?inline'

export const TebakKataElement = defineToolElement({ tag: 'word-guess-game', css, render: () => <TebakKata /> })
