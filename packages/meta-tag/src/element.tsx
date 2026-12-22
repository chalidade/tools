// <meta-tag-generator> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/meta-tag@0/dist/element.js"></script>
//   <meta-tag-generator></meta-tag-generator>

import { defineToolElement } from '../../_shared/define-element'
import MetaTag from '@/tools/meta-tag/MetaTag'
import css from './element.css?inline'

export const MetaTagElement = defineToolElement({ tag: 'meta-tag-generator', css, render: () => <MetaTag /> })
