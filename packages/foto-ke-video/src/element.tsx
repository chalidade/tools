// <photo-slideshow> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/foto-ke-video@0/dist/element.js"></script>
//   <photo-slideshow></photo-slideshow>

import { defineToolElement } from '../../_shared/define-element'
import FotoKeVideo from '@/tools/foto-ke-video/FotoKeVideo'
import css from './element.css?inline'

export const FotoKeVideoElement = defineToolElement({ tag: 'photo-slideshow', css, render: () => <FotoKeVideo /> })
