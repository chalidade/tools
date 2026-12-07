// <photo-collage> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kolase@0/dist/element.js"></script>
//   <photo-collage></photo-collage>

import { defineToolElement } from '../../_shared/define-element'
import Kolase from '@/tools/kolase/Kolase'
import css from './element.css?inline'

export const KolaseElement = defineToolElement({ tag: 'photo-collage', css, render: () => <Kolase /> })
