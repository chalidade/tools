# Antrean paket: tool situs yang belum jadi paket

Plugin WordPress Pro, kit, dan embed npm hanya bisa membawa tool yang sudah
punya paket di `packages/<tool>/`. Per 2026-12-01 situs punya 166 tool dan 88
paket. Antrean di bawah dikerjakan per batch (sekitar 8 tool), satu PR per
batch, oleh jadwal harian atau manual.

## Cara mengerjakan satu batch

1. Ambil batch teratas yang belum dicentang. Untuk tiap tool, buka
   `src/tools/<dir>/`: cari file logika tanpa React (`*.ts`) untuk API headless
   dan nama komponen default (`Foo.tsx`). Kalau logikanya masih di dalam
   komponen, pisahkan dulu fungsi murninya ke file `.ts` di folder tool (situs ikut memakainya).
2. Tulis `packages/_queue/batch-N.json` (contoh: `batch-1.json`): `name`
   (slug), `dir`, `tag` (nama elemen, wajib ada tanda hubung), `component`,
   `description` (Inggris), `sources` (file logika tanpa `.ts`, relatif ke
   `src/`), opsional `only` (`{ "<source>": ["ExportYangDipublikasikan"] }`)
   dan `extraSource` (folder tool lain yang kelasnya dipakai komponen).
3. `node scripts/package-batch.mjs packages/_queue/batch-N.json`: membuat
   kerangka, `src/index.ts`, `types/index.d.ts` dan `types/check.ts`. Baca
   tipe hasilnya; buang yang internal lewat `only`.
4. Hal khusus per tool (lihat `packages/README.md`):
   - komponen memakai `new Worker(new URL(...))` → plugin inline worker di
     `vite.config.ts` paketnya (contoh: `packages/hash`, `packages/bpm-key`);
   - komponen memakai `pageUrl`/`BASE_URL` → `define` `import.meta.env.BASE_URL`
     ke `https://lab.covatom.com/` (contoh: `packages/ubah-huruf`);
   - library npm yang ikut ter-bundle → baris di `THIRD-PARTY-NOTICES.md`.
     Lisensinya harus cocok dengan AGPL dan GPL-2.0-or-later (plugin
     WordPress): MIT, BSD, Apache-2.0, ISC, LGPL. GPL-3.0-only tidak.
5. Build tiap paket: `cd packages/<name> && npm run build`.
6. Coba API headless dari `dist/index.js` dengan Node, lalu tulis
   `batch-N-readme.json` (judul, intro, contoh kode yang sudah dijalankan,
   catatan) dan `python3 packages/_queue/readme.py batch-N.json batch-N-readme.json`.
7. Cek elemen: `node packages/_queue/check-elements.cjs '[["<tag>","<name>"],…]'`
   (halaman uji dengan CSS situs yang "nakal", `lang="en"`). Tiap tool harus
   tampil, berbahasa Inggris, tanpa error konsol. Lihat screenshot-nya di
   `/tmp/package-batch/`.
8. Tambah `package: { name, element, dir, published: false }` di
   `src/tools/registry.ts` (setelah baris `component:`), tambah barisnya di
   tabel `packages/README.md` dan naikkan jumlahnya.
9. `npm run build` (gerbang utama) dan `node packages/_wordpress/build.mjs pro`
   (plugin Pro harus tetap ter-build). Catat jumlah tool Pro dari output-nya.
10. Centang batch di bawah, tambah entri `CHANGELOG.md` hari itu, buka PR.

Yang **tidak** dikerjakan per batch (butuh pemilik): upload ZIP Pro baru ke 9
produk Gumroad, lalu baru angka tool di `public/wordpress/index.html`,
`toowl-pro.json` dan teks Gumroad dinaikkan. Halaman jualan harus selalu sama
dengan ZIP yang dijual.

## Antrean

- [x] **Batch 1** (2026-12-01): kpr, csv-json, json-xml, cron, lorem-ipsum, ubah-huruf, barcode, hash
- [x] **Batch 2** (2026-12-02): yaml-json, sql-formatter, regex, minify, timestamp, kontras-warna, cek-nik, weton
- [x] **Batch 3** (2026-12-03): tabungan, patungan, undian, ipk, kalkulator-waris, token-listrik, thr-lembur, pesangon
- [x] **Batch 4** (2026-12-04): harga-jual, bmi, label-pengiriman, surat, cv, merge-excel, convert-excel, zip
- [x] **Batch 5** (2026-12-05): edit-pdf, fill-pdf, pdf-n-up, pdf-to-pdfa, pdf-grayscale, redact-pdf, pdf-extract-images, markdown-to-pdf
- [x] **Batch 6** (2026-12-05): watermark-foto, watermark-ktp, sensor-foto, signature-png, kolase, grid-instagram, twibbon, status-wa
- [x] **Batch 7** (2026-12-06): convert-video, compress-gif, add-music, foto-ke-video, scan, mockup, compress-office (text-to-speech dilewati, lihat di bawah)
- [x] **Batch 8** (2026-12-07): epub-to-pdf, encrypt-file, brankas, cek-perangkat, arw-to-jpg, image-to-dng
- [x] **Batch 9** (2026-12-08): strip-metadata, edit-video, ubah-nada, tes-mengetik, batch-rename, duplicate-photos, papan-skor, teleprompter
- [x] **Batch 10** (2026-12-10): pdf-reader, word-reader, excel-reader, ppt-reader (empat paket tipis di atas satu `Reader`: tiap elemen membuka keempat format, hanya urutan zona unggahnya yang beda; empat paket karena plugin WordPress dan registry memetakan satu paket ke satu slug)

Antrean habis. Per 2026-12-10 masih ada 41 tool yang belum punya paket dan belum
diantrekan, kebanyakan tool yang ditambahkan setelah antrean ini dibuat:
imsakiyah, kalender, kalender-cetak, bunga-pinjaman, bbm-kendaraan,
bahan-bangunan, dana-darurat, pajak-umkm, nilai-rapor, catatan-keuangan,
utang-piutang, kas, papan-tugas, daftar-hadir, dj-mixer, beat-maker, karaoke,
angklung, gamelan, kalimba, biola, latihan-vokal, not-angka, audio-visualizer,
loop-station, soundboard, spektrum, tes-reaksi, tes-pendengaran (`webOnly`),
kraepelin, latihan-psikotes, big-five, tes-membaca, gaya-belajar, dass-21 (`webOnly`),
cetak-ktp, stiker-wa, edit-foto,
teks-foto, buku-resep, kebiasaan. Pemilik memutuskan mana yang dijadikan batch berikutnya.

Tidak diantrekan:

- Medis dan darurat (`hpl`, `kurva-tumbuh`, `kartu-medis`, `cpr`, `p3k`, `masa-subur`,
  `tes-buta-warna`, `sos`, `darurat`, `panggilan-palsu`): `webOnly` atau tidak cocok dipasang di situs orang.
- `text-to-speech`: eSpeak NG (paket npm `espeak-ng`, wasm 18 MB) berlisensi
  GPL-3.0-or-later, tidak cocok dengan plugin WordPress (GPL-2.0-or-later).
  Bisa dikemas kalau hanya suara Piper (CC0) dipakai, tapi Piper juga butuh
  fonem dari eSpeak; perlu keputusan pemilik.
- `dwg-to-pdf`, `pdf-to-dwg`: LibreDWG GPL-3.0; perlu keputusan pemilik soal
  lisensi plugin dan kit sebelum dikemas.
