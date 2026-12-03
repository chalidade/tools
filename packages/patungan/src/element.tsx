// <bill-splitter> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/patungan@0/dist/element.js"></script>
//   <bill-splitter></bill-splitter>

import { defineToolElement } from '../../_shared/define-element'
import Patungan from '@/tools/patungan/Patungan'
import css from './element.css?inline'

export const PatunganElement = defineToolElement({ tag: 'bill-splitter', css, render: () => <Patungan /> })
