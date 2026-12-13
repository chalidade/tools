// <building-materials-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/bahan-bangunan@0/dist/element.js"></script>
//   <building-materials-calculator></building-materials-calculator>

import { defineToolElement } from '../../_shared/define-element'
import BahanBangunan from '@/tools/bahan-bangunan/BahanBangunan'
import css from './element.css?inline'

export const BahanBangunanElement = defineToolElement({ tag: 'building-materials-calculator', css, render: () => <BahanBangunan /> })
