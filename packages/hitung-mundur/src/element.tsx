// <event-countdown> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/hitung-mundur@0/dist/element.js"></script>
//   <event-countdown></event-countdown>

import { defineToolElement } from '../../_shared/define-element'
import HitungMundur from '@/tools/hitung-mundur/HitungMundur'
import css from './element.css?inline'

export const HitungMundurElement = defineToolElement({ tag: 'event-countdown', css, render: () => <HitungMundur /> })
