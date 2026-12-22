// <social-image-resizer> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/ukuran-sosmed@0/dist/element.js"></script>
//   <social-image-resizer></social-image-resizer>

import { defineToolElement } from '../../_shared/define-element'
import UkuranSosmed from '@/tools/ukuran-sosmed/UkuranSosmed'
import css from './element.css?inline'

export const UkuranSosmedElement = defineToolElement({ tag: 'social-image-resizer', css, render: () => <UkuranSosmed /> })
