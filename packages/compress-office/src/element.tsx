// <compress-office> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/compress-office@0/dist/element.js"></script>
//   <compress-office></compress-office>

import { defineToolElement } from '../../_shared/define-element'
import CompressOffice from '@/tools/compress-office/CompressOffice'
import css from './element.css?inline'

export const CompressOfficeElement = defineToolElement({ tag: 'compress-office', css, render: () => <CompressOffice /> })
