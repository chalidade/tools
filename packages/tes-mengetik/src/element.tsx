// <typing-test> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/tes-mengetik@0/dist/element.js"></script>
//   <typing-test></typing-test>

import { defineToolElement } from '../../_shared/define-element'
import TesMengetik from '@/tools/tes-mengetik/TesMengetik'
import css from './element.css?inline'

// persist="false": don't keep the score history in this site's localStorage.
export const TesMengetikElement = defineToolElement({
  tag: 'typing-test',
  css,
  attributes: ['persist'],
  render: (el) => <TesMengetik persist={el.getAttribute('persist') !== 'false'} />,
})
