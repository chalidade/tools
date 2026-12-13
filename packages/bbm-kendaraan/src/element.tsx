// <vehicle-cost-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/bbm-kendaraan@0/dist/element.js"></script>
//   <vehicle-cost-calculator></vehicle-cost-calculator>

import { defineToolElement } from '../../_shared/define-element'
import BbmKendaraan from '@/tools/bbm-kendaraan/BbmKendaraan'
import css from './element.css?inline'

export const BbmKendaraanElement = defineToolElement({ tag: 'vehicle-cost-calculator', css, render: () => <BbmKendaraan /> })
