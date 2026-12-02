// <sql-formatter> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/sql-formatter@0/dist/element.js"></script>
//   <sql-formatter></sql-formatter>

import { defineToolElement } from '../../_shared/define-element'
import SqlFormatter from '@/tools/sql-formatter/SqlFormatter'
import css from './element.css?inline'

export const SqlFormatterElement = defineToolElement({ tag: 'sql-formatter', css, render: () => <SqlFormatter /> })
