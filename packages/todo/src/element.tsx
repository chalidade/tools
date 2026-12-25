// <todo-list> — the full tool as a custom element for any website.
//
//   <script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/todo@0/dist/element.js"></script>
//   <todo-list></todo-list>

import { defineToolElement } from '../../_shared/define-element'
import Todo from '@/tools/todo/Todo'
import css from './element.css?inline'

export const TodoElement = defineToolElement({ tag: 'todo-list', css, render: () => <Todo /> })
