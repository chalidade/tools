// <selling-price-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/harga-jual@0/dist/element.js"></script>
//   <selling-price-calculator></selling-price-calculator>

import { defineToolElement } from '../../_shared/define-element'
import HargaJual from '@/tools/harga-jual/HargaJual'
import css from './element.css?inline'

export const HargaJualElement = defineToolElement({ tag: 'selling-price-calculator', css, render: () => <HargaJual /> })
