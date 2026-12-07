// <compress-gif> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/compress-gif@0/dist/element.js"></script>
//   <compress-gif></compress-gif>

import { defineToolElement } from '../../_shared/define-element'
import CompressGif from '@/tools/compress-gif/CompressGif'
import css from './element.css?inline'

export const CompressGifElement = defineToolElement({ tag: 'compress-gif', css, render: () => <CompressGif /> })
