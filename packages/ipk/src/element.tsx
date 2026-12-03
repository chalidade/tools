// <gpa-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/ipk@0/dist/element.js"></script>
//   <gpa-calculator></gpa-calculator>

import { defineToolElement } from '../../_shared/define-element'
import Ipk from '@/tools/ipk/Ipk'
import css from './element.css?inline'

export const IpkElement = defineToolElement({ tag: 'gpa-calculator', css, render: () => <Ipk /> })
