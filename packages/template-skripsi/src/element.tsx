// <thesis-template-maker> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/template-skripsi@0/dist/element.js"></script>
//   <thesis-template-maker></thesis-template-maker>

import { defineToolElement } from '../../_shared/define-element'
import TemplateSkripsi from '@/tools/template-skripsi/TemplateSkripsi'
import css from './element.css?inline'

export const TemplateSkripsiElement = defineToolElement({ tag: 'thesis-template-maker', css, render: () => <TemplateSkripsi /> })
