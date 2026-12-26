// <rebar-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kalkulator-besi-beton@0/dist/element.js"></script>
//   <rebar-calculator></rebar-calculator>

import { defineToolElement } from '../../_shared/define-element'
import BesiBeton from '@/tools/kalkulator-besi-beton/BesiBeton'
import css from './element.css?inline'

export const BesiBetonElement = defineToolElement({ tag: 'rebar-calculator', css, render: () => <BesiBeton /> })
