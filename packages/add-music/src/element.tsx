// <add-music-to-video> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/add-music@0/dist/element.js"></script>
//   <add-music-to-video></add-music-to-video>

import { defineToolElement } from '../../_shared/define-element'
import AddMusic from '@/tools/add-music/AddMusic'
import css from './element.css?inline'

export const AddMusicElement = defineToolElement({ tag: 'add-music-to-video', css, render: () => <AddMusic /> })
