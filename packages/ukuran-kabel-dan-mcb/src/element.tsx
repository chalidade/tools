// <cable-size-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/ukuran-kabel-dan-mcb@0/dist/element.js"></script>
//   <cable-size-calculator></cable-size-calculator>

import { defineToolElement } from '../../_shared/define-element'
import KabelMcb from '@/tools/ukuran-kabel-dan-mcb/KabelMcb'
import css from './element.css?inline'

export const KabelMcbElement = defineToolElement({ tag: 'cable-size-calculator', css, render: () => <KabelMcb /> })
