// <photo-watermark> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/watermark-foto@0/dist/element.js"></script>
//   <photo-watermark></photo-watermark>

import { defineToolElement } from '../../_shared/define-element'
import WatermarkFoto from '@/tools/watermark-foto/WatermarkFoto'
import css from './element.css?inline'

export const WatermarkFotoElement = defineToolElement({ tag: 'photo-watermark', css, render: () => <WatermarkFoto /> })
