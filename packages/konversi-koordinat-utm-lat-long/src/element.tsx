// <utm-converter> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/konversi-koordinat-utm-lat-long@0/dist/element.js"></script>
//   <utm-converter></utm-converter>

import { defineToolElement } from '../../_shared/define-element'
import KonversiUtm from '@/tools/konversi-koordinat-utm-lat-long/KonversiUtm'
import css from './element.css?inline'

export const KonversiUtmElement = defineToolElement({ tag: 'utm-converter', css, render: () => <KonversiUtm /> })
