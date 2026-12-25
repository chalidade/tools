// <reaction-test> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/tes-reaksi@0/dist/element.js"></script>
//   <reaction-test></reaction-test>

import { defineToolElement } from '../../_shared/define-element'
import TesReaksi from '@/tools/tes-reaksi/TesReaksi'
import css from './element.css?inline'

export const TesReaksiElement = defineToolElement({ tag: 'reaction-test', css, render: () => <TesReaksi /> })
