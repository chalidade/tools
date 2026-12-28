// <safety-sign-maker> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/rambu-dan-poster-k3@0/dist/element.js"></script>
//   <safety-sign-maker></safety-sign-maker>

import { defineToolElement } from '../../_shared/define-element'
import RambuK3 from '@/tools/rambu-dan-poster-k3/RambuK3'
import css from './element.css?inline'

export const RambuK3Element = defineToolElement({ tag: 'safety-sign-maker', css, render: () => <RambuK3 /> })
