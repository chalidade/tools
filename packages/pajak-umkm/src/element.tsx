// <small-business-tax-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/pajak-umkm@0/dist/element.js"></script>
//   <small-business-tax-calculator></small-business-tax-calculator>

import { defineToolElement } from '../../_shared/define-element'
import PajakUmkm from '@/tools/pajak-umkm/PajakUmkm'
import css from './element.css?inline'

export const PajakUmkmElement = defineToolElement({ tag: 'small-business-tax-calculator', css, render: () => <PajakUmkm /> })
