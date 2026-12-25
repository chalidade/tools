# @chalidade/kuis

A quiz maker and host screen for any website: one `<script>` tag, one element. Write multiple choice, true/false and short answer questions or import them from CSV, Excel or JSON, then run the quiz full screen with a timer per question, team scores and a leaderboard. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Quiz Maker](https://lab.covatom.com/kuis/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/kuis@0/dist/element.js"></script>

<quiz-maker></quiz-maker>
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
quiz-maker {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/kuis
```

```js
import '@chalidade/kuis/element' // registers <quiz-maker>
```

In React, `<quiz-maker theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { parseCsv, rowsToQuestions, answerText, parseQuiz } from '@chalidade/kuis'

const csv = `Question,A,B,C,Answer
Capital of France?,Paris,Rome,Madrid,A
The sun is a star,TRUE
Largest ocean?,Pacific`

const questions = rowsToQuestions(parseCsv(csv))
questions[0]
// { q: 'Capital of France?', type: 'mcq', options: ['Paris', 'Rome', 'Madrid'], answer: 0, text: '', seconds: 20 }
questions.map((q) => answerText(q, ['True', 'False'])) // ['Paris', 'True', 'Pacific']

parseQuiz(JSON.stringify({ title: 'Demo', questions })) // the quiz, checked and cleaned
parseQuiz('nope')                                       // null
```

Columns: the question, the choices, and the answer last (a letter A–F, the choice text, or True/False/Benar/Salah). A row without choices becomes a true/false or short answer question. There is no server: the host taps the team that answered correctly. The quiz being edited is kept in the visitor's `localStorage`.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
