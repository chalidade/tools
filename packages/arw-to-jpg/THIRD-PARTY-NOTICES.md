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
| libraw-wasm (LibRaw compiled to WebAssembly) | ISC (wrapper); LibRaw: LGPL-2.1 or CDDL-1.0, used under LGPL-2.1 | https://github.com/ybouane/LibRaw-Wasm, https://github.com/LibRaw/LibRaw |
| JSZip (used under MIT; bundles pako, lie, setimmediate, readable-stream) | MIT OR GPL-3.0-or-later; pako: MIT AND Zlib | https://github.com/Stuk/jszip |
| Capacitor (core, filesystem, share; loaded only inside the iOS app) | MIT | https://github.com/ionic-team/capacitor |

LibRaw is licensed under the GNU Lesser General Public License 2.1 (or CDDL-1.0). It is used without modification and kept in its own files (`dist/assets/libraw-*.js` and `dist/assets/worker-*.js`, with the WebAssembly inside), loaded only when a RAW file is opened, so it can be replaced with another build; its source code is available at the addresses above.

JSZip is dual-licensed; this package uses it under the MIT license.

The full license texts are in each project's repository.
