// <barcode-generator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/barcode@0/dist/element.js"></script>
//   <barcode-generator></barcode-generator>

import { defineToolElement } from '../../_shared/define-element'
import Barcode from '@/tools/barcode/Barcode'
import css from './element.css?inline'

export const BarcodeElement = defineToolElement({ tag: 'barcode-generator', css, render: () => <Barcode /> })
