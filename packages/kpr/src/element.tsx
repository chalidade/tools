// <mortgage-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kpr@0/dist/element.js"></script>
//   <mortgage-calculator></mortgage-calculator>

import { defineToolElement } from '../../_shared/define-element'
import Kpr from '@/tools/kpr/Kpr'
import css from './element.css?inline'

export const KprElement = defineToolElement({ tag: 'mortgage-calculator', css, render: () => <Kpr /> })
