// <video-editor> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/edit-video@0/dist/element.js"></script>
//   <video-editor></video-editor>

import { defineToolElement } from '../../_shared/define-element'
import EditVideo from '@/tools/edit-video/EditVideo'
import css from './element.css?inline'

export const EditVideoElement = defineToolElement({ tag: 'video-editor', css, render: () => <EditVideo /> })
