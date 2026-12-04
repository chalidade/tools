// <shipping-label> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/label-pengiriman@0/dist/element.js"></script>
//   <shipping-label></shipping-label>

import { defineToolElement } from '../../_shared/define-element'
import LabelPengiriman from '@/tools/label-pengiriman/LabelPengiriman'
import css from './element.css?inline'

export const LabelPengirimanElement = defineToolElement({ tag: 'shipping-label', css, render: () => <LabelPengiriman /> })
