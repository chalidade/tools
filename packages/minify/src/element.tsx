// <code-minifier> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/minify@0/dist/element.js"></script>
//   <code-minifier></code-minifier>

import { defineToolElement } from '../../_shared/define-element'
import Minify from '@/tools/minify/Minify'
import css from './element.css?inline'

export const MinifyElement = defineToolElement({ tag: 'code-minifier', css, render: () => <Minify /> })
