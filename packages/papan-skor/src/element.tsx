// <game-scoreboard> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/papan-skor@0/dist/element.js"></script>
//   <game-scoreboard></game-scoreboard>

import { defineToolElement } from '../../_shared/define-element'
import PapanSkor from '@/tools/papan-skor/PapanSkor'
import css from './element.css?inline'

// persist="false": don't keep the board in this site's localStorage.
export const PapanSkorElement = defineToolElement({
  tag: 'game-scoreboard',
  css,
  attributes: ['persist'],
  render: (el) => <PapanSkor persist={el.getAttribute('persist') !== 'false'} />,
})
