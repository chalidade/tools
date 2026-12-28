// <drawing-scale> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/skala-gambar@0/dist/element.js"></script>
//   <drawing-scale></drawing-scale>

import { defineToolElement } from '../../_shared/define-element'
import SkalaGambar from '@/tools/skala-gambar/SkalaGambar'
import css from './element.css?inline'

export const SkalaGambarElement = defineToolElement({ tag: 'drawing-scale', css, render: () => <SkalaGambar /> })
