// <resistor-color-code> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kode-warna-resistor@0/dist/element.js"></script>
//   <resistor-color-code></resistor-color-code>

import { defineToolElement } from '../../_shared/define-element'
import KodeWarnaResistor from '@/tools/kode-warna-resistor/KodeWarnaResistor'
import css from './element.css?inline'

export const KodeWarnaResistorElement = defineToolElement({ tag: 'resistor-color-code', css, render: () => <KodeWarnaResistor /> })
