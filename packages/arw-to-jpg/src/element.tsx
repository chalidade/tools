// <raw-to-jpg> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/arw-to-jpg@0/dist/element.js"></script>
//   <raw-to-jpg></raw-to-jpg>

import { defineToolElement } from '../../_shared/define-element'
import ArwToJpg from '@/tools/arw-to-jpg/ArwToJpg'
import css from './element.css?inline'

export const ArwToJpgElement = defineToolElement({ tag: 'raw-to-jpg', css, render: () => <ArwToJpg /> })
