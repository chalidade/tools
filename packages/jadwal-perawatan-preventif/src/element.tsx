// <maintenance-schedule> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/jadwal-perawatan-preventif@0/dist/element.js"></script>
//   <maintenance-schedule></maintenance-schedule>

import { defineToolElement } from '../../_shared/define-element'
import JadwalPm from '@/tools/jadwal-perawatan-preventif/JadwalPm'
import css from './element.css?inline'

export const JadwalPmElement = defineToolElement({ tag: 'maintenance-schedule', css, render: () => <JadwalPm /> })
