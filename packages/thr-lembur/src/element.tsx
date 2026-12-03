// <thr-overtime-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/thr-lembur@0/dist/element.js"></script>
//   <thr-overtime-calculator></thr-overtime-calculator>

import { defineToolElement } from '../../_shared/define-element'
import ThrLembur from '@/tools/thr-lembur/ThrLembur'
import css from './element.css?inline'

export const ThrLemburElement = defineToolElement({ tag: 'thr-overtime-calculator', css, render: () => <ThrLembur /> })
