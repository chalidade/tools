// <curl-converter> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/curl@0/dist/element.js"></script>
//   <curl-converter></curl-converter>

import { defineToolElement } from '../../_shared/define-element'
import Curl from '@/tools/curl/Curl'
import css from './element.css?inline'

export const CurlElement = defineToolElement({ tag: 'curl-converter', css, render: () => <Curl /> })
