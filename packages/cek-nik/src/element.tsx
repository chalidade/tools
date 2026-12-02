// <nik-checker> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/cek-nik@0/dist/element.js"></script>
//   <nik-checker></nik-checker>

import { defineToolElement } from '../../_shared/define-element'
import CekNik from '@/tools/cek-nik/CekNik'
import css from './element.css?inline'

export const CekNikElement = defineToolElement({ tag: 'nik-checker', css, render: () => <CekNik /> })
