// <dilution-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kalkulator-pengenceran-larutan@0/dist/element.js"></script>
//   <dilution-calculator></dilution-calculator>

import { defineToolElement } from '../../_shared/define-element'
import Pengenceran from '@/tools/kalkulator-pengenceran-larutan/Pengenceran'
import css from './element.css?inline'

export const PengenceranElement = defineToolElement({ tag: 'dilution-calculator', css, render: () => <Pengenceran /> })
