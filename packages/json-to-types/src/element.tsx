// <json-to-types> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/json-to-types@0/dist/element.js"></script>
//   <json-to-types></json-to-types>

import { defineToolElement } from '../../_shared/define-element'
import JsonToTypes from '@/tools/json-to-types/JsonToTypes'
import css from './element.css?inline'

export const JsonToTypesElement = defineToolElement({ tag: 'json-to-types', css, render: () => <JsonToTypes /> })
