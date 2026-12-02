// <regex-tester> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/regex@0/dist/element.js"></script>
//   <regex-tester></regex-tester>

import { defineToolElement } from '../../_shared/define-element'
import Regex from '@/tools/regex/Regex'
import css from './element.css?inline'

export const RegexElement = defineToolElement({ tag: 'regex-tester', css, render: () => <Regex /> })
