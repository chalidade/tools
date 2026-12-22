// <subnet-calculator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/subnet@0/dist/element.js"></script>
//   <subnet-calculator></subnet-calculator>

import { defineToolElement } from '../../_shared/define-element'
import Subnet from '@/tools/subnet/Subnet'
import css from './element.css?inline'

export const SubnetElement = defineToolElement({ tag: 'subnet-calculator', css, render: () => <Subnet /> })
