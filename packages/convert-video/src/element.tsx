// <convert-video> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/convert-video@0/dist/element.js"></script>
//   <convert-video></convert-video>

import { defineToolElement } from '../../_shared/define-element'
import ConvertVideo from '@/tools/convert-video/ConvertVideo'
import css from './element.css?inline'

export const ConvertVideoElement = defineToolElement({ tag: 'convert-video', css, render: () => <ConvertVideo /> })
