// <kraepelin-test> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kraepelin@0/dist/element.js"></script>
//   <kraepelin-test></kraepelin-test>

import { defineToolElement } from '../../_shared/define-element'
import Kraepelin from '@/tools/kraepelin/Kraepelin'
import css from './element.css?inline'

export const KraepelinElement = defineToolElement({ tag: 'kraepelin-test', css, render: () => <Kraepelin /> })
