// <big-five-test> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/big-five@0/dist/element.js"></script>
//   <big-five-test></big-five-test>

import { defineToolElement } from '../../_shared/define-element'
import BigFive from '@/tools/big-five/BigFive'
import css from './element.css?inline'

export const BigFiveElement = defineToolElement({ tag: 'big-five-test', css, render: () => <BigFive /> })
