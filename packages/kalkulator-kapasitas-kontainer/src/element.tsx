// <container-load-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kalkulator-kapasitas-kontainer@0/dist/element.js"></script>
//   <container-load-calculator></container-load-calculator>

import { defineToolElement } from '../../_shared/define-element'
import KapasitasKontainer from '@/tools/kalkulator-kapasitas-kontainer/KapasitasKontainer'
import css from './element.css?inline'

export const KapasitasKontainerElement = defineToolElement({ tag: 'container-load-calculator', css, render: () => <KapasitasKontainer /> })
