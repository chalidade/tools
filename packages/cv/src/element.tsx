// <cv-builder> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/cv@0/dist/element.js"></script>
//   <cv-builder></cv-builder>

import { defineToolElement } from '../../_shared/define-element'
import Cv from '@/tools/cv/Cv'
import css from './element.css?inline'

export const CvElement = defineToolElement({ tag: 'cv-builder', css, render: () => <Cv /> })
