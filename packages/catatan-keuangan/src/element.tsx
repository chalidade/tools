// <money-diary> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/catatan-keuangan@0/dist/element.js"></script>
//   <money-diary></money-diary>

import { defineToolElement } from '../../_shared/define-element'
import CatatanKeuangan from '@/tools/catatan-keuangan/CatatanKeuangan'
import css from './element.css?inline'

export const CatatanKeuanganElement = defineToolElement({ tag: 'money-diary', css, render: () => <CatatanKeuangan /> })
