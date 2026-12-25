// <memory-card-game> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kartu-memori@0/dist/element.js"></script>
//   <memory-card-game></memory-card-game>

import { defineToolElement } from '../../_shared/define-element'
import KartuMemori from '@/tools/kartu-memori/KartuMemori'
import css from './element.css?inline'

export const KartuMemoriElement = defineToolElement({ tag: 'memory-card-game', css, render: () => <KartuMemori /> })
