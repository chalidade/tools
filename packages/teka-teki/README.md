# @chalidade/teka-teki

A puzzle generator for any website: one `<script>` tag, one element. Make sudoku in three levels, word searches and crosswords from your own words, and download each as a PDF with the solution on its own page. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Puzzle Generator](https://lab.covatom.com/teka-teki/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/teka-teki@0/dist/element.js"></script>

<puzzle-generator></puzzle-generator>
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
puzzle-generator {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/teka-teki
```

```js
import '@chalidade/teka-teki/element' // registers <puzzle-generator>
```

In React, `<puzzle-generator theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { sudoku, countSolutions, wordSearch, crossword } from '@chalidade/teka-teki'

const { puzzle, solution } = sudoku('medium') // 81 cells row by row, 0 = empty
countSolutions(puzzle)                        // 1

const ws = wordSearch(['tiger', 'elephant', 'rabbit'], 10)
ws.placed   // ['ELEPHANT', 'RABBIT', 'TIGER']
ws.grid     // 10 × 10 letters; ws.solved has only the words

const cw = crossword([
  { word: 'violin', clue: 'Played with a bow' },
  { word: 'lemon', clue: 'A sour yellow fruit' },
  { word: 'tiger', clue: 'A striped cat' },
])
cw.entries[0] // e.g. { word: 'LEMON', clue: 'A sour yellow fruit', r: 0, c: 5, across: false, n: 1 }
```

Every sudoku has exactly one solution (`easy`, `medium` and `hard` aim for 42, 34 and 28 clues). Words are reduced to the letters A–Z; those that do not fit or cross nothing are listed in `skipped`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
