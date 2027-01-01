// <lesson-plan-maker> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/modul-ajar-rpp@0/dist/element.js"></script>
//   <lesson-plan-maker></lesson-plan-maker>

import { defineToolElement } from '../../_shared/define-element'
import ModulAjar from '@/tools/modul-ajar-rpp/ModulAjar'
import css from './element.css?inline'

export const ModulAjarElement = defineToolElement({ tag: 'lesson-plan-maker', css, render: () => <ModulAjar /> })
