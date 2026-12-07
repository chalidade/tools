// <file-vault> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/brankas@0/dist/element.js"></script>
//   <file-vault></file-vault>

import { defineToolElement } from '../../_shared/define-element'
import Brankas from '@/tools/brankas/Brankas'
import css from './element.css?inline'

export const BrankasElement = defineToolElement({ tag: 'file-vault', css, render: () => <Brankas /> })
