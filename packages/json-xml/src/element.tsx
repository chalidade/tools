// <json-xml> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/json-xml@0/dist/element.js"></script>
//   <json-xml></json-xml>

import { defineToolElement } from '../../_shared/define-element'
import JsonXml from '@/tools/json-xml/JsonXml'
import css from './element.css?inline'

export const JsonXmlElement = defineToolElement({ tag: 'json-xml', css, render: () => <JsonXml /> })
