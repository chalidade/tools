// <device-test> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/cek-perangkat@0/dist/element.js"></script>
//   <device-test></device-test>

import { defineToolElement } from '../../_shared/define-element'
import CekPerangkat from '@/tools/cek-perangkat/CekPerangkat'
import css from './element.css?inline'

export const CekPerangkatElement = defineToolElement({ tag: 'device-test', css, render: () => <CekPerangkat /> })
