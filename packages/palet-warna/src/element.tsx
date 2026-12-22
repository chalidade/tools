// <image-color-palette> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/palet-warna@0/dist/element.js"></script>
//   <image-color-palette></image-color-palette>

import { defineToolElement } from '../../_shared/define-element'
import PaletWarna from '@/tools/palet-warna/PaletWarna'
import css from './element.css?inline'

export const PaletWarnaElement = defineToolElement({ tag: 'image-color-palette', css, render: () => <PaletWarna /> })
