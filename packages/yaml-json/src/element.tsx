// <yaml-json> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/yaml-json@0/dist/element.js"></script>
//   <yaml-json></yaml-json>

import { defineToolElement } from '../../_shared/define-element'
import YamlJson from '@/tools/yaml-json/YamlJson'
import css from './element.css?inline'

export const YamlJsonElement = defineToolElement({ tag: 'yaml-json', css, render: () => <YamlJson /> })
