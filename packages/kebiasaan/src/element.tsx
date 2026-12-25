// <habit-tracker> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kebiasaan@0/dist/element.js"></script>
//   <habit-tracker></habit-tracker>

import { defineToolElement } from '../../_shared/define-element'
import Kebiasaan from '@/tools/kebiasaan/Kebiasaan'
import css from './element.css?inline'

export const KebiasaanElement = defineToolElement({ tag: 'habit-tracker', css, render: () => <Kebiasaan /> })
