// <pre-post-test-analysis> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/pre-test-dan-post-test@0/dist/element.js"></script>
//   <pre-post-test-analysis></pre-post-test-analysis>

import { defineToolElement } from '../../_shared/define-element'
import PrePost from '@/tools/pre-test-dan-post-test/PrePost'
import css from './element.css?inline'

export const PrePostElement = defineToolElement({ tag: 'pre-post-test-analysis', css, render: () => <PrePost /> })
