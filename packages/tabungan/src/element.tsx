// <savings-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/tabungan@0/dist/element.js"></script>
//   <savings-calculator></savings-calculator>

import { defineToolElement } from '../../_shared/define-element'
import Tabungan from '@/tools/tabungan/Tabungan'
import css from './element.css?inline'

export const TabunganElement = defineToolElement({ tag: 'savings-calculator', css, render: () => <Tabungan /> })
