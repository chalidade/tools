// <random-picker> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/acak@0/dist/element.js"></script>
//   <random-picker></random-picker>

import { defineToolElement } from '../../_shared/define-element'
import Acak from '@/tools/acak/Acak'
import css from './element.css?inline'

export const AcakElement = defineToolElement({ tag: 'random-picker', css, render: () => <Acak /> })
