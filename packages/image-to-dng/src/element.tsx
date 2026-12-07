// <image-to-dng> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/image-to-dng@0/dist/element.js"></script>
//   <image-to-dng></image-to-dng>

import { defineToolElement } from '../../_shared/define-element'
import ImageToDng from '@/tools/image-to-dng/ImageToDng'
import css from './element.css?inline'

export const ImageToDngElement = defineToolElement({ tag: 'image-to-dng', css, render: () => <ImageToDng /> })
