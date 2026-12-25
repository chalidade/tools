// <werewolf-role-dealer> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/bagi-peran@0/dist/element.js"></script>
//   <werewolf-role-dealer></werewolf-role-dealer>

import { defineToolElement } from '../../_shared/define-element'
import BagiPeran from '@/tools/bagi-peran/BagiPeran'
import css from './element.css?inline'

export const BagiPeranElement = defineToolElement({ tag: 'werewolf-role-dealer', css, render: () => <BagiPeran /> })
