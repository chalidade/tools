// <recipe-book> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/buku-resep@0/dist/element.js"></script>
//   <recipe-book></recipe-book>

import { defineToolElement } from '../../_shared/define-element'
import BukuResep from '@/tools/buku-resep/BukuResep'
import css from './element.css?inline'

export const BukuResepElement = defineToolElement({ tag: 'recipe-book', css, render: () => <BukuResep /> })
