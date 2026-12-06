// <instagram-grid> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/grid-instagram@0/dist/element.js"></script>
//   <instagram-grid></instagram-grid>

import { defineToolElement } from '../../_shared/define-element'
import GridInstagram from '@/tools/grid-instagram/GridInstagram'
import css from './element.css?inline'

export const GridInstagramElement = defineToolElement({ tag: 'instagram-grid', css, render: () => <GridInstagram /> })
