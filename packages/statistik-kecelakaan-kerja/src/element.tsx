// <injury-rate-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/statistik-kecelakaan-kerja@0/dist/element.js"></script>
//   <injury-rate-calculator></injury-rate-calculator>

import { defineToolElement } from '../../_shared/define-element'
import StatistikKecelakaan from '@/tools/statistik-kecelakaan-kerja/StatistikKecelakaan'
import css from './element.css?inline'

export const StatistikKecelakaanElement = defineToolElement({ tag: 'injury-rate-calculator', css, render: () => <StatistikKecelakaan /> })
