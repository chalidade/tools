# Third-party notices

The files in `dist/` bundle the following open-source software, unmodified.

| Package | License | Source |
| --- | --- | --- |
| React, React DOM | MIT | https://github.com/facebook/react |
| lucide-react | ISC | https://github.com/lucide-icons/lucide |
| Tailwind CSS (compiled styles) | MIT | https://github.com/tailwindlabs/tailwindcss |
| tw-animate-css | MIT | https://github.com/Wombosvideo/tw-animate-css |
| clsx | MIT | https://github.com/lukeed/clsx |
| tailwind-merge | MIT | https://github.com/dcastil/tailwind-merge |
| class-variance-authority | Apache-2.0 | https://github.com/joe-bell/cva |
| Mediabunny | MPL-2.0 | https://github.com/Vanilagy/mediabunny |
| @mediabunny/aac-encoder, @mediabunny/mp3-encoder | MPL-2.0 | https://github.com/Vanilagy/mediabunny |
| JSZip (used under MIT; bundles pako, lie, setimmediate, readable-stream) | MIT OR GPL-3.0-or-later; pako: MIT AND Zlib | https://github.com/Stuk/jszip |

Mediabunny and its encoders are licensed under the Mozilla Public License 2.0:
their source code is available at the address above, and this package uses
them without modification. The encoders load only when the browser has no AAC encoder of its own.

JSZip is dual-licensed; this package uses it under the MIT license. It loads only when the parts are saved as a ZIP.

The full license texts are in each project's repository.
