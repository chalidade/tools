// <cut-list-optimizer> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/optimasi-potong-plywood@0/dist/element.js"></script>
//   <cut-list-optimizer></cut-list-optimizer>

import { defineToolElement } from '../../_shared/define-element'
import PotongPlywood from '@/tools/optimasi-potong-plywood/PotongPlywood'
import css from './element.css?inline'

export const PotongPlywoodElement = defineToolElement({ tag: 'cut-list-optimizer', css, render: () => <PotongPlywood /> })
