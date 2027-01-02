# toowl

**English** · [Bahasa Indonesia](README.id.md)

**My everyday file toolbox, built for the file work I do every day and published free for everyone.**
632 tools for PDF, Office files, CAD drawings, images, video, audio, music and everyday calculations, and every one of them runs entirely in your browser.
Your files are never uploaded.

[![Live demo](https://img.shields.io/badge/live-lab.covatom.com-c8f031)](https://lab.covatom.com/)
[![Deploy to GitHub Pages](https://github.com/chalidade/tools/actions/workflows/pages.yml/badge.svg)](https://github.com/chalidade/tools/actions/workflows/pages.yml)
[![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-blue)](LICENSE)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)

<a href="https://lab.covatom.com/"><img src="docs/intro-en.gif" alt="toowl intro: type what you need, open Image to SVG, trace a logo, open an Excel file, browse all 116 tools" width="720"></a>

▶ [Watch the 30-second intro (MP4)](docs/intro-en.mp4) · [Bahasa Indonesia version](docs/intro-id.mp4)

<p>
  <img src="docs/screenshot.png" alt="Home page on a laptop: one search box listing popular tools" width="68%">
  <img src="docs/screenshot-mobile.png" alt="Home page on a phone: popular tiles, categories and a search dock at the bottom" width="26%">
</p>

## Why

Most "free online converters" upload your file to someone else's server. For a contract, a payslip
or an ID scan, that is a bad trade. This site makes one promise and is built around it:
**everything happens on your device.** There is no backend, no account, no upload and no
third-party processing API. Heavy work is done with libraries compiled to WebAssembly or with the
browser's own media encoders, and a library is downloaded only when you open the tool that needs it.

- **Free and open source** ([AGPL-3.0](#license))
- **One search box**: the home page is a command palette (`/` or Ctrl/⌘+K, arrow keys, Enter); on a phone it is a dock at the bottom, in thumb reach
- **Bilingual UI**: English and Indonesian; every tool has its own address in both (`/<tool>/` and `/en/<tool>/`)
- **Installable app**: add it to a phone's home screen or a desktop ("Install app" in the header); it opens without browser bars, and every tool you have opened once keeps working offline
- **Full screen instruments**: piano, guitar and drums have a full-screen mode that turns a phone sideways
- **Embeddable**: any tool can go on your own site through an iframe, and the first tool is packaged
  as a web component ([below](#embed-a-tool-on-your-site))

## Tools

All 188, grouped the way the site groups them. Each name links to the live tool.

**Open Documents**
- [PDF Reader](https://lab.covatom.com/pdf-reader/): pages drawn by pdf.js with its text layer on top (select, copy, Ctrl+F), working links, password-protected PDFs, zoom, page jump, full screen
- [Word Reader](https://lab.covatom.com/word-reader/): `.docx` page by page (docx-preview), zoom and full screen
- [Excel Reader](https://lab.covatom.com/excel-reader/): `.xlsx`/`.csv` as a grid with column letters, row numbers and sheet tabs; Excel number formats, colours, borders and merged cells
- [PowerPoint Reader](https://lab.covatom.com/ppt-reader/): `.pptx` slides at their real layout, plus a one-slide-at-a-time presentation mode

Each reader opens the other three formats too.

**To PDF**
- [Word to PDF](https://lab.covatom.com/doc-to-pdf/): `.docx` to PDF, paginated without cutting through lines of text
- [Images to PDF](https://lab.covatom.com/image-to-pdf/): reorder, rotate, A4/Letter/fit-to-image; phone EXIF rotation applied
- [DWG to PDF](https://lab.covatom.com/dwg-to-pdf/): AutoCAD .dwg/.dxf to a vector PDF (LibreDWG in WebAssembly), A4–A0, fit or 1:N scale, colour or black, layer on/off
- [PowerPoint to PDF](https://lab.covatom.com/ppt-to-pdf/): `.pptx` to PDF, one page per slide
- [Markdown & Text to PDF / Word](https://lab.covatom.com/markdown-to-pdf/): write or open `.md`/`.txt`, preview the page, download a PDF (image pages, or selectable text via print) or a `.docx` with real headings, lists, tables and code (marked + DOMPurify, reuses the Word to PDF page engine; web images are never loaded)
- [Excel to PDF](https://lab.covatom.com/excel-to-pdf/): `.xlsx`/`.csv` to a selectable-text PDF table, with theme colors, borders, merged cells and number formats

**From PDF**
- [PDF to Word](https://lab.covatom.com/pdf-to-word/): editable `.docx`, keeping font size, bold/italic, tabs and page breaks
- [PDF to Excel](https://lab.covatom.com/pdf-to-excel/): tables rebuilt from text positions; currencies and percentages become real numbers
- [PDF to PowerPoint](https://lab.covatom.com/pdf-to-ppt/): one slide per page, with the text as editable text boxes
- [PDF to Images](https://lab.covatom.com/pdf-to-image/): PNG/JPG at 72, 150 or 300 dpi, zipped when there are several
- [PDF to DWG](https://lab.covatom.com/pdf-to-dwg/): vector lines, circles and text of a PDF into an R12 DXF that AutoCAD opens and saves as .dwg, at a chosen 1:N scale
- [PDF to Markdown](https://lab.covatom.com/pdf-to-markdown/): headings, emphasis, lists and tables, with tables joined across pages
- [Extract Images from PDF](https://lab.covatom.com/pdf-extract-images/): every embedded image; JPEGs kept byte for byte, others as PNG (with transparency from soft masks); one by one or as a ZIP; JPEG 2000/JBIG2 are skipped

**Edit & Secure PDF**
- [Merge PDF](https://lab.covatom.com/merge-pdf/), [Split PDF](https://lab.covatom.com/split-pdf/) (pages, ranges like `1-3, 5, 8-`, or every N pages)
- [Watermark PDF](https://lab.covatom.com/watermark-pdf/): text or logo, centred or tiled, correct on rotated pages
- [Organize PDF Pages](https://lab.covatom.com/organize-pdf/): thumbnails you drag to reorder, rotate, duplicate or delete
- [PDF Page Numbers](https://lab.covatom.com/page-numbers/): position, format (`1`, `1 / 10`, `Page 1`) and the first numbered page
- [Fill PDF Form](https://lab.covatom.com/fill-pdf/): fills AcroForm fields (text, checkboxes, dropdowns, radio buttons) beside a page preview; optional flatten to lock the answers; XFA is reported as unsupported
- [Save Paper: Pages per Sheet](https://lab.covatom.com/pdf-n-up/): 2, 4 or 8 pages per sheet or a fold-in-half booklet, on A4, F4 or Letter; pages are embedded, so text stays sharp
- [Sign PDF](https://lab.covatom.com/sign-pdf/): draw (pressure-sensitive) or upload a signature, then place it anywhere
- [Ink-Saver PDF](https://lab.covatom.com/pdf-grayscale/): grayscale or black & white (adjustable threshold, light backgrounds to white) before printing; pages are re-rendered, so text becomes an image
- [Edit PDF](https://lab.covatom.com/edit-pdf/): add text (font, size, colour), images, boxes, lines, ticks and scribbles on any page of a non-AcroForm form
- [Compress PDF](https://lab.covatom.com/compress-pdf/): re-encodes embedded JPEGs and optimises the structure with qpdf; never returns a larger file
- [ZIP: Make & Open](https://lab.covatom.com/zip/): bundle files or a folder into a ZIP (JSZip, none/normal/max compression), or open a ZIP and take files one by one
- [Compress Word & PowerPoint](https://lab.covatom.com/compress-office/): shrinks the pictures inside `.docx`/`.pptx`/`.xlsx` (quality and max size you choose); the rest of the file is untouched, before/after size shown
- [Remove PDF & Office Metadata](https://lab.covatom.com/strip-metadata/): shows author, company, software, dates and revision, then removes them from PDF (Info + XMP) and DOCX/XLSX/PPTX (`docProps/`)
- [Redact PDF](https://lab.covatom.com/redact-pdf/): drag to mark areas; those pages are re-rendered with the areas blacked out, so the original text is really removed
- [Protect PDF](https://lab.covatom.com/protect-pdf/) (AES-256 password and permissions) and [Unlock PDF](https://lab.covatom.com/unlock-pdf/)

**Images & Media**
- [Image to SVG](https://lab.covatom.com/image-to-svg/): trace a logo, icon, sticker or signature from PNG/JPG into a vector SVG with VTracer (wasm), in colour or black & white, with curve/polygon modes and speckle filtering
- [Upscale Image](https://lab.covatom.com/upscale-image/): 2× or 4× with Real-ESRGAN (realesr-general-x4v3) on ONNX Runtime Web, WebGPU or WebAssembly, tiled
- [Compress Images](https://lab.covatom.com/compress-image/): batch JPG/WebP, optional "max N KB" size limit, metadata (including GPS) stripped
- [Crop & Resize Image](https://lab.covatom.com/crop-resize-image/): free or fixed ratios, rotate, flip, exact pixels
- [Convert Image Format](https://lab.covatom.com/convert-image/): HEIC (iPhone), WebP, AVIF, PNG, JPG to JPG/PNG/WebP, in batches; HEIC decoded by a self-hosted libheif wasm
- [ARW to JPG](https://lab.covatom.com/arw-to-jpg/): develop Sony RAW (ARW) — and CR2/CR3, NEF, RAF, ORF, RW2, DNG — to full-size JPG/PNG with LibRaw (wasm) and the camera's white balance; falls back to the embedded camera JPG where the browser lacks shared wasm memory
- [Image to DNG](https://lab.covatom.com/image-to-dng/): JPG/PNG/HEIC to a LinearRaw DNG (16-bit linear sRGB, lossless-JPEG tiles, linear profile) that Lightroom, Photoshop and Snapseed open; the page explains why "JPG to ARW" is not possible
- [ID Photo](https://lab.covatom.com/pas-foto/): 2×3 / 3×4 / 4×6 crop, red/blue/white backdrop, 4R or A4 print sheet (JPG/PNG/PDF)
- [ID Document Watermark](https://lab.covatom.com/watermark-ktp/): tiled "only for verification" text with the date over an ID photo, size/angle/opacity adjustable, re-saved without EXIF
- [Censor Photo](https://lab.covatom.com/sensor-foto/): box or brush over ID numbers, faces or plates; black block (default), pixelate or blur, with a warning that light blur on small text can be guessed
- [Remove Photo Metadata](https://lab.covatom.com/strip-exif/): shows camera, date and GPS; JPG/PNG are cleaned losslessly
- [Remove Background](https://lab.covatom.com/remove-background/): one-tap AI cut-out (U²-Net-P on ONNX Runtime Web, downloaded only when used), plus magic wand, color select, lasso and brush to tidy up; transparent, blurred or colored background
- [Remove Object from Photo](https://lab.covatom.com/remove-object/): paint over people, things, text or scribbles and MI-GAN (MIT, 26 MB ONNX, WebGPU or WebAssembly, downloaded only when used) fills them from the background; each painted area is filled in its own 512 px context window and blended back, so the rest keeps full resolution; undo/redo, hold to compare
- [Signature to PNG](https://lab.covatom.com/signature-png/): draw or photograph a signature, remove the paper and specks, recolour the ink, download a transparent PNG
- [Document Scanner](https://lab.covatom.com/scan/): photograph paper, drag the four corners (found automatically as a first guess), straighten the perspective on a canvas without OpenCV, pick black-and-white, grayscale or color, and combine pages into one PDF (pdf-lib)
- [OCR — Photo to Text](https://lab.covatom.com/ocr/): Indonesian and English text from photos and screenshots with Tesseract (wasm); the worker, core and language data are bundled with the site, never fetched from a CDN, and loaded only when you press Read text
- [Compress Video](https://lab.covatom.com/compress-video/): MP4 output using the device's own encoder, with a size estimate up front
- [Subtitle SRT ⇄ VTT](https://lab.covatom.com/subtitle/): shift late/early subtitles, stretch for another frame rate, merge two files, convert SRT ⇄ VTT, preview over your own video
- [Trim Video & Audio](https://lab.covatom.com/trim-media/): filmstrip/waveform timeline; untouched parts are copied without re-encoding
- [Split Video for WhatsApp Status](https://lab.covatom.com/status-wa/): cuts a long video into equal 15/30/60 s parts, each re-encoded under 16 MB, with a ZIP of all parts
- [Photo Collage](https://lab.covatom.com/kolase/): 2–9 photos in grid, strip or one-big layouts, spacing, rounded corners, 1:1 / 4:5 / 9:16, JPG or PNG
- [Photos to Video](https://lab.covatom.com/foto-ke-video/): photos plus optional music to an MP4 for Status, Reels or TikTok, with order, time per photo, fade, slow zoom and 9:16 / 1:1 / 16:9
- [Split Photo for Grid & Carousel](https://lab.covatom.com/grid-instagram/): one photo into 3, 6 or 9 Instagram tiles or seamless carousel slides, with upload order, JPG/PNG or ZIP
- [GIF ⇄ MP4](https://lab.covatom.com/gif-mp4/), [Extract Video Frames](https://lab.covatom.com/extract-frames/)
- [Change Speed](https://lab.covatom.com/change-speed/): 0.25× to 4× with the pitch kept natural (a hand-written WSOLA time-stretch)
- [Light Video Editor](https://lab.covatom.com/edit-video/): rotate 90°, crop to 1:1 / 9:16 / 16:9 / 4:3 / 4:5, remove the sound, join several clips into one MP4
- [Find Duplicate Photos](https://lab.covatom.com/duplicate-photos/): groups identical and look-alike photos with a dHash computed in a Web Worker, pick which to keep, download the kept ones as a ZIP
- [Song Key Changer](https://lab.covatom.com/ubah-nada/): −12 to +12 semitones without changing tempo (WSOLA stretch + resample), 20-second preview before saving
- [Speech to Text](https://lab.covatom.com/transkrip/): turns recordings, voice notes or videos into editable text with a self-hosted Whisper base model running on the device, exported as TXT, SRT or VTT
- [Noise Remover](https://lab.covatom.com/denoise/): removes background noise, hiss and hum from voices in video or audio with DeepFilterNet 3 or RNNoise (self-hosted wasm), latency compensated so lips stay in sync
- [Add Music to Video](https://lab.covatom.com/add-music/): background music under a video with volume, loop, fade and automatic ducking when someone talks
- [Merge Audio](https://lab.covatom.com/merge-audio/), [Compress Audio](https://lab.covatom.com/compress-audio/) (MP3, AAC or Opus)
- [Screen Recorder](https://lab.covatom.com/screen-recorder/): screen, window or tab, with mic and tab audio mixed, a floating camera, and WebM or MP4 export
- [Voice Recorder](https://lab.covatom.com/audio-recorder/): live waveform, recordings kept in IndexedDB, export to MP3/M4A/WAV
- [Text to Speech](https://lab.covatom.com/text-to-speech/): Indonesian and English speech made on the device (eSpeak NG, plus the Piper AI voice "Joe" for English), download MP3/M4A/WAV for voice-overs

**Music**

- [Guitar Tuner](https://lab.covatom.com/guitar-tuner/): microphone pitch detection (McLeod method), auto string detection, guitar/bass/ukulele/violin/viola/cello tunings, reference tones, continuous drone, adjustable A4
- [Metronome](https://lab.covatom.com/metronome/): 30–300 BPM on a lookahead Web Audio scheduler, accents, beats per bar, subdivisions, tap tempo
- [Chord Finder & Transpose](https://lab.covatom.com/chords/): guitar and ukulele shapes generated for every root and 16 chord types, playable (Karplus–Strong); transposes a pasted song sheet keeping chords aligned to the lyrics
- [Chord Progression Builder](https://lab.covatom.com/chord-progression/): 12 patterns (pop, 50s, canon, ii–V–I, 12-bar blues, minor loops) in any key built from the chord dictionary's generated shapes; plays on the guitar or piano synth with a lookahead scheduler, transposes by semitone, opens the chords in Online Guitar
- [Practice Recorder](https://lab.covatom.com/practice-recorder/): raw microphone take over a lookahead metronome (the click is never recorded), count-in bar, playback with the click laid back on top and a nudge for latency, MP3/M4A/WAV export through Mediabunny
- [BPM & Key Finder](https://lab.covatom.com/bpm-key/): tempo from an onset-envelope comb search, key from a chromagram against Krumhansl profiles, Camelot code and diatonic chords; runs in a Web Worker
- [Online Piano](https://lab.covatom.com/piano/): all 88 keys with a minimap and 1–7 octave views; six synthesised voices (grand, electric piano, organ, harpsichord, strings, music box); practice mode with public-domain pieces, scales and any MIDI file you open (parsed in the browser), next-key highlighting, demo playback and a score; multi-touch, computer keyboard, Web MIDI, sustain, chord names
- [Online Guitar](https://lab.covatom.com/guitar/): Karplus–Strong strings with a fractional-delay all-pass (in tune to ~2 cents) and pick-position excitation, acoustic body / clean / overdriven amp; swipe-to-strum over generated chord shapes, capo, free fretboard, auto accompaniment patterns
- [Online Drums](https://lab.covatom.com/drums/): nine synthesised pads (808-style metal for hats and cymbals, hi-hat choke), multi-touch with centre-is-louder velocity, keyboard, General MIDI e-drum input; 16-step sequencer with accents, swing and nine preset grooves, saved in the browser
- [DJ Mixer](https://lab.covatom.com/dj-mixer/): two decks on one AudioContext with their own sample-accurate clock; waveform with beat grid (BPM from the BPM & Key worker, phase from an onset comb), tempo ±8/16/50% with key lock (WSOLA re-render in the background), sync, ½–8-beat loops, 4 hot cues, 3-band EQ, filter, equal-power crossfader, echo/flanger/reverb sends, mix recording
- [Beat Maker / Launchpad](https://lab.covatom.com/beat-maker/): 16 pads (synthesised drums, bass, synth stabs, or your own samples in IndexedDB) as bar-quantised loops or one-shots, pattern recording to the nearest 1/16, swing, project saved in the browser, MP3/WAV recording
- [Karaoke](https://lab.covatom.com/karaoke/): optional AI vocal removal (the Vocal Remover's SCNet worker), key change (WSOLA + resample), running `.lrc` lyrics or tap-to-time, microphone take over the music with latency compensation, offline mix with reverb to MP3/WAV
- [Online Angklung](https://lab.covatom.com/angklung/): modal-synthesis bamboo knocks repeated while held, diatonic/chromatic sets in any do, classroom mode (one note per phone, shake to play via DeviceMotion) and a conductor screen driven by numbered notation
- [Online Gamelan](https://lab.covatom.com/gamelan/): saron, bonang, gong/kempul (beating modes) and kendang strokes in slendro and pelog (approximate cents after Surjodiningrat et al. 1972), balungan notation player with gong marks
- [Online Kalimba](https://lab.covatom.com/kalimba/): 17 tines laid out like the real thing with numbered notation, glissando by sliding, per-tine retuning, guided public-domain songs, recording
- [Violin, Suling & Ukulele](https://lab.covatom.com/biola/): violin fingerboard (first-position fingering, glide by sliding) and diatonic suling on a sustained synth with delayed vibrato; ukulele strumming with the guitar's Karplus–Strong strings and generated chord shapes
- [Vocal Trainer](https://lab.covatom.com/latihan-vokal/): live pitch (the tuner's McLeod detector) on a scrolling graph against scales, intervals or a numbered-notation melody with optional guide tones; accuracy in cents; vocal range test
- [Numbered Notation ⇄ Staff](https://lab.covatom.com/not-angka/): typed not angka (octave dots, accidentals, underlines, dots, bars, do= and meter) rendered as an SVG treble staff with the numbers above, piano playback, transpose, print/PDF; note names back to numbers
- [Audio Visualizer to Video](https://lab.covatom.com/audio-visualizer/): song or podcast plus cover art to MP4 (bars, waveform or circle; 9:16/1:1/16:9), frames drawn from the decoded samples and encoded with Mediabunny
- [Loop Station](https://lab.covatom.com/loop-station/): 4 tracks cut from a continuously timestamped mic capture so every take is exactly one pass, latency-compensated; free or bar length with count-in and metronome, overdub, undo, mute, volume, mixdown
- [Soundboard](https://lab.covatom.com/soundboard/): buttons from recordings or files plus synthesised built-ins (correct, wrong, applause, drumroll, bell, rimshot), once/hold/loop modes, keyboard keys, full screen, saved in IndexedDB
- [Spectrum Analyzer & Tone Generator](https://lab.covatom.com/spektrum/): live log-frequency spectrum with peak hold and a spectrogram from the mic or a file, dominant pitch; tone/sweep generator, white/pink noise, left/right and polarity tests

**Fun & Games**
- [Truth or Dare](https://lab.covatom.com/truth-or-dare/): question and dare cards for family, friends, couples and the office; player turns, skip, own cards saved on the device
- [Word Guess (Heads Up)](https://lab.covatom.com/tebak-kata/): phone on the forehead, tilt down for correct and up to skip (motion sensor, iOS asks permission), 60/90 s timer, categories and own list, full screen with Wake Lock
- [Werewolf / Mafia Role Dealer](https://lab.covatom.com/bagi-peran/): secret roles on one passed-around phone, narrator guide per night with optional device voice, discussion timer
- [Dice, Coin & Who Pays?](https://lab.covatom.com/dadu/): d4–d20 dice, coin flip, rock-paper-scissors against the phone, fingers-on-screen and name wheel; unbiased `crypto.getRandomValues`
- [Colouring Book](https://lab.covatom.com/mewarnai/): our own line drawings coloured by tap-to-fill or brush, undo, save PNG, print blank; or turn your own photo into lines (edge detection)
- [Photo Puzzle](https://lab.covatom.com/puzzle-foto/): your photo as a 3×3–8×8 jigsaw (generated piece shapes, drag and snap) or a sliding puzzle, timer and move count
- [Quick Maths & Learn to Read](https://lab.covatom.com/hitung-cepat/): + − × ÷ drills by level with a timer and stars, times tables, spoken letters, numbers and syllables; records on the device
- [Indonesia Quiz](https://lab.covatom.com/kuis-indonesia/): capitals and island groups of 38 provinces, flags, national heroes and folk songs; study mode and timed quiz
- [Pixel Art Maker](https://lab.covatom.com/pixel-art/): 8×8–128×128 canvas with pencil, eraser, bucket, line, mirror, palettes, layers and animation frames; PNG scaled up without blur and animated GIF (gifenc)
- [Avatar Maker](https://lab.covatom.com/avatar/): cartoon avatar from our own SVG parts (face, hair, eyes, hijab, peci, glasses, clothes), one-button randomise, PNG/SVG, square or round
- [Name Generator](https://lab.covatom.com/generator-nama/): baby names with meaning and origin (filter by letter, syllables, origin), 2–3 word combinations, team names, usernames and business names; favourites
- [Solitaire, Minesweeper & Snake](https://lab.covatom.com/game-klasik/): Klondike solitaire, minesweeper (first tap is safe) and snake with touch controls, built-in sounds and records on the device
- [Word Scramble & Anagram](https://lab.covatom.com/susun-kata/): timed game making Indonesian words from scrambled letters, plus an anagram solver over our own word list
- [Virtual Playing Cards & Spin the Bottle](https://lab.covatom.com/kartu-remi/): shuffle and deal cards to 2–12 players (hands viewed in turn), draw a card with or without jokers, spin a bottle over player names
- [Make Your Own Quiz](https://lab.covatom.com/kuis/): multiple choice, true/false or short answer (CSV/Excel import, share as a JSON file), big-screen timer, team scores, leaderboard
- [Bingo Cards & Caller](https://lab.covatom.com/bingo/): 75-ball or own-word bingo cards as a print-ready PDF, plus a non-repeating caller
- [Sudoku, Crossword & Word Search](https://lab.covatom.com/teka-teki/): sudoku with a unique solution (3 levels), crossword from words and clues, word search; PDF with solutions
- [Photobooth](https://lab.covatom.com/photobooth/): front/back camera with countdown and screen flash, 1/3/4 shots into a strip or 2×2 grid with coloured frame, event text, date, drawn stickers and the photo editor's looks; PNG or 4R/2R print PDF, full-screen kiosk mode that resets by itself
- [Voice Changer](https://lab.covatom.com/pengubah-suara/): record or open audio/video; robot (ring modulation), chipmunk/giant (pitch shift that keeps the length, built on Change Speed's time-stretch), echo, radio/phone, cave (Schroeder reverb) and reversed; WAV/MP3/M4A or replace a video's sound
- [Board Games](https://lab.covatom.com/permainan-papan/): chess with every rule (castling, en passant, promotion, mate/stalemate/draws; move generator checked with perft), draughts with compulsory and multi-captures, animated congklak, snakes and ladders with your own board, tic-tac-toe; two players or a computer opponent
- [Memory Cards](https://lab.covatom.com/kartu-memori/): match pairs from 4×3 to 6×6 with built-in icons or your own photos, one or two players, moves and time, best scores on this device

**Developer & Design**
- [QR Code Generator](https://lab.covatom.com/qr-generator/): links, Wi-Fi, WhatsApp, vCard and more, with logo and styles; every code is scanned back to confirm it reads
- [QR & Barcode Reader](https://lab.covatom.com/qr-reader/): from an image, a pasted screenshot or the camera (QR, Data Matrix, Aztec, PDF417, EAN/UPC, Code 128…)
- [JSON Beautifier](https://lab.covatom.com/json-beautify/) and [JSON Minify](https://lab.covatom.com/json-minify/): a custom parser that keeps numbers exactly as written
- [Favicon Generator](https://lab.covatom.com/favicon-generator/): `.ico`, iOS/Android icons, web manifest and the `<head>` snippet
- [Image ⇄ Base64](https://lab.covatom.com/image-to-base64/), [Color Picker](https://lab.covatom.com/color-picker/) (HEX/RGB/HSL/OKLCH, WCAG contrast, 50–950 shades)
- [CSV ⇄ JSON](https://lab.covatom.com/csv-json/) (comma, semicolon or tab detected), [YAML ⇄ JSON](https://lab.covatom.com/yaml-json/) (errors with line and column, multi-document), [SQL Formatter](https://lab.covatom.com/sql-formatter/) (MySQL, PostgreSQL, SQLite, SQL Server, BigQuery)
- [Number Base Converter](https://lab.covatom.com/basis-bilangan/) (BigInt, bases 2–36, two's complement), [IP Subnet Calculator](https://lab.covatom.com/subnet/) (IPv4 CIDR/netmask, subnet splitting, basic IPv6), [HTTP Status Codes](https://lab.covatom.com/http-status/), [chmod Calculator](https://lab.covatom.com/chmod/) (checkboxes ⇄ 755 ⇄ rwxr-xr-x, setuid/setgid/sticky)
- [JSON to Code Types](https://lab.covatom.com/json-to-types/): TypeScript, Zod, Go, Python (dataclass/Pydantic), Kotlin and C# from a JSON sample, with optional and nullable keys
- [CSS Generator](https://lab.covatom.com/css-generator/) (gradients, layered shadows, blobs, glass, color palettes → CSS/Tailwind), [SVG Optimizer](https://lab.covatom.com/optimize-svg/) (SVGO, batch, data URI/JSX), [Meta Tag & Link Preview](https://lab.covatom.com/meta-tag/) (Google/WhatsApp/X/Facebook/LinkedIn/Telegram previews, robots.txt, sitemap.xml), [HTML/CSS/JS Playground](https://lab.covatom.com/playground/) (CodeMirror, sandboxed preview, console, ZIP)
- [cURL to Code](https://lab.covatom.com/curl/) (fetch, axios, Python, Go, PHP and back) and [URL Parser](https://lab.covatom.com/url-parser/) (editable query table)
- [Hash Generator](https://lab.covatom.com/hash/): MD5 and SHA-1/256/384/512 of text or multi-GB files, hashed in 4 MB slices in a worker, with a checksum check; plus bcrypt (`bcryptjs`, in a worker) to hash and check passwords
- [Regex Tester](https://lab.covatom.com/regex/): live highlights, capture groups, replace, examples; matching runs in a worker with a time limit so a runaway pattern can't freeze the tab
- [Minify HTML/CSS/JS](https://lab.covatom.com/minify/): Terser, CSSO and an in-house HTML minifier, sizes before/after/gzipped, plus beautify
- [Unix Timestamp](https://lab.covatom.com/timestamp/), [Cron Explainer](https://lab.covatom.com/cron/) (in-house parser, sentences in both languages, next runs, builder)
- [Color Contrast Checker](https://lab.covatom.com/kontras-warna/) (WCAG 2.2 AA/AAA with the nearest passing colour), [Lorem Ipsum](https://lab.covatom.com/lorem-ipsum/), [Screenshot Mockup](https://lab.covatom.com/mockup/) (browser, phone and laptop frames drawn from shapes)

**Productivity**
- [Merge & Split Excel/CSV](https://lab.covatom.com/merge-excel/): stack many files or sheets into one (columns matched by title, optional source column) or split a sheet by the values of a column into sheets or a ZIP of `.xlsx`/`.csv`
- [Notes](https://lab.covatom.com/notes/): Markdown with live checklists, saved in the browser, JSON backup/restore
- [Calculator](https://lab.covatom.com/calculator/): basic and scientific, with its own expression parser (no `eval`)
- [Encrypt & Decrypt File](https://lab.covatom.com/encrypt-file/): lock any file with a password (WebCrypto AES-256-GCM, PBKDF2-SHA-256 600k iterations, random salt), original name kept inside; forgotten passwords cannot be recovered
- [Document Vault](https://lab.covatom.com/brankas/): keep ID, KK, BPJS and policy photos/PDFs in this browser (IndexedDB), encrypted per file with AES-256-GCM (PBKDF2-SHA-256 600k iterations, fresh IV each), auto-locks when the tab is hidden, encrypted backup/restore as one file; forgotten passwords cannot be recovered
- [Password Generator](https://lab.covatom.com/password-generator/): random passwords and Indonesian/English passphrases from `crypto.getRandomValues`, plus a strength check with estimated guessing time
- [Word Counter](https://lab.covatom.com/word-counter/): words, characters, sentences, paragraphs, reading/speaking time and per-platform character limits
- [Unit Converter](https://lab.covatom.com/unit-converter/): length, weight (ons, quintal), area (hectare, are, tumbak), volume, temperature, speed and data, plus Roman numerals (1–3999, non-standard forms flagged, dates) and shoe/clothing sizes (EU, US, UK, foot length, chest/waist)
- [Printable Calendar](https://lab.covatom.com/kalender-cetak/): full-year or monthly vector PDF (A4/A3, portrait/landscape), national holidays and joint leave from the SKB (2027 included), optional Hijri days and Javanese pasaran, your own logo in the header
- [Date Calculator](https://lab.covatom.com/date-calculator/): exact age, days between dates, working days with bundled Indonesian public holidays, add/subtract time
- [Prayer Times](https://lab.covatom.com/jadwal-sholat/): daily and monthly times from a bundled city list or GPS, computed from the sun's position (Kemenag angles: Fajr 20°, Isha 18°, Asr 1×, 2-minute margin), printable; no API
- [Qibla Direction](https://lab.covatom.com/arah-kiblat/): great-circle bearing to the Kaaba plus a live phone compass via `DeviceOrientationEvent` (iOS permission, calibration warning)
- [Event Countdown](https://lab.covatom.com/hitung-mundur/): days to seconds until a wedding, birthday, Eid, Ramadan or New Year; several events kept on the device, full screen, share by link or image
- [Hijri ⇄ Gregorian Converter](https://lab.covatom.com/hijriah/): through the browser's `islamic-umalqura` Intl calendar, plus a year of Islamic holidays; notes that official Kemenag dates may differ by a day
- [Zakat Calculator](https://lab.covatom.com/zakat/): income, wealth, gold/silver and fitrah zakat; nisab from a gold price you enter (nothing fetched), formulas shown
- [Used Phone/Laptop Check](https://lab.covatom.com/cek-perangkat/): tick through screen (dead pixels), touch, speaker, mic, camera, vibration, sensor and keyboard tests, then copy a summary
- [Digital Tasbih](https://lab.covatom.com/tasbih/): big tap counter with 33/99/free/custom targets, vibration at the target, keyboard shortcuts, history in localStorage
- [Daily Dhikr & Duas](https://lab.covatom.com/dzikir/): morning/evening dhikr, dhikr after prayer and everyday duas with Arabic, transliteration, meaning, hadith source and a per-day counter
- [Flashcards](https://lab.covatom.com/flashcard/): decks with spaced repetition (simple SM-2), flip or multiple choice, CSV import, CSV/Excel export, file backup
- [Class & Lecture Timetable](https://lab.covatom.com/jadwal-pelajaran/): weekly colour timetable with clash warnings, themes, phone-sized PNG and print/PDF
- [Locked Daily Journal](https://lab.covatom.com/jurnal/): entries per date with mood, photos and tags, encrypted with your password (AES-256), calendar, "on this day", PDF export, encrypted backup
- [Daily Calorie Counter](https://lab.covatom.com/kalori/): log Indonesian foods with household portions, calories and macros per day, BMR-based target, weekly summary
- [Shopping List](https://lab.covatom.com/daftar-belanja/): list by store with prices and total, shopping mode, share by link or WhatsApp, receives lists from Recipe Book
- [Number to Words](https://lab.covatom.com/terbilang/): numbers to Indonesian or English words with rupiah/sen suffix and letter-case options
- [QRIS Amount](https://lab.covatom.com/qris/): read your shop's static QRIS (image or camera) and add an amount (tag 54, dynamic flag, CRC-16 recomputed) for a ready-to-scan QR; PNG/SVG
- [Letter Generator](https://lab.covatom.com/surat/): job application, absence, power of attorney, statement and resignation letters as PDF (pdf-lib) or Word (docx), last entry kept on the device
- [CV Builder](https://lab.covatom.com/cv/): one-column, ATS-friendly CV with real text and standard headings, reorderable sections, three layouts, Indonesian and English samples, PDF (pdf-lib) or Word (docx), data in localStorage and JSON export/import
- [Case Converter](https://lab.covatom.com/ubah-huruf/): UPPERCASE, lowercase, Title Case, Sentence case, collapse extra spaces, remove blank lines, join lines; one tap, then copy
- [Selling Price & Cost Calculator](https://lab.covatom.com/harga-jual/): unit cost from a production run, then the price from a target margin or markup after fees, discount and tax you enter; profit per unit and break-even, last entry kept on the device
- [Shipping Labels](https://lab.covatom.com/label-pengiriman/): sender saved once, recipients pasted from Excel/CSV, labels several per A4 sheet, one per A6 page or 100 × 150 mm stickers as PDF (pdf-lib)
- [Twibbon Maker](https://lab.covatom.com/twibbon/): your photo behind a twibbon frame (the organiser's transparent PNG, its window found automatically, or built-in 17 August, Ramadan, Teachers' Day, graduation and school-orientation templates with editable text); drag, pinch-zoom and turn, PNG/JPG at the frame's full size or share. Each template has its own page, e.g. [/twibbon-ramadan/](https://lab.covatom.com/twibbon-ramadan/)
- [Social Media Sizes](https://lab.covatom.com/ukuran-sosmed/): one photo into 14 post, story, cover and thumbnail sizes (crop with focus point, blurred or colour fill), ZIP
- [Colour Palette from Photo](https://lab.covatom.com/palet-warna/): k-means in OKLab, lock colours, export CSS, Tailwind, JSON, ASE and a palette card
- [Mesh Gradient & Patterns](https://lab.covatom.com/mesh-gradient/): soft mesh gradients and seamless SVG patterns as PNG, SVG or CSS
- [Before & After](https://lab.covatom.com/sebelum-sesudah/): slider video (MP4/GIF) or side-by-side image
- [Photo Proofing](https://lab.covatom.com/proofing/): numbered, watermarked contact sheet PDF for clients plus a pick list
- [Auto Captions for Video](https://lab.covatom.com/caption-video/): speech transcribed in the browser, word-by-word styled captions burned into MP4, SRT
- [Video to 9:16](https://lab.covatom.com/video-vertikal/): landscape to 9:16, 1:1 or 4:5 with blur, colour or crop fill and Reels/TikTok/Shorts safe zones
- [Remove Silences](https://lab.covatom.com/hapus-jeda/): cuts silent gaps from talking videos and audio, adjustable threshold, timeline
- [Carousel Maker](https://lab.covatom.com/carousel-maker/): text into 1:1 or 4:5 slides with templates, PNG ZIP or PDF
- [Profile Picture Maker](https://lab.covatom.com/foto-profil/): background removed, new colour/gradient/pattern background, ring and shadow, 1024 px PNG
- [Quote Card](https://lab.covatom.com/kartu-kutipan/): quotes as story, feed or square cards in four type styles
- [Greeting Card & Invitation Maker](https://lab.covatom.com/kartu-ucapan/): birthday, wedding, Eid, Christmas, New Year and event cards with name, date, place, map and your own photo; PNG (story/feed), PDF and chat-ready text
- [YouTube Thumbnail Maker](https://lab.covatom.com/thumbnail-youtube/): layered 1280 × 720 editor with cut-out subject, outlined text, arrows and emoji, JPG under 2 MB
- [Bio Link](https://lab.covatom.com/bio-link/): link-in-bio page that lives inside its own link, no sign-up; HTML file and QR
- [Engagement Rate & Rate Card](https://lab.covatom.com/engagement-rate/): ER by followers or reach, size-group benchmark, sponsorship rate estimate
- [Content Calendar](https://lab.covatom.com/kalender-konten/): monthly post plan with drag and drop, statuses, Excel/PDF export, encrypted sync
- [Caption & Hashtags](https://lab.covatom.com/caption/): character limits for every platform at once, blank lines that survive Instagram, saved hashtag sets
- [Fancy Text](https://lab.covatom.com/tulisan-keren/): 20 Unicode letter styles for bios, one tap to copy
- [Giveaway Winner Picker](https://lab.covatom.com/pemilih-pemenang-giveaway/): paste comments, set rules, draw winners and backups with a hashed draw record
- [Bulk Photo Watermark](https://lab.covatom.com/watermark-foto/): logo or text on many product photos at once (position or repeating pattern, size, opacity), processed in a Web Worker, metadata dropped, downloaded as ZIP
- [Barcode Generator](https://lab.covatom.com/barcode/): EAN-13, EAN-8, UPC-A, Code 128 and Code 39 with automatic check digit, PNG/SVG download and a print-ready A4 label sheet (pdf-lib), in-house encoders
- [Receipt & Invoice](https://lab.covatom.com/kwitansi/): PDF receipt or invoice with items, discount and tax, amount in words from Terbilang, last entry kept on the device (pdf-lib)
- [Bulk Certificates & Letters](https://lab.covatom.com/mail-merge/): certificates or letters for every row of an Excel/CSV list, text boxes on your own background, optional verification QR, ZIP of PDFs or one PDF (pdf-lib)
- [Bulk Payslips](https://lab.covatom.com/slip-gaji/): one PDF payslip per employee from an Excel sheet, BPJS and PPh 21 from Take-home Pay, amount in words, optional PDF password per slip (pdf-lib, qpdf)
- [Bulk ID Cards & Business Cards](https://lab.covatom.com/id-card/): ID cards or business cards from Excel, photos matched by file name, QR or Code 128 from a column, A4 sheet with crop marks (pdf-lib)
- [Clean & Process Excel Data](https://lab.covatom.com/olah-excel/): remove duplicates, tidy spaces and case, phone formats, ID numbers as text, split/join columns, fill, filter and VLOOKUP-style table join, with undo (ExcelJS)
- [Compare Documents](https://lab.covatom.com/bandingkan-dokumen/): two DOCX/PDF/text versions side by side or merged, word or paragraph highlights, change counts, PDF report (pdf.js, pdf-lib)
- [PDF Stamp](https://lab.covatom.com/cap-pdf/): text or image stamps (PAID, DRAFT, APPROVED + date…) with frame, tilt, page selection and sequential numbering per page or file, batch to ZIP (pdf-lib)
- [Expense Claim & Business Trip Form](https://lab.covatom.com/reimburse/): expense list with receipt photos (optional OCR), daily allowance, advance and balance, one PDF with summary, receipts and signature boxes (pdf-lib, Tesseract)
- [Meeting Minutes](https://lab.covatom.com/notulen/): minutes from a template (attendees, agenda, discussion, decisions, action items with owner and due date) as PDF or DOCX, follow-up list copied for WhatsApp (pdf-lib, docx)
- [Staff Shift Scheduler](https://lab.covatom.com/jadwal-shift/): monthly shift roster with staff needed per day, weekly days off, rest between shifts and requested days off; hours shared evenly, hand edits checked against the rules, print or Excel
- [Org Chart & Flowchart Maker](https://lab.covatom.com/bagan/): org chart from indented text or Excel (name, title, boss) with optional photos, flowchart from written steps, own automatic layout, PNG, SVG or PDF
- [Gantt Chart](https://lab.covatom.com/gantt/): tasks with start, duration, owner, progress, dependencies and milestones; working days skip weekends and public holidays, drag bars, Excel import/export, PNG or PDF
- [Braille Translator](https://lab.covatom.com/braille/): text ⇄ Unicode Braille (Grade 1) with numbers and capitals, dot preview, 6-key Perkins-style typing, BRF for embossers and a raised-dot PDF
- [Time Zones & Meeting Planner](https://lab.covatom.com/zona-waktu/): cities side by side from the browser's own time zone data, shared working hours, text invitation and .ics file, full-screen agenda timer
- [Loan Instalment Calculator](https://lab.covatom.com/cicilan/): flat or annuity interest, month-by-month schedule, total interest, CSV export
- [True Loan Interest Calculator](https://lab.covatom.com/bunga-pinjaman/): flat rate and upfront fees as a real APR, compare two offers, OJK daily-cap warning
- [Fuel Cost & Vehicle Tax Calculator](https://lab.covatom.com/bbm-kendaraan/): trip fuel cost split between people, yearly STNK tax and 5-yearly plate renewal estimate
- [Building Materials Calculator](https://lab.covatom.com/bahan-bangunan/): tiles by the box, paint, bricks or AAC blocks, cement and sand from a room's size
- [Emergency Fund & Retirement](https://lab.covatom.com/dana-darurat/): emergency fund target and when you reach it, retirement fund and monthly saving
- [VAT & Small-Business Tax Calculator](https://lab.covatom.com/pajak-umkm/): add or split out VAT, 0.5% final tax by month with the Rp500 million allowance
- [Report Card Average](https://lab.covatom.com/nilai-rapor/): weighted averages, final-exam score needed, per-semester report averages for SNBP
- [Money Diary](https://lab.covatom.com/catatan-keuangan/): income and spending with budgets, receipt photo OCR, charts, Excel/PDF, data on your device
- [Recipe Book](https://lab.covatom.com/buku-resep/): recipes with photos, automatic serving scaling, cook mode with timers, merged shopping list
- [Habit Tracker & Quran Reading Plan](https://lab.covatom.com/kebiasaan/): habit ticks, streaks, heat calendar, khatam plan per day and per prayer
- [IOU & Debt Tracker](https://lab.covatom.com/utang-piutang/): lent, repaid and due per person, polite WhatsApp reminders, proof photos
- [Group Fund & Arisan](https://lab.covatom.com/kas/): dues ticked per period, cash in and out, WhatsApp-ready reports, fair arisan draw
- [GPA Calculator](https://lab.covatom.com/ipk/): semester GPA and cumulative GPA from credits × letter grades (A/AB/B or A/A-/B+ scale), "what average do I need for GPA X" simulation, weighted report-card average, saved on the device
- [Weton Calculator](https://lab.covatom.com/weton/): date → Javanese market day (Legi/Pahing/Pon/Wage/Kliwon), neptu, wuku and Javanese date, plus finding dates for a given weton; calendar arithmetic only, checked against known dates
- [NIK Checker](https://lab.covatom.com/cek-nik/): reads the 16-digit NIK layout (province, regency, district from a bundled 2025 region table, birth date, sex = day + 40 for women); format only, nothing stored or sent
- [Savings & Investment Calculator](https://lab.covatom.com/tabungan/): compound interest on a deposit (compounding frequency, optional 20% interest tax), regular monthly saving, monthly amount for a target, SVG growth chart and year table
- [Bill Split](https://lab.covatom.com/patungan/): split a group bill per item or equally, tax and service shared proportionally, exact rounding (largest remainder), summary for WhatsApp
- [Random Draw & Arisan](https://lab.covatom.com/undian/): unbiased `crypto.getRandomValues` name draw with a short animation, arisan mode that excludes earlier winners until everyone has had a turn, history in localStorage; a spin wheel (winner drawn first, then the wheel animates to it) and a balanced random team maker
- [Calendar & Holidays](https://lab.covatom.com/kalender/): month view with Hijri dates, pasaran, week numbers and your own events (yearly repeats, .ics import/export, synced), plus the holiday list and long weekends
- [Clock & Alarm](https://lab.covatom.com/jam/): digital/analog clock, full-screen night mode, alarms with repeat days and snooze, world clock
- [Stopwatch & Timer](https://lab.covatom.com/stopwatch/): laps with best/worst, several countdown timers at once, wall-clock based so a background tab stays accurate
- [Pomodoro](https://lab.covatom.com/pomodoro/): focus/break cycles, auto start, sounds, 7-day focus chart
- [To-Do List](https://lab.covatom.com/todo/): quick add ("tomorrow 09:00 #work !!"), due dates, reminders, repeats, subtasks, lists, encrypted sync
- [Ruler & Protractor](https://lab.covatom.com/penggaris/): on-screen ruler calibrated with a bank card, protractor with draggable arms over the camera
- [Flashlight](https://lab.covatom.com/senter/): camera torch where the browser allows it, screen light with colour temperature, strobe
- [Volume Booster](https://lab.covatom.com/volume-booster/): louder audio/video with a limiter, bass, 10-band EQ and LUFS targets (−14/−16/−23), saved as MP3/AAC/WAV or MP4
- [Camera & Mirror](https://lab.covatom.com/kamera/): photo and video with timer, burst, grid, filters; mirror and webcam test pages; send shots to the editors
- [Magnifier](https://lab.covatom.com/kaca-pembesar/): camera zoom (optical first, then digital), freeze frame, torch, high-contrast looks
- [Music & Video Player](https://lab.covatom.com/pemutar/): playlist from files or a folder, subtitles (SRT/VTT), speed, A–B loop, picture-in-picture
- [Random Number & Picker](https://lab.covatom.com/acak/): numbers with or without repeats, pick or shuffle a list, yes/no, coin and dice
- [Clipboard Snippets](https://lab.covatom.com/papan-klip/): saved text with one-tap copy, groups, search, `{{placeholders}}` asked on copy, encrypted sync
- [Spirit Level & Decibel Meter](https://lab.covatom.com/waterpass/): bubble and edge level from the motion sensors with calibration; dB(A) meter from the microphone (A-weighting filter, Leq, min/max)
- [Islamic Inheritance Calculator](https://lab.covatom.com/kalkulator-waris/): faraid shares for every heir, who is excluded, 'aul and radd, rupiah per person
- [Take-Home Pay Calculator](https://lab.covatom.com/gaji-bersih/): gross to net salary with PPh 21 (Article 17 brackets, PTKP), BPJS health, JHT and pension; rates in one source file
- [Electricity Token Calculator](https://lab.covatom.com/token-listrik/): PLN prepaid amount to estimated kWh by tariff class after PPJ, admin fee and VAT, with days left from daily use; tariffs in one source file
- [THR & Overtime Calculator](https://lab.covatom.com/thr-lembur/): full or prorated THR and PP 35/2021 overtime (working day vs holiday, 5- or 6-day week) with an hour-by-hour breakdown; rules in one source file
- [Severance Pay Calculator](https://lab.covatom.com/pesangon/): severance, long-service award and entitlements under PP 35/2021 for each reason for termination, with the formula and article shown; rules in one source file
- [Child Growth Chart & Stunting Check](https://lab.covatom.com/kurva-tumbuh/): WHO 0–5 year z-scores (weight, length/height, BMI, head) with the Permenkes 2/2020 categories, growth curves and a history kept on the device; WHO LMS tables in one data file
- [WhatsApp Link](https://lab.covatom.com/link-wa/): number (08…, +62…) and optional message to a `wa.me` chat link, copy button and QR (reuses the QR generator); the number is remembered only if you ask
- [Percentage & Discount Calculator](https://lab.covatom.com/persen/): X% of Y, what percent, percent change and stacked discounts with a step table (50% + 20% = 60%)
- [Which Is Cheaper](https://lab.covatom.com/mana-lebih-murah/): compare packs on one unit price (g/kg/ml/L/pcs, pieces per pack), cheapest marked with the percent difference
- [Encode / Decode](https://lab.covatom.com/encode-decode/): Base64 (UTF-8, URL-safe), URL encode, HTML entities and JWT decoding (header + payload, no signature check)
- [UUID Generator](https://lab.covatom.com/uuid/): v4 and time-ordered v7 from `crypto.getRandomValues`, up to 1000 at once, with format options
- [Text Compare](https://lab.covatom.com/text-diff/): line and word diff with colours, unified or side by side
- [Whiteboard](https://lab.covatom.com/whiteboard/): pressure-sensitive pen, shapes, text, multiple pages, export to PNG/PDF
- [Pregnancy Due Date Calculator](https://lab.covatom.com/hpl/): due date from the last period (Naegele's rule, adjustable cycle) or an ultrasound, with gestational age, trimester and milestones; an estimate only
- [Fertile Window & Period Calculator](https://lab.covatom.com/masa-subur/): ovulation, fertile window and next period from one or several period dates, on a three-month calendar; calendar-method estimate only, dates kept on the device
- [Colour Blindness Test](https://lab.covatom.com/tes-buta-warna/): red-green and blue-yellow dot plates generated on the device, with an estimated result; a rough screening, not an official test
- [Reaction Time & Memory Test](https://lab.covatom.com/tes-reaksi/): reaction time (average of 5 taps from `performance.now()`), digit span, square-sequence and visual memory games, records kept on the device, result shareable as an image
- [Hearing Test & Headphone Check](https://lab.covatom.com/tes-pendengaran/): pure tones 125 Hz–16 kHz per ear rising from very quiet to a safe cap (Web Audio), a simple chart, left/right headset check; not an audiogram
- [Reading Speed Test](https://lab.covatom.com/tes-membaca/): own Indonesian/English passages at three levels, words per minute, then comprehension questions for an effective speed (WPM × % correct)
- [Learning Style Quiz](https://lab.covatom.com/gaya-belajar/): own 15-question visual/auditory/kinesthetic quiz (not VARK) with study tips and a note that styles are not ability and the evidence is limited
- [Stress, Anxiety & Depression Test (DASS-21)](https://lab.covatom.com/dass-21/): the 21-item DASS (Lovibond & Lovibond, free for non-commercial/clinical use), scores per scale from normal to extremely severe, help lines; screening only, nothing stored
- [Typing Test](https://lab.covatom.com/tes-mengetik/): 15/30/60 second tests with common Indonesian or English words, words per minute and accuracy, mistakes highlighted, history and records kept on the device; the clock is read from `performance.now()`, not an interval
- [Batch Rename Files](https://lab.covatom.com/batch-rename/): name pattern with running number, original name, file date or EXIF photo date, live preview, downloaded as a ZIP of renamed copies
- [Scoreboard](https://lab.covatom.com/papan-skor/): two to six teams with names and colours, tap to add and swipe to subtract, sets/rounds, stopwatch or countdown, full screen with Wake Lock, saved on the device
- [Teleprompter](https://lab.covatom.com/teleprompter/): scrolling script with speed, font size and margin, mirror mode, 3-2-1 countdown, keyboard control, full screen with Wake Lock
- [BMI & Ideal Weight](https://lab.covatom.com/bmi/): BMI with Asia-Pacific, Kemenkes or WHO categories, healthy weight range and daily calories (Mifflin-St Jeor); cut-offs in one data file

**Emergency**
- [SOS & Flashlight](https://lab.covatom.com/sos/): phone torch (Chrome Android) blinking Morse SOS, flashing white screen, siren from Web Audio, plain flashlight mode, screen Wake Lock; screen only on iPhone
- [Emergency Info](https://lab.covatom.com/darurat/): Indonesian emergency numbers as `tel:` buttons (list and check date in one data file), and GPS location as text with a map link via Share or WhatsApp, with accuracy shown
- [Medical ID Card (ICE)](https://lab.covatom.com/kartu-medis/): blood type, allergies, medication, conditions and emergency contact kept on the device, exported as a lock screen wallpaper PNG with the card placed below the clock area
- [CPR Guide](https://lab.covatom.com/cpr/): 100–120/min beat (metronome click), 30 : 2 or hands-only count, short illustrated steps, call-112-first reminder, Wake Lock; follows AHA/PMI and is not a substitute for training
- [First Aid Guide](https://lab.covatom.com/p3k/): illustrated step cards for choking (incl. infants), burns, bleeding, fainting, seizures, snake bites and fractures; 112/119 button always visible; text and sources in one data file, follows PMI/WHO and is not a substitute for training
- [Fake Call](https://lab.covatom.com/panggilan-palsu/): mock incoming-call screen with custom caller name, Web Audio ringtone and vibration, instant or timed, full screen with Wake Lock and a running call timer
- [Emergency Message Board](https://lab.covatom.com/papan-pesan/): giant full-screen text to show someone, ready-made phrases in 8 languages read aloud with the device’s own voices (Web Speech), your own phrases, high contrast, Wake Lock
- [Return to Point](https://lab.covatom.com/kembali-ke-titik/): named spots kept on the device, then a compass arrow and distance back to one, with GPS accuracy and a calibration reminder
- [Disaster Go-Bag Checklist](https://lab.covatom.com/tas-siaga/): go-bag items to tick and extend, expiry dates with warnings, printable, kept on the device
- [Morse Code](https://lab.covatom.com/morse/): text ⇄ Morse, played as sound, screen flashes or the phone torch at an adjustable speed
- [Lightning Distance](https://lab.covatom.com/jarak-petir/): tap at the flash and the thunder for the distance, 30-30 shelter hint and a trend over the latest readings
- [My Coordinates](https://lab.covatom.com/koordinat/): your location as decimal, DMS, UTM and Plus Code with altitude and GPS accuracy, copyable, with how to read it to a rescue operator
- [Shelter Supplies Calculator](https://lab.covatom.com/logistik-pengungsian/): head counts × days → water, food, blankets, pads, diapers by Sphere/BNPB guidance, printable or copyable needs list

The [Indonesian README](README.id.md) has a longer per-tool table with every option and limitation.

## How it works

```
src/
├── tools/
│   ├── registry.ts        one entry per tool: slug, category, icon, keywords, lazy(() => import(...))
│   ├── registry-en.ts     English titles and descriptions
│   └── <slug>/            one folder per tool, default-exported React component
├── lib/                   shared engines: pdf-text, pdf-doc, qpdf, media, image, i18n, routing
└── components/
    ├── tool/              shared tool UI: FileDrop, MediaRange, SizeResult, ...
packages/screen-recorder/  the same tool source built as an npm package / web component
```

- **One folder per tool, one registry entry.** Adding an entry is all it takes: the home-page card,
  the search index, the `/<slug>/` and `/en/<slug>/` pages and the sitemap are all derived from
  the registry. Each tool is `React.lazy`-loaded, and heavy libraries (pdf.js, ExcelJS, Mediabunny…)
  are dynamic `import()`s inside the tool, so the home page never pays for them.
- **Shared engines instead of copy-paste.** PDF text extraction (`lib/pdf-text.ts`) feeds PDF to
  Word, Excel, PowerPoint and Markdown; PDF editing (`lib/pdf-doc.ts`, pdf-lib) handles rotated
  pages and restriction-only encryption for merge, split, watermark and sign; all audio/video goes
  through `lib/media.ts` on Mediabunny.
- **WebAssembly, self-hosted.** qpdf 12 compiled to wasm handles encryption and structural
  optimisation (a fresh module per command, files in its in-memory FS). zxing-wasm reads barcodes,
  with its `.wasm` bundled by Vite instead of fetched from a CDN. MP3 and AAC encoders are wasm
  fallbacks registered only when the browser has no native encoder.
- **Real addresses for search engines.** Every tool has `/<slug>/` (Indonesian) and `/en/<slug>/`
  (English); the address decides the language. `scripts/seo.mjs` writes an `index.html` per page
  with its own title, description, `hreflang` and JSON-LD, plus `sitemap.xml` and `404.html`, so a
  reload on static hosting never 404s. Old `#/<slug>` links are rewritten on load.
- **A fast, one-box home page.** On a laptop it is a command palette that lists recent and popular
  tools; on a phone, tiles and categories with a search dock at the bottom. The full catalogue
  lives at [`/all/`](https://lab.covatom.com/all/). Motion is CSS only: no animation library and
  no per-frame JavaScript.
- **Design.** Near-black with one acid-lime accent, Geist sans and mono served from the site
  itself (never a font CDN), dark by default with a light theme in the header.
- **Bilingual by construction.** Every string is written in both languages at the point of use
  (`t('Indonesian', 'English')`).

More detail, including how the npm package isolates its styles in a Shadow DOM, is in
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Tech stack

| Area | Libraries |
| --- | --- |
| App | React 19, TypeScript 6, Vite 8, Tailwind CSS v4, shadcn/ui, lucide-react, Geist font (self-hosted) |
| PDF | pdf.js (legacy build), pdf-lib, qpdf (wasm), jsPDF + jspdf-autotable |
| Office | docx-preview, docx, ExcelJS + numfmt, pptxgenjs, @jvmr/pptx-to-html, html2canvas-pro, DOMPurify |
| Audio / video | Mediabunny on WebCodecs, @mediabunny/aac-encoder and mp3-encoder (wasm), gifenc, gifuct-js |
| Images / QR | Canvas 2D, VTracer (wasm), ONNX Runtime Web + Real-ESRGAN, libheif (wasm), Tesseract (wasm), zxing-wasm, node-qrcode |
| CAD | LibreDWG (wasm, via `@mlightcad/libredwg-web`), own DXF writer |
| Noise removal | DeepFilterNet 3 and RNNoise (wasm, self-hosted) |
| Speech | eSpeak NG (wasm, `espeak-ng`), Piper voice `en_US-joe-medium` on ONNX Runtime Web |
| Music | Web Audio API only — pitch, tempo and key detection and the chord shapes are written in-house |
| Other | marked + DOMPurify (Notes), perfect-freehand (Whiteboard), JSZip |

## Getting started

Requires Node.js 22 (the version CI uses).

```bash
npm ci
npm run dev              # dev server
npm run build            # type-check (tsc -b) + production build
npm run preview          # serve the production build
npm run lint             # oxlint
npm run build:packages   # build the embeddable npm package(s)
npm run og               # re-render the Open Graph image (needs Chrome/Chromium)
npm run build:ios        # build for the iOS app and copy it into ios/ (then open it in Xcode on a Mac)
```

The iOS app (App Store) bundles this same build with Capacitor; build, signing and
submission are described in [docs/IOS.md](docs/IOS.md).

The site is served from the domain root (custom domain `lab.covatom.com` on GitHub Pages), so a local
build matches production. Every push to `main` is built and deployed by
[`.github/workflows/pages.yml`](.github/workflows/pages.yml).

## Adding a tool

1. Create `src/tools/<slug>/` with a default-exported component. Reuse the shared UI in
   `src/components/tool/` and keep heavy libraries behind a dynamic `import()`.
2. Add one entry to `src/tools/registry.ts` (category, icon, formats, search keywords, lazy import)
   and its English text to `src/tools/registry-en.ts`.

The one rule: **all processing stays on the client.** No backend, and no sending user files to a
third-party service.

## Quality gates

- **`npm run build` is the gate.** It runs `tsc -b` (strict TypeScript) before `vite build`, and CI
  runs the same type-check before every deploy, so a type error never ships.
- **Lint** with oxlint (`npm run lint`).
- **There is no automated test suite.** Tools are verified by using them and by inspecting the
  files they produce, which has caught bugs a click-through could not (see the lessons below).
- The npm package's hand-written public types are checked against the source at build time
  (`packages/screen-recorder/types/check.ts`).

## Browser support

- **Video and audio tools need WebCodecs.** The UI checks for `VideoEncoder`/`AudioEncoder` first
  and names the browsers that support them when they are missing. AAC falls back to a wasm
  encoder where the browser has none (Firefox, Chrome on Linux); MP3 always uses the wasm encoder.
- **PDF tools use pdf.js's legacy build.** pdf.js 6 relies on very recent JavaScript, and the modern
  build made every PDF tool fail on older Chromium.
- **Screen Recorder** needs a desktop browser (`getDisplayMedia`); it records VP9/Opus WebM, or MP4
  on Safari, and can convert WebM to MP4.
- **Smaller notes:** the Color Picker's screen eyedropper needs the EyeDropper API (Chrome/Edge);
  HEIC images open only in Safari.

**Known limitations**, also stated in each tool: the PDF converters need a text layer, so scanned PDFs
come out as images (use [OCR](https://lab.covatom.com/ocr/) on a photo or screenshot instead);
legacy `.doc`, `.ppt` and `.xls` are not supported; Excel to PDF and Watermark PDF write text with
PDF's built-in Helvetica, so non-Latin scripts do not render correctly.

## Embed a tool on your site

Any tool can be embedded. `?embed` renders the tool alone, without the site header and footer;
add `&theme=light|dark` and `&lang=en|id` as needed.

```html
<iframe
  src="https://lab.covatom.com/#/screen-recorder?embed&lang=en"
  title="Screen Recorder"
  style="width: 100%; height: 760px; border: 0; border-radius: 16px"
  allow="display-capture; microphone; camera; clipboard-write; fullscreen; picture-in-picture"
></iframe>
```

[`packages/screen-recorder`](packages/screen-recorder) builds the Screen Recorder from the same
source into a `<screen-recorder>` custom element (React and CSS bundled, rendered in a Shadow DOM)
plus a headless API. It is ready to publish to npm as `@chalidade/screen-recorder` but has not been
published yet; until then, use the iframe.

## Engineering notes

Things this project taught me, with the longer write-ups on my [devlog](https://github.com/chalidade/devlog):

- **[Paginating a .docx in the browser without cutting lines](https://github.com/chalidade/devlog/blob/main/notes/paginating-docx-in-the-browser.md).**
  CVs built as one big layout table were sliced through a line of text at the page break. The fix
  measures real rendered lines with `Range.getClientRects()` and moves the cut into a gap; margins
  moved to `@page` so continuation pages keep them.
- **[Rebuilding tables from PDF text](https://github.com/chalidade/devlog/blob/main/notes/rebuilding-tables-from-pdf-text.md).**
  A PDF has no tables, only positioned text. Rows come from shared baselines and columns from
  vertical gutters no text crosses, with a tolerance so one long cell cannot erase a column.
- **[Time-stretching audio in the browser](https://github.com/chalidade/devlog/blob/main/notes/time-stretching-audio-in-the-browser.md).**
  A streaming WSOLA implementation for speed changes without the chipmunk effect, with memory
  bounded no matter how long the file is.
- **Measure the output, not the click-through.** Every tool passed a click-through, yet probing
  the files found a 2× video with 81 frames instead of 120 and a GIF playing 4% fast.
- **File contents are untrusted input.** Slide HTML is sanitised with DOMPurify, the QR reader only
  makes `http(s)`, `mailto`, `tel` and `sms` links clickable, and a crafted-`.docx` XSS in Word to
  PDF (docx-preview rendering embedded HTML in an unsandboxed iframe) was fixed in
  [68db1ae](https://github.com/chalidade/tools/commit/68db1ae).
- **Scope calls follow from the promise.** Background removal uses manual selection tools instead
  of a ~100 MB AI model download, and a YouTube/Instagram downloader was turned down because it
  cannot work without a server-side proxy.

## How this was built

Built with [Claude Code](https://claude.com/claude-code) as the coding assistant. I decided what to
build and where to draw the scope lines, reviewed and merged every change, and tested the tools on
real files and on the outputs they produce.

## License

[AGPL-3.0-only](LICENSE) © Chalid Ade Rahman · [chalidade.github.io](https://chalidade.github.io)

In short: you may use, study, change and share the code, including commercially, but if you
distribute it or run a modified version for others over a network (a site, an app, an embedded
package), you must publish your complete source under the AGPL too. Embedding a tool from
lab.covatom.com with an `<iframe>` does not put your own site under the AGPL.

**Commercial licence.** If you want to use toowl's code in a closed-source product without the
AGPL's obligations, a commercial licence is available; contact me through
[GitHub](https://github.com/chalidade). It cannot cover the third-party GPL code noted below.

**Earlier versions.** Everything up to and including commit
[43c1e4a](https://github.com/chalidade/tools/commit/43c1e4a) (19 November 2026) was released under
the MIT licence and stays available under MIT; later changes are AGPL-3.0-only.

Bundled third-party pieces keep their own licences: the DWG/DXF reader used by DWG to PDF is
[LibreDWG](https://www.gnu.org/software/libredwg/) via `@mlightcad/libredwg-web` (GPL-3.0), and
Upscale Image runs Real-ESRGAN's `realesr-general-x4v3` model (BSD-3-Clause). Remove Background's one-tap mode runs U²-Net-P (`u2netp.onnx`, Apache-2.0, from the rembg release). Text to Speech bundles [eSpeak NG](https://github.com/espeak-ng/espeak-ng) (GPL-3.0-or-later, via the `espeak-ng` npm package) and Piper's `en_US-joe-medium` voice (CC0, int8-quantized).
