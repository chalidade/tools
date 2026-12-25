// <group-cash-book> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kas@0/dist/element.js"></script>
//   <group-cash-book></group-cash-book>

import { defineToolElement } from '../../_shared/define-element'
import Kas from '@/tools/kas/Kas.tsx'
import css from './element.css?inline'

export const KasElement = defineToolElement({ tag: 'group-cash-book', css, render: () => <Kas /> })
