// <strip-metadata> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/strip-metadata@0/dist/element.js"></script>
//   <strip-metadata></strip-metadata>

import { defineToolElement } from '../../_shared/define-element'
import StripMetadata from '@/tools/strip-metadata/StripMetadata'
import css from './element.css?inline'

export const StripMetadataElement = defineToolElement({ tag: 'strip-metadata', css, render: () => <StripMetadata /> })
