// <letter-generator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/surat@0/dist/element.js"></script>
//   <letter-generator></letter-generator>

import { defineToolElement } from '../../_shared/define-element'
import Surat from '@/tools/surat/Surat'
import css from './element.css?inline'

export const SuratElement = defineToolElement({ tag: 'letter-generator', css, render: () => <Surat /> })
