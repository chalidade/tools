// <url-parser> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/url-parser@0/dist/element.js"></script>
//   <url-parser></url-parser>

import { defineToolElement } from '../../_shared/define-element'
import UrlParser from '@/tools/url-parser/UrlParser'
import css from './element.css?inline'

export const UrlParserElement = defineToolElement({ tag: 'url-parser', css, render: () => <UrlParser /> })
