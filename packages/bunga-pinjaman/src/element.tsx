// <loan-interest-checker> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/bunga-pinjaman@0/dist/element.js"></script>
//   <loan-interest-checker></loan-interest-checker>

import { defineToolElement } from '../../_shared/define-element'
import BungaPinjaman from '@/tools/bunga-pinjaman/BungaPinjaman'
import css from './element.css?inline'

export const BungaPinjamanElement = defineToolElement({ tag: 'loan-interest-checker', css, render: () => <BungaPinjaman /> })
