// <web-teleprompter> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/teleprompter@0/dist/element.js"></script>
//   <web-teleprompter></web-teleprompter>

import { defineToolElement } from '../../_shared/define-element'
import Teleprompter from '@/tools/teleprompter/Teleprompter'
import css from './element.css?inline'

// persist="false": don't keep the script and settings in this site's localStorage.
export const TeleprompterElement = defineToolElement({
  tag: 'web-teleprompter',
  css,
  attributes: ['persist'],
  render: (el) => <Teleprompter persist={el.getAttribute('persist') !== 'false'} />,
})
