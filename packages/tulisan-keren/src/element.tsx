// <fancy-text-generator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/tulisan-keren@0/dist/element.js"></script>
//   <fancy-text-generator></fancy-text-generator>

import { defineToolElement } from '../../_shared/define-element'
import TulisanKeren from '@/tools/tulisan-keren/TulisanKeren'
import css from './element.css?inline'

export const TulisanKerenElement = defineToolElement({ tag: 'fancy-text-generator', css, render: () => <TulisanKeren /> })
