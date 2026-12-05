// <id-watermark> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/watermark-ktp@0/dist/element.js"></script>
//   <id-watermark></id-watermark>

import { defineToolElement } from '../../_shared/define-element'
import WatermarkKtp from '@/tools/watermark-ktp/WatermarkKtp'
import css from './element.css?inline'

export const WatermarkKtpElement = defineToolElement({ tag: 'id-watermark', css, render: () => <WatermarkKtp /> })
