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
- [x] **Batch 11** (2026-12-13): bunga-pinjaman, bbm-kendaraan, bahan-bangunan, dana-darurat, pajak-umkm, nilai-rapor, kalender, kalender-cetak

- [x] **Batch 12** (2026-12-20, alat developer): basis-bilangan, subnet, json-to-types, curl, url-parser, chmod, http-status, css-generator
- [x] **Batch 13** (2026-12-22, developer dan desain): meta-tag, playground, palet-warna, mesh-gradient, ukuran-sosmed, tulisan-keren, engagement-rate (optimize-svg dilewati, lihat di bawah)
- [x] **Batch 14** (2026-12-23, permainan): truth-or-dare, tebak-kata, bagi-peran, dadu, kuis, bingo, teka-teki, kartu-memori
- [x] **Batch 15** (2026-12-24, waktu dan produktivitas): jam, stopwatch, pomodoro, hitung-mundur, todo, acak, papan-klip, timer-latihan-repetisi
- [x] **Batch 16** (2026-12-24, catatan dan keuangan; Catatan Keuangan tanpa pembaca nota otomatis karena OCR-nya 12 MB): catatan-keuangan, utang-piutang, kas, daftar-hadir, kebiasaan, buku-resep, imsakiyah, papan-tugas
- [x] **Batch 17** (2026-12-26, tes dan psikotes): tes-reaksi, tes-membaca, gaya-belajar, kraepelin, latihan-psikotes, big-five, angket-minat-bakat-riasec
- [x] **Batch 18** (2026-12-27, konstruksi): rab-sederhana, kalkulator-besi-beton, kalkulator-cor-beton, absen-dan-upah-tukang, skala-gambar, denah-sederhana, konversi-koordinat-utm-lat-long, kalkulator-kubikasi-kayu
- [x] **Batch 19** (2026-12-27, teknik): hukum-ohm-dan-daya, ukuran-kabel-dan-mcb, kode-warna-resistor, tabel-tekanan-freon, kalkulator-berat-plat-dan-pipa-besi, optimasi-potong-plywood, kalkulator-kapasitas-kontainer, kalkulator-pengenceran-larutan
- [x] **Batch 20** (2026-12-28, K3 dan mutu): hiradc-jsa-builder, checklist-inspeksi-k3, statistik-kecelakaan-kerja, kalkulator-apar, rambu-dan-poster-k3, lembar-periksa-check-sheet, diagram-pareto, jadwal-perawatan-preventif
- [x] **Batch 21** (2026-12-28, guru): lembar-menebalkan-huruf, pembuat-soal-dan-paket-acak, analisis-butir-soal, deskripsi-rapor-otomatis, modul-ajar-rpp, lembar-kerja-matematika-acak, pre-test-dan-post-test, jadwal-dan-absen-murid-les
- [x] **Batch 22** (2027-01-02, mahasiswa dan sains): kalkulator-ukuran-sampel, uji-statistik-dasar, uji-validitas-dan-reliabilitas, template-skripsi, tabel-periodik-interaktif, kalkulator-kimia, grafik-fungsi, buku-prestasi-iqro-tahfidz
- [ ] **Batch 23** (administrasi kesehatan dan kreator): jadwal-dinas-perawat, etiket-obat, jadwal-minum-obat, surat-keterangan-sehat, caption, kalender-konten, bio-link, moodboard-maker
- [ ] **Batch 24** (gambar untuk kreator): kartu-kutipan, kartu-ucapan, foto-profil, carousel-maker, thumbnail-youtube, sebelum-sesudah, proofing, stiker-wa
- [ ] **Batch 25** (foto dan video): teks-foto, edit-foto, cetak-ktp, video-vertikal, hapus-jeda, photobooth, pengubah-suara
- [ ] **Batch 26** (perangkat): penggaris, senter, waterpass, kamera, kaca-pembesar, pemutar, volume-booster, permainan-papan
- [ ] **Batch 27** (musik 1): kalimba, biola, angklung, gamelan, not-angka, soundboard, audio-visualizer, spektrum
- [ ] **Batch 28** (musik 2): dj-mixer, beat-maker, karaoke, loop-station, latihan-vokal

Batch 12–28 disusun ulang 2026-12-19 dari registry: semua tool tanpa `package` dan tanpa
`webOnly` (131 tool), termasuk tool baru sejak 2026-12-01 (Hari 45, Profesi 001–006).
Daftar 33 tool yang dulu ditulis di sini tidak lengkap. Cara mengecek ulang: tool di
`src/tools/registry.ts` yang tidak punya `package:` dan tidak `webOnly: true`, dikurangi
daftar di bawah.

Tidak diantrekan:

- Medis dan darurat (`hpl`, `kurva-tumbuh`, `kartu-medis`, `cpr`, `p3k`, `masa-subur`,
  `tes-buta-warna`, `tes-pendengaran`, `dass-21`, `sos`, `darurat`, `panggilan-palsu`, dan
  semua tool Profesi yang `webOnly`): `webOnly` atau tidak cocok dipasang di situs orang.
- `caption-video`: memakai model Whisper dari `transkrip`, jadi masuk kelompok AI Kit
  (`NOT_IN_PLUGIN` di `packages/_wordpress/config.mjs`), bukan plugin. Dikemas bersama AI
  Kit kalau pemilik mau.
- `text-to-speech`: eSpeak NG (paket npm `espeak-ng`, wasm 18 MB) berlisensi
  GPL-3.0-or-later, tidak cocok dengan plugin WordPress (GPL-2.0-or-later).
  Bisa dikemas kalau hanya suara Piper (CC0) dipakai, tapi Piper juga butuh
  fonem dari eSpeak; perlu keputusan pemilik.
- `dwg-to-pdf`, `pdf-to-dwg`: LibreDWG GPL-3.0; perlu keputusan pemilik soal
  lisensi plugin dan kit sebelum dikemas.
- `optimize-svg` (dilewati di batch 13): build browser svgo (MIT) membundel `sax` 1.6
  yang berlisensi BlueOak-1.0.0, di luar daftar lisensi yang dipakai di sini (MIT, BSD,
  Apache-2.0, ISC, LGPL). BlueOak permisif, tapi perlu keputusan pemilik dulu.
