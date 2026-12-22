// <css-generator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/css-generator@0/dist/element.js"></script>
//   <css-generator></css-generator>

import { defineToolElement } from '../../_shared/define-element'
import CssGenerator from '@/tools/css-generator/CssGenerator'
import css from './element.css?inline'

export const CssGeneratorElement = defineToolElement({ tag: 'css-generator', css, render: () => <CssGenerator /> })
