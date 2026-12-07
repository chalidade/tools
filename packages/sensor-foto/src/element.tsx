// <censor-photo> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/sensor-foto@0/dist/element.js"></script>
//   <censor-photo></censor-photo>

import { defineToolElement } from '../../_shared/define-element'
import SensorFoto from '@/tools/sensor-foto/SensorFoto'
import css from './element.css?inline'

export const SensorFotoElement = defineToolElement({ tag: 'censor-photo', css, render: () => <SensorFoto /> })
