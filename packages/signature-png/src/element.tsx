// <signature-png> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/signature-png@0/dist/element.js"></script>
//   <signature-png></signature-png>

import { defineToolElement } from '../../_shared/define-element'
import SignaturePng from '@/tools/signature-png/SignaturePng'
import css from './element.css?inline'

export const SignaturePngElement = defineToolElement({ tag: 'signature-png', css, render: () => <SignaturePng /> })
