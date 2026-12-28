// <tutoring-attendance> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/jadwal-dan-absen-murid-les@0/dist/element.js"></script>
//   <tutoring-attendance></tutoring-attendance>

import { defineToolElement } from '../../_shared/define-element'
import MuridLes from '@/tools/jadwal-dan-absen-murid-les/MuridLes'
import css from './element.css?inline'

export const MuridLesElement = defineToolElement({ tag: 'tutoring-attendance', css, render: () => <MuridLes /> })
