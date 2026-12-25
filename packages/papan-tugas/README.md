# @chalidade/papan-tugas

A Kanban task board for any website: one `<script>` tag, one element. Several boards, your own columns with card limits, drag and drop with a mouse or a finger, labels, priorities, assignees, due dates, checklists, search and filters, export to Excel and backup to a file. **Everything runs in the visitor's browser** and stays there, unless the visitor turns on sync between their own devices: then the data goes, encrypted on the device first, through the relay that lab.covatom.com runs. Nothing is sent before that.

This is the [Task Board](https://lab.covatom.com/papan-tugas/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/papan-tugas@0/dist/element.js"></script>

<task-board></task-board>
```

### Attributes

| Attribute | Value | Default |
| --- | --- | --- |
| `theme` | `auto` (follows the system), `light`, `dark` | `auto` |
| `lang` | `en` or `id`, the UI language | the visitor's browser language |

### Colors

The element uses Shadow DOM, so your site's CSS can't break it (and vice versa).
Change its accent colors with CSS variables:

```css
task-board {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/papan-tugas
```

```js
import '@chalidade/papan-tugas/element' // registers <task-board>
```

In React, `<task-board theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { newBoard, code, rankBetween, nextNum, isOverdue, matches, emptyFilter } from '@chalidade/papan-tugas'

const board = newBoard('Online shop', 'os', (id, en) => en)
board.columns.map((c) => c.name) // ['To do', 'In progress', 'Review', 'Done']

const card = (num, rank, more = {}) => ({
  id: 'c' + num, boardId: board.id, num, colId: board.columns[0].id, rank, title: 'Card ' + num, desc: '', type: 'task',
  priority: 'medium', labels: [], assignee: '', due: '', checklist: [], createdAt: 0, updatedAt: 0, ...more,
})
const a = card(1, 0)
const b = card(2, 1, { due: '2027-01-01' })
code(board, b)                                                   // 'OS-2'
rankBetween(a, b)                                                // 0.5: the rank of a card dropped between them
nextNum([a, b], board.id)                                        // 3
isOverdue(b, board, '2027-01-04')                                // true
matches(b, board, { ...emptyFilter, q: 'os-2' }, '2027-01-04')   // true
```

Boards and cards are kept in the visitor's IndexedDB. Sync needs an https page. It is a board for one person on their own devices, not a shared team board.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
