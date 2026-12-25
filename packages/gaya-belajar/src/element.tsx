// <learning-style-quiz> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/gaya-belajar@0/dist/element.js"></script>
//   <learning-style-quiz></learning-style-quiz>

import { defineToolElement } from '../../_shared/define-element'
import GayaBelajar from '@/tools/gaya-belajar/GayaBelajar'
import css from './element.css?inline'

export const GayaBelajarElement = defineToolElement({ tag: 'learning-style-quiz', css, render: () => <GayaBelajar /> })
