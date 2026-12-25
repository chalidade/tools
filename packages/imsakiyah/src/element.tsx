// <ramadan-timetable> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/imsakiyah@0/dist/element.js"></script>
//   <ramadan-timetable></ramadan-timetable>

import { defineToolElement } from '../../_shared/define-element'
import Imsakiyah from '@/tools/imsakiyah/Imsakiyah'
import css from './element.css?inline'

export const ImsakiyahElement = defineToolElement({ tag: 'ramadan-timetable', css, render: () => <Imsakiyah /> })
