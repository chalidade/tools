// <http-status-codes> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/http-status@0/dist/element.js"></script>
//   <http-status-codes></http-status-codes>

import { defineToolElement } from '../../_shared/define-element'
import HttpStatus from '@/tools/http-status/HttpStatus'
import css from './element.css?inline'

export const HttpStatusElement = defineToolElement({ tag: 'http-status-codes', css, render: () => <HttpStatus /> })
