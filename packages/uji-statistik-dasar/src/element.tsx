// <statistics-tests> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/uji-statistik-dasar@0/dist/element.js"></script>
//   <statistics-tests></statistics-tests>

import { defineToolElement } from '../../_shared/define-element'
import UjiStatistik from '@/tools/uji-statistik-dasar/UjiStatistik'
import css from './element.css?inline'

export const UjiStatistikElement = defineToolElement({ tag: 'statistics-tests', css, render: () => <UjiStatistik /> })
