// <duplicate-photo-finder> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/duplicate-photos@0/dist/element.js"></script>
//   <duplicate-photo-finder></duplicate-photo-finder>

import { defineToolElement } from '../../_shared/define-element'
import DuplicatePhotos from '@/tools/duplicate-photos/DuplicatePhotos'
import css from './element.css?inline'

export const DuplicatePhotosElement = defineToolElement({ tag: 'duplicate-photo-finder', css, render: () => <DuplicatePhotos /> })
