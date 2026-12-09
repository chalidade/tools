// <word-reader> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/word-reader@0/dist/element.js"></script>
//   <word-reader></word-reader>

import { defineToolElement } from '../../_shared/define-element'
import WordReader from '@/tools/reader/WordReader'
import css from './element.css?inline'

export const WordReaderElement = defineToolElement({ tag: 'word-reader', css, render: () => <WordReader /> })
