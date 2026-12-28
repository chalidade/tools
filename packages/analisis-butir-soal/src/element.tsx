// <test-item-analysis> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/analisis-butir-soal@0/dist/element.js"></script>
//   <test-item-analysis></test-item-analysis>

import { defineToolElement } from '../../_shared/define-element'
import AnalisisButir from '@/tools/analisis-butir-soal/AnalisisButir'
import css from './element.css?inline'

export const AnalisisButirElement = defineToolElement({ tag: 'test-item-analysis', css, render: () => <AnalisisButir /> })
