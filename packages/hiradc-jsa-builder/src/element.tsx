// <risk-assessment-builder> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/hiradc-jsa-builder@0/dist/element.js"></script>
//   <risk-assessment-builder></risk-assessment-builder>

import { defineToolElement } from '../../_shared/define-element'
import Hiradc from '@/tools/hiradc-jsa-builder/Hiradc'
import css from './element.css?inline'

export const HiradcElement = defineToolElement({ tag: 'risk-assessment-builder', css, render: () => <Hiradc /> })
