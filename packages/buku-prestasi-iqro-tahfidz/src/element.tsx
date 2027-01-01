// <quran-progress-book> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/buku-prestasi-iqro-tahfidz@0/dist/element.js"></script>
//   <quran-progress-book></quran-progress-book>

import { defineToolElement } from '../../_shared/define-element'
import BukuPrestasi from '@/tools/buku-prestasi-iqro-tahfidz/BukuPrestasi'
import css from './element.css?inline'

export const BukuPrestasiElement = defineToolElement({ tag: 'quran-progress-book', css, render: () => <BukuPrestasi /> })
