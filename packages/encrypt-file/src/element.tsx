// <encrypt-file> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/encrypt-file@0/dist/element.js"></script>
//   <encrypt-file></encrypt-file>

import { defineToolElement } from '../../_shared/define-element'
import EncryptFile from '@/tools/encrypt-file/EncryptFile'
import css from './element.css?inline'

export const EncryptFileElement = defineToolElement({ tag: 'encrypt-file', css, render: () => <EncryptFile /> })
