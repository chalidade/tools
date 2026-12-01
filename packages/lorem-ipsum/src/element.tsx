// <lorem-ipsum> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/lorem-ipsum@0/dist/element.js"></script>
//   <lorem-ipsum></lorem-ipsum>

import { defineToolElement } from '../../_shared/define-element'
import LoremIpsum from '@/tools/lorem-ipsum/LoremIpsum'
import css from './element.css?inline'

export const LoremIpsumElement = defineToolElement({ tag: 'lorem-ipsum', css, render: () => <LoremIpsum /> })
