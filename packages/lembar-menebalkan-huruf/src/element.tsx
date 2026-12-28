// <letter-tracing-worksheet> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/lembar-menebalkan-huruf@0/dist/element.js"></script>
//   <letter-tracing-worksheet></letter-tracing-worksheet>

import { defineToolElement } from '../../_shared/define-element'
import MenebalkanHuruf from '@/tools/lembar-menebalkan-huruf/MenebalkanHuruf'
import css from './element.css?inline'

export const MenebalkanHurufElement = defineToolElement({ tag: 'letter-tracing-worksheet', css, render: () => <MenebalkanHuruf /> })
