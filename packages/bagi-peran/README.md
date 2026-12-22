# @chalidade/bagi-peran

A Werewolf (Mafia) role dealer for any website: one `<script>` tag, one element. Set the number of players and roles, pass one phone around so everyone sees their own role in secret, then follow the narrator guide (optionally read aloud by the device) and the day discussion timer. **Everything runs in the visitor's browser**; nothing is sent anywhere.

This is the [Werewolf Role Dealer](https://lab.covatom.com/bagi-peran/) tool from
[chalidade/tools](https://github.com/chalidade/tools), packaged so you can drop
it into your own site. Try it there first.

## Install in 10 seconds

Paste this into any HTML page (WordPress, Blogger, Webflow, plain HTML):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/bagi-peran@0/dist/element.js"></script>

<werewolf-role-dealer></werewolf-role-dealer>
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
werewolf-role-dealer {
  --sr-brand-1: #0ea5e9; /* accent gradient, light and dark */
  --sr-brand-2: #6366f1;
  --radius: 0.5rem;      /* corner radius */
}
```

## Use with npm

```bash
npm install @chalidade/bagi-peran
```

```js
import '@chalidade/bagi-peran/element' // registers <werewolf-role-dealer>
```

In React, `<werewolf-role-dealer theme="light" />` works directly in JSX (React 19
passes attributes through to custom elements).

## Headless API

No UI, no React:

```js
import { defaultRoles, deal, ROLES, NIGHT } from '@chalidade/bagi-peran'

defaultRoles(8)
// ['wolf', 'wolf', 'seer', 'doctor', 'hunter', 'villager', 'villager', 'villager']
deal(defaultRoles(8))   // the same roles in random order, one per player

ROLES.find((r) => r.id === 'seer').name // ['Peramal', 'Seer']
NIGHT[0][1]                             // 'Everyone, close your eyes.'
```

`deal` shuffles with `crypto.getRandomValues`. Names, help texts and narrator lines are `[Indonesian, English]` pairs. Reading aloud uses the browser's own `speechSynthesis`; depending on the browser, the voice chosen may be an online one.

## License

AGPL-3.0-only © Chalid Ade Rahman (a commercial licence is available, see the [main repository](https://github.com/chalidade/tools#license)). The element bundles third-party libraries, see
[THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
