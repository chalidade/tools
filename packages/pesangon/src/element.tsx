// <severance-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/pesangon@0/dist/element.js"></script>
//   <severance-calculator></severance-calculator>

import { defineToolElement } from '../../_shared/define-element'
import Pesangon from '@/tools/pesangon/Pesangon'
import css from './element.css?inline'

export const PesangonElement = defineToolElement({ tag: 'severance-calculator', css, render: () => <Pesangon /> })
