# Roadmap

Ide tools berikutnya, dibagi per hari supaya tiap hari ada update kecil yang
selesai. Setelah sebuah batch rilis, centang di sini dan catat di
[CHANGELOG.md](CHANGELOG.md). Urutan dan tanggal boleh digeser.

Aturan yang sama berlaku untuk semuanya: jalan penuh di browser, tanpa
upload, dan dwibahasa (ID/EN).

## Prioritas — bisa ditemukan dan langsung dipakai dari Google

Dikerjakan sebelum batch harian berikutnya: sekarang semua tool ada di
`#/<slug>`, yang bagi Google hanya satu halaman, tanpa sitemap dan robots.txt.
Tujuannya: orang mencari "kompres pdf tanpa upload", mengklik hasil Google, dan
tool-nya langsung terbuka siap dipakai.

- [x] **Satu halaman statis per tool** (`/tools/<slug>/index.html`, dibuat saat
  build dari `registry.ts`): judul dan meta description sendiri, canonical, OG,
  JSON-LD `WebApplication`, dan teks yang terbaca tanpa JavaScript (H1, cara
  pakai, FAQ singkat, catatan privasi). Aplikasi membaca slug dari path lalu
  membuka tool itu; link lama `#/<slug>` dialihkan ke path baru. GitHub Pages
  menyajikan `index.html` per folder, jadi reload tidak 404.
- [x] **Versi English** di `/tools/en/<slug>/` dengan `hreflang` id/en dua arah.
- [x] **`sitemap.xml`** semua halaman (dibuat saat build), dan **`robots.txt`**
  di repo `chalidade/chalidade.github.io` (robots hanya dibaca di root domain)
  yang menunjuk ke sitemap itu.
- [x] **Google Search Console** (dikerjakan pemilik akun): verifikasi properti
  `https://chalidade.github.io/tools/` lewat meta tag, kirim sitemap, minta
  indexing untuk halaman utama dan tool terpenting.
- [x] **Pindah ke domain `lab.covatom.com`** (2026-12-04, lihat CHANGELOG):
  English di root, Indonesia di `/id/`, toowl.my.id meneruskan ke alamat baru.
  `robots.txt` ikut build (`public/robots.txt`).
- [ ] **Search Console untuk domain baru** (dikerjakan pemilik akun): properti
  Domain `lab.covatom.com` (TXT DNS), kirim `https://lab.covatom.com/sitemap.xml`,
  lalu "Change of address" dari properti lama.
- [x] **Kata kunci yang sering dicari** di `keywords` registry dan teks
  halamannya: "vn", "voice note", "whatsapp" (Kompres Audio sudah bisa .opus ke
  MP3), "video ke mp3", "rotate pdf", "jpg ke pdf", dan semacamnya.
- [ ] **Cek kecepatan & mobile** halaman tool (Lighthouse/PageSpeed): halaman
  harus cepat dan bisa langsung dipakai di HP, karena itu ikut menentukan
  peringkat.

## Perawatan data tahunan

Tool yang memakai tarif atau tanggal resmi akan salah diam-diam kalau datanya
tidak diperbarui. Cek setiap awal Desember (untuk tahun depan) dan setiap ada
aturan baru; tulis tanggal pengecekan di file datanya.

- [x] **Libur nasional & cuti bersama 2027** di
  `src/tools/date-calculator/holidays.json` dari SKB 3 Menteri 15 Sep 2026
  (18 libur, 8 cuti bersama; Isra Mi'raj jatuh dua kali di 2027).
- [ ] **Tarif listrik PLN** (`token-listrik/tarif.ts`): penyesuaian tarif per
  triwulan dan PPJ daerah.
- [ ] **PPh 21 & BPJS** (`gaji-bersih/rates.ts`): tabel TER, PTKP, batas upah
  BPJS. Cek juga `pesangon` dan `pajak-umkm`.
- [ ] **THR & lembur** (`thr-lembur/rules.ts`) dan **UMP/UMK** bila ditambahkan.
- [ ] **Nomor darurat** (`#/darurat`) dan **hari besar Islam** (`#/hijriah`,
  imsakiyah Ramadan 1448 H).

## Distribusi & monetisasi

Setiap kanal punya paket sendiri yang harus dibangun ulang saat tool baru
rilis. Catat status tiap kanal di sini (belum dikirim / review / live) dan
cek daftarnya setiap rilis batch.

- [ ] **Lisensi Pro** (`src/lib/license.ts`): isi id produk Gumroad / Lemon
  Squeezy (`LICENSE`), lalu uji beli → `?key=` → ProGate terbuka di
  produksi.
- [ ] **Chrome Web Store** (`toowl-chrome`): status review, perbarui zip dan
  screenshot ID/EN saat ada tool baru.
- [ ] **App Store (iOS) & Play Store (Android/TWA)**: status review, IAP Pro,
  dan jadwal update build lewat Codemagic.
- [ ] **Apify** (`apify/`): actor yang sudah terbit vs. yang belum, dan
  pemantauan run gagal.
- [ ] **CodeCanyon & Codester**: status review tiap kit (complete, PDF, image,
  media, music, office, dev, islamic) dan template situs; bangun ulang zip saat
  kit-nya berubah.
- [ ] **Satu skrip rilis** yang membangun semua paket di atas sekaligus dari
  satu versi, supaya tidak ada kanal yang tertinggal.

## Pasar internasional

Sejak 2026-12-04 English jadi bahasa utama, tapi hampir semua tool di bawah
ini untuk Indonesia. Sisipkan tool yang banyak dicari secara global di antara
batch harian.

- [ ] **Kalkulator global**: tip, VAT/sales tax, mortgage, loan, compound
  interest (versi English dari `cicilan`/`tabungan` dengan mata uang bebas).
- [ ] **Halaman kata kunci English** untuk tool yang sudah ada (mis. "heic to
  jpg", "compress pdf to 100kb", "passport photo") lewat `VARIANTS`.
- [ ] **Bahasa ketiga** yang paling banyak datang dari Search Console (mis.
  Spanyol atau Portugis), mulai dari 20 tool terpopuler.

## Prioritas dari data

- [ ] **Urutkan ulang batch berikutnya dari data**: tool yang paling sering
  dibuka (`src/lib/analytics.ts`) dan kueri Search Console dengan tayangan
  tinggi tapi klik rendah. Tinjau setiap bulan.
- [ ] **Perbarui `POPULAR` dan `seo-content.ts`** dari data yang sama.

## Kualitas

- [ ] **Tes otomatis**: belum ada satu pun file test. Mulai dari fungsi hitung
  murni yang salahnya merugikan pengguna (cicilan, gaji-bersih, zakat, waris,
  terbilang, dates.ts, CRC QRIS), lalu smoke test Playwright yang membuka
  setiap halaman tool dan memastikan tidak ada error di console.
- [ ] **CI**: `pages.yml` sudah menjalankan `tsc -b`; tambahkan `npm run
  lint` dan tes sebelum build supaya deploy berhenti kalau ada yang rusak.

## Hari 2 — 2026-10-19 · Foto & gambar

- [x] **Ubah Format Gambar** (`#/convert-image`): HEIC/WebP/PNG/JPG/AVIF ke
  JPG/PNG/WebP, banyak file sekaligus. HEIC (foto iPhone) butuh decoder wasm
  yang di-host sendiri, jangan dari CDN. Pakai `decodeImage`/`canvasBlob` dari
  `src/lib/image.ts`.
- [x] **Pas Foto** (`#/pas-foto`): potong ke 2×3, 3×4, 4×6 dengan latar
  merah/biru/putih, lalu disusun di kertas 4R/A4 siap cetak. Pakai mesin
  `remove-background` yang sudah ada.
- [x] **Hapus Metadata Foto** (`#/strip-exif`): tampilkan EXIF (kamera,
  tanggal, lokasi GPS di peta teks), lalu simpan ulang tanpa metadata.

## Hari 3 — 2026-10-20 · PDF

- [x] **Atur Halaman PDF** (`#/organize-pdf`): susun ulang (drag), hapus,
  putar, dan duplikat halaman dengan thumbnail. Pakai `src/lib/pdf-doc.ts`
  (`pageThumbs`, `openPdfDoc`).
- [x] **Nomor Halaman PDF** (`#/page-numbers`): posisi, format ("1", "1 / 10",
  "Halaman 1"), dan halaman awal.

## Hari 4 — 2026-10-21 · Teks & keamanan

- [x] **Pembuat Password** (`#/password-generator`): panjang, jenis
  karakter, passphrase kata Indonesia/Inggris, dan pengecek kekuatan (estimasi
  waktu tebak). Gunakan `crypto.getRandomValues`.
- [x] **Penghitung Kata** (`#/word-counter`): kata, karakter (dengan/tanpa
  spasi), kalimat, paragraf, waktu baca/bicara, dan batas karakter per platform
  (X, Instagram, meta description).

## Hari 5 — 2026-10-22 · Hitung sehari-hari

- [x] **Konversi Satuan** (`#/unit-converter`): panjang, berat (termasuk
  ons, kuintal), luas (hektare, are, tumbak), volume, suhu, kecepatan, dan data.
- [x] **Kalkulator Tanggal** (`#/date-calculator`): umur tepat, selisih hari,
  hari kerja (dengan libur nasional Indonesia dibundel sebagai JSON), dan
  tambah/kurang hari.

## Hari 6 — 2026-10-23 · Developer

- [x] **Encode / Decode** (`#/encode-decode`): Base64 teks, URL encode,
  HTML entities, dan JWT decode (header + payload, tanpa verifikasi).
- [x] **Generator UUID** (`#/uuid`): v4/v7, banyak sekaligus, dan format
  (huruf besar, tanpa tanda hubung).
- [x] **Bandingkan Teks** (`#/text-diff`): diff per baris/kata dengan warna,
  mode berdampingan atau gabung.

## Hari 7 — 2026-10-24 · Musik lanjutan

- [x] **Progresi Chord** (`#/chord-progression`): susun progresi dari kunci
  dan pola (I–V–vi–IV, ii–V–I, dan lainnya), dengar langsung dengan suara
  gitar/piano yang sudah ada, transpose, lalu buka di Gitar atau Piano Online.
  Pakai helper nada di `src/lib/music.ts`.
- [x] **Perekam Latihan** (`#/practice-recorder`): rekam dari mikrofon
  sambil metronom berbunyi (klik tidak ikut terekam), putar ulang dengan
  klik di atasnya, dan simpan sebagai MP3/WAV. Pakai penjadwal Metronom dan
  encoder dari `src/lib/media.ts`.

## Hari 8 — 2026-10-25 · Tuner lanjutan

- [x] **Tuner: biola & cello** di `#/guitar-tuner`: stem biola (G D A E),
  viola, dan cello (C G D A), dengan rentang deteksi nada yang disesuaikan
  untuk nada rendah cello.
- [x] **Tuner: nada acuan berkelanjutan (drone)**: nada senar atau nada
  bebas yang terus berbunyi sampai dimatikan, untuk menyetem dengan telinga
  atau latihan intonasi.

## Hari 9 — 2026-10-26 · Ibadah

- [x] **Jadwal Sholat** (`#/jadwal-sholat`): waktu sholat dihitung di
  perangkat dari koordinat (sudut Subuh/Isya metode Kemenag, ihtiyat), tanpa
  API. Lokasi dari GPS atau dari daftar kab/kota yang dibundel sebagai JSON;
  tampilan harian dan sebulan, bisa dicetak.
- [x] **Arah Kiblat** (`#/arah-kiblat`): sudut kiblat dari lokasi, plus
  kompas di HP lewat `DeviceOrientationEvent` (izin di iOS), dengan peringatan
  kalibrasi bila sensor tidak akurat.
- [x] **Konversi Hijriah ⇄ Masehi** (`#/hijriah`): lewat kalender
  `islamic-umalqura` bawaan `Intl`, plus hari besar Islam setahun. Beri catatan
  bahwa tanggal resmi Kemenag (rukyat) bisa selisih satu hari.

## Hari 10 — 2026-10-27 · Zakat, tasbih, terbilang

- [x] **Kalkulator Zakat** (`#/zakat`): zakat mal, emas/perak, penghasilan,
  dan fitrah. Nisab dihitung dari harga emas yang diisi pengguna (tidak
  diambil dari internet), dengan rumus dan sumber ketentuan yang ditampilkan.
- [x] **Tasbih Digital** (`#/tasbih`): penghitung besar dengan target
  33/99/bebas, getar saat target tercapai (`navigator.vibrate`), pintasan
  keyboard, dan riwayat tersimpan di perangkat.
- [x] **Terbilang** (`#/terbilang`): angka ke teks Indonesia ("satu juta dua
  ratus ribu rupiah") dan Inggris, dengan pilihan huruf besar dan akhiran
  rupiah, untuk kwitansi dan cek.

## Hari 11 — 2026-10-28 · Usaha kecil

- [x] **QRIS Nominal** (`#/qris`): baca QRIS statis toko (dari gambar atau
  kamera, pakai pembaca di `src/tools/qr/`), sisipkan nominal (tag 54), hitung
  ulang CRC, lalu tampilkan QR baru siap dipindai. Tidak ada yang dikirim ke
  mana pun.
- [x] **Kwitansi & Invoice** (`#/kwitansi`): isi penerima, item, dan total
  (nominal terbilang otomatis dari tool Terbilang), lalu unduh PDF lewat
  pdf-lib. Data terakhir tersimpan di perangkat untuk dipakai lagi.

## Hari 12 — 2026-10-29 · Keuangan

- [x] **Kalkulator Cicilan** (`#/cicilan`): bunga flat dan anuitas
  (efektif), tabel angsuran per bulan, total bunga, dan ekspor CSV.
- [x] **Kalkulator Gaji Bersih** (`#/gaji-bersih`): PPh 21 (tarif efektif
  rata-rata) dan potongan BPJS Kesehatan serta Ketenagakerjaan. Semua tarif dan
  batas upah di satu file dengan tanggal berlakunya, dan hasil diberi catatan
  bahwa ini perkiraan, bukan nasihat pajak.

Urutan di bawah ini menurut prioritas (2026-10-29): yang paling sering
dibutuhkan sehari-hari dan paling banyak dicari di depan.

## Hari 13 — 2026-10-30 · Harian: chat & belanja

- [x] **Link WhatsApp** (`#/link-wa`): nomor (08…, +62…, spasi/strip
  dibersihkan ke format `62…`) dan pesan opsional → tombol "Chat sekarang"
  tanpa simpan kontak, link `wa.me` siap salin, dan QR-nya (pakai ulang QR
  generator). Nomor terakhir tidak disimpan kecuali diminta.
- [x] **Kalkulator Persen & Diskon** (`#/persen`): X% dari Y, Y itu berapa %
  dari Z, naik/turun berapa %, dan diskon bertingkat (50% + 20% = 60%, bukan
  70%) dengan rincian tiap langkah dan jumlah yang dihemat.
- [x] **Mana Lebih Murah** (`#/mana-lebih-murah`): beberapa kemasan (harga ×
  isi, satuan g/kg/ml/L/pcs) → harga per satuan yang sama, termurah ditandai
  dan selisihnya dalam persen. Dibuat untuk dipakai satu tangan di minimarket.

## Hari 14 — 2026-10-31 · Surat

- [x] **Generator Surat** (`#/surat`): surat lamaran kerja, izin sakit /
  tidak masuk (kerja dan sekolah), surat kuasa, surat pernyataan, dan surat
  pengunduran diri. Isi formulir → pratinjau langsung → unduh PDF (jsPDF) atau
  Word (`docx`). Template di satu file data per jenis surat, isian terakhir
  disimpan di perangkat untuk dipakai lagi.

## Hari 15 — 2026-11-01 · Formulir & teks

- [x] **Kompres ke Ukuran Target** di `#/compress-image`: mode "maksimal
  N KB" (mis. 200 KB untuk CPNS/SNBT) yang mencari kualitas dan, bila perlu,
  dimensi terbesar yang masih di bawah batas. Pakai `canvasBlob` dari
  `src/lib/image.ts`.
- [x] **Ubah Huruf** (`#/ubah-huruf`): HURUF BESAR, huruf kecil, Judul Tiap
  Kata, Kalimat biasa, hapus spasi ganda/baris kosong, dan satukan baris;
  sekali ketuk lalu salin. Tautkan dari Penghitung Kata.

## Hari 16 — 2026-11-02 · Scan & OCR

- [x] **Scan Dokumen** (`#/scan`): foto kertas dari kamera atau galeri,
  tarik empat sudut (deteksi tepi otomatis sebagai tebakan awal), luruskan
  perspektif dengan homografi di canvas (tanpa OpenCV), mode hitam-putih
  tajam/abu-abu/warna, lalu gabung beberapa halaman jadi satu PDF.
- [x] **OCR — Foto ke Teks** (`#/ocr`): Tesseract (wasm) dengan bahasa
  Indonesia dan Inggris. Worker, core wasm, dan data bahasa di-host sendiri,
  jangan dari CDN bawaannya, dan hanya dimuat saat tool dibuka. Hasil bisa
  disalin atau diunduh sebagai TXT; nanti bisa dipakai juga oleh Scan Dokumen.

## Hari 17 — 2026-11-03 · CV

- [x] **Pembuat CV** (`#/cv`): CV satu halaman yang ramah ATS (teks asli,
  bukan gambar; satu kolom; heading standar), bagian yang bisa diurutkan,
  2–3 tata letak, ekspor PDF dan Word. Data disimpan di perangkat dan bisa
  diekspor/impor sebagai JSON. Contoh isian Indonesia dan Inggris.

## Hari 18 — 2026-11-04 · Listrik & gaji

- [x] **Kalkulator Token Listrik** (`#/token-listrik`): nominal → kWh per
  golongan tarif PLN (R-1 900 VA, 1.300 VA, …) setelah PPJ (beda per daerah,
  bisa diatur) dan PPN bila berlaku, plus perkiraan berapa hari habis dari
  pemakaian harian. Tarif dan tanggal berlakunya di satu file data; hasil
  ditandai perkiraan.
- [x] **Kalkulator THR & Lembur** (`#/thr-lembur`): THR penuh atau prorata
  (masa kerja/12 × upah) dan upah lembur menurut PP 35/2021 (upah sejam =
  1/173 upah sebulan; hari kerja vs hari libur, 5 atau 6 hari kerja), dengan
  rincian per jam. Aturan di satu file dengan sumbernya.

## Hari 19 — 2026-11-05 · Edit PDF

- [x] **Edit PDF** (`#/edit-pdf`): tambah teks (font, ukuran, warna), gambar,
  kotak, garis, centang, dan coretan di halaman mana saja, untuk formulir yang
  bukan AcroForm. Pakai ulang pratinjau dan penempatan dari Tanda Tangan PDF
  (`uprightPage` di `src/lib/pdf-doc.ts`).

## Hari 20 — 2026-11-06 · Cek perangkat

- [x] **Cek HP/Laptop Bekas** (`#/cek-perangkat`): daftar tes yang dicentang
  satu per satu — layar (warna penuh untuk dead pixel), sentuh (gambar di
  seluruh layar), speaker kiri/kanan, mikrofon (rekam + putar), kamera depan/
  belakang, getar, sensor gerak/orientasi, keyboard (tombol yang sudah ditekan
  menyala), dan info yang bisa dibaca browser (resolusi, baterai bila ada).
  Hasil akhir bisa disalin sebagai ringkasan. Juga berguna untuk tes kamera
  dan mic sebelum rapat online.

## Hari 21 — 2026-11-07 · Kesehatan

- [x] **Hitung HPL Kehamilan** (`#/hpl`): dari HPHT (rumus Naegele, panjang
  siklus bisa diatur) atau dari tanggal USG → HPL, usia kehamilan dalam
  minggu + hari, trimester, dan tonggak penting. Bilang bahwa ini perkiraan
  dan bidan/dokter yang menentukan.
- [x] **BMI & Berat Ideal** (`#/bmi`): BMI dengan kategori Asia-Pasifik
  (WHO 2000 / Kemenkes, beda dari ambang global), rentang berat ideal, dan
  kebutuhan kalori harian (Mifflin-St Jeor × tingkat aktivitas). Sumber
  ambang di satu file data; bilang bahwa ini skrining, bukan diagnosis.

## Hari 22 — 2026-11-08 · Darurat

Kategori baru **Darurat**. Halaman-halamannya harus tetap jalan offline
(service worker sudah menyimpan app shell; tool ini jangan bergantung pada
jaringan) dan tombol utamanya besar, bisa ditekan tanpa membaca.

- [x] **SOS** (`#/sos`): satu tombol besar — senter HP berkedip pola morse
  SOS (torch lewat `MediaStreamTrack.applyConstraints({ advanced: [{ torch }] })`,
  ada di Chrome Android; iPhone tidak punya, jadi di sana layar saja), layar
  putih penuh yang berkedip, dan sirene keras dari Web Audio. Bisa juga jadi
  senter biasa (nyala terus). Minta Wake Lock supaya layar tidak mati.
- [x] **Info Darurat** (`#/darurat`): nomor darurat Indonesia sebagai tombol
  `tel:` (112, polisi, pemadam, ambulans, Basarnas, …) — verifikasi daftarnya
  dari sumber resmi dan tulis tanggal pengecekan di satu file data. Plus
  "Bagikan lokasiku": koordinat GPS → teks siap kirim dengan link Maps,
  dibagikan lewat Web Share atau tautan WhatsApp; akurasi GPS ditampilkan.

## Hari 23 — 2026-11-09 · WhatsApp & foto

- [x] **Potong Video untuk Status WhatsApp** (`#/status-wa`): pecah video
  panjang jadi potongan berurutan dengan durasi maksimal Status WhatsApp (cek
  batas terbaru saat dibangun), kompres agar muat, lalu unduh semua sekaligus.
  Pakai `convertMedia` dengan `trim` dari `src/lib/media.ts`.
- [x] **Kolase Foto** (`#/kolase`): 2–9 foto dengan beberapa tata letak
  (grid, strip, satu besar), jarak dan sudut membulat, rasio 1:1/4:5/9:16, lalu
  unduh JPG/PNG.

## Hari 24 — 2026-11-10 · Privasi foto

- [x] **Watermark KTP & Dokumen Identitas** (`#/watermark-ktp`): teks
  melintang berulang di foto KTP/SIM/paspor ("Hanya untuk verifikasi …",
  tanggal otomatis), atur ukuran, sudut, dan transparansi, lalu simpan ulang
  tanpa EXIF. Pakai `decodeImage`/`canvasBlob` dari `src/lib/image.ts`.
- [x] **Sensor Foto** (`#/sensor-foto`): tutup bagian foto (NIK, wajah, plat
  nomor, alamat) dengan kotak atau kuas, model blok hitam, piksel besar, atau
  blur. Gambar disimpan ulang sehingga bagian yang ditutup benar-benar hilang.
  Beri peringatan bahwa blur tipis pada teks kecil bisa ditebak, jadi default
  ke blok hitam.

## Hari 25 — 2026-11-11 · Bareng teman

- [x] **Patungan** (`#/patungan`): item per orang atau dibagi rata, pajak dan
  service dibagi proporsional, pembulatan yang jumlahnya tetap pas, lalu
  rangkuman siap kirim ke WhatsApp.
- [x] **Undian & Arisan** (`#/undian`): acak nama dengan
  `crypto.getRandomValues` dan animasi, mode arisan yang mengecualikan
  pemenang sebelumnya sampai semua dapat giliran, riwayat tersimpan di
  perangkat, dan hasil siap dibagikan.

## Hari 26 — 2026-11-12 · Kuliah & tabungan

- [x] **Hitung IPK** (`#/ipk`): IPS per semester dan IPK dari SKS × nilai
  huruf (skala bisa diatur: A/AB/B/…, atau A/A-/B+/…), plus simulasi "butuh
  rata-rata nilai berapa di sisa SKS supaya IPK jadi X". Nilai rapor (rata-rata
  berbobot) sebagai mode kedua. Tersimpan di perangkat.
- [x] **Kalkulator Tabungan & Investasi** (`#/tabungan`): bunga majemuk
  (deposito, frekuensi bunga bisa diatur, pajak bunga 20% bisa dinyalakan),
  menabung rutin per bulan, dan target dana ("Rp100 juta dalam 5 tahun → nabung
  berapa per bulan"), dengan grafik pertumbuhan (Recharts tidak ada di repo ini
  — gambar SVG sendiri) dan tabel per tahun. Ditandai perkiraan.

## Hari 27 — 2026-11-13 · Darurat: medis

- [x] **Kartu Medis / ICE** (`#/kartu-medis`): golongan darah, alergi, obat
  rutin, kondisi medis, dan kontak darurat — disimpan di perangkat saja
  (`src/lib/local-store.ts`). Bisa diekspor jadi gambar wallpaper lock screen
  (ukuran layar HP, area aman jam/notifikasi) supaya penolong bisa membacanya
  tanpa membuka kunci HP.
- [x] **Panduan CPR** (`#/cpr`): ketukan 100–120/menit (pakai klik dari
  metronom), hitungan 30 tekanan : 2 napas, langkah singkat bergambar (SVG),
  dan pengingat menelepon 112/119 lebih dulu. Wake Lock aktif. Teksnya
  mengikuti pedoman resmi (AHA/PMI) dan bilang bahwa ini bukan pengganti
  pelatihan.

## Hari 28 — 2026-11-14 · Darurat: P3K & aman

- [x] **Panduan P3K** (`#/p3k`): kartu langkah bergambar (SVG) untuk tersedak
  (Heimlich, termasuk bayi), luka bakar, pendarahan, pingsan, kejang, gigitan
  ular, dan patah tulang. Teks mengikuti pedoman PMI/WHO (sumber dan tanggal
  di satu file data), tombol 112/119 selalu terlihat, dan bilang bahwa ini
  bukan pengganti pelatihan. Tautkan dengan Panduan CPR.
- [x] **Panggilan Palsu** (`#/panggilan-palsu`): layar telepon masuk tiruan
  (nama penelepon bisa diatur) dengan nada dering dari Web Audio dan getar,
  dipicu langsung atau dengan timer. Layar penuh + Wake Lock; tombol angkat
  menampilkan durasi panggilan berjalan.

## Hari 29 — 2026-11-15 · Kalender & data

- [x] **Hitung Weton** (`#/weton`): tanggal → hari pasaran Jawa (Legi,
  Pahing, Pon, Wage, Kliwon), neptu hari + pasaran, wuku, dan tanggal Jawa;
  plus kebalikannya (cari tanggal dengan weton tertentu). Hitungan kalender
  murni, diuji dengan beberapa tanggal yang diketahui; bagian ramalan/primbon
  tidak dibuat.
- [x] **Cek NIK** (`#/cek-nik`): baca format NIK — kode provinsi/kabupaten/
  kecamatan (data wilayah dibundel, nama di-title-case), tanggal lahir, dan
  jenis kelamin (tanggal + 40 untuk perempuan). Jelas ditulis bahwa ini hanya
  membaca format, bukan memastikan NIK terdaftar di Dukcapil, dan NIK tidak
  pernah disimpan atau dikirim.

## Hari 30 — 2026-11-16 · Tanda tangan & cetak

- [x] **Tanda Tangan ke PNG** (`#/signature-png`): gambar tanda tangan atau
  foto tanda tangan di kertas, latarnya dibuang (ambang + pembersih noise),
  warna tinta bisa diganti, lalu PNG transparan siap tempel. Pakai ulang kanvas
  gambar dari Tanda Tangan PDF.
- [x] **PDF Hemat Tinta** (`#/pdf-grayscale`): ubah ke abu-abu atau
  hitam-putih (dengan ambang yang bisa diatur dan opsi latar jadi putih)
  sebelum dicetak. Halaman dirender ulang, jadi beri tahu bahwa teksnya jadi
  gambar.

## Hari 31 — 2026-11-17 · Privasi file

- [x] **Redaksi PDF** (`#/redact-pdf`): tandai area di halaman, lalu halaman
  yang ditandai dirender ulang jadi gambar (pdf.js) dengan area itu dihitamkan,
  sehingga teks aslinya hilang dari file, bukan cuma tertutup. Halaman lain
  tetap utuh. Beri tahu bahwa teks di halaman yang diredaksi tidak bisa
  disalin lagi.
- [x] **Enkripsi & Dekripsi File** (`#/encrypt-file`): kunci file apa saja
  dengan password lewat WebCrypto (AES-256-GCM, kunci dari PBKDF2-SHA-256
  dengan iterasi tinggi dan salt acak), nama file asli disimpan di dalamnya,
  dan buka lagi di tool yang sama. Tegaskan bahwa password yang lupa tidak bisa
  dipulihkan.

## Hari 32 — 2026-11-18 · Darurat: dokumen

- [x] **Brankas Dokumen** (`#/brankas`): simpan foto/PDF KTP, KK, BPJS, polis
  di perangkat (IndexedDB), terenkripsi dengan password — WebCrypto AES-GCM,
  kunci dari PBKDF2 (≥ 600 ribu iterasi) dengan salt acak, IV baru tiap file.
  Password tidak pernah disimpan; lupa password = data tidak bisa dibuka, dan
  ini dikatakan dengan jelas sebelum brankas dibuat. Kunci otomatis saat tab
  disembunyikan. Ekspor/impor brankas terenkripsi sebagai satu file untuk
  cadangan di tempat lain. Tes enkripsi → dekripsi wajib sebelum rilis.

## Jadwal berikutnya — urut dari prioritas tertinggi

Disusun ulang 2026-11-19: batch paling atas paling dibutuhkan (paling banyak
dicari dan berguna untuk paling banyak orang), makin ke bawah makin khusus.
Urutan prioritas ini perkiraan, belum dari data pencarian; geser bila data
Search Console berkata lain. Tool yang bergantung pada tool lain (Ganti Nama
Banyak File butuh ZIP, Frasa Darurat Bersuara butuh Papan Pesan) dijadwalkan
sesudahnya.

## Hari 33 — 2026-11-19 · Foto: bingkai & identitas

- [x] **Twibbon** (`#/twibbon`): buka bingkai PNG transparan dari pembuat
  acara, masukkan foto, lalu geser, perbesar (cubit di HP), dan putar sampai
  pas di lubang bingkai. Unduh PNG/JPG pada ukuran asli bingkai, atau bagikan
  langsung lewat `navigator.share` bila didukung. Foto dibaca dengan
  `decodeImage`. Tool ini tidak punya galeri twibbon (itu butuh server);
  bingkai selalu berasal dari file pengguna.
- [x] **Cetak KTP Ukuran Asli** (`#/cetak-ktp`): foto depan dan belakang KTP
  (atau kartu lain berukuran sama: SIM, NPWP, BPJS) diluruskan dengan
  homografi dari Scan Dokumen, lalu disusun di satu lembar A4 pada ukuran
  kartu sebenarnya (85,6 × 53,98 mm) seperti hasil fotokopi. Pilihan warna
  atau hitam-putih, beberapa salinan per lembar, dan watermark "hanya untuk
  …" dengan memakai ulang Watermark KTP. Unduh PDF lewat pdf-lib; ingatkan
  untuk mencetak pada skala 100%.

## Hari 34 — 2026-11-20 · AI di perangkat: latar foto

- [x] **Hapus Latar Otomatis** di `#/remove-background`: mode sekali ketuk
  dengan model segmentasi lewat ONNX Runtime Web (WebGPU bila ada, wasm
  sebagai cadangan), model dan runtime di-host sendiri dan hanya diunduh saat
  mode ini dipilih, dengan ukurannya ditampilkan di awal. Hasilnya tetap bisa
  dirapikan dengan kuas dan lasso yang sudah ada, plus opsi blur latar.
  Periksa lisensi model sebelum dipakai: beberapa model populer hanya untuk
  non-komersial, jadi pilih yang cocok dengan MIT (mis. Apache-2.0).

## Hari 35 — 2026-11-21 · PDF: formulir & cetak

- [x] **Isi Formulir PDF** (`#/fill-pdf`): kenali kolom AcroForm lewat
  pdf-lib (`getForm`): teks, centang, pilihan, dan tombol radio, isi di
  samping pratinjau halaman, lalu simpan, dengan opsi "ratakan" supaya isian
  tidak bisa diubah lagi. Formulir XFA tidak didukung dan dikatakan dengan
  jelas; PDF tanpa kolom diarahkan ke Edit PDF. Buka lewat `openPdfDoc`.
- [x] **Cetak Hemat Kertas** (`#/pdf-n-up`): 2, 4, atau 8 halaman PDF per
  lembar, susunan buku (booklet) yang tinggal dilipat, dan ubah ukuran
  halaman ke A4, F4 (215 × 330 mm), atau Letter. Halaman disematkan dengan
  `embedPage` pdf-lib, jadi teks tetap tajam dan bisa dipilih. Pakai
  `uprightPage` supaya halaman yang diputar tetap benar.

## Hari 36 — 2026-11-22 · Arsip & PDF

- [x] **ZIP** (`#/zip`): buat ZIP dari banyak file (atau satu folder), dan
  buka ZIP untuk melihat dan mengambil isinya satu per satu. Pakai library
  kecil yang di-bundel; RAR/7z menyusul lewat wasm yang di-host sendiri bila
  ukurannya masuk akal.
- [x] **Ekstrak Gambar dari PDF** (`#/pdf-extract-images`): ambil semua
  gambar yang tertanam di PDF. Gambar JPEG disimpan apa adanya (tanpa kompres
  ulang), yang lain diekspor sebagai PNG; unduh satu per satu atau ZIP.

## Hari 37 — 2026-11-23 · AI di perangkat: suara & subtitle

- [x] **Transkrip Suara ke Teks** (`/transkrip/`): audio, voice note, atau
  video jadi teks dengan Whisper base (8-bit, 78 MB, di-host sendiri) yang
  jalan di Web Worker lewat onnxruntime-web; hasil bisa diedit, disalin, atau
  diunduh sebagai TXT, SRT, dan VTT, dan bisa langsung dibuka di tool
  Subtitle. Diuji 2026-11-28 dengan rekaman TTS bahasa Indonesia: WER base
  ±19% vs tiny ±37%, jadi hanya base yang dipakai. Model diunduh saat tool
  dijalankan, tidak di-precache.
- [x] **Subtitle** (`#/subtitle`): buka SRT/VTT, geser semua waktu
  (maju/mundur), regangkan untuk beda frame rate, gabung dua file, dan ubah
  SRT ⇄ VTT, dengan pratinjau di atas video milik pengguna.

## Hari 38 — 2026-11-24 · Konten sosial media

- [x] **Foto ke Video** (`#/foto-ke-video`): beberapa foto plus musik jadi
  MP4 untuk status WA, Reels, atau TikTok. Urutkan dengan seret, durasi per
  foto, transisi pudar, efek zoom pelan, rasio 9:16/1:1/16:9, dan musik
  dipotong pas atau diulang. Frame digambar di canvas lalu di-encode lewat
  Mediabunny (`src/lib/media.ts`); panggil `ensureAudioEncoder` untuk AAC.
- [x] **Potong Foto untuk Grid & Carousel** (`#/grid-instagram`): satu foto
  dipecah jadi 3, 6, atau 9 kotak untuk feed Instagram, atau jadi beberapa
  slide 4:5/1:1 yang nyambung untuk carousel panorama. Pratinjau urutan
  unggahnya (dari kanan bawah), unduh satu per satu atau ZIP.

## Hari 39 — 2026-11-25 · Jualan online

- [x] **Kalkulator Harga Jual & HPP** (`#/harga-jual`): HPP per unit dari
  bahan, kemasan, tenaga, dan biaya lain dibagi jumlah produksi; lalu harga
  jual dari margin atau markup yang diinginkan (bedakan keduanya dengan
  jelas). Potongan admin marketplace, biaya layanan, diskon, dan pajak diisi
  pengguna sebagai persen atau rupiah. Jangan menanam tarif marketplace di
  kode karena sering berubah. Hasil: harga jual, laba per unit, dan titik
  impas (unit). Isian terakhir tersimpan di perangkat.
- [x] **Label Pengiriman** (`#/label-pengiriman`): isi pengirim sekali,
  lalu banyak penerima (ketik atau tempel dari Excel/CSV), susun banyak label
  per lembar (A4, atau ukuran stiker label yang umum) atau satu label A6 per
  halaman, lalu unduh PDF. Kolom no. resi dan isi paket opsional. Data
  pengirim tersimpan di perangkat.

## Hari 40 — 2026-11-26 · Foto produk & barcode

- [x] **Watermark Foto Massal** (`#/watermark-foto`): logo atau teks toko
  ke banyak foto produk sekaligus, dengan posisi, ukuran relatif, opasitas,
  dan pola berulang. Pratinjau satu foto, lalu proses semua di Web Worker dan
  unduh ZIP. Foto dibaca dengan `decodeImage` dan metadata ikut dibuang.
- [x] **Generator Barcode** (`#/barcode`): EAN-13, EAN-8, UPC-A, Code 128,
  dan Code 39, dengan validasi digit cek, ukuran dan teks di bawahnya, unduh
  PNG/SVG, dan lembar label banyak sekaligus siap cetak.

## Hari 41 — 2026-11-27 · Kerja & anak

- [x] **Kalkulator Pesangon** (`#/pesangon`): uang pesangon, penghargaan
  masa kerja, dan penggantian hak menurut PP 35/2021 untuk tiap alasan PHK,
  dari masa kerja dan upah. Rumus dan pasalnya disebut di layar, dengan
  catatan bahwa perjanjian kerja atau PKB bisa memberi lebih, dan ini bukan
  nasihat hukum. Tanggal berlakunya aturan ditulis di file data supaya mudah
  diperbarui.
- [x] **Cek Stunting & Kurva Tumbuh Anak** (`#/kurva-tumbuh`): umur, jenis
  kelamin, berat, tinggi/panjang, dan lingkar kepala → z-score dan
  kategorinya (BB/U, TB/U, BB/TB, IMT/U) menurut Standar Pertumbuhan Anak
  WHO 0–5 tahun yang dipakai Permenkes 2/2020, dengan tabel LMS WHO di satu
  file data. Grafik kurva dengan titik pengukuran, riwayat tersimpan di
  perangkat. Tulis jelas bahwa ini skrining, bukan diagnosis.

## Hari 43 — 2026-11-29 · Dokumen

- [x] **Gabung & Pisah Excel/CSV** (`#/merge-excel`): gabung banyak file atau
  sheet jadi satu (kolom dicocokkan dari judulnya), atau pecah satu sheet per
  nilai sebuah kolom jadi beberapa file/sheet.
- [x] **Markdown & Teks ke PDF / Word** (`#/markdown-to-pdf`): tulis atau buka
  Markdown/TXT, pratinjau, lalu unduh PDF atau DOCX. Pakai ulang mesin
  paginasi Word ke PDF. Kebalikan dari PDF ke Markdown.

## Hari 44 — 2026-11-30 · Dokumen kantor

- [x] **Kompres Word & PowerPoint** (`#/compress-office`): kecilkan gambar di
  dalam `.docx`/`.pptx` (folder `media/` di ZIP-nya) dengan kualitas dan lebar
  maksimum yang bisa dipilih, tanpa menyentuh isi dokumen. Tampilkan ukuran
  sebelum/sesudah dengan `SizeResult`.
- [x] **Hapus Metadata PDF & Office** (`#/strip-metadata`): tampilkan lalu
  hapus penulis, perusahaan, software, tanggal, komentar, dan riwayat revisi
  dari PDF, DOCX, XLSX, dan PPTX sebelum dikirim. PDF lewat pdf-lib (Info dan
  XMP), Office dengan menyunting `docProps/` di dalam ZIP-nya. Pasangan dari
  Hapus Metadata Foto.

## Hari 45 — 2026-12-01 · Kalkulator sehari-hari

Didahulukan dari batch Video & nada (digeser sehari). Semua angka tarif,
koefisien, dan aturan di satu file data per tool, dengan sumber dan
tanggalnya, supaya mudah diperbarui saat aturan berubah.

- [x] **Kalkulator BBM & Pajak Kendaraan** (`#/bbm-kendaraan`): biaya bensin
  per perjalanan (jarak, konsumsi km/L, harga per liter dengan pilihan jenis
  BBM yang harganya bisa diubah, dibagi beberapa orang), plus perkiraan pajak
  tahunan STNK dari NJKB (PKB progresif per kepemilikan, SWDKLLJ) dan biaya
  ganti pelat 5 tahunan. Tulis jelas bahwa tarif PKB berbeda per provinsi dan
  hasilnya perkiraan.
- [x] **Kalkulator Bahan Bangunan** (`#/bahan-bangunan`): dari ukuran
  ruangan → kebutuhan keramik (per dus, dengan sisa potong), cat (liter per
  lapis dikali jumlah lapis), bata/hebel, dan semen-pasir plesteran. Angka
  koefisien dan sumbernya di satu file data, persen cadangan bisa diatur, dan
  ada catatan bahwa ini perkiraan untuk belanja awal.
- [x] **Kalkulator Pinjaman & Bunga Asli** (`#/bunga-pinjaman`): bongkar
  bunga flat menjadi bunga efektif per tahun (APR) untuk pinjol, kredit
  motor, dan kartu kredit; biaya admin/provisi dipotong di depan ikut
  dihitung; tabel angsuran; bandingkan dua tawaran; peringatan bila melewati
  batas bunga harian OJK (sebut aturan dan tanggalnya).
- [x] **Dana Darurat & Pensiun** (`#/dana-darurat`): target dana darurat
  (3–12 kali pengeluaran bulanan sesuai status lajang/menikah/anak) dan
  berapa bulan lagi tercapai; target dana pensiun dari usia, pengeluaran,
  inflasi, dan imbal hasil, lalu setoran bulanan yang dibutuhkan. Pakai ulang
  rumus bunga majemuk dari Kalkulator Tabungan (`savings.ts`).
- [x] **Kalkulator PPN & Pajak UMKM** (`#/pajak-umkm`): tambah atau pisahkan
  PPN dari harga (tarif efektif yang berlaku, bisa diubah), PPh final UMKM
  0,5% dari omzet dengan batas omzet bebas pajak untuk orang pribadi, dan
  rekap per bulan. Catatan bahwa ini bukan konsultasi pajak.
- [x] **Kalkulator Masa Subur & Haid** (`#/masa-subur`): dari hari pertama
  haid terakhir dan panjang siklus (atau beberapa tanggal haid untuk
  menghitung rata-rata dan rentangnya) → perkiraan ovulasi, jendela subur,
  dan haid berikutnya dalam kalender tiga bulan. Berbagi hitungan tanggal
  dengan Hitung HPL. Riwayat hanya tersimpan di perangkat dan bisa dihapus
  dengan satu tombol. Tulis jelas bahwa ini perkiraan metode kalender, bukan
  alat kontrasepsi dan bukan nasihat medis, dan sebut sumber rumusnya. Tandai `webOnly` (aturan fitur medis Play Store).
- [x] **Nilai Rapor & Rata-rata** (`#/nilai-rapor`): rata-rata biasa dan
  berbobot (tugas, UTS, UAS), nilai yang dibutuhkan di ujian akhir agar
  mencapai target/KKM, dan rata-rata rapor per semester untuk syarat SNBP.
  Pelengkap Hitung IPK.

## Hari 45b — 2026-12-02 · Pilihan: latihan, file, layar penuh

Dipilih untuk didahulukan; batch Video & nada digeser ke 2026-12-03.

- [x] **Tes Mengetik** (`#/tes-mengetik`): tes 15/30/60 detik dengan kata
  umum bahasa Indonesia atau Inggris (daftar kata di satu file data), hasil
  kata per menit dan akurasi, kesalahan disorot saat mengetik, riwayat dan
  rekor tersimpan di perangkat. Waktu dihitung dari jam, bukan interval.
- [x] **Ganti Nama Banyak File** (`#/batch-rename`): pola nama dengan nomor
  urut, teks, tanggal file, atau tanggal foto dari EXIF, pratinjau nama baru,
  lalu unduh sebagai ZIP (pakai tool ZIP dari Hari 36).
- [x] **Cari Foto Duplikat** (`#/duplicate-photos`): pilih banyak foto atau
  satu folder, kelompokkan yang sama/mirip dengan perceptual hash (dHash) di Web
  Worker, lalu pilih mana yang disimpan. Tool tidak bisa menghapus file di
  perangkat; yang dipilih diunduh sebagai ZIP.
- [x] **Papan Skor** (`#/papan-skor`): dua tim (atau lebih) dengan nama dan
  warna, ketuk untuk menambah dan geser untuk mengurangi, set/babak, dan
  pengatur waktu. Layar penuh lewat `Stage`, Wake Lock, dan skor tersimpan di
  perangkat kalau tab tertutup. Untuk futsal, bulu tangkis, voli, atau lomba
  17-an.
- [x] **Teleprompter** (`#/teleprompter`): teks bergulir dengan kecepatan,
  ukuran huruf, dan margin yang bisa diatur, mode cermin untuk kaca
  teleprompter, hitung mundur sebelum mulai, dan kontrol lewat ketuk atau
  keyboard. Layar penuh lewat `Stage`, Wake Lock, teks tersimpan di
  perangkat.

## Hari 45c — 2026-12-03 · Video & nada

- [x] **Edit Video Ringan** (`#/edit-video`): putar 90°, crop, hapus suara,
  dan gabung beberapa klip jadi satu MP4. Pakai Mediabunny lewat
  `src/lib/media.ts` (`probeMedia`, `convertMedia`), sama seperti Potong Video.
- [x] **Ubah Nada Lagu** (`#/ubah-nada`): naik atau turunkan kunci per
  semiton (−12 sampai +12) tanpa mengubah tempo, untuk karaoke atau latihan
  di kunci yang lebih nyaman. Pakai ulang `TimeStretch` dan `Resample` dari
  Ubah Kecepatan (ubah nada = regangkan waktu lalu resample). Pratinjau
  sebelum disimpan, tampilkan kunci baru bila kunci asal dikenali oleh
  Deteksi BPM & Kunci Lagu, simpan MP3/WAV (`ensureAudioEncoder` untuk MP3).

## Hari 45d — 2026-12-04 · Stiker, kalender & edit foto

- [x] **Stiker WhatsApp** (`#/stiker-wa`, 2026-12-07): foto jadi stiker 512×512 WebP
  (latar dihapus dengan mesin `remove-background`, garis tepi putih dan
  bayangan opsional, teks di atas/bawah), ukuran file di bawah batas WhatsApp
  (100 KB statis), banyak foto sekaligus diunduh sebagai ZIP. Tulis cara
  memasukkannya ke WhatsApp (lewat aplikasi pembuat paket stiker) dengan jujur.
- [x] **Kalender 2027 Siap Cetak** (`#/kalender`, 2026-12-06; tanggal Hijriah, pasaran Jawa, A3/A4 dan logo sendiri ada di `#/kalender-cetak`): kalender setahun atau per
  bulan (A4/A3, potret/lanskap), libur nasional dan cuti bersama dari SKB
  terbaru (data di `date-calculator/holidays.json`, sebut sumber dan
  tanggalnya), opsi tanggal Hijriah dan pasaran Jawa, logo/foto sendiri di
  kepala halaman, unduh PDF. Tahun bisa dipilih. Versi interaktifnya di batch Tool dasar.
- [x] **Edit Foto & Preset** (`#/edit-foto`): kecerahan, kontras, eksposur,
  highlight/shadow, saturasi, kehangatan, ketajaman, grain, vinyet, putar dan
  balik, dengan pratinjau langsung dan tombol bandingkan sebelum/sesudah.
  **Preset siap pakai** (sekitar 20: film, vintage, hangat, dingin, hitam
  putih, matte, kuliner, pantai, dan sejenisnya, dengan nama sendiri, bukan
  meniru merek aplikasi lain), kekuatan preset bisa diatur 0–100%, simpan
  setelan sendiri jadi preset (di perangkat, bisa ekspor/impor JSON), dan buka
  LUT `.cube` milik sendiri. Terapkan satu preset ke banyak foto sekaligus
  (ZIP). Hitungan piksel sendiri (dan LUT 3D) supaya hasil sama di semua
  browser. Pakai `decodeImage`/`canvasBlob`.

## Hari 45e — 2026-12-05 · Teks di foto & cetak usaha

- [x] **Tulis Teks di Foto & Meme** (`#/teks-foto`): beberapa kotak teks yang
  bisa digeser, ukuran, warna, outline tebal (gaya meme), bayangan, dan latar
  teks; templat atas/bawah untuk meme. Hanya foto milik pengguna, tanpa
  kumpulan gambar meme bawaan.
- [x] **Invoice** (`#/invoice`, 2026-12-07: mode invoice di Kwitansi + halaman `/invoice/`): faktur untuk freelancer dan UMKM: logo,
  data penjual dan pembeli, item dengan jumlah dan harga, diskon, PPN, uang
  muka, jatuh tempo, rekening/QRIS, nomor otomatis, terbilang (pakai ulang
  `terbilang`), mata uang rupiah atau lainnya. Data usaha disimpan di
  perangkat, unduh PDF. Pasangan dari Kwitansi.
- [x] **Daftar Hadir & Jadwal Piket** (`#/daftar-hadir`): daftar hadir dari
  daftar nama (tempel atau CSV) dengan kolom tanggal/tanda tangan, dan jadwal
  piket yang membagi nama ke hari secara rata atau acak. Judul, logo, dan
  ukuran kertas bisa diatur, unduh PDF atau Excel.

## Hari 45f — 2026-12-06 · Persiapan tes kerja

Untuk orang yang menghadapi rekrutmen kerja, CPNS, atau BUMN. Semua soal
buatan sendiri dan diacak, skor disimpan hanya di perangkat. Jangan pernah
menampilkan "skor IQ": tanpa soal baku dan norma populasi, angka itu
menyesatkan.

- [x] **Latihan Tes Kraepelin / Pauli** (`#/kraepelin`): kolom angka acak,
  jumlahkan dua angka bersebelahan dan tulis digit terakhirnya, pindah kolom
  tiap 15–30 detik (bisa diatur), mode Kraepelin (dari bawah ke atas) dan
  Pauli (dari atas ke bawah). Input dengan papan angka besar di HP. Hasil:
  grafik jumlah per kolom, kecepatan, ketelitian (salah), keajegan (naik turun
  grafik), dan ketahanan, dengan penjelasan arti tiap aspek. Riwayat latihan
  di perangkat.
- [x] **Latihan Soal Psikotes** (`#/latihan-psikotes`): deret angka dan
  huruf, padanan/sinonim/antonim kata, analogi, silogisme, hitung cepat, dan
  pola gambar (dibuat prosedural). Soal dibangkitkan atau dari bank soal
  buatan sendiri di satu file data, diacak tiap sesi, dengan timer per
  subtes, pembahasan tiap jawaban, dan skor benar/salah serta waktu. Bukan
  skor IQ.
- [x] **Tes Kepribadian Big Five** (`#/big-five`): butir IPIP (domain
  publik; sebut sumbernya, pakai versi 50 butir) dengan terjemahan Indonesia
  kita sendiri, skala 1–5, hasil lima dimensi (keterbukaan, kehati-hatian,
  ekstraversi, keramahan, stabilitas emosi) dengan grafik dan penjelasan.
  Tulis jelas bahwa ini untuk mengenal diri, bukan diagnosis atau alat seleksi.
  Jangan memakai nama atau tipe MBTI (merek dagang).

## Hari 45g — 2026-12-07 · Tes ringan

- [x] **Tes Waktu Reaksi & Daya Ingat** (`#/tes-reaksi`): waktu reaksi
  (layar berubah warna → ketuk, rata-rata 5 kali dalam ms), ingatan angka
  (digit span), ingatan urutan kotak, dan ingatan visual. Pakai
  `performance.now()`, tulis bahwa layar dan perangkat ikut memengaruhi hasil.
  Rekor tersimpan di perangkat, hasil bisa dibagikan sebagai gambar.
- [x] **Tes Buta Warna** (`#/tes-buta-warna`): pelat titik-titik berwarna
  yang dibuat sendiri secara prosedural (bukan salinan pelat Ishihara yang
  berhak cipta), untuk merah-hijau dan biru-kuning, dengan hasil perkiraan
  di akhir. Tulis jelas bahwa layar yang belum dikalibrasi memengaruhi hasil
  dan ini bukan pengganti tes resmi untuk SIM atau kerja. Tandai `webOnly`.
- [x] **Tes Pendengaran** (`#/tes-pendengaran`): nada murni dari 125 Hz
  sampai 16 kHz per telinga kiri/kanan (Web Audio), naikkan pelan sampai
  terdengar, hasil grafik sederhana; sekalian cek headset kiri/kanan.
  Peringatan volume di awal, catatan bahwa ini bukan audiometri dan headset
  memengaruhi hasil. Tandai `webOnly` bersama Tes Buta Warna (aturan fitur
  medis Play Store).

## Hari 45h — 2026-12-08 · Tes lainnya

- [x] **Tes Kecepatan Membaca** (`#/tes-membaca`): teks bacaan Indonesia/
  Inggris buatan sendiri (beberapa tingkat), hitung kata per menit, lalu soal
  pemahaman → kecepatan efektif (WPM × % benar). Pasangan dari Tes Mengetik.
- [x] **Tes Gaya Belajar** (`#/gaya-belajar`): kuesioner visual, auditori,
  kinestetik (soal buatan sendiri; jangan menyalin VARK yang berhak cipta),
  hasil persen per gaya dengan tips belajar. Tulis bahwa gaya belajar
  bukan ukuran kemampuan dan bukti ilmiahnya terbatas.
- [x] **Tes Stres, Cemas & Depresi** (`#/dass-21`): DASS-21 (bebas dipakai;
  sebut sumbernya dan versi Indonesia yang tervalidasi), skor per skala dengan
  kategori normal sampai sangat berat. Skrining, bukan diagnosis; selalu
  tampilkan kontak bantuan (layanan kesehatan jiwa 119 ext 8 dan sejenisnya,
  cek nomornya saat dibuat) dan saran ke psikolog bila skor tinggi. Tidak ada
  yang tersimpan kecuali pengguna memilih. Tandai `webOnly`.
- [x] **Tes Pendengaran Musik** (`#/tes-nada`): mana nada yang lebih tinggi
  (selisih makin kecil sampai batas kemampuan, dalam cent), tebak interval,
  dan ulangi ritme. Pakai `src/lib/music.ts` (`pluck()`). Hasil per bagian.
- [x] **Tes Kecepatan Klik & Aim** (`#/tes-klik`): klik per detik (5/10/30
  detik), target aim yang muncul acak (waktu dan akurasi), dan tes ketuk di
  HP. Rekor di perangkat, hasil bisa dibagikan sebagai gambar.
- [x] **Tes Layar** di `#/cek-perangkat`: Cek HP/Laptop Bekas sudah punya
  dead pixel; tambahkan backlight bleed (layar hitam penuh), gradasi warna
  (banding), keseragaman abu-abu, ketajaman teks, dan uji sentuh banyak jari,
  semua layar penuh. Buat halaman varian `tes-layar` (`variantOf:
  'cek-perangkat'`) yang langsung membuka bagian layar.

## Hari 45i — 2026-12-09 · Catatan harian

Tool yang dibuka setiap hari. Data hanya di perangkat (IndexedDB, foto
ikut), dengan backup/pulihkan ke satu file, peringatan untuk mencadangkan
secara berkala (hapus data browser = data hilang), dan ekspor Excel/PDF.

- [x] **Catatan Keuangan** (`#/catatan-keuangan`): pemasukan dan pengeluaran
  dengan kategori (bisa diubah), dompet/rekening, budget bulanan per kategori
  dengan peringatan, grafik per bulan dan per kategori, cari dan filter.
  **Foto nota**: potret atau pilih foto struk → luruskan (pakai ulang
  deteksi tepi dari Scan Dokumen) → OCR dengan mesin `ocr` (Tesseract, data
  `ind`+`eng` yang sudah dibundel) → tebak nama toko (baris atas), tanggal
  (pola tanggal Indonesia), dan total (baris TOTAL/JUMLAH/GRAND TOTAL/TUNAI,
  angka format 12.500 / 12,500), opsional baris item. Hasil selalu tampil
  sebagai isian yang bisa dikoreksi sebelum disimpan, foto nota tersimpan
  bersama transaksinya. Uji dengan kumpulan struk asli (minimarket, SPBU,
  restoran, struk pudar) dan catat akurasinya.
- [x] **Buku Resep** (`#/buku-resep`): resep dengan foto, bahan (jumlah +
  satuan, diparse dari teks tempelan), dan langkah. Skala porsi otomatis
  (pecahan dan satuan dirapikan), mode masak: layar tetap menyala (Wake
  Lock), satu langkah per layar, timer per langkah yang dideteksi dari teks
  ("rebus 10 menit"). Daftar belanja dari beberapa resep sekaligus,
  digabung per bahan, bisa dibagikan ke WA. Bagikan resep sebagai gambar/PDF.
- [x] **Catatan Utang Piutang** (`#/utang-piutang`): per orang: dipinjam,
  dicicil, sisa, jatuh tempo; ringkasan total piutang dan utang; tombol tagih
  lewat link WA (`link-wa`) dengan beberapa templat pesan sopan; riwayat
  pembayaran dan bukti foto.
- [x] **Kas RT, Kas Kelas & Arisan** (`#/kas`): anggota, iuran per periode
  (centang yang sudah bayar), pemasukan/pengeluaran kas, saldo, laporan bulan
  siap dibagikan ke grup WA (teks rapi dan gambar/PDF). Mode arisan: kocok
  pemenang dari yang belum dapat (pakai ulang `undian`), riwayat putaran.
- [x] **Pelacak Kebiasaan & Target Khatam** (`#/kebiasaan`): kebiasaan
  harian/mingguan dengan centang, streak, dan kalender panas; pengingat lewat
  notifikasi bila diizinkan. Rencana khatam Al-Qur'an: dari halaman/juz
  sekarang dan tanggal target → halaman per hari atau per salat, catat
  bacaan, sisa, dan perkiraan khatam. Preset Ramadan (khatam 1/2/3 kali).

## Hari 45j — 2026-12-10 · Ucapan & hitung mundur

- [ ] **Hitung Mundur Acara** (`#/hitung-mundur`): acara dengan tanggal dan
  jam (nikah, ulang tahun, lebaran/Ramadan dari kalender `hijriah`, tahun
  baru), tampilan hari-jam-menit-detik layar penuh, beberapa acara tersimpan
  di perangkat, bagikan sebagai gambar atau link (data acara di parameter
  URL, tanpa server).
- [ ] **Kartu Ucapan & Undangan Digital** (`#/kartu-ucapan`): templat buatan
  sendiri untuk ulang tahun, nikah, lebaran, Natal, tahun baru, dan
  undangan acara (nama, tanggal, tempat, peta sebagai teks/link, foto
  sendiri). Unduh gambar ukuran story/feed atau PDF, plus teks siap tempel ke
  WA. Font dari situs sendiri, tanpa aset berhak cipta.

## Hari 45k — 2026-12-11 · Musik: DJ, beat & karaoke

Web Audio dan DSP sendiri seperti tool musik lain (`src/lib/music.ts`);
lagu dari file pengguna, tanpa sampel atau lagu berhak cipta bawaan.

- [x] **DJ Mixer** (`#/dj-mixer`): dua deck (buka file, waveform berjalan,
  play/cue, pitch/tempo ±8–50% dengan pengunci nada pakai `TimeStretch`),
  crossfader, EQ tiga band dan filter per deck, sync BPM dan beatgrid dari
  analisis `bpm-key` (di worker), loop 1/2/4/8 ketukan, hot cue, efek (echo,
  flanger, reverb), dan rekam hasil mix ke MP3/WAV. Tampilan lanskap layar
  penuh lewat `Stage`; kontrol sentuh di HP.
- [x] **Beat Maker / Launchpad** (`#/beat-maker`): grid 4×4/8×8 pad yang
  memutar loop dan one-shot sinkron ke tempo, sampel dibuat sendiri
  (sintesis drum dari `drums/sound.ts`, bass dan synth sederhana) atau
  direkam/dibuka pengguna; mode rekam pola, simpan proyek di perangkat, ekspor
  MP3/WAV. Layar penuh lewat `Stage`.
- [x] **Karaoke** (`#/karaoke`): buka lagu → hapus vokal dengan mesin
  `vocal-remover` (opsional, WebGPU), ubah nada (dari Ubah Nada Lagu), lirik
  `.lrc` berjalan (buka file atau tempel lalu ketuk untuk menandai waktu),
  rekam suara dari mikrofon di atas musik dengan kompensasi latensi, unduh
  hasil campuran. Tanpa lirik bawaan (berhak cipta).

## Hari 45l — 2026-12-12 · Musik: alat musik

- [x] **Angklung & Gamelan** (`#/angklung`, `#/gamelan`): angklung satu
  tombol per nada (diatonis/kromatis, getar berulang selama ditahan, mode
  kelas: tiap HP memegang satu nada dan dipandu nomor/warna), dan gamelan
  (saron, bonang, gong, kendang) laras slendro dan pelog dengan notasi angka.
  Suara sintesis modal sendiri; sebut sumber frekuensi laras yang dipakai.
  Lagu latihan dari lagu daerah/domain publik.
- [x] **Kalimba** (`#/kalimba`): 17 bilah (C mayor, bisa disetel ulang),
  suara modal yang ditalakan sendiri, tampilan bilah seperti aslinya, notasi
  angka dan lagu latihan domain publik, rekam ke MP3. Layar penuh lewat
  `Stage`.
- [x] **Biola, Suling & Ukulele** (`#/biola`): ukulele dengan `pluck()`
  (kunci dan strum seperti Gitar), suling dan biola dengan sintesis (waveguide
  atau aditif dengan vibrato dan envelope gesek). Tulis jujur bahwa suara
  biola sintesis untuk latihan nada; kalau suatu saat ada sampel rekaman
  sendiri yang bebas lisensi, ganti. Papan jari biola menampilkan posisi
  nada.

## Hari 45m — 2026-12-13 · Musik: vokal, notasi & visual

- [x] **Latihan Vokal** (`#/latihan-vokal`): nyanyi ke mikrofon → grafik
  nada suara berjalan dibanding nada target (tangga nada, interval, atau
  melodi notasi angka), skor ketepatan dalam cent; tes jangkauan suara
  (nada terendah–tertinggi → sopran/alto/tenor/bariton/bass). Pakai ulang
  deteksi nada dari `guitar-tuner/pitch.ts`.
- [x] **Notasi Angka ⇄ Not Balok** (`#/not-angka`): tulis not angka (1–7,
  titik oktaf, garis nilai, tanda kres/mol, birama, do = C…B) → diputar
  dengan suara piano, ditampilkan sebagai not balok (renderer SVG sendiri,
  tanpa library GPL), transpos, dan cetak/PDF rapi ala buku lagu. Juga arah
  sebaliknya untuk melodi sederhana. Lagu contoh domain publik.
- [x] **Visualizer Audio ke Video** (`#/audio-visualizer`): lagu/podcast +
  cover → video MP4 dengan waveform, batang spektrum, atau lingkaran bergerak,
  judul dan nama artis, ukuran 9:16/1:1/16:9. Dirender per frame di canvas
  dan di-encode lewat `src/lib/media.ts` (WebCodecs), audio ikut di-mux.
- [x] **Loop Station** (`#/loop-station`): 4 track rekam lapis demi lapis
  yang berputar sinkron (panjang loop dari rekaman pertama atau jumlah
  ketukan + metronom), overdub, undo, mute, volume per track, kompensasi
  latensi rekam, ekspor MP3/WAV.
- [x] **Soundboard** (`#/soundboard`): tombol efek suara dari rekaman atau
  file sendiri (plus beberapa bunyi sintesis bawaan: bel, tepuk, drumroll,
  buzzer benar/salah), warna dan nama per tombol, mode tahan/sekali/loop,
  pintasan keyboard, layar penuh. Tersimpan di perangkat.
- [x] **Spektrum & Generator Nada** (`#/spektrum`): spektrum frekuensi dan
  spektrogram live dari mikrofon (atau file), nada dominan; generator nada
  sinus/kotak/gergaji, sapuan frekuensi, white/pink noise, dan tes kiri/kanan
  dan fase untuk speaker. Peringatan volume.

## Hari 45n — 2026-12-14 · Kategori baru: Hiburan & Permainan

Buat kategori `fun` (Hiburan & Permainan / Fun & Games) di `CATEGORIES` dan
`CATEGORIES_EN`, lalu pindahkan ke sana tool yang memang hiburan (Panggilan
Palsu, Weton, dan yang serupa; cek dulu dampaknya ke URL kategori dan
`POPULAR`). Semua game dimainkan beramai-ramai di satu perangkat, mekanik
umum dengan konten (kartu, kata, peran) yang kita tulis sendiri dalam
ID/EN di satu file data per game, tanpa nama atau aset dari game tertentu.

- [ ] **Jujur atau Tantangan** (`#/truth-or-dare`): kartu pertanyaan dan
  tantangan per level (keluarga, teman, pasangan, kantor; semuanya sopan
  secara bawaan), giliran pemain dengan nama, lewati, dan kartu buatan
  sendiri tersimpan di perangkat.
- [ ] **Tebak Kata di Dahi** (`#/tebak-kata`): HP di dahi, miringkan ke bawah
  = benar, ke atas = lewati (sensor orientasi; di iPhone minta izin), timer
  60/90 detik, bunyi dan getar, kategori kata Indonesia (makanan, daerah,
  hewan, profesi, film/lagu lokal yang umum) plus daftar kata sendiri,
  rekap skor per ronde. Layar penuh lanskap lewat `Stage`, Wake Lock.
- [ ] **Pembagi Peran Werewolf / Mafia** (`#/bagi-peran`): jumlah pemain dan
  peran (serigala, warga, peramal, dokter, dan peran tambahan), HP diedarkan
  dan tiap orang membuka perannya diam-diam lalu menutupnya, panduan narator
  per malam/siang dengan timer diskusi, dan suara narator opsional lewat
  Teks ke Suara.
- [ ] **Dadu, Koin & "Siapa yang Bayar?"** (`#/dadu`): 1–6 dadu (d4–d20),
  lempar koin, batu-gunting-kertas lawan HP, dan roda/jari "siapa yang bayar"
  (semua jari di layar, satu terpilih). Acak dari `crypto.getRandomValues`.
  Roda berbagi komponen dengan Roda Putar di `#/undian`.
- [ ] **Kuis Buatan Sendiri** (`#/kuis`): tulis soal pilihan ganda/benar-
  salah/isian (atau impor dari Excel/CSV), tampil di layar besar dengan timer,
  skor per tim, papan peringkat, dan suara; mode presentasi dengan `Stage`.
  Bagikan kuis sebagai file. Tanpa server, jadi semua peserta menjawab
  lewat tim/pembawa acara, bukan HP masing-masing.
- [ ] **Bingo & Teka-Teki** (`#/bingo`, `#/teka-teki`): kartu bingo (angka
  1–75 atau kata/gambar sendiri) sebanyak yang diminta, siap cetak, plus
  pemanggil bingo; sudoku (tingkat kesulitan, dengan solusi), teka-teki
  silang dari daftar kata + petunjuk sendiri, dan cari kata. Semua dibangkitkan
  sendiri, unduh PDF.

## Hari 45o — 2026-12-15 · Hiburan: kamera, suara & papan

- [ ] **Photobooth** (`#/photobooth`): kamera depan/belakang, hitung mundur
  dengan kilat layar, 1/3/4 jepretan disusun jadi strip atau grid dengan
  bingkai, warna, teks acara, tanggal, dan stiker buatan sendiri; filter dari
  Edit Foto & Preset; unduh atau cetak 4R/2R, mode kios layar penuh untuk
  acara (kembali otomatis ke awal).
- [ ] **Pengubah Suara** (`#/pengubah-suara`): rekam atau buka audio/video →
  robot, chipmunk, raksasa, gema, radio/telepon, gua, terbalik; pratinjau
  langsung, simpan MP3/WAV atau ganti audio video. Pakai ulang `TimeStretch`/
  `Resample` dari Ubah Kecepatan dan node Web Audio.
- [ ] **Permainan Tradisional & Papan** (`#/permainan-papan`): congklak
  (aturan umum Indonesia, animasi biji), ular tangga (papan buatan sendiri),
  catur (aturan lengkap: rokade, en passant, promosi, skak mat/remis), dam,
  dan tic-tac-toe; dua pemain di satu perangkat, lawan komputer sederhana
  bila mudah. Gambar papan dan bidak sendiri.
- [ ] **Kartu Memori** (`#/kartu-memori`): cocokkan pasangan, ukuran 4×3
  sampai 6×6, gambar ikon bawaan atau foto sendiri, satu atau dua pemain,
  waktu dan jumlah langkah, rekor di perangkat.

## Hari 45p — 2026-12-16 · Developer: jaringan & kode

- [ ] **JWT Decoder** (halaman varian `jwt-decoder` dari `encode-decode`,
  yang sudah bisa membaca JWT): tambahkan status kedaluwarsa (`exp`, `nbf`,
  `iat` dalam waktu lokal dan "x menit lagi"), sorot klaim umum, dan verifikasi
  tanda tangan HS256/RS256/ES256 dengan secret/kunci publik (Web Crypto).
- [ ] **Basis Bilangan & Subnet IP** (`#/basis-bilangan`, `#/subnet`):
  bin/oct/dec/hex (dan basis 2–36, BigInt, bilangan negatif two's complement
  8–64 bit); kalkulator IPv4 CIDR (netmask, wildcard, network, broadcast,
  range host, jumlah host, bagi subnet) dan IPv6 dasar.
- [ ] **JSON ke Tipe Kode** (`#/json-to-types`): JSON → TypeScript
  interface/type, Zod, Go struct (tag json), Python dataclass/Pydantic,
  Kotlin data class, C#; nama tipe dari kunci, gabung tipe array, opsi
  opsional/nullable.
- [ ] **cURL ⇄ Kode & Parser URL** (`#/curl`, `#/url-parser`): perintah
  cURL → fetch, axios, Python requests, Go, PHP (parser argumen sendiri), dan
  sebaliknya; URL dipecah jadi protokol/host/path/query (tabel query bisa
  diedit, encode/decode) lalu disusun ulang.
- [ ] **Bcrypt** di `#/hash`: buat hash bcrypt (cost 4–14) dan cek password
  terhadap hash, pakai `bcryptjs` (MIT) di worker. Kekuatan password sudah
  ada di Generator Password.
- [ ] **chmod & HTTP Status** (`#/chmod`, `#/http-status`): kalkulator izin
  Unix (centang ⇄ 755 ⇄ rwxr-xr-x, plus setuid/setgid/sticky dan perintah
  siap salin); referensi kode status HTTP ID/EN dengan penjelasan, contoh
  kasus, dan pencarian.

## Hari 45q — 2026-12-17 · Developer: web & desain

- [ ] **Generator CSS** (`#/css-generator`): gradient (linear/radial/
  conic, banyak titik warna), box-shadow berlapis, border-radius (termasuk
  bentuk blob), glassmorphism, dan palet warna (harmoni, shade/tint, cek
  kontras dengan `kontras-warna`), pratinjau langsung, salin CSS/Tailwind.
- [ ] **Optimasi SVG** (`#/optimize-svg`): SVGO (MIT) di browser, preset
  aman/agresif, pratinjau sebelum/sesudah, ukuran dengan `SizeResult`,
  banyak file sekaligus, salin sebagai data URI atau komponen JSX.
- [ ] **Meta Tag & Pratinjau Link** (`#/meta-tag`): isi judul, deskripsi,
  gambar, URL → pratinjau hasil Google, WhatsApp, X, Facebook, LinkedIn,
  Telegram (digambar sendiri, tanpa aset merek), peringatan panjang teks dan
  ukuran gambar, salin tag HTML (title, description, OG, Twitter card,
  canonical); generator robots.txt dan sitemap.xml dari daftar URL.
- [ ] **Playground HTML/CSS/JS** (`#/playground`): tiga panel editor
  (CodeMirror 6, MIT, dimuat dinamis) dengan pratinjau langsung di iframe
  `sandbox` (tanpa akses ke halaman toowl), konsol tertangkap, beberapa
  proyek tersimpan di perangkat, unduh ZIP atau satu file HTML. Tanpa
  memuat library dari CDN secara bawaan.

## Hari 45r — 2026-12-18 · Fotografer & desainer

- [ ] **Satu Gambar ke Semua Ukuran Sosmed** (`#/ukuran-sosmed`): satu
  gambar → IG feed 1:1 dan 4:5, story/reels 9:16, TikTok, thumbnail YouTube,
  sampul Facebook, banner LinkedIn dan X, foto profil; tiap ukuran bisa
  digeser titik fokusnya (crop) atau diberi latar blur/warna (tanpa crop),
  centang yang diperlukan, unduh ZIP. Daftar ukuran dan tanggal ceknya di
  satu file data.
- [ ] **Palet Warna dari Foto** (`#/palet-warna`): 5–8 warna dominan
  (kuantisasi median cut/k-means sendiri, di worker untuk foto besar), nama
  HEX/RGB/OKLCH, urutkan dan kunci warna, ekspor CSS variables, Tailwind,
  ASE, JSON, dan gambar kartu palet untuk dibagikan. Tautkan ke Color Picker
  dan Cek Kontras.
- [ ] **Mesh Gradient & Pola** (`#/mesh-gradient`): mesh gradient dengan
  titik warna yang bisa digeser, noise/grain, dan pola titik, garis, kotak,
  gelombang, geometris; acak dengan satu tombol, ukuran wallpaper HP/desktop
  atau bebas, ekspor PNG, SVG (untuk pola), dan CSS bila memungkinkan.
- [ ] **Slider Sebelum/Sesudah** (`#/sebelum-sesudah`): dua foto (ukuran
  disamakan) → video MP4 atau GIF dengan garis geser otomatis (kiri-kanan
  atau atas-bawah, kecepatan dan label "Before/After" bisa diatur), juga
  gambar berdampingan. Encode lewat `src/lib/media.ts`; GIF lewat gifenc.
- [ ] **Galeri Proofing untuk Klien** (`#/proofing`): banyak foto →
  contact sheet PDF (kolom dan ukuran kertas bisa diatur) dengan nomor atau
  nama file di bawah tiap foto, watermark (pakai ulang `watermark-foto`),
  kop studio dan logo, resolusi diturunkan supaya tidak bisa dicetak besar.
  Juga ZIP foto kecil berwatermark dan daftar nomor untuk dicentang klien.

## Hari 45s — 2026-12-19 · Sosmed: video

- [ ] **Caption Otomatis ke Video** (`#/caption-video`): transkrip dengan
  mesin `transkrip` (Whisper base, stempel waktu per kata dari token waktu
  atau perataan sederhana) → sunting teks dan waktu → gaya caption (kata per
  kata disorot, 1–3 kata per layar, font, warna, outline, posisi aman) →
  dibakar ke video lewat canvas + `src/lib/media.ts`. Juga ekspor SRT. Tulis
  jujur soal lama proses di HP dan akurasi bahasa Indonesia; teks selalu bisa
  dikoreksi sebelum dirender.
- [ ] **Video ke 9:16** (`#/video-vertikal`): landscape/persegi → 9:16 (juga
  1:1, 4:5) dengan latar blur, warna, atau crop yang titik fokusnya bisa
  digeser; overlay "safe zone" Reels/TikTok/Shorts (digambar sendiri, ukuran
  di satu file data dengan tanggal cek) saat pratinjau. Variasi halaman:
  `video-ke-reels`, `video-ke-tiktok`.
- [ ] **Hapus Jeda Diam** (`#/hapus-jeda`): deteksi bagian hening dari
  `audioPeaks`/RMS (ambang dan durasi minimum bisa diatur, sisakan jeda
  kecil), tampilkan di timeline yang bisa dikoreksi, lalu potong dan gabung
  ulang video/audio. Tampilkan durasi sebelum/sesudah.

## Hari 45t — 2026-12-20 · Sosmed: gambar

- [ ] **Carousel Maker** (`#/carousel-maker`): tulis judul dan poin (satu
  blok per slide, atau tempel teks lalu dipecah otomatis) → slide 1:1/4:5
  dengan templat buatan sendiri, nomor slide, penanda geser, foto profil dan
  nama akun, warna merek; unduh PNG per slide (ZIP) atau PDF untuk LinkedIn.
- [ ] **Foto Profil Maker** (`#/foto-profil`): hapus latar (mesin
  `remove-background`), latar warna/gradient/pola, cincin warna atau gradient
  di sekeliling, bayangan, zoom dan posisi wajah, pratinjau bulat di beberapa
  ukuran, unduh PNG persegi.
- [ ] **Kartu Kutipan** (`#/kartu-kutipan`): teks → gambar story/feed dengan
  templat tipografi, latar warna, gradient, atau foto sendiri, nama penulis
  dan akun. Hanya gaya milik sendiri: jangan meniru tampilan postingan
  platform (tweet/chat palsu).
- [ ] **Thumbnail YouTube Maker** (`#/thumbnail-youtube`): 1280×720, foto
  (dengan hapus latar dan garis tepi), teks tebal ber-outline, panah,
  lingkaran, emoji; cek keterbacaan di ukuran kecil dan area yang tertutup
  durasi; unduh JPG di bawah 2 MB.

## Hari 45u — 2026-12-21 · Sosmed: alat kreator

- [ ] **Halaman Bio Link** (`#/bio-link`): nama, foto, bio, daftar tautan,
  ikon sosial, tema → halaman yang datanya ada di bagian `#` alamatnya
  (dikompres), jadi bisa dibagikan tanpa server; penampilnya halaman ringan
  di `/l/`. Karena alamatnya panjang, sediakan juga unduh satu file HTML untuk
  di-host sendiri dan QR. Foto diperkecil agar muat.
- [ ] **Engagement Rate & Rate Card** (`#/engagement-rate`): followers,
  like, komentar, share, simpan, tayangan (diisi sendiri) → ER per metode
  (per followers / per jangkauan), kategori nano–mega, dan perkiraan tarif
  endorse sebagai rentang dengan rumus yang dijelaskan. Tulis jelas bahwa
  tarif hanya patokan kasar.
- [ ] **Kalender Konten** (`#/kalender-konten`): rencana posting mingguan/
  bulanan per platform, status (ide, produksi, terjadwal, tayang), caption
  dan hashtag, seret antar tanggal; tersimpan di perangkat, ekspor Excel/PDF
  dan backup file.
- [ ] **Pemilih Pemenang Giveaway** (halaman varian dari `#/undian`): tempel
  daftar komentar/username, saring duplikat dan syarat (kata kunci, jumlah
  mention), undi beberapa pemenang plus cadangan dengan animasi yang bisa
  direkam, dan bukti (daftar peserta + waktu + hash) untuk transparansi.
- [ ] **Penghitung Karakter & Perapi Caption** (`#/caption`): hitung
  karakter dengan batas per platform (X, IG, TikTok, YouTube, LinkedIn,
  Threads; di satu file data), baris kosong yang bertahan di IG, set hashtag
  tersimpan di perangkat, dan tautan ke Tulisan Keren.

## Hari 45v — 2026-12-22 · Kantor: dokumen massal

Data dari Excel/CSV dibaca dengan `merge-excel/io.ts` (`readFile`); kolom
dipetakan ke isian templat; hasil banyak file diunduh sebagai ZIP atau satu
PDF gabungan.

- [ ] **Sertifikat & Surat Massal** (`#/mail-merge`): desain sertifikat
  (gambar/PDF latar sendiri atau templat buatan sendiri) dengan kotak teks
  yang ditaruh di posisinya (nama, peran, nomor, tanggal, QR verifikasi
  opsional berisi teks) + daftar dari Excel → satu PDF per baris. Mode surat:
  templat teks/DOCX dengan `{{kolom}}`. Pratinjau per baris, nama file dari
  kolom, font disematkan (pdf-lib). Halaman varian `sertifikat-massal`.
- [ ] **Slip Gaji Massal** (`#/slip-gaji`): Excel gaji (templat bisa
  diunduh) → slip PDF per karyawan dengan logo dan data perusahaan,
  pendapatan dan potongan (BPJS, PPh 21 dihitung dengan `gaji-bersih/
  payroll.ts` atau diisi dari Excel), terbilang, dan tanda tangan; ZIP atau
  satu PDF. Opsi kata sandi per slip (qpdf) dari kolom, mis. tanggal lahir.
- [ ] **ID Card & Kartu Nama Massal** (`#/id-card`): templat depan/belakang
  (CR80 dan kartu nama 9×5,5 cm), foto dicocokkan dari nama file di kolom,
  QR/barcode dari kolom (pakai `qr`/`barcode`), disusun di A4 dengan garis
  potong, atau satu kartu per halaman untuk percetakan.

## Hari 45w — 2026-12-23 · Kantor: data & dokumen

- [ ] **Bersihkan & Olah Data Excel** (`#/olah-excel`): hapus duplikat
  (per kolom pilihan), rapikan spasi dan huruf besar/kecil, format nomor HP
  (08… ⇄ +62…), NIK/angka panjang tetap teks, pecah/gabung kolom, isi sel
  kosong, saring baris, dan "VLOOKUP tanpa rumus": gabung dua tabel dari
  kolom kunci (kiri/dalam, laporan baris yang tidak cocok). Tiap langkah
  berpratinjau dan bisa dibatalkan; unduh XLSX/CSV.
- [ ] **Bandingkan Dokumen** (`#/bandingkan-dokumen`): dua versi DOCX, PDF,
  atau teks → perbedaan disorot berdampingan atau menyatu (per kata, per
  paragraf), ringkasan jumlah perubahan, ekspor laporan PDF. Teks PDF dari
  `src/lib/pdf-text.ts`, DOCX lewat pembaca `doc-to-pdf`; algoritme diff dari
  Bandingkan Teks. PDF hasil scan diarahkan ke OCR dulu.
- [ ] **Cap PDF** (`#/cap-pdf`): stempel teks (LUNAS, RAHASIA, COPY, DRAFT,
  DISETUJUI + tanggal/nama) dengan bingkai, warna, kemiringan; stempel gambar
  milik sendiri; penomoran dokumen berurutan (awalan + nomor per halaman
  atau per file). Lewat `src/lib/pdf-doc.ts`. Tidak menyediakan templat cap
  instansi atau meterai.
- [ ] **Form Reimburse & Perjalanan Dinas** (`#/reimburse`): daftar biaya
  (tanggal, kategori, keterangan, jumlah) dengan foto nota dan OCR dari
  Catatan Keuangan, uang harian dan transport perjalanan dinas, → satu PDF
  rekap + lampiran nota, kolom tanda tangan pemohon/atasan/keuangan.

## Hari 45x — 2026-12-24 · Kantor: rapat & perencanaan

- [ ] **Notulen Rapat** (`#/notulen`): templat (judul, waktu, tempat,
  peserta, agenda, pembahasan, keputusan, tindak lanjut dengan PIC dan
  tenggat) → PDF/DOCX; rekam rapat dan transkrip lewat `transkrip` sebagai
  bahan (ditaruh di samping untuk disalin; tanpa ringkasan otomatis). Daftar
  tindak lanjut bisa disalin ke WA.
- [ ] **Jadwal Shift Karyawan** (`#/jadwal-shift`): karyawan, jenis shift
  dan kebutuhan per hari, aturan (libur per minggu, tidak malam lalu pagi,
  permintaan libur) → jadwal bulanan yang dibagi rata (pemecah sederhana
  dengan perbaikan lokal), bisa disunting manual dengan peringatan pelanggaran
  aturan, rekap jam per orang, cetak dan ekspor Excel.
- [ ] **Bagan Organisasi & Flowchart** (`#/bagan`): bagan organisasi dari
  teks berindentasi atau Excel (nama, jabatan, atasan) dengan tata letak
  pohon otomatis dan foto opsional; flowchart sederhana dari teks (langkah,
  keputusan ya/tidak) dengan tata letak otomatis. Ekspor PNG/SVG/PDF.
  Tata letak ditulis sendiri atau pakai library MIT (dagre).
- [ ] **Gantt Chart** (`#/gantt`): tugas dengan mulai, durasi/selesai,
  penanggung jawab, progres, ketergantungan, dan milestone → diagram Gantt
  (skala hari/minggu/bulan, hari libur dari `holidays.json` dilewati), seret
  untuk menggeser, impor/ekspor Excel, ekspor PNG/PDF.
- [ ] **Zona Waktu & Jadwal Rapat** (`#/zona-waktu`): beberapa kota
  berdampingan (basis data `Intl`, tanpa library zona waktu), geser jam untuk
  mencari waktu yang masuk jam kerja semua pihak, salin undangan teks dan
  file `.ics`; WIB/WITA/WIT cepat. Timer agenda rapat (per mata acara, layar
  penuh, bunyi saat habis).

## Hari 45y — 2026-12-25 · Tool dasar: waktu & layar

- [ ] **Kalender** (`#/kalender`, satu tool dengan Kalender Siap Cetak):
  kalender bulan/tahun interaktif dengan libur nasional dan cuti bersama
  (`holidays.json`), tanggal Hijriah dan pasaran Jawa, nomor minggu, catatan
  dan acara per tanggal (di perangkat, impor/ekspor `.ics`), lompat ke
  tanggal, lalu tombol cetak/PDF dari tampilan yang sama.
- [ ] **Jam, Alarm & Jam Dunia** (`#/jam`): jam layar penuh (digital/analog,
  detik, tanggal, Wake Lock, tema redup untuk malam), alarm dan pengingat
  selama tab terbuka (bunyi + notifikasi bila diizinkan; tulis jelas batasnya
  kalau tab ditutup atau HP tidur), dan jam beberapa kota. Satu keluarga
  dengan Stopwatch & Timer dan Pomodoro.
- [ ] **To-Do List & Pengingat** (`#/todo`): tugas dengan tenggat,
  prioritas, daftar/tag, subtugas, berulang; tampilan hari ini/minggu ini;
  tersimpan di perangkat, backup file, ekspor teks untuk WA. Pengingat dengan
  batas yang sama seperti alarm.
- [ ] **Penghitung** (halaman varian `penghitung` dari `tasbih`): beberapa
  hitungan bernama sekaligus (+/−, langkah, batas, reset), ketuk di mana saja,
  getar, riwayat; untuk hitung orang, stok, atau skor.
- [ ] **Penggaris Layar & Busur** (`#/penggaris`): penggaris cm/inci yang
  dikalibrasi sekali dengan kartu ATM (85,6 mm) atau uang kertas, busur
  derajat, dan pengukur sudut dari kamera. Kalibrasi tersimpan per perangkat.
- [ ] **Senter & Lampu Layar** (`#/senter`): senter (modul torch yang sama
  dengan SOS), layar penuh warna terang dengan suhu warna dan kecerahan
  (ring light selfie/video call), strobo dengan peringatan fotosensitif, dan
  lampu baca redup. Wake Lock.

## Hari 45z — 2026-12-26 · Tool dasar: suara, kamera & teks

- [ ] **Volume Booster & Equalizer** (`#/volume-booster`): keraskan atau
  kecilkan suara file audio/video (dB, dengan limiter supaya tidak pecah),
  normalisasi ke −14/−16 LUFS (pengukur loudness sendiri), bass boost dan EQ
  10 band dengan pratinjau langsung, lalu simpan (video: gambar disalin,
  audio di-encode ulang; `ensureAudioEncoder`). Tulis jelas bahwa volume HP
  sendiri tidak bisa diatur dari browser.
- [ ] **Kamera & Cermin** (`#/kamera`): foto dan video dari webcam/kamera HP
  (pilih kamera dan resolusi), mode cermin, timer, grid, foto beruntun, filter
  ringan; hasil langsung ke Edit Foto atau Potong Video. Halaman varian
  `cermin` dan `tes-webcam`.
- [ ] **Kaca Pembesar** (`#/kaca-pembesar`): kamera belakang dengan zoom
  (zoom optik lewat `MediaStreamTrack` bila ada, lalu digital), senter,
  bekukan gambar, kontras tinggi/negatif untuk membaca, dan simpan foto.
- [ ] **Pemutar Musik & Video** (`#/pemutar`): buka file atau folder lokal,
  playlist, acak/ulang, kecepatan tanpa mengubah nada, loop A–B, subtitle
  SRT/VTT, picture-in-picture, Media Session (kontrol dari layar kunci);
  format yang tidak bisa diputar browser diarahkan ke Ubah Format Video/
  Audio.
- [ ] **Angka & Pilihan Acak** (`#/acak`): angka acak (rentang, banyak
  angka, tanpa ulang), ya/tidak, pilih dari daftar, acak urutan; dari
  `crypto.getRandomValues`. Berbagi komponen dengan Undian dan Dadu.
- [ ] **Papan Klip** (`#/papan-klip`): potongan teks tersimpan (alamat,
  rekening, templat balasan) dengan label dan grup, salin sekali ketuk, isian
  `{{nama}}` yang ditanya saat menyalin; di perangkat, backup file. Ingatkan
  untuk tidak menyimpan kata sandi di sini (arahkan ke Brankas).

## Hari 45aa — 2026-12-27 · Hiburan: anak & keluarga

Masuk kategori Hiburan & Permainan. Semua gambar, soal, dan data buatan
sendiri atau domain publik; tanpa iklan dan tanpa tautan keluar di layar
bermain anak.

- [ ] **Buku Mewarnai** (`#/mewarnai`): gambar garis SVG buatan sendiri
  (hewan, kendaraan, buah, huruf, angka, motif batik sederhana), isi warna
  dengan ketukan (flood fill per bidang) atau kuas, palet besar, batalkan,
  simpan PNG dan cetak halaman kosongnya. Bisa juga dari foto sendiri yang
  dijadikan garis (deteksi tepi).
- [ ] **Puzzle dari Foto Sendiri** (`#/puzzle-foto`): foto → jigsaw (bentuk
  potongan dibangkitkan sendiri, 3×3–8×8, seret dan menempel) atau puzzle
  geser; gambar contoh bawaan buatan sendiri, timer, dan jumlah langkah.
- [ ] **Hitung Cepat & Belajar Baca** (`#/hitung-cepat`): latihan + − × ÷
  per tingkat dengan waktu dan bintang, tabel perkalian; kenal huruf, angka,
  dan suku kata dengan suara (Teks ke Suara) untuk TK/SD awal. Rekor di
  perangkat.
- [ ] **Kuis Indonesia** (`#/kuis-indonesia`): tebak provinsi dari peta
  (peta digambar dari data batas wilayah berlisensi terbuka; sebut sumbernya),
  ibu kota, bendera negara (SVG domain publik), pahlawan nasional, dan lagu
  daerah (judul ⇄ asal). Data di satu file dengan sumber; mode belajar dan
  mode kuis berwaktu.

## Hari 45ab — 2026-12-28 · Hiburan: kreatif & klasik

- [ ] **Pixel Art Maker** (`#/pixel-art`): kanvas 8×8–128×128, pensil,
  penghapus, ember, garis, cermin, palet (bawaan dan sendiri), lapisan
  sederhana dan frame animasi; ekspor PNG diperbesar tanpa blur dan GIF
  (gifenc).
- [ ] **Avatar Maker** (`#/avatar`): wajah kartun dari bagian SVG buatan
  sendiri (bentuk wajah, kulit, rambut, mata, alis, mulut, kacamata, hijab,
  peci, baju, latar), acak dengan satu tombol, unduh PNG/SVG persegi atau
  bulat.
- [ ] **Generator Nama** (`#/generator-nama`): nama bayi dengan arti dan
  asal bahasa (data disusun sendiri di satu file, saring huruf awal/jumlah
  suku kata/asal), rangkai dua–tiga kata; nama tim/grup, username, dan nama
  usaha dari kata kunci dan pola. Simpan favorit.
- [ ] **Solitaire, Ranjau & Ular** (`#/game-klasik`): Klondike solitaire,
  ranjau (ukuran dan jumlah ranjau, ketukan pertama aman), dan ular; kartu,
  papan, dan suara buatan sendiri, kontrol sentuh, rekor di perangkat.
- [ ] **Susun Kata & Anagram** (`#/susun-kata`): huruf acak → sebanyak
  mungkin kata bahasa Indonesia; daftar kata dari sumber berlisensi terbuka
  (cek lisensi, sebut sumber) yang disaring dari kata kasar; mode berwaktu
  dan pemecah anagram.
- [ ] **Kartu Remi Virtual & Putar Botol** (`#/kartu-remi`): kocok dan bagi
  kartu ke N pemain (tiap pemain melihat tangannya bergantian), tarik kartu
  acak, dek dengan/ tanpa joker; botol putar dengan nama pemain. Kartu
  digambar sendiri.

## Hari 45ac — 2026-12-29 · Harian: ibadah & belajar

- [ ] **Al-Qur'an & Dzikir Harian** (`#/quran`, `#/dzikir`): mushaf offline
  (teks Arab Uthmani dari sumber yang lisensinya membolehkan, mis. Tanzil:
  patuhi syarat atribusi dan larangan mengubah teks; font Arab berlisensi OFL
  dari situs sendiri), per surah/juz/halaman, penanda terakhir baca dan
  bookmark, cari surah/ayat, terhubung ke Target Khatam. Terjemahan hanya
  bila lisensinya jelas membolehkan (cek dulu terjemahan Kemenag; kalau tidak
  jelas, rilis tanpa terjemahan). Dzikir pagi/petang dan doa harian dengan
  penghitung (mesin `tasbih`), sumber tiap bacaan disebut. Teks dimuat per
  bagian, tidak sekaligus.
- [x] **Jadwal Imsakiyah Siap Cetak** (`#/imsakiyah`, 2026-12-06; belum: logo dan pilihan desain): jadwal Ramadan
  sebulan per kota (mesin `jadwal-sholat`, metode Kemenag, imsak = subuh −
  10 menit), tanggal awal Ramadan bisa digeser (pemerintah/Muhammadiyah),
  logo dan nama masjid/usaha, beberapa desain; unduh PDF A4 dan gambar untuk
  WA/IG. Harus rilis paling lambat akhir Januari 2027 (Ramadan sekitar
  pertengahan Februari 2027).
- [ ] **Flashcard Hafalan** (`#/flashcard`): dek kartu tanya–jawab (teks,
  gambar), pengulangan berjarak (algoritme SM-2 sederhana), impor/ekspor
  Excel/CSV, mode balik kartu dan pilihan ganda, statistik harian dan streak;
  di perangkat dengan backup file. Dek contoh buatan sendiri (kosakata
  Inggris dasar, tabel perkalian).
- [ ] **Jadwal Pelajaran & Kuliah** (`#/jadwal-pelajaran`): jadwal mingguan
  berwarna (mata pelajaran, jam, ruang, guru/dosen), beberapa tema, ekspor
  gambar ukuran wallpaper HP dan PDF cetak, tersimpan di perangkat.

## Hari 45ad — 2026-12-30 · Harian: catatan pribadi

- [ ] **Jurnal Harian Terkunci** (`#/jurnal`): catatan per tanggal dengan
  mood, foto, dan tag; terenkripsi dengan kata sandi lewat mesin `brankas`
  (tanpa kata sandi = data tidak bisa dipulihkan, tulis jelas); kalender dan
  "hari ini tahun lalu", ekspor PDF dan backup terenkripsi.
- [ ] **Hitung Kalori Harian** (`#/kalori`): catat makanan dari tabel
  makanan Indonesia (TKPI Kemenkes; cek izin pakai datanya, sebut sumber dan
  tahun) dengan ukuran rumah tangga (centong, potong, mangkuk), target kalori
  dari BMR di `bmi`, ringkasan harian/mingguan, makanan favorit. Bukan
  nasihat medis; tandai `webOnly`.
- [ ] **Daftar Belanja** (`#/daftar-belanja`): daftar per toko/kategori,
  jumlah dan perkiraan harga dengan total, centang saat belanja (layar tetap
  menyala), barang yang sering dibeli, bagikan lewat link (data di `#`
  alamat) atau teks WA. Menerima daftar dari Buku Resep.

## Hari 45ae — 2026-12-31 · Aksesibilitas: Braille & bahasa isyarat

- [ ] **Penerjemah Braille** (`#/braille`): teks Indonesia/Inggris ⇄ Braille
  dalam karakter Unicode (⠁⠃⠉), mengikuti aturan huruf, angka (tanda angka
  ⠼), huruf kapital, dan tanda baca. Untuk Indonesia, Braille Indonesia
  Kemendikbud (sebut sumbernya). Untuk Inggris, Grade 1, dan Grade 2
  (kontraksi) bila liblouis wasm (LGPL-2.1) lolos cek lisensi dan ukuran.
  Ada pratinjau titik sel besar untuk belajar, salin teks Unicode, unduh BRF
  untuk embosser, dan cetak PDF "titik timbul" berukuran standar (2,5 mm
  antartitik) untuk kertas tebal. Arah sebaliknya: ketik pola titik dengan
  6 tombol (S-D-F-J-K-L, seperti Perkins) → teks.
- [ ] **Bahasa Isyarat BISINDO & SIBI** (`#/bahasa-isyarat`): kamus abjad
  jari A–Z, angka, dan ±100 kata dasar sehari-hari (salam, keluarga, angka,
  waktu, kebutuhan darurat) dengan ilustrasi/animasi SVG buatan sendiri (tanpa
  video pihak lain; minta tinjauan teman Tuli/organisasi Gerkatin sebelum
  rilis). Ketik kata → dieja dengan abjad jari, kuis tebak isyarat. Mode
  kamera: MediaPipe Hand Landmarker (Apache-2.0, model dibundel, jalan di
  perangkat) mengenali abjad jari statis dan menulis hurufnya. Tulis jelas
  bahwa tool ini alat belajar, bukan penerjemah kalimat penuh, dan bahwa
  BISINDO dan SIBI berbeda (BISINDO = bahasa komunitas Tuli).

## Hari 46 — tanpa tanggal · Audio & suara

- [x] **Teks ke Suara** (`#/text-to-speech`, dirilis lebih awal 2026-11-28):
  bukan `speechSynthesis` (tidak bisa direkam), tapi mesin suara yang jalan di
  perangkat supaya hasilnya bisa diunduh MP3/WAV untuk voice-over: eSpeak NG
  (wasm) untuk Indonesia dan Inggris, plus suara AI Piper "Joe" (CC0) untuk
  Inggris.
- [ ] **Suara AI bahasa Indonesia** untuk Teks ke Suara: cari model VITS/Piper
  bahasa Indonesia yang lisensinya boleh dipakai komersial (MMS-TTS dari Meta
  CC-BY-NC, jadi tidak bisa), uji di lingkungan yang bisa mengunduh dari
  huggingface.co, lalu tambahkan sebagai suara di `tts.ts` (pemetaan fonem
  Piper sudah ada di `piper.ts`).

## Hari 47 — 2026-12-09 · Kelas & latihan

- [ ] **Roda Putar & Bagi Kelompok** di `#/undian`: mode roda yang diputar
  (animasi CSS, hasil tetap dari angka acak aman yang dipilih lebih dulu) dan
  mode bagi kelompok (jumlah kelompok atau jumlah orang per kelompok, bisa
  diacak ulang dan disalin). Cocok untuk guru dan acara kantor.

## Hari 49 — 2026-12-09 · Waktu

- [ ] **Timer Pomodoro** (`#/pomodoro`): fokus/istirahat yang bisa diatur,
  hitungan dari jam (bukan interval, jadi tetap tepat saat tab di latar),
  notifikasi dan bunyi saat sesi selesai, dan layar tetap menyala lewat Wake
  Lock bila didukung.
- [ ] **Stopwatch & Timer** (`#/stopwatch`): stopwatch dengan lap, timer
  hitung mundur, dan tampilan layar penuh angka besar.

## Hari 50 — 2026-12-06 · Foto: vektor & duplikat

- [x] **Gambar ke SVG** (`#/image-to-svg`): jiplak logo, tanda tangan, atau
  gambar garis jadi vektor. Mode hitam-putih (ambang bisa diatur) dan mode
  beberapa warna (palet dikuantisasi), penghalusan sudut, pratinjau
  berdampingan, unduh SVG. Penjiplakan jalan di Web Worker. Periksa lisensi
  library sebelum dipakai: potrace berlisensi GPL sedangkan repo ini MIT,
  jadi pilih yang lisensinya cocok atau tulis sendiri. Jelaskan bahwa foto
  biasa tidak cocok dijiplak.

## Hari 51 — 2026-12-10 · Utilitas

- [ ] **Tulisan Keren** (`#/tulisan-keren`): ubah teks ke huruf Unicode
  bergaya (tebal, miring, script, double-struck, bulat, dan lainnya) untuk bio
  IG/TikTok, salin dengan satu ketukan. Beri tahu bahwa pembaca layar dan
  pencarian tidak membacanya sebagai huruf biasa.
- [ ] **Angka Romawi & Ukuran Baju/Sepatu** di `#/unit-converter`: Romawi ⇄
  angka (1–3999, validasi bentuk yang salah seperti IIII), dan tabel ukuran
  sepatu (EU/US/UK/cm, pria/wanita/anak) serta baju (S–XXL ⇄ lingkar dada)
  dengan catatan bahwa ukuran tiap merek bisa beda.

## Hari 52 — 2026-12-08 · Developer: data

- [x] **CSV ⇄ JSON** (`#/csv-json`): pemisah dikenali otomatis (koma, titik
  koma seperti ekspor Excel berbahasa Indonesia, atau tab), sel berkutip dan
  baris baru di dalam sel ditangani, baris pertama jadi kunci, pratinjau
  tabel, lalu salin atau unduh. Pindahkan `parseCsv` dari Excel ke PDF ke
  `src/lib/` supaya dipakai bersama.
- [x] **YAML ⇄ JSON** (`#/yaml-json`): ubah dua arah dengan pesan galat
  yang menunjuk baris dan kolom, pilihan indentasi, dan dukungan beberapa
  dokumen dalam satu file YAML (`---`). Pakai library YAML kecil berlisensi
  MIT/ISC yang di-bundel dan dimuat lewat `import()` saat tool dibuka.
- [x] **SQL Formatter** (`#/sql-formatter`): rapikan atau padatkan query
  dengan pilihan dialek (MySQL, PostgreSQL, SQLite, SQL Server, BigQuery),
  huruf besar untuk kata kunci, dan indentasi. Pakai library formatter
  berlisensi MIT lewat `import()`. Query tidak pernah dijalankan.

## Hari 53 — 2026-12-09 · Developer: teks & kode

- [x] **Generator Hash** (`#/hash`): MD5, SHA-1, SHA-256, SHA-384, dan
  SHA-512 untuk teks atau file, plus kotak untuk mencocokkan dengan checksum
  yang ditempel. SHA lewat WebCrypto; MD5 ditulis sendiri karena WebCrypto
  tidak punya. File besar dihitung bertahap di Web Worker supaya tidak
  memuat seluruh file ke memori. Beri tahu bahwa MD5 dan SHA-1 tidak aman
  untuk keamanan, hanya untuk cek keutuhan file.
- [x] **Regex Tester** (`#/regex`): pola dan flag, kecocokan disorot
  langsung di teks uji, daftar grup tangkapan, mode ganti (replace), contekan
  singkat, dan contoh siap pakai (email, nomor HP Indonesia, tanggal).
  Pencocokan jalan di Web Worker dengan batas waktu, supaya pola yang
  macet (catastrophic backtracking) tidak membekukan tab. Sebut bahwa
  mesinnya RegExp JavaScript.
- [x] **Minify HTML/CSS/JS** (`#/minify`): kecilkan kode dan tampilkan
  ukuran sebelum/sesudah (dan perkiraan gzip) dengan `SizeResult`, plus mode
  rapikan (beautify) untuk kebalikannya. Minifier di-bundel dan dimuat lewat
  `import()` hanya untuk bahasa yang dipilih, dan jalan di Web Worker supaya
  file besar tidak membekukan tab. Kesalahan sintaks ditunjukkan barisnya.

## Hari 54 — 2026-12-10 · Developer: waktu & tampilan

- [x] **Unix Timestamp** (`#/timestamp`): epoch (detik atau milidetik,
  dikenali otomatis) ⇄ tanggal dalam WIB, WITA, WIT, UTC, dan zona
  perangkat, format ISO 8601, jam "sekarang" yang berjalan, dan selisih
  relatif ("3 hari lalu"). Pakai `Intl.DateTimeFormat` dengan `locale()`.
- [x] **Penjelas Cron** (`#/cron`): ekspresi cron (5 kolom, plus 6 kolom
  dengan detik) dijelaskan dalam kalimat bahasa Indonesia atau Inggris, lima
  jadwal berikutnya dalam zona perangkat dan UTC, serta pembuat ekspresi lewat
  pilihan (tiap N menit, hari tertentu, dan sebagainya). Kolom yang salah
  ditandai. Penjelasan kalimat ditulis sendiri supaya dwibahasa.
- [x] **Cek Kontras Warna** (`#/kontras-warna`): rasio kontras teks dan
  latar menurut WCAG 2.2 dengan status AA/AAA untuk teks biasa dan besar,
  pratinjau teks, dan saran warna terdekat yang lolos. Terima HEX, RGB, HSL,
  dan OKLCH, dan bisa ambil warna dari layar lewat EyeDropper API bila ada.
  Pakai ulang konversi warna dari Color Picker.

## Hari 55 — 2026-12-11 · Developer: aset

- [x] **Lorem Ipsum** (`#/lorem-ipsum`): paragraf, kalimat, atau kata
  dengan jumlah yang bisa diatur, pilihan teks contoh berbahasa Indonesia,
  opsi dibungkus `<p>`, dan salin dengan satu ketukan.
- [x] **Mockup Screenshot** (`#/mockup`): taruh tangkapan layar di dalam
  bingkai HP, laptop, atau jendela browser, atur latar (warna polos atau
  gambar sendiri), bayangan, dan rasio, lalu unduh PNG untuk presentasi atau
  promosi. Bingkai digambar sendiri sebagai SVG, tanpa aset merek.

## Hari 56 — 2026-12-12 · Hitung rumah & keluarga

- [x] **Kalkulator Waris Islam** (`#/waris`): pilih ahli waris yang ada,
  isi harta setelah utang dan wasiat (maksimal sepertiga), lalu dapatkan
  bagian tiap ahli waris menurut faraid, termasuk hijab, 'aul, dan radd.
  Sebut sumber rumusnya (KHI dan fikih yang dipakai), uji dengan kasus contoh
  yang diketahui, dan sarankan berkonsultasi ke ahli atau Pengadilan Agama.

## Hari 57 — 2026-12-13 · Darurat: arah & pesan

- [ ] **Papan Pesan** (`#/papan-pesan`): teks raksasa satu layar penuh yang
  menyesuaikan ukuran supaya muat, untuk ditunjukkan ke orang lain. Frasa siap
  pakai ID/EN ("Tolong panggil ambulans", "Saya tuli", "Saya alergi …"), bisa
  menambah frasa sendiri (disimpan di perangkat), mode kontras tinggi, Wake Lock.
- [ ] **Frasa Darurat Bersuara** di `#/papan-pesan`: bacakan frasa lewat
  Web Speech (`speechSynthesis`) dalam bahasa yang suaranya tersedia di
  perangkat (ID, EN, AR, JA, …); frasa siap pakai diterjemahkan ke beberapa
  bahasa di satu file data. Bahasa tanpa suara di perangkat tetap tampil
  sebagai teks.
- [ ] **Kembali ke Titik** (`#/kembali-ke-titik`): simpan beberapa lokasi
  bernama (titik kumpul keluarga, mobil, tenda) di perangkat, lalu tampilkan
  panah kompas dan jarak ke titik itu. Pakai ulang pembacaan kompas dari Arah
  Kiblat; tampilkan akurasi GPS dan beri tahu bahwa kompas HP perlu kalibrasi.

## Hari 58 — 2026-12-14 · Darurat: siaga

- [ ] **Checklist Tas Siaga Bencana** (`#/tas-siaga`): daftar isi tas siaga
  mengikuti panduan BNPB (sebut sumber dan tanggalnya), bisa dicentang,
  ditambah, dan diberi tanggal kedaluwarsa (obat, makanan, baterai) — yang
  hampir kedaluwarsa ditandai. Tersimpan di perangkat, bisa dicetak.
- [ ] **Kode Morse** (`#/morse`): teks ⇄ morse, kirim lewat bunyi, kedipan
  layar, atau senter (fungsi torch yang sama dengan SOS — taruh di satu
  modul bersama), kecepatan bisa diatur (WPM).
- [ ] **Jarak Petir** (`#/jarak-petir`): ketuk saat kilat, ketuk lagi saat
  guntur → jarak (≈ 343 m/s) dan saran berlindung bila di bawah ±10 km
  (aturan 30-30). Simpan beberapa hitungan terakhir untuk melihat badai
  mendekat atau menjauh.

## Hari 59 — 2026-12-15 · Darurat: lokasi & posko

- [ ] **Koordinat Saya** (`#/koordinat`): lokasi dalam desimal, DMS, UTM,
  dan Plus Code sekaligus, plus ketinggian dan akurasi GPS, masing-masing
  bisa disalin, dengan cara membacanya lewat telepon ke petugas SAR. Konversi
  dihitung sendiri (tanpa library peta). Tautkan dari Info Darurat.
- [ ] **Kalkulator Logistik Pengungsian** (`#/logistik-pengungsian`): jumlah
  orang (dengan bayi, lansia, perempuan) × hari → kebutuhan air, pangan,
  selimut, pembalut, popok, dan lainnya menurut standar Sphere / BNPB (sumber
  dan angka di satu file data). Hasil bisa dicetak atau disalin sebagai daftar
  kebutuhan untuk penggalangan donasi.

## Hari 61 — 2026-12-17 · Sensor & konversi

- [ ] **Waterpass & Meter Desibel** (`#/waterpass`): waterpass dari sensor
  orientasi HP (gelembung dan sudut, bisa dikalibrasi di permukaan rata; di
  iPhone perlu izin sensor) dan perkiraan tingkat suara dari mikrofon dalam
  dB. Tulis jelas bahwa angka desibel tidak terkalibrasi dan hanya untuk
  perbandingan.

## Hari 62 — 2026-12-11 · UMKM: stok & antrian

- [ ] **Stok Barang** (`#/stok-barang`): daftar barang (nama, SKU, satuan,
  harga beli/jual, stok minimum), catatan barang masuk/keluar per tanggal,
  stok berjalan, peringatan stok menipis, nilai persediaan, impor/ekspor
  Excel/CSV, dan cetak kartu stok PDF. Data lewat `collection()` (satu record
  per barang dan per mutasi) supaya ikut device sync seperti `papan-tugas`.
  Tautkan ke Kas, Harga Jual & HPP, dan Label Pengiriman.
- [ ] **Nomor Antrian** (`#/antrian`): ambil nomor (beberapa loket/layanan
  dengan awalan A/B/C), layar panggil layar penuh dengan nomor besar dan
  suara "Nomor antrian A-12, silakan ke loket 2" lewat `speechSynthesis`
  (atau bel), riwayat panggilan, dan cetak tiket ke printer termal 58/80 mm.
  Satu perangkat jadi layar, perangkat lain memanggil lewat device sync bila
  sudah dipasangkan; tanpa sync semuanya di satu layar. Untuk klinik, warung,
  dan kantor kelurahan.

## Hari 63 — 2026-12-12 · PDF & teks

- [ ] **Crop PDF** (`#/crop-pdf`): potong margin halaman dengan kotak yang
  digeser di pratinjau, satu ukuran untuk semua halaman atau per halaman,
  tombol "potong margin putih otomatis" (batas isi dibaca dari render
  pdf.js), dan pilihan ukuran kertas tujuan. Lewat `src/lib/pdf-doc.ts`
  (set CropBox/MediaBox, isi tidak diubah); halaman terkunci ditolak seperti
  tool PDF lain.
- [ ] **Rapikan Teks** di `#/ubah-huruf`: hapus baris duplikat (abaikan
  huruf besar/spasi, opsional), urutkan baris (A–Z, Z–A, angka, panjang,
  acak), balik urutan, cari & ganti (biasa atau regex, semua sekaligus), dan
  tambah awalan/akhiran per baris. Sekali ketuk lalu salin.
- [ ] **Landing "Video ke MP3"** (`video-ke-mp3`, `landing()` dari
  `compress-audio`, yang sudah bisa mengambil suara dari video): judul, FAQ,
  dan preset keluaran MP3 sendiri untuk pencarian "convert video ke mp3".

## Hari 64 — 2026-12-13 · Pajak & tagihan

- [ ] **Invoice lengkap** di `#/kwitansi`: preset PPN 12% dengan DPP 11/12
  (rumus dari `pajak-umkm`), diskon per item atau total, nomor invoice
  berurutan dengan awalan, tanggal jatuh tempo, info rekening/QRIS di kaki
  dokumen, dan status LUNAS. Kwitansi yang sudah ada tetap jadi mode pertama.
- [ ] **PPh 23 & PPh 4(2)** di `#/pajak-umkm`: potongan PPh 23 (jasa 2%,
  dividen/bunga/royalti 15%, tarif 2× tanpa NPWP/NIK) dan PPh final 4(2)
  sewa tanah/bangunan 10%, dari bruto atau dari yang diterima (gross-up),
  dengan rincian per langkah. Tarif di satu file dengan tanggal berlaku seperti
  `gaji-bersih/rates.ts`. PPN dan PPh 21 tetap di tool yang sudah ada.

## Hari 65 — 2026-12-14 · Dipakai tiap hari

- [ ] **Kasir** (`#/kasir`): daftar menu/barang dengan harga dan foto
  opsional, keranjang dengan ketuk-tambah, diskon, uang diterima →
  kembalian, metode bayar (tunai/QRIS/transfer, hanya dicatat), struk ke
  printer termal 58/80 mm atau PDF, dan rekap harian (omzet, item terlaris,
  per metode bayar). Data lewat `collection()` (satu record per barang dan per
  transaksi) supaya ikut device sync; penjualan mengurangi Stok Barang dan
  bisa dikirim ke Kas. Bukan aplikasi pembayaran: tidak menerima uang.
- [ ] **Pengingat Tagihan** (`#/tagihan`): tagihan rutin (listrik, air,
  internet, cicilan, BPJS, sekolah) dengan nominal, tanggal jatuh tempo, dan
  pengulangan bulanan/tahunan; daftar "jatuh tempo minggu ini", centang lunas
  dengan riwayat, total per bulan, dan notifikasi H-3/H-1 saat situs dibuka
  atau terpasang sebagai aplikasi (tanpa server push). Device sync.
- [ ] **Tebak Kata Harian** (`#/kata-harian`): satu kata bahasa Indonesia 5
  huruf yang sama untuk semua orang tiap hari (dipilih dari tanggal, tanpa
  server), enam tebakan dengan petunjuk warna, statistik dan rentetan menang
  di perangkat, dan hasil berupa kotak warna untuk dibagikan ke WA. Daftar
  kata disusun sendiri (bukan salinan KBBI), dengan daftar kata sah yang
  lebih luas untuk tebakan; mode latihan tanpa batas. Jangan pakai nama
  atau tampilan game lain.

## Hari 66 — 2026-12-15 · Usaha rumahan

- [ ] **Manajer Kos** (`#/kos`): kamar (tipe, harga, fasilitas), penyewa
  (kontak, tanggal masuk, deposit), tagihan bulanan otomatis plus tambahan
  (listrik, air), status bayar, pengingat lewat link WhatsApp berisi rincian,
  kwitansi PDF (pakai ulang `kwitansi`), dan ringkasan kamar kosong serta
  pemasukan per bulan. Device sync, supaya pemilik dan penjaga kos melihat
  data yang sama.
- [ ] **Catatan Servis Kendaraan** (`#/servis-kendaraan`): beberapa
  kendaraan, riwayat servis dan ganti oli/suku cadang dengan km dan biaya,
  jadwal berikutnya per km atau per bulan (oli, aki, ban, pajak STNK
  tahunan dan 5 tahunan), pengingat saat jatuh tempo, dan total biaya per
  tahun. Tautkan ke BBM Kendaraan. Device sync.

## Hari 67 — 2026-12-16 · Sekolah & kampus

- [ ] **Aksara Nusantara** (`#/aksara`): Latin ⇄ aksara Jawa (Hanacaraka),
  Sunda, dan Bali dengan aturan sandhangan/pasangan, papan ketik aksara,
  tabel huruf, dan unduh gambar/PNG untuk tugas. Font Noto Sans
  Javanese/Sundanese/Balinese (OFL) disajikan dari situs sendiri. Uji dengan
  contoh dari buku pelajaran; sebut bahwa ejaan bisa berbeda antardaerah.
- [ ] **Daftar Pustaka** (`#/daftar-pustaka`): isi sumber (buku, jurnal,
  situs, skripsi, berita) lewat formulir atau tempel BibTeX/RIS, pilih gaya
  APA 7, Harvard, IEEE, Chicago, atau MLA, urutkan otomatis, kutipan dalam
  teks, salin dengan format miring, dan ekspor DOCX/BibTeX. Tanpa pencarian
  DOI (butuh API). Daftar tersimpan per proyek di perangkat.
- [ ] **Koreksi LJK** (`#/koreksi-ljk`): buat dan cetak lembar jawaban
  (jumlah soal, pilihan A–E, kotak nomor peserta) dengan penanda sudut,
  isi kunci jawaban, lalu foto LJK lewat kamera: luruskan dari penanda sudut,
  baca bulatan yang dihitamkan, tampilkan skor dan jawaban salah untuk dicek
  guru, dan ekspor rekap nilai ke Excel. Pengolahan gambar ditulis sendiri
  (tanpa OpenCV) di worker; uji dengan foto miring, redup, dan bulatan tipis.

## Hari 68 — 2026-12-17 · Lapangan & lomba

- [ ] **Ukur Luas Tanah** (`#/luas-tanah`): jalan mengelilingi lahan sambil
  menandai titik GPS, atau ketik koordinat/panjang sisi; luas (rumus
  shoelace di proyeksi lokal) dan keliling dalam m², are, hektare, tumbak, dan
  bata, gambar bentuk lahan, dan ekspor PDF/KML. Tulis jelas akurasi GPS HP
  (beberapa meter) dan bahwa hasilnya bukan ukuran resmi BPN.
- [ ] **Bel Cerdas Cermat** (`#/cerdas-cermat`): satu layar juri dan tiap
  regu memakai HP sebagai bel (lewat device sync, satu ruang sekali pakai)
  atau satu perangkat dengan tombol keyboard per regu; tampilkan regu yang
  menekan pertama dengan bunyi, kunci bel sampai juri membuka lagi, skor per
  regu, dan timer per soal. Catat batas latensi jaringan bila lewat HP.
- [ ] **Lomba 17-an** (`#/lomba`): daftar lomba dan peserta, undian
  pasangan atau grup (pakai ulang Undian), bagan gugur yang terisi sendiri
  saat pemenang dipilih, papan skor (pakai ulang Papan Skor), rekap juara,
  dan sertifikat/piagam massal PDF. Juga untuk class meeting dan turnamen
  kantor.

## Hari 69 — 2026-12-18 · Hiburan: iseng & kumpul

- [ ] **2048 & Puzzle Angka** (`#/2048`): 2048 dengan geser jari/keyboard,
  ukuran papan 4×4 sampai 6×6, batal satu langkah, skor terbaik di perangkat;
  plus puzzle geser 15 angka (atau foto sendiri). Animasi CSS saja.
- [ ] **Kuis Survei** (`#/kuis-survei`): gaya "100 orang ditanya": papan
  jawaban yang dibuka satu per satu dengan poin, tanda silang untuk salah,
  dua tim dan skornya, untuk acara kantor, keluarga, dan sekolah. Paket soal
  ditulis sendiri plus mode buat soal sendiri dan simpan/bagikan sebagai file.
  Tanpa nama, logo, atau musik acara TV mana pun.
- [ ] **Tebak Gambar & Emoji** (`#/tebak-emoji`): tebak kata, film, lagu,
  atau peribahasa dari deretan emoji, dengan petunjuk huruf, tingkat, dan
  mode buat soal sendiri untuk dimainkan bersama satu layar. Soal ditulis
  sendiri; judul film/lagu hanya disebut, tanpa gambar atau potongan karya.

## Hari 70 — 2026-12-19 · Rumah & usaha: hitung

- [ ] **Kalkulator AC & Daya Listrik** (`#/listrik-rumah`): kebutuhan AC
  (PK/BTU) dari luas ruangan, tinggi plafon, jendela, dan jumlah orang;
  daftar alat rumah (watt, jam pakai per hari) → beban total vs daya
  terpasang PLN (VA) dan perkiraan kWh dan tagihan per bulan per alat, dengan
  tarif dari `token-listrik/tarif.ts`. Angka panduan, bukan pengganti
  pengecekan teknisi.
- [ ] **Berat Volumetrik & Ongkir** (`#/berat-volumetrik`): panjang × lebar ×
  tinggi → berat volumetrik per pembagi kurir (6000, 5000, 4000; satu file
  data dengan tanggal cek), berat yang ditagih (yang lebih besar), dan
  perkiraan ongkir dari tarif per kg yang diketik sendiri. Tanpa API kurir;
  saran ukuran kardus supaya tidak rugi. Tautkan ke Label Pengiriman.
- [ ] **Laporan Laba Rugi** (`#/laba-rugi`): dari transaksi Kas, Catatan
  Keuangan, dan Kasir (atau isian manual): pendapatan, HPP, beban per
  kategori, laba kotor dan bersih per bulan/tahun, perbandingan bulan lalu,
  dan ekspor PDF/Excel. Format sederhana untuk UMKM (SAK EMKM sebagai acuan
  istilah), bukan laporan audit.

## Hari 71 — 2026-12-20 · Acara & dokumen

- [ ] **Templat tambahan** di `#/surat`: berita acara (serah terima,
  pemeriksaan), tanda terima barang/dokumen, surat keterangan (domisili dari
  RT, kerja, aktif organisasi), surat undangan rapat, dan kop surat sendiri
  (logo, nama, alamat, garis) yang dipakai semua templat.
- [ ] **Rundown & Naskah MC** (`#/rundown`): susunan acara dengan jam mulai
  dan durasi (jam berikutnya dihitung otomatis), PIC dan catatan per sesi,
  templat nikahan, akad, khitan, acara kantor, wisuda, dan 17-an, naskah MC
  per sesi dalam bahasa Indonesia formal/santai, mode panggung (sesi
  sekarang dan berikutnya, hitung mundur), dan ekspor PDF.
- [ ] **Denah Tempat Duduk** (`#/denah-duduk`): ruangan berisi meja/kursi
  (baris kelas, meja bundar, U-shape), seret nama ke kursi atau acak
  (dengan aturan pisahkan/dekatkan), nomor kursi ujian, cari nama, dan
  cetak denah plus daftar per meja (PDF). Untuk kelas, ujian, resepsi, dan
  rapat.

## Hari 72 — 2026-12-21 · Keluarga & kerja

- [ ] **Pohon Keluarga** (`#/silsilah`): tambah orang (nama, foto opsional,
  tahun lahir/wafat) dan hubungannya (orang tua, pasangan, anak), tata
  letak otomatis beberapa generasi, sebutan kekerabatan dalam bahasa
  Indonesia ("pakde", "sepupu dua kali"), dan ekspor PDF/PNG ukuran besar.
  Simpan dan bagikan sebagai file; device sync untuk keluarga.
- [ ] **Email Signature** (`#/email-signature`): nama, jabatan, kontak,
  logo/foto, tautan sosial, dan beberapa gaya; pratinjau, salin sebagai HTML
  siap tempel ke Gmail/Outlook/Apple Mail (tabel dan gaya inline, gambar
  sebagai URL milik pengguna atau data kecil), plus cara memasangnya.
- [ ] **Kode ke Gambar** (`#/kode-ke-gambar`): tempel kode → gambar rapi
  dengan bingkai jendela, tema warna, nomor baris, sorot baris, dan latar,
  ekspor PNG/SVG untuk slide dan konten. Penyorot sintaks kecil berlisensi
  MIT lewat `import()`; font mono dari situs (Geist Mono).

