# @chalidade/todo

A to-do list for any website: one `<script>` tag, one element. Type a task in plain words ("Pay the bill tomorrow 09:00 #home !!"), then add reminders, repeats, subtasks, lists, tags and notes. Views for today, the next seven days, everything and done, plus backup to a file. **Everything runs in the visitor's browser** and stays there, unless the visitor turns on sync between their own devices: then the data goes, encrypted on the device first, through the relay that lab.covatom.com runs. Nothing is sent before that.

This is the [To-Do List](https://lab.covatom.com/todo/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/todo@0/dist/element.js"></script>

<todo-list></todo-list>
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
todo-list {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/todo
```

```js
import '@chalidade/todo/element' // registers <todo-list>
```

In React, `<todo-list theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { quickParse, blankTask, nextOccurrence, inView, asText } from '@chalidade/todo'

const parsed = quickParse('Pay the bill tomorrow 09:00 #home !!', new Date(2027, 0, 1))
// { title: 'Pay the bill', tags: ['home'], priority: 2, time: '09:00', due: '2027-01-02' }

const task = { ...blankTask('Work'), ...parsed, repeat: 'monthly' }
nextOccurrence(task).due                              // '2027-02-02'
nextOccurrence({ ...task, due: '2027-01-31' }).due    // '2027-02-28'
inView(task, 'week', '2027-01-01')                    // true
asText([task])                                        // '⬜ Pay the bill (2027-01-02 09:00)'
```

`quickParse` understands English and Indonesian day words (today, tomorrow, hari ini, besok, lusa). Tasks are kept in the visitor's IndexedDB. Sync needs an https page. Sounds and notifications only work while the page is open.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
