// <debt-tracker> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/utang-piutang@0/dist/element.js"></script>
//   <debt-tracker></debt-tracker>

import { defineToolElement } from '../../_shared/define-element'
import UtangPiutang from '@/tools/utang-piutang/UtangPiutang'
import css from './element.css?inline'

export const UtangPiutangElement = defineToolElement({ tag: 'debt-tracker', css, render: () => <UtangPiutang /> })
