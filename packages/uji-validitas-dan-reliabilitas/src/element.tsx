// <cronbach-alpha-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/uji-validitas-dan-reliabilitas@0/dist/element.js"></script>
//   <cronbach-alpha-calculator></cronbach-alpha-calculator>

import { defineToolElement } from '../../_shared/define-element'
import UjiValiditas from '@/tools/uji-validitas-dan-reliabilitas/UjiValiditas'
import css from './element.css?inline'

export const UjiValiditasElement = defineToolElement({ tag: 'cronbach-alpha-calculator', css, render: () => <UjiValiditas /> })
