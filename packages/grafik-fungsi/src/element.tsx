// <function-grapher> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/grafik-fungsi@0/dist/element.js"></script>
//   <function-grapher></function-grapher>

import { defineToolElement } from '../../_shared/define-element'
import GrafikFungsi from '@/tools/grafik-fungsi/GrafikFungsi'
import css from './element.css?inline'

export const GrafikFungsiElement = defineToolElement({ tag: 'function-grapher', css, render: () => <GrafikFungsi /> })
