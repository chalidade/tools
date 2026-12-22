// <mesh-gradient-generator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/mesh-gradient@0/dist/element.js"></script>
//   <mesh-gradient-generator></mesh-gradient-generator>

import { defineToolElement } from '../../_shared/define-element'
import MeshGradient from '@/tools/mesh-gradient/MeshGradient'
import css from './element.css?inline'

export const MeshGradientElement = defineToolElement({ tag: 'mesh-gradient-generator', css, render: () => <MeshGradient /> })
