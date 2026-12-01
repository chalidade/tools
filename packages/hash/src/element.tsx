// <hash-generator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/hash@0/dist/element.js"></script>
//   <hash-generator></hash-generator>

import { defineToolElement } from '../../_shared/define-element'
import Hash from '@/tools/hash/Hash'
import css from './element.css?inline'

export const HashElement = defineToolElement({ tag: 'hash-generator', css, render: () => <Hash /> })
