// <attendance-sheet> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/daftar-hadir@0/dist/element.js"></script>
//   <attendance-sheet></attendance-sheet>

import { defineToolElement } from '../../_shared/define-element'
import DaftarHadir from '@/tools/daftar-hadir/DaftarHadir'
import css from './element.css?inline'

export const DaftarHadirElement = defineToolElement({ tag: 'attendance-sheet', css, render: () => <DaftarHadir /> })
