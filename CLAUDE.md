# CLAUDE.md

Browser-only tools site, deployed to https://lab.covatom.com/ by
`.github/workflows/pages.yml` on push to `main`. See README.md for the full
picture; the rules that matter when editing:

- **Everything runs client-side.** No backend, no uploads, no third-party
  processing APIs — the privacy promise on the homepage depends on it. The
  one exception is opt-in **device sync** (below), which only ever sends
  ciphertext.
- **Device sync** (`src/lib/sync/`, relay in `workers/sync/`): tools whose
  data should follow the person between devices keep it as JSON records in
  `collection(col)` / `useCollection(col)` (IndexedDB `toowl-sync`, one store
  for every tool) instead of `localStore`. Every write is local first and
  marked dirty; when the device has joined a space, records are AES-GCM
  encrypted (keys derived by HKDF from one 32-byte secret that travels only
  in the pairing link's `#sync=` fragment) and pushed to the Cloudflare
  Worker relay, which stores opaque id + (ts, device) + ciphertext per record
  in a SQLite Durable Object and pings open devices over a WebSocket.
  Merge is per-record last-writer-wins on a hybrid clock; deletes are
  tombstones. One pairing covers every synced tool. Keep records small and
  per item (one card, not a whole board) so edits on two devices don't
  clobber each other; values must be JSON. `SyncPanel` is the UI. `SYNC_URL`
  in `src/lib/sync/config.ts` is empty until the owner deploys the Worker
  (see `workers/sync/README.md`); then the panel offers sync. Users so far:
  `papan-tugas`, `kalender-konten`, `kalender`, `todo`, `papan-klip` (planned: catatan-keuangan, utang-piutang, kas).
- **One tool = one folder** `src/tools/<slug>/` with a default-exported
  component, registered once in `src/tools/registry.ts` (lazy-loaded) with a
  `category` and search `keywords` (`src/tools/search.ts` matches word prefixes). When a
  folder has both `Foo.tsx` and `foo.ts`, import the component as `./foo/Foo.tsx`
  (with the extension): on macOS's case-insensitive disk `./foo/Foo` resolves to
  `foo.ts` and the iOS build (Mac/Codemagic) fails. Heavy
  libraries are dynamic `import()`s inside the tool, never top-level imports in
  shared code.
- Tool UIs reuse `src/components/tool/` (`FileDrop`, `ErrorNote`, `Segmented`, `PasswordInput`, `IconButton`, `CopyButton`, `SizeResult`/`ProgressCard`) and
  `downloadBlob`/`withExtension` from `src/lib/download.ts`.
  Tools that read a PDF's text layer share `src/lib/pdf-text.ts` (pdf.js
  loading, text pieces with position/size/bold/italic/font, grouped into lines
  and split into segments). Render PDF pages with `intent: 'print'` — the
  default display intent waits on requestAnimationFrame and stalls in a
  background tab.
- PDF writing/encryption goes through `src/lib/qpdf.ts` (qpdf 12 compiled to
  wasm): one fresh module instance per command, input at `/in`, output at
  `/out`. This build prints through console.log/error bound at creation, so
  `runQpdf` captures them to read messages like "invalid password". Use
  `encryptionInfo` (not `--requires-password`, which fails outright on
  password-protected files in qpdf 12).
- Editing existing PDFs (merge, split, watermark, sign) goes through
  `src/lib/pdf-doc.ts` (pdf-lib): `openPdfDoc` decrypts restriction-only PDFs
  with qpdf first and throws `LockedPdfError` for password-protected ones;
  `uprightPage` gives the page as shown (after /Rotate, crop box) and a
  matrix to draw in that space; `pageThumbs` renders previews with pdf.js.
- Image tools decode with `decodeImage` from `src/lib/image.ts` (EXIF
  rotation applied; SVG via <img>) and encode with `canvasBlob`.
- `image-to-svg` traces with VTracer from `vtracer-wasm` (MIT; wasm bundled
  via `?url`), one throwaway worker per trace (`trace.ts`). That build feeds
  VTracer's internal config: corner/splice thresholds are radians,
  `colorPrecision` is bits dropped (0–7; 8 panics), `filterSpeckle` is an
  area in px. A wasm panic poisons the instance, hence a fresh worker each
  time. Binary mode takes dark pixels as the shape, so `binarize` flattens
  alpha onto white first. Don't use potrace: it is GPL.
- RAW photo tools: `arw-to-jpg` develops RAW files with LibRaw from
  `libraw-wasm` (ISC wrapper, LibRaw LGPL-2.1/CDDL), one instance (its own
  worker) per file, disposed after. That build uses wasm threads; it works on
  this non-isolated page in Chromium, and where shared wasm memory cannot be
  created `raw.ts` falls back to the largest embedded baseline JPEG found by
  walking the TIFF IFDs. `image-to-dng` writes the DNG itself (`dng.ts`,
  `ljpeg.ts`, encoded in a worker): IFD0 is a small RGB preview, the SubIFD
  is LinearRaw, 16-bit linear sRGB in 256 px lossless-JPEG tiles (SOF3,
  predictor 1), ColorMatrix1 = XYZ→sRGB under D65, AsShotNeutral 1/1/1 and a
  linear ProfileToneCurve. Check output with rawpy/tifffile when changing it.
- A registry entry may carry `faq` (Indonesian; English in `TOOLS_EN`):
  shown under the tool by `ToolAbout`, in the static page, and as FAQPage
  JSON-LD — use it for searches the tool answers indirectly (e.g. "JPG ke
  ARW" lands on `image-to-dng`).
  `src/lib/seo-content.ts` adds search copy for the most-visited tools: a
  `<title>` in the words people search with and extra FAQ, merged by
  `toolMeta`/`toolFaq` in `seo.ts`; `POPULAR` in `seo.ts` is the "Tools
  populer" list linked from every tool page.
  A registry entry in `VARIANTS` with `variantOf: '<slug>'` is an extra
  landing page of that tool (e.g. `twibbon-ramadan`): its own address,
  title, FAQ and sitemap entry (`TOOL_PAGES`, `findTool`), but not listed,
  searched or counted (`TOOLS`). The tool reads `useRoute().slug` to pick
  its preset; `relatedTools` links the family together first.
  `landing(variantOf, slug, …)` makes one from any tool (its icon, category
  and component); English text goes in the `Object.assign(TOOLS_EN, …)` block
  at the end of `registry-en.ts`. City pages (`jadwal-sholat-<kota>`) are
  generated from `jadwal-sholat/city-pages.ts` in both files.
- `doc-to-pdf` renders with docx-preview, extended in `docx-extend.ts` by
  wrapping its internal parser's methods once (the prototype comes from
  parsing an empty package): floating pictures (wrapNone/behind) and framePr
  frames are tagged with a `toowl-place-N` class and placed against their page
  by `placeFloating` after an off-screen layout; groups/canvases/picture-filled
  shapes are parsed; "next page" section breaks get a page break. EMF/WMF are
  played back to SVG by `metafile.ts` (rtf.js players). Keep docx-preview on
  0.4.x unless those wrappers are re-checked.
- Document readers live together in `src/tools/reader/` (`pdf-reader`,
  `word-reader`, `excel-reader`, `ppt-reader`: one `Reader` shell, each page
  leads with its format but opens all four). They reuse the converters'
  readers — `renderDocx` (doc-to-pdf), `readSpreadsheet` (excel-to-pdf),
  `readPptx` (ppt-to-pdf) — so their sanitizing applies; PDF pages are pdf.js
  canvases plus its `TextLayer` (styles in `pdf-view.css`), drawn only near
  the view. Full screen uses `useStage({ landscape: false })` except the
  slide presenter.
- QR tools live together in `src/tools/qr/` (generator + reader share
  `payload.ts`). Reading uses zxing-wasm with `locateFile` pointed at the
  bundled `zxing_reader.wasm?url` — its default fetches the wasm from a CDN,
  which this site must not do.
- Audio/video goes through `src/lib/media.ts` (Mediabunny on WebCodecs):
  `probeMedia`, `convertMedia` (with optional `trim`), `sameContainer`,
  `AUDIO_OUTPUTS`, `videoThumbnails`/`audioPeaks`, and `ensureAudioEncoder`, which registers the
  wasm AAC/MP3 encoders only when the browser has no native one (MP3: never
  native; AAC: missing on Chrome/Linux and Firefox). Gate the UI on
  `hasWebCodecs()`. A cut, speed change, or merge re-encodes audio, so call
  `ensureAudioEncoder` first for MP3/AAC. Trim timelines use
  `src/components/tool/MediaRange.tsx` (`MediaRange`, `Filmstrip`, `Waveform`).
- `denoise` runs one of two self-hosted models per channel at 48 kHz through
  `Denoiser` (`src/tools/denoise/rnnoise.ts`), which removes each model's
  latency so video keeps lip sync: DeepFilterNet 3 (`deepfilter.ts`, default,
  34 MB wasm with baked-in weights, `DF_DELAY` = 1440 measured) and RNNoise
  (110 KB, `keepHighs` restores the >6 kHz band it dulls). Re-measure the
  delay if either package is upgraded.
- CAD tools: `dwg-to-pdf` reads DWG/DXF with LibreDWG compiled to wasm
  (`@mlightcad/libredwg-web`, GPL-3.0; its glue finds the wasm through
  `new URL(…, import.meta.url)`, so Vite bundles it) and draws the
  `DwgDatabase` itself (`cad.ts` → shapes, `draw.ts` → canvas preview and
  jsPDF vector PDF) — the package's own `dwg_to_svg` gets extents and stroke
  widths wrong. Line weights are an index in DWG but 1/100 mm in DXF; DXF
  text is cleaned of AutoCAD 2018's "Embedded Object" MTEXT block before
  import. `pdf-to-dwg` walks pdf.js's operator list (`constructPath`) and
  writes an R12 DXF (`dxf.ts`); no browser library writes DWG reliably.
- `transkrip` runs Whisper base (Xenova/whisper-base `*_quantized.onnx`,
  committed in `src/tools/transkrip/model/`, sha256 checked against the HF
  repo) on `onnxruntime-web/wasm`, one thread, in a worker. The decoding is
  our own (`whisper.ts`, no transformers.js): `mel.ts` matches
  WhisperFeatureExtractor to 4e-6, the merged decoder runs the prompt with
  `use_cache_branch=false` then one token per step, OpenAI's timestamp rules
  and sequential 30 s long-form seeking, plus a silence skip because the
  first timestamp may be at most 1 s into a window. It runs in Node too:
  bundle a script that imports `whisper.ts` with rolldown and feed it 16 kHz
  f32 PCM. Audio comes from `audioMono(file, 16000)` in `src/lib/media.ts`.
- `upscale-image` runs Real-ESRGAN `realesr-general-x4v3` (BSD-3) as ONNX
  (exported without PyTorch by `build-model.py`) on `onnxruntime-web/webgpu`,
  wasm path set to the bundled asyncify wasm; tiles with 12 px overlap.
- `vocal-remover` runs SCNet (MIT code and weights; `build-model.py` exports
  it from ZFTurbo's MUSDB18 checkpoint between its STFT and iSTFT, float16
  weights Cast to float32, shape-only subgraphs folded so WebGPU gets no
  Range/Cos/Sin) on `onnxruntime-web/webgpu` in a worker (`worker.ts`). The
  STFT is the model's own (`stft.ts`: n_fft 4096, hop 1024, rectangular
  window, normalized, reflect-centered); `separate.ts` normalizes, cuts 11 s
  segments with demix()-style fades and overlap-adds. Instrumental = mix −
  vocals. Playback is `mixer.ts` (`StemMixer`: every stem an AudioBufferSource
  started at the same instant of one AudioContext, never separate `<audio>`
  elements, which drift); `StemDeck.tsx` is the player bar plus stem cards.
  `/stem-splitter/` is a `VARIANTS` page of it that starts in 4-stem mode. Re-check against PyTorch (stems ≥ 50 dB SNR) if any of it changes.
- Song tools (`vocal-remover` deck, `slowed-reverb`, `beat-finder`, `audio-to-midi`,
  `lyric-video`, `loop-video`) share `SongPanel.tsx` (`SongShell` two panels,
  `useSong`, `SongPicker`) and `PlayerBar.tsx` (`Transport` + `useTransport`: any
  player with time/play/pause/seek/dispose). Videos made from scratch go through
  `src/lib/canvas-video.ts`; the scene classes (`lyric-video/scene.ts`,
  `loop-video/loop.ts`) draw any moment for preview and export alike, and every
  loop motion must repeat at whole turns or the seam shows.
- `audio-to-midi` runs Spotify's Basic Pitch 0.4.0 (Apache-2.0, 230 KB ONNX, see
  its `NOTICE`) on `onnxruntime-web/wasm` in a worker; `notes.ts` ports its
  windowing and note creation and matched the Python original note for note, so
  re-check against it if it changes. Notes are placed by
  the song's own beats (`beatClock` of the Beat Finder), so its bars fall on the grid. The result opens in `MidiPane` from
  `midi-editor`. MIDI files are `src/lib/midi.ts` (notes in beats, one tempo),
  their sound `src/lib/midi-sound.ts`.
- `beat-finder/beats.ts` reuses `onsetEnvelope`/`tempo` of `bpm-key/analyze.ts`;
  its `LATENCY` was measured with clicks, so re-measure if the FFT or hop changes.
- Music tools (`guitar-tuner`, `metronome`, `chords`, `bpm-key`, `piano`, `guitar`, `drums`) use only the
  Web Audio API plus in-house DSP; shared note/frequency helpers and the
  Karplus–Strong `pluck()` live in `src/lib/music.ts`. Heavy analysis runs in a
  Web Worker (`bpm-key/worker.ts`); decoding stays on the main thread because
  workers have no `OfflineAudioContext`.
- `bio-link` keeps the whole page in the address: JSON deflated (raw) and
  base64url'd after the `#` of `/l/`, read by `public/l/index.html`, a static
  viewer with no React (noindex; only http(s)/mailto/tel links, text via
  `textContent`). Its saved HTML is that same file with `window.BIO` set.
  Keep the viewer's themes and social list in step with `bio-link/bio.ts`.
  Social video tools redraw frames through `src/lib/video-redraw.ts`; canvas
  text wrapping/fitting is `src/lib/canvas-text.ts`; background cut-outs for
  design tools come from `remove-background/cutout.ts`.
- **Daily update log:** each working day adds a dated entry to `CHANGELOG.md`
  (newest first, Indonesian). Planned tools live in `ROADMAP.md`, grouped by
  day — take the next day's batch from there and move it into the changelog
  when it ships.
- **Installable app (PWA):** `public/manifest.webmanifest` (relative URLs, so it
  works under `/tools/`), icons `icon-192/512/maskable-512.png`, and a service
  worker generated at build time from `pwa/sw.js` by the `serviceWorker()`
  plugin in `vite.config.ts` (it fills in the app-shell file list and a build
  version). Pages are network-first; hashed `/assets/` files are cache-first
  and cached on first use — never precache every tool. Registered in
  `main.tsx` for production only and never inside an embed. The header's
  `InstallButton` replays `beforeinstallprompt` (`src/lib/install.ts`) or shows
  the iOS "Add to Home Screen" steps. On a tool page it offers two apps:
  toowl, or only that tool. `scripts/seo.mjs` writes a `manifest.webmanifest`
  beside every tool page (tool name, its own `id`, `start_url` with `?app=1`,
  scope = the site) and `app-icon-192/512.png` drawn from the registry icon
  with `sharp`; `install(target)` swaps `<link rel="manifest">` and waits for a
  new `beforeinstallprompt`, else reloads with `?app=1`, where the inline
  script in `index.html` has the tool's manifest in place from the start. The
  site's manifest stays the default on every page. `ToolView` wraps each tool in
  `ToolBoundary`, so a chunk that cannot load (offline, stale tab after a
  deploy) shows a message instead of blanking the page.
- **Android app (Play Store):** a Trusted Web Activity built with Bubblewrap
  from `android/twa-manifest.json` (package `id.my.toowl`, same as the iOS
  bundle ID); only that file and `android/README.md` (the owner's build/sign/
  upload guide, Indonesian) are in git — the Gradle project, builds and the
  keystore are generated/ignored. The app trusts the site through
  `public/.well-known/assetlinks.json` (SHA-256 fingerprints filled in by the
  owner), which is why `pages.yml` uploads with `include-hidden-files: true` —
  without it the dot-folder is dropped and the app shows an address bar. The
  manifest's maskable and monochrome icons feed the Android launcher icon.
  `public/privacy/index.html` is a static bilingual privacy policy (store
  listings link to it); the footer links it with `rel="external"`, which
  `useLinkNavigation` leaves as a real page load.
  Tools marked `webOnly` in the registry (medical ones: cpr, p3k,
  kartu-medis, hpl) are left out of `TOOLS` inside the app (`isPlayApp()` in
  `src/lib/platform.ts`: TWA referrer, kept in sessionStorage), because Play
  requires an organization account for medical features.
- **Everyday tools:** clocks, alarms, timers and reminders (`jam`,
  `stopwatch`, `pomodoro`, `todo`) share `src/lib/alarm.ts` (tones, ringing
  until stopped, notifications, Wake Lock, `useNow`); they count from
  `Date.now()`, never from interval ticks, and say that the page must stay
  open. Camera tools (`kamera`, `kaca-pembesar`) open streams through
  `src/lib/camera.ts`; torch control (`senter`, `sos`) is `src/lib/torch.ts`.
  Random picks reuse `randomInt` from `undian/draw.ts`. `undian`,
  `unit-converter` and `tasbih` are registered through a `Page.tsx` that adds
  site-only tabs/landings (wheel & groups, Roman & sizes, multi-counter) while
  their packages keep importing the original component.
- **Full screen:** `src/components/tool/Stage.tsx` (`useStage`, `Stage`,
  `StageButton`) — Fullscreen API plus a landscape orientation lock, falling
  back to a fixed overlay where element full screen does not exist (iPhone).
  Piano, guitar and drums put their playing surface in a `Stage`; in full
  screen they stretch it with `flex-1` and hide secondary controls.
- **Path routing for search engines** (`src/lib/route.ts`): `/<slug>/`
  (English, the main language and x-default) and `/id/<slug>/` (Indonesian);
  `langPath` in `seo.ts` is the one place that maps a language to its prefix.
  The address decides the
  language — never pick the language of an addressed page from the browser,
  or a crawler gets the wrong one. Link with `pageUrl(slug, lang)` as plain
  `<a href>` (intercepted for pushState); read query params with
  `routeQuery()`. Reloads work because `scripts/seo.mjs` (run by `npm run
  build` and CI after `vite build`) writes an `index.html` per page, plus
  `sitemap.xml` and `404.html`, using the text in `src/lib/seo.ts`; keep
  `seo.ts` the single source for titles/descriptions/about text. Old
  `#/<slug>` links are rewritten on load; embeds keep `#/<slug>?embed`.
  `public/robots.txt` and `public/CNAME` (custom domain lab.covatom.com, served
  at the root, so `--base=/`) ship with the build. The site lived at
  toowl.my.id until Dec 2026: `scripts/legacy.mjs` builds the forwarding site
  published there from chalidade/toowl-legacy (old `/x/` → `/id/x/`, `/en/x/`
  → `/x/`), which also hands visitors' saved data over (`src/lib/migrate.ts`,
  `MigrateBar`); `LangSuggest` offers Indonesian readers the `/id/` page. After deploy, CI runs
  `scripts/indexnow.mjs` to submit every sitemap URL to IndexNow (key file
  `public/<key>.txt`; never fatal). A new tool needs nothing extra: its pages come from the registry.
- **Guides** (`scripts/guides.mjs`, run after seo.mjs): English how-to
  articles at `/guides/<slug>/` from `content/guides/<slug>/index.md` (front
  matter + Markdown, `{{cta}}` = the tool button) and the real screenshots
  beside it; static pages outside the app, added to sitemap.xml. The queue and
  the publishing routine are `content/guides/QUEUE.md` and `ROUTINE.md`.
  The pages carry the site's look without the app: tokens copied from
  `theme.css` (keep them in step), the built Geist files, the monogram read
  from `Logo.tsx`, and the app's `theme` localStorage key.
- The home page is one search box (`SearchHome`): type, pick a result. On a
  laptop it is a command palette in the middle of the page: `/` or ⌘/Ctrl-K
  focuses it, the arrow keys move through the rows and Enter opens the marked
  one; idle, it lists the tools this visitor opened last (`src/lib/recent.ts`,
  localStorage only) and the popular ones. On a phone the box is a dock fixed
  to the bottom, in thumb reach, with the lime button to `/all/`; the page
  above it shows tiles, rows and the category list, and while typing the title
  folds away and category chips appear over the dock. The dock sits at
  `bottom: var(--kb)`: `--kb` is the on-screen keyboard's height from
  `visualViewport` (iOS), and the viewport meta's
  `interactive-widget=resizes-content` covers Android — keep both. The full
  catalogue — `Hero`, `ToolGrid` (search + sticky category chips + compact
  cards, reads `?q=` and `?c=<category>`) and `HowItWorks` — lives at `/all/`
  (Header → "All tools"); `scripts/seo.mjs` writes `all/index.html` with the
  home page's meta (canonical = home). No animation library and no per-frame
  JS on the home page — the walkable town that used to be here was removed to
  keep it fast; don't bring heavy visuals back.
- **Tool pages** differ by screen. A phone gets an app bar from `Header`
  (`tool` prop): back, the tool's name, and a "⋯" menu holding All tools,
  language, theme, "Buy me a coffee" and, for site owners, this tool's embed
  and API panels (`openToolMode` in `src/lib/tool-mode.ts`; ToolView shows
  them in place of the tool with a "Back to the tool" button) — so the tool
  starts right under it, with no tabs, and its description sits in a card below. A laptop keeps the full header plus a
  breadcrumb (to `/all/?c=<category>`), icon and title above the tool. Both
  titles are `<h1>`; only one is displayed at a time.
- **Motion** is CSS only and lives in `src/theme.css`: `page-in` (a page
  arrives), `rise-in` (chips, menus, the toast; stagger with
  `animationDelay`), `fold` (the home title on a phone), `header-line` (the
  header's hairline appears on scroll, via a scroll timeline). Opacity and
  transform only, short, off under `prefers-reduced-motion`. Entrances fill
  `backwards`, never `forwards`/`both`: a finished transform animation that
  still fills acts like `will-change: transform` and would trap a tool's
  fixed overlay (`Stage` full screen on iPhone). The theme switch cross-fades
  with `document.startViewTransition` where it exists.
- **Installable packages** live in `packages/<tool>/` (see packages/README.md):
  each builds the site's own tool source (alias `@` → `../../src`, never a
  copy) into an npm package with a custom element rendering the React UI in a
  Shadow DOM (`dist/element.js`, React + CSS bundled) and a headless API
  (`dist/index.js`). Design tokens live in `src/theme.css` under `:root, :host`
  so they reach shadow roots; Tailwind's `@property` rules are hoisted to the
  page head by `element.tsx`. Hand-written public types are guarded by
  `types/check.ts`. A tool with a package sets `package` in the registry; the
  tool page's "Pasang di situsmu" card (`InstallCard.tsx`) shows the script/npm
  snippets once `published: true`, and always offers the iframe embed —
  `#/<tool>?embed[&theme=light|dark]` renders the tool alone (any tool).
  `npm run build:packages` builds them; publishing is done by the owner.
  **Developer kits** (`packages/_kits/`, sold on Gumroad with a commercial
  license, see packages/README.md): `node packages/_kits/build.mjs <kit|all>`
  bundles the packages into ZIPs (elements + headless API + types + examples).
  `--market=codester` (or `envato`) builds marketplace ZIPs (that store's
  license, HTML docs, no links to Gumroad or other stores); CI builds their live preview at
  `/kit-preview/` (`--preview`).
- **Site templates** (`packages/_templates/<name>/`, sold on Codester; see
  each README): plain HTML/CSS/JS in `template/` with one `config.js`, no
  build step for the buyer. `node packages/_templates/build.mjs <name>` copies
  the matching kit's marketplace `dist/` (readable code, when `TEMPLATES[name].kit`
  is set) into `assets/toowl/`, adds Geist plus the template's typefaces from
  the shared `_templates/fonts/` (with their OFL texts), docs, the Codester
  license and notices, and zips it; `--demo=<dir>` writes only the site (CI:
  `/templates/<name>/`).
  The service worker leaves `/templates/` and `/kit-preview/` alone. `masjid`
  is a mosque site plus a TV display (`display.html`, `?at=HH:MM` previews
  the adhan/iqamah screens) built on the prayer engine's `METHODS`. It ships
  two designs on the same HTML: `config.design` (`bold`/`calm`, or
  `?design=`) makes `applyTheme()` load `assets/css/<design>.css` or
  `<design>-display.css`, and the page stays hidden until it is in. Its demo
  content is international (London, `tz` as a zone name, English prayer keys
  mapped to the engine's in `common.js`); Qibla and zakat are the template's
  own `tools.js` on the kit's headless API, because the site's elements are
  Indonesia-specific (city list, rupiah). `--demo` turns `designSwitcher` on.
  `church` is a church site plus a lobby TV display on the same frame and
  class names (no kit): services/events/sermons from `config.js`, the
  church's clock from `timeZone` (`churchNow`, `nextService`, `upcoming` in
  its `common.js`), a printable month calendar, and TV phases normal →
  countdown (`display.countdown` minutes before) → welcome (during the
  service); `display.html?at=HH:MM&day=sun` previews them. Pointed arches are
  an SVG path stretched with `preserveAspectRatio="none"` (outlines) or the
  `--arch` mask (filled).
- **WordPress plugin** (`packages/_wordpress/`, see its README):
  `node packages/_wordpress/build.mjs [optimizer|free|pro]` builds the same package
  elements (kit-style Vite app build, `base: './'`) into a PHP plugin: block
  `toowl/tool` (one variation per tool) + `[toowl tool="…"]` shortcode,
  modules enqueued from the plugin folder with `wp_enqueue_script_module`
  (WP 6.5+). Tools (every package) and the free set are in `config.mjs`;
  listing art via `wporg/render.mjs`. ZIPs: `toowl`
  (WordPress.org: free tools only, no license code — WP.org forbids
  trialware) and `toowl-pro` (Gumroad keys checked server-side in PHP;
  `assets/products.json` is generated from `LICENSE.gumroad`). The plugin is
  GPL-2.0-or-later, not AGPL (WP.org requirement; the owner relicenses), so
  check a tool's bundled licenses before adding it. Credit link is opt-in
  (WP.org rule). Every edition (plus a third, `toowl-image-optimizer`, with
  nothing else) has the **image optimizer**: `plugin/admin/optimizer.js`
  shrinks images in the browser before upload through a `wp.apiFetch`
  middleware (block editor) and a priority-100 plupload `FilesAdded` handler
  (Media Library; read `getNative()` before `removeFile()`, which destroys it),
  with the engine `src/optimizer.ts` (compress-image + convert-image) imported
  lazily; `admin/image-button.js` adds "Compress with toowl" to the Image
  block. Editions nest (optimizer ⊂ free ⊂ pro): the widest active one runs
  and switches the others off; text domain = slug, rewritten by `build.mjs`.
- **Chrome extension** (`packages/_chrome/`, see its README): Manifest V3,
  16 tools in the side panel (`sidepanel.html`, its own list in `src/tools.ts`
  — never the site registry, which would chunk every tool) plus right-click
  menus (`background.ts`) that park a job in `chrome.storage.session`. Images
  from a menu reach the tool's `FileDrop` through `deliverIncoming` /
  `setShownSlug` in `src/lib/native.ts`; `QrGenerator` takes `start`.
  Freemium: free tools always work, Pro tools give `PRO.freeSavesPerDay`
  saves a day (counted on `tools:downloaded`), then the upgrade screen; keys
  from Gumroad or Lemon Squeezy (`src/config.ts`, `license.ts`, separate from
  `src/lib/license.ts`). Everything is bundled (no remote code; `build.mjs`
  fails on CDN URLs). `node packages/_chrome/build.mjs` → `dist/` + ZIP;
  store art `store/render.mjs`, listing text `store/listing.md`. Keep the
  privacy page's "Ekstensi Chrome" section in step.
- **Analytics:** `src/lib/analytics.ts` loads the Cloudflare Web Analytics
  beacon (cookieless, `spa: true`) from `main.tsx`, only in production, only on
  host lab.covatom.com (so never in the iOS bundle) and never in an embed. It is the
  one third-party script the site loads; it never sees file contents. Keep the
  "Statistik kunjungan" section of `public/privacy/index.html` and the Play
  Data safety form in step with what it sends.
- **Embed licenses:** `src/lib/license.ts` checks keys sold on Lemon Squeezy
  (UUID keys, `/v1/licenses/validate`, store/product ids must match) and
  Gumroad (`XXXXXXXX-…` keys, `/v2/licenses/verify` with `product_id`) straight
  from the browser — public endpoints, no secret key, result cached a week in
  localStorage. A valid `#/<slug>?embed&key=…` hides the credit line and honours
  `&accent=<hex>` (`applyAccent`). The `LICENSE` config starts empty; until a
  store is filled in, `licenseEnabled()` is false, the Install card's
  license panel stays hidden and `?key=` is ignored. It is a convenience gate,
  not DRM. Keep the privacy page's "Lisensi embed" section in step.
  Gumroad sells several products (`LICENSE.gumroad`): a Single Tool license
  (`scope: 'one'`, the tool is the checkout variant named `… [slug]`, offered for
  `SINGLE_TOOLS`), theme packs (`scope` = categories and/or slugs), All-Access
  and Agency (`'all'`). A key is verified against every product at once;
  `checkLicense(key, tool)` also checks the key covers that tool, and the
  Install card lists `productsFor(tool)`. Adding a tool to a pack's theme =
  its category is in the scope, or add its slug. Product images for Gumroad
  live on the `assets/gumroad` branch, not in the site.
  `/embed/` (`EmbedPage.tsx`; text and FAQ in `seo.ts` as `embedMeta`/`embedFaq`)
  is the page for site owners: live embed demo, free vs licensed, every product
  from `licenseProducts()`; hidden in the store apps, linked from Header/Footer.
  `/api/` (`ApiPage.tsx`; `apiMeta`/`apiFaq` in `seo.ts`) lists the paid Apify
  Actors from `APIFY_CATALOG` in `src/lib/apify.ts` (flip `published` there when
  an Actor goes live); links carry the affiliate token; hidden in the store apps.
- **Sharing** (`src/lib/share.ts`): `shareTool` (the tool's link through the
  device share sheet, else copied) and `shareFile` (the file just saved, with a
  "made with toowl" caption). `downloadBlob` keeps the last saved blob in
  memory (≤ 100 MB) until the save note closes, so `SupportToast` can offer
  it. Nothing is sent by the site itself.
- **Support (donations):** `src/lib/support.ts` decides when to ask (a local
  count of results taken away on `tools:saved`; first ask on the 3rd, at most
  once a session, backing off 7/14/30 days, quiet 120 days after "I already
  gave") and holds the donation settings. `SupportToast` shows the coffee
  card; `MakerCard` (the owner's photo `public/maker.jpg`, one line and a
  coffee button, under every tool, thanks instead after "I already gave");
  `SupportSheet` (`openSupport()`, also from the maker card, the footer and the phone
  menu) takes a donation of any amount through BorderPay: `startDonation`
  POSTs `{site: 'toowl', amount, path}` to the covatom-pay Worker
  (chalidade/covatom-play `pay/`, site listed in `pay/donations.json`), which
  holds the BorderPay key and returns the payment page; BorderPay sends the
  donor back with `?bp=<ref>`, and the sheet confirms it via
  `/v1/borderpay/status`. Trakteer stays as a plain link. Never load a payment
  provider's `<script>`. The store apps and embeds never ask
  (`canAskSupport`). Keep the privacy page's donation lines in step.
- The repo is AGPL-3.0-only (`LICENSE`), packages included; releases up to commit 43c1e4a (2026-11-19) were MIT. The owner also sells commercial licences, so keep every new dependency AGPL-compatible (MIT, BSD, Apache-2.0, GPL-3.0 are fine).
- `App.tsx` only composes sections; each section lives in
  `src/components/<Section>.tsx`. Style with the semantic shadcn tokens in
  `src/index.css`, not hard-coded colors. Prefer plain CSS transitions; there is no animation
  library.
- **UI copy is bilingual — Indonesian and English** (`src/lib/i18n.ts`). Write
  both languages where the text is used: `const t = useT()` then
  `t('Teks Indonesia', 'English text')` in components; `tr(id, en)` in plain
  `.ts` code at the moment a message is built (never at module load, or the
  language freezes); `locale()` instead of a hard-coded `'id-ID'`. Module-level
  label lists store `[id, en]` pairs. A tool's title/description/formats in
  English go in `src/tools/registry-en.ts` (read via `toolText()` /
  `categoryText()`; search matches both languages). The header's ID/EN switch
  persists the choice; first visits get Indonesian only if the browser
  language is Indonesian/Malay — but only where the address names no language
  (hash embeds); `#/…?lang=en` forces a language there.
  Town text (keeper dialog, residents) lives in `playground/dialog.ts` and
  `residents.ts` per language. `setLang(x, { page: false })` is for the
  packages: it never touches the host page's `<html lang>` or storage.
- `npm run build` (tsc -b + vite build) is the correctness gate; there is no
  test runner.
- Design ("Command"): near-black, one acid-lime accent, mono for small labels.
  Geist (sans + mono) is served from this site — `src/assets/fonts/*.woff2`,
  `@font-face` in `src/index.css`, the sans file preloaded in `index.html`;
  never from a font CDN. Tokens live in `src/theme.css`: `--brand-2` is the
  accent as text, borders and focus (lime in dark, a deep green in light,
  where lime on white is unreadable); `--brand-fill-1/2` is the lime fill
  (`bg-gradient-brand`, `bg-brand-fill`, same in both themes) and anything on
  it is `--brand-ink` (`text-brand-ink`) — never white. In dark, `--primary`
  is the lime too. Surfaces stay neutral: cards and rows use a bordered icon
  tile that turns lime on hover or when marked; the drop zone has one lime
  "Pilih file" button. `bg-dots` (a masked dot grid behind the laptop
  palette) is the only backdrop — no glow or gradients. The logo is the
  owner's monogram, alone, with no wordmark: one traced path in `Logo.tsx`
  drawn in `currentColor`; the favicon and app icons are that mark in lime on
  the dark background. Dark by default (`class="dark"` on `<html>`; a stored
  "light" choice from the Header toggle wins, applied by the pre-paint script
  in `index.html`, which also sets `theme-color`). Public assets are
  referenced with `import.meta.env.BASE_URL`.
- **iOS app (App Store):** Capacitor 8 (`capacitor.config.ts`, app ID
  `id.my.toowl`, Xcode project in `ios/`), built by `npm run build:ios`
  (`--base=/`, then `cap sync ios`); steps in `docs/IOS.md`. The whole `dist/`
  is bundled, so no service worker there. `src/lib/native.ts`: `isNativeApp()`
  (reads `window.Capacitor`, set by the native bridge), `downloadBlob` saves via
  the share sheet (`saveNative`; WKWebView ignores `<a download>`), and files
  opened with the app ("Open in toowl", `CFBundleDocumentTypes` in Info.plist)
  go to the matching tool, whose `FileDrop` takes them (`takeIncoming`).
  Capacitor plugins are dynamic imports only. Inside the app the install
  button and the Trakteer links are hidden (guideline 3.1.1), and `webOnly`
  tools plus slugs in `IOS_UNSUPPORTED` (`registry.ts`) are left out. Freemium goes through
  `src/lib/premium.ts` only (`usePremium`, `buyPremium`, `restorePremium`;
  product `toowl.pro`), backed on iOS by the local StoreKit 2 plugin in
  `native/store/` (auto-registered by `cap sync`); the website sells nothing.
  Tools with `pro: true` in the registry are wrapped in `ProGate` by
  `ToolView`: in the app, without Pro, `FREE_PRO_SAVES` saves or copies a day
  (counted on `tools:saved`, fired by `downloadBlob` and `CopyButton`), then
  a locked card; `Paywall.tsx` (`openPaywall`, also from the header's crown)
  sells and always offers Restore Purchases. Never resolve a promise with a
  Capacitor plugin object (it is a Proxy that answers `then`): keep it boxed.
- Link preview: `public/og.png` is rendered from `og/og.html` by
  `npm run og` (fonts and logo come from the repo, no network); meta tags
  live in `index.html` with absolute URLs.
