// <unix-timestamp> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/timestamp@0/dist/element.js"></script>
//   <unix-timestamp></unix-timestamp>

import { defineToolElement } from '../../_shared/define-element'
import Timestamp from '@/tools/timestamp/Timestamp'
import css from './element.css?inline'

export const TimestampElement = defineToolElement({ tag: 'unix-timestamp', css, render: () => <Timestamp /> })
