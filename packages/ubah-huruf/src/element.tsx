// <text-case> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/ubah-huruf@0/dist/element.js"></script>
//   <text-case></text-case>

import { defineToolElement } from '../../_shared/define-element'
import UbahHuruf from '@/tools/ubah-huruf/UbahHuruf'
import css from './element.css?inline'

export const UbahHurufElement = defineToolElement({ tag: 'text-case', css, render: () => <UbahHuruf /> })
