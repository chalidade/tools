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

- [x] **Hitung Mundur Acara** (`#/hitung-mundur`): acara dengan tanggal dan
  jam (nikah, ulang tahun, lebaran/Ramadan dari kalender `hijriah`, tahun
  baru), tampilan hari-jam-menit-detik layar penuh, beberapa acara tersimpan
  di perangkat, bagikan sebagai gambar atau link (data acara di parameter
  URL, tanpa server).
- [x] **Kartu Ucapan & Undangan Digital** (`#/kartu-ucapan`): templat buatan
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

- [x] **Jujur atau Tantangan** (`#/truth-or-dare`): kartu pertanyaan dan
  tantangan per level (keluarga, teman, pasangan, kantor; semuanya sopan
  secara bawaan), giliran pemain dengan nama, lewati, dan kartu buatan
  sendiri tersimpan di perangkat.
- [x] **Tebak Kata di Dahi** (`#/tebak-kata`): HP di dahi, miringkan ke bawah
  = benar, ke atas = lewati (sensor orientasi; di iPhone minta izin), timer
  60/90 detik, bunyi dan getar, kategori kata Indonesia (makanan, daerah,
  hewan, profesi, film/lagu lokal yang umum) plus daftar kata sendiri,
  rekap skor per ronde. Layar penuh lanskap lewat `Stage`, Wake Lock.
- [x] **Pembagi Peran Werewolf / Mafia** (`#/bagi-peran`): jumlah pemain dan
  peran (serigala, warga, peramal, dokter, dan peran tambahan), HP diedarkan
  dan tiap orang membuka perannya diam-diam lalu menutupnya, panduan narator
  per malam/siang dengan timer diskusi, dan suara narator opsional lewat
  Teks ke Suara.
- [x] **Dadu, Koin & "Siapa yang Bayar?"** (`#/dadu`): 1–6 dadu (d4–d20),
  lempar koin, batu-gunting-kertas lawan HP, dan roda/jari "siapa yang bayar"
  (semua jari di layar, satu terpilih). Acak dari `crypto.getRandomValues`.
  Roda berbagi komponen dengan Roda Putar di `#/undian`.
- [x] **Kuis Buatan Sendiri** (`#/kuis`): tulis soal pilihan ganda/benar-
  salah/isian (atau impor dari Excel/CSV), tampil di layar besar dengan timer,
  skor per tim, papan peringkat, dan suara; mode presentasi dengan `Stage`.
  Bagikan kuis sebagai file. Tanpa server, jadi semua peserta menjawab
  lewat tim/pembawa acara, bukan HP masing-masing.
- [x] **Bingo & Teka-Teki** (`#/bingo`, `#/teka-teki`): kartu bingo (angka
  1–75 atau kata/gambar sendiri) sebanyak yang diminta, siap cetak, plus
  pemanggil bingo; sudoku (tingkat kesulitan, dengan solusi), teka-teki
  silang dari daftar kata + petunjuk sendiri, dan cari kata. Semua dibangkitkan
  sendiri, unduh PDF.

## Hari 45o — 2026-12-15 · Hiburan: kamera, suara & papan

- [x] **Photobooth** (`#/photobooth`): kamera depan/belakang, hitung mundur
  dengan kilat layar, 1/3/4 jepretan disusun jadi strip atau grid dengan
  bingkai, warna, teks acara, tanggal, dan stiker buatan sendiri; filter dari
  Edit Foto & Preset; unduh atau cetak 4R/2R, mode kios layar penuh untuk
  acara (kembali otomatis ke awal).
- [x] **Pengubah Suara** (`#/pengubah-suara`): rekam atau buka audio/video →
  robot, chipmunk, raksasa, gema, radio/telepon, gua, terbalik; pratinjau
  langsung, simpan MP3/WAV atau ganti audio video. Pakai ulang `TimeStretch`/
  `Resample` dari Ubah Kecepatan dan node Web Audio.
- [x] **Permainan Tradisional & Papan** (`#/permainan-papan`): congklak
  (aturan umum Indonesia, animasi biji), ular tangga (papan buatan sendiri),
  catur (aturan lengkap: rokade, en passant, promosi, skak mat/remis), dam,
  dan tic-tac-toe; dua pemain di satu perangkat, lawan komputer sederhana
  bila mudah. Gambar papan dan bidak sendiri.
- [x] **Kartu Memori** (`#/kartu-memori`): cocokkan pasangan, ukuran 4×3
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

- [x] **Satu Gambar ke Semua Ukuran Sosmed** (`#/ukuran-sosmed`): satu
  gambar → IG feed 1:1 dan 4:5, story/reels 9:16, TikTok, thumbnail YouTube,
  sampul Facebook, banner LinkedIn dan X, foto profil; tiap ukuran bisa
  digeser titik fokusnya (crop) atau diberi latar blur/warna (tanpa crop),
  centang yang diperlukan, unduh ZIP. Daftar ukuran dan tanggal ceknya di
  satu file data.
- [x] **Palet Warna dari Foto** (`#/palet-warna`): 5–8 warna dominan
  (kuantisasi median cut/k-means sendiri, di worker untuk foto besar), nama
  HEX/RGB/OKLCH, urutkan dan kunci warna, ekspor CSS variables, Tailwind,
  ASE, JSON, dan gambar kartu palet untuk dibagikan. Tautkan ke Color Picker
  dan Cek Kontras.
- [x] **Mesh Gradient & Pola** (`#/mesh-gradient`): mesh gradient dengan
  titik warna yang bisa digeser, noise/grain, dan pola titik, garis, kotak,
  gelombang, geometris; acak dengan satu tombol, ukuran wallpaper HP/desktop
  atau bebas, ekspor PNG, SVG (untuk pola), dan CSS bila memungkinkan.
- [x] **Slider Sebelum/Sesudah** (`#/sebelum-sesudah`): dua foto (ukuran
  disamakan) → video MP4 atau GIF dengan garis geser otomatis (kiri-kanan
  atau atas-bawah, kecepatan dan label "Before/After" bisa diatur), juga
  gambar berdampingan. Encode lewat `src/lib/media.ts`; GIF lewat gifenc.
- [x] **Galeri Proofing untuk Klien** (`#/proofing`): banyak foto →
  contact sheet PDF (kolom dan ukuran kertas bisa diatur) dengan nomor atau
  nama file di bawah tiap foto, watermark (pakai ulang `watermark-foto`),
  kop studio dan logo, resolusi diturunkan supaya tidak bisa dicetak besar.
  Juga ZIP foto kecil berwatermark dan daftar nomor untuk dicentang klien.

## Hari 45s — 2026-12-19 · Sosmed: video

- [x] **Caption Otomatis ke Video** (`#/caption-video`): transkrip dengan
  mesin `transkrip` (Whisper base, stempel waktu per kata dari token waktu
  atau perataan sederhana) → sunting teks dan waktu → gaya caption (kata per
  kata disorot, 1–3 kata per layar, font, warna, outline, posisi aman) →
  dibakar ke video lewat canvas + `src/lib/media.ts`. Juga ekspor SRT. Tulis
  jujur soal lama proses di HP dan akurasi bahasa Indonesia; teks selalu bisa
  dikoreksi sebelum dirender.
- [x] **Video ke 9:16** (`#/video-vertikal`): landscape/persegi → 9:16 (juga
  1:1, 4:5) dengan latar blur, warna, atau crop yang titik fokusnya bisa
  digeser; overlay "safe zone" Reels/TikTok/Shorts (digambar sendiri, ukuran
  di satu file data dengan tanggal cek) saat pratinjau. Variasi halaman:
  `video-ke-reels`, `video-ke-tiktok`.
- [x] **Hapus Jeda Diam** (`#/hapus-jeda`): deteksi bagian hening dari
  `audioPeaks`/RMS (ambang dan durasi minimum bisa diatur, sisakan jeda
  kecil), tampilkan di timeline yang bisa dikoreksi, lalu potong dan gabung
  ulang video/audio. Tampilkan durasi sebelum/sesudah.

## Hari 45t — 2026-12-20 · Sosmed: gambar

- [x] **Carousel Maker** (`#/carousel-maker`): tulis judul dan poin (satu
  blok per slide, atau tempel teks lalu dipecah otomatis) → slide 1:1/4:5
  dengan templat buatan sendiri, nomor slide, penanda geser, foto profil dan
  nama akun, warna merek; unduh PNG per slide (ZIP) atau PDF untuk LinkedIn.
- [x] **Foto Profil Maker** (`#/foto-profil`): hapus latar (mesin
  `remove-background`), latar warna/gradient/pola, cincin warna atau gradient
  di sekeliling, bayangan, zoom dan posisi wajah, pratinjau bulat di beberapa
  ukuran, unduh PNG persegi.
- [x] **Kartu Kutipan** (`#/kartu-kutipan`): teks → gambar story/feed dengan
  templat tipografi, latar warna, gradient, atau foto sendiri, nama penulis
  dan akun. Hanya gaya milik sendiri: jangan meniru tampilan postingan
  platform (tweet/chat palsu).
- [x] **Thumbnail YouTube Maker** (`#/thumbnail-youtube`): 1280×720, foto
  (dengan hapus latar dan garis tepi), teks tebal ber-outline, panah,
  lingkaran, emoji; cek keterbacaan di ukuran kecil dan area yang tertutup
  durasi; unduh JPG di bawah 2 MB.

## Hari 45u — 2026-12-21 · Sosmed: alat kreator

- [x] **Halaman Bio Link** (`#/bio-link`): nama, foto, bio, daftar tautan,
  ikon sosial, tema → halaman yang datanya ada di bagian `#` alamatnya
  (dikompres), jadi bisa dibagikan tanpa server; penampilnya halaman ringan
  di `/l/`. Karena alamatnya panjang, sediakan juga unduh satu file HTML untuk
  di-host sendiri dan QR. Foto diperkecil agar muat.
- [x] **Engagement Rate & Rate Card** (`#/engagement-rate`): followers,
  like, komentar, share, simpan, tayangan (diisi sendiri) → ER per metode
  (per followers / per jangkauan), kategori nano–mega, dan perkiraan tarif
  endorse sebagai rentang dengan rumus yang dijelaskan. Tulis jelas bahwa
  tarif hanya patokan kasar.
- [x] **Kalender Konten** (`#/kalender-konten`): rencana posting mingguan/
  bulanan per platform, status (ide, produksi, terjadwal, tayang), caption
  dan hashtag, seret antar tanggal; tersimpan di perangkat, ekspor Excel/PDF
  dan backup file.
- [x] **Pemilih Pemenang Giveaway** (halaman varian dari `#/undian`): tempel
  daftar komentar/username, saring duplikat dan syarat (kata kunci, jumlah
  mention), undi beberapa pemenang plus cadangan dengan animasi yang bisa
  direkam, dan bukti (daftar peserta + waktu + hash) untuk transparansi.
- [x] **Penghitung Karakter & Perapi Caption** (`#/caption`): hitung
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

- [x] **Kalender** (`#/kalender`, satu tool dengan Kalender Siap Cetak):
  kalender bulan/tahun interaktif dengan libur nasional dan cuti bersama
  (`holidays.json`), tanggal Hijriah dan pasaran Jawa, nomor minggu, catatan
  dan acara per tanggal (di perangkat, impor/ekspor `.ics`), lompat ke
  tanggal, lalu tombol cetak/PDF dari tampilan yang sama.
- [x] **Jam, Alarm & Jam Dunia** (`#/jam`): jam layar penuh (digital/analog,
  detik, tanggal, Wake Lock, tema redup untuk malam), alarm dan pengingat
  selama tab terbuka (bunyi + notifikasi bila diizinkan; tulis jelas batasnya
  kalau tab ditutup atau HP tidur), dan jam beberapa kota. Satu keluarga
  dengan Stopwatch & Timer dan Pomodoro.
- [x] **To-Do List & Pengingat** (`#/todo`): tugas dengan tenggat,
  prioritas, daftar/tag, subtugas, berulang; tampilan hari ini/minggu ini;
  tersimpan di perangkat, backup file, ekspor teks untuk WA. Pengingat dengan
  batas yang sama seperti alarm.
- [x] **Penghitung** (halaman varian `penghitung` dari `tasbih`): beberapa
  hitungan bernama sekaligus (+/−, langkah, batas, reset), ketuk di mana saja,
  getar, riwayat; untuk hitung orang, stok, atau skor.
- [x] **Penggaris Layar & Busur** (`#/penggaris`): penggaris cm/inci yang
  dikalibrasi sekali dengan kartu ATM (85,6 mm) atau uang kertas, busur
  derajat, dan pengukur sudut dari kamera. Kalibrasi tersimpan per perangkat.
- [x] **Senter & Lampu Layar** (`#/senter`): senter (modul torch yang sama
  dengan SOS), layar penuh warna terang dengan suhu warna dan kecerahan
  (ring light selfie/video call), strobo dengan peringatan fotosensitif, dan
  lampu baca redup. Wake Lock.

## Hari 45z — 2026-12-26 · Tool dasar: suara, kamera & teks

- [x] **Volume Booster & Equalizer** (`#/volume-booster`): keraskan atau
  kecilkan suara file audio/video (dB, dengan limiter supaya tidak pecah),
  normalisasi ke −14/−16 LUFS (pengukur loudness sendiri), bass boost dan EQ
  10 band dengan pratinjau langsung, lalu simpan (video: gambar disalin,
  audio di-encode ulang; `ensureAudioEncoder`). Tulis jelas bahwa volume HP
  sendiri tidak bisa diatur dari browser.
- [x] **Kamera & Cermin** (`#/kamera`): foto dan video dari webcam/kamera HP
  (pilih kamera dan resolusi), mode cermin, timer, grid, foto beruntun, filter
  ringan; hasil langsung ke Edit Foto atau Potong Video. Halaman varian
  `cermin` dan `tes-webcam`.
- [x] **Kaca Pembesar** (`#/kaca-pembesar`): kamera belakang dengan zoom
  (zoom optik lewat `MediaStreamTrack` bila ada, lalu digital), senter,
  bekukan gambar, kontras tinggi/negatif untuk membaca, dan simpan foto.
- [x] **Pemutar Musik & Video** (`#/pemutar`): buka file atau folder lokal,
  playlist, acak/ulang, kecepatan tanpa mengubah nada, loop A–B, subtitle
  SRT/VTT, picture-in-picture, Media Session (kontrol dari layar kunci);
  format yang tidak bisa diputar browser diarahkan ke Ubah Format Video/
  Audio.
- [x] **Angka & Pilihan Acak** (`#/acak`): angka acak (rentang, banyak
  angka, tanpa ulang), ya/tidak, pilih dari daftar, acak urutan; dari
  `crypto.getRandomValues`. Berbagi komponen dengan Undian dan Dadu.
- [x] **Papan Klip** (`#/papan-klip`): potongan teks tersimpan (alamat,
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

- [x] **Roda Putar & Bagi Kelompok** di `#/undian`: mode roda yang diputar
  (animasi CSS, hasil tetap dari angka acak aman yang dipilih lebih dulu) dan
  mode bagi kelompok (jumlah kelompok atau jumlah orang per kelompok, bisa
  diacak ulang dan disalin). Cocok untuk guru dan acara kantor.

## Hari 49 — 2026-12-09 · Waktu

- [x] **Timer Pomodoro** (`#/pomodoro`): fokus/istirahat yang bisa diatur,
  hitungan dari jam (bukan interval, jadi tetap tepat saat tab di latar),
  notifikasi dan bunyi saat sesi selesai, dan layar tetap menyala lewat Wake
  Lock bila didukung.
- [x] **Stopwatch & Timer** (`#/stopwatch`): stopwatch dengan lap, timer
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

- [x] **Tulisan Keren** (`#/tulisan-keren`): ubah teks ke huruf Unicode
  bergaya (tebal, miring, script, double-struck, bulat, dan lainnya) untuk bio
  IG/TikTok, salin dengan satu ketukan. Beri tahu bahwa pembaca layar dan
  pencarian tidak membacanya sebagai huruf biasa.
- [x] **Angka Romawi & Ukuran Baju/Sepatu** di `#/unit-converter`: Romawi ⇄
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

- [x] **Waterpass & Meter Desibel** (`#/waterpass`): waterpass dari sensor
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


## Tool per profesi — menuju 1000 tool

Disusun 2026-12-14 dari brainstorm tool per profesi (108 profesi, 10 sektor;
spreadsheet lengkapnya di project files `brainstorm/toowl-tool-per-profesi.xlsx`).
Hitungannya: 244 tool sudah ada + 45 yang sudah ada di batch atas
+ 737 tool baru di bawah = 1026 tool. 26 ide lain cukup jadi perluasan tool lama
(daftar paling bawah). Tool yang dipakai beberapa profesi hanya ditulis sekali
dan profesinya disebut di "Untuk".

Cara mengerjakan: ambil batch "Profesi" berikutnya setelah batch harian di atas
habis (atau selipkan bila data Search Console berkata lain), beri tanggal saat
dijadwalkan, lalu pindahkan ke CHANGELOG seperti biasa. Fase 1 dulu: tool yang
banyak dicari di Indonesia dan cukup dibangun di browser tanpa API. Aturan yang
sama tetap berlaku: jalan penuh di browser, tanpa upload, dwibahasa, angka/tarif
di satu file data dengan tanggal cek, dan "perkiraan, bukan nasihat resmi" untuk
hitungan teknis, pajak, dan hukum. Slug di bawah usulan; boleh diganti saat
dibangun.

## Profesi 000 · Fondasi bersama (sebelum Fase 1)

Mesin yang dipakai banyak tool profesi; bangun sekali di `src/lib/`.

- [ ] **Foto Lapangan → Laporan PDF** (`src/lib/field-report.ts` + tool
  `#/foto-lapangan`): kamera dengan cap waktu, GPS, dan catatan di foto, lalu
  beberapa foto + isian + tanda tangan jadi PDF/WA. Dipakai laporan proyek,
  inspeksi K3, bukti antar kurir, patroli satpam, servis teknisi.
- [ ] **Mesin RAB / daftar item × harga** (`src/lib/line-items.ts`): baris item,
  volume, satuan, harga, kelompok, subtotal, PPN, ekspor PDF/Excel. Dipakai RAB
  bangunan, RAB listrik, penawaran, quotation, nota servis.
- [ ] **Mesin register & rekap** (`src/lib/register.ts`): daftar record per orang/
  item dengan device sync, filter tanggal, rekap bulanan, ekspor Excel. Dipakai
  buku tamu, absen tukang, register posyandu, simpan pinjam, iuran warga.
- [ ] **Mesin formulir → PDF** (`src/lib/form-pdf.ts`): templat isian (teks,
  pilihan, centang, foto, tanda tangan) jadi PDF rapi. Dipakai checklist
  inspeksi, izin kerja, surat pengantar, kontrak, formulir klinik.
- [ ] **Halaman koleksi per profesi** (`/for/<profesi>/`, `/id/untuk/<profesi>/`):
  daftar tool yang cocok untuk satu profesi dari tag `professions` di registry,
  dibuat `scripts/seo.mjs`. Langsung bisa diisi tool yang sudah ada.

## Profesi 001 · Fase 1 · Konstruksi & Teknik: Tukang bangunan & mandor, Arsitek & drafter

- [ ] **RAB Sederhana** (`#/rab-sederhana`): Item pekerjaan × volume × harga satuan, kelompok pekerjaan, ekspor PDF/Excel. _Untuk: Tukang bangunan & mandor._
- [ ] **Kalkulator Besi Beton** (`#/kalkulator-besi-beton`): Berat besi per diameter, jumlah batang 12 m, daftar potongan. _Untuk: Tukang bangunan & mandor._
- [ ] **Kalkulator Cor Beton** (`#/kalkulator-cor-beton`): Volume kolom/balok/plat → semen, pasir, split per mutu K. _Untuk: Tukang bangunan & mandor._
- [ ] **Absen & Upah Tukang** (`#/absen-dan-upah-tukang`): Absen harian, upah, lembur, kasbon, rekap gajian mingguan. _Untuk: Tukang bangunan & mandor._
- [ ] **Skala Gambar** (`#/skala-gambar`): Ukuran nyata ⇄ ukuran di kertas untuk skala 1:50, 1:100, dst. _Untuk: Arsitek & drafter._

## Profesi 002 · Fase 1 · Konstruksi & Teknik: Arsitek & drafter, Insinyur sipil & surveyor, Teknisi listrik

- [ ] **Denah Sederhana** (`#/denah-sederhana`): Gambar denah kotak-kotak dengan ukuran, ekspor PNG/PDF. _Untuk: Arsitek & drafter._
- [ ] **Konversi Koordinat UTM ⇄ Lat/Long** (`#/konversi-koordinat-utm-lat-long`): Termasuk zona UTM Indonesia (46–54). _Untuk: Insinyur sipil & surveyor._
- [ ] **Hukum Ohm & Daya** (`#/hukum-ohm-dan-daya`): V, I, R, P satu fasa dan tiga fasa dengan cos φ. _Untuk: Teknisi listrik._
- [ ] **Ukuran Kabel & MCB** (`#/ukuran-kabel-dan-mcb`): Beban & panjang → mm², susut tegangan, rating MCB. _Untuk: Teknisi listrik._
- [ ] **Kode Warna Resistor** (`#/kode-warna-resistor`): Gelang warna ⇄ nilai resistor 4/5/6 band. _Untuk: Teknisi listrik._

## Profesi 003 · Fase 1 · Konstruksi & Teknik: Teknisi AC & kulkas, Tukang las & bengkel bubut, Tukang kayu & furnitur

- [ ] **Tabel Tekanan Freon** (`#/tabel-tekanan-freon`): Suhu ⇄ tekanan untuk R32, R410A, R22, R134a. _Untuk: Teknisi AC & kulkas._
- [ ] **Kalkulator Berat Plat & Pipa Besi** (`#/kalkulator-berat-plat-dan-pipa-besi`): Ukuran → berat per batang/lembar. _Untuk: Tukang las & bengkel bubut._
- [ ] **Kalkulator Kubikasi Kayu** (`#/kalkulator-kubikasi-kayu`): P × L × T → m³, harga per kubik. _Untuk: Tukang kayu & furnitur._
- [ ] **Optimasi Potong Plywood** (`#/optimasi-potong-plywood`): Daftar potongan → tata letak di lembar 122×244. _Untuk: Tukang kayu & furnitur._
- [ ] **Moodboard Maker** (`#/moodboard-maker`): Susun foto, warna, material jadi papan inspirasi. _Untuk: Desainer interior._

## Profesi 004 · Fase 1 · K3 & Industri: Safety officer / Ahli K3

- [ ] **HIRADC / JSA Builder** (`#/hiradc-jsa-builder`): Bahaya → risiko 5×5 → pengendalian berhierarki → PDF/Excel. _Untuk: Safety officer / Ahli K3._
- [ ] **Checklist Inspeksi K3** (`#/checklist-inspeksi-k3`): Templat APD/APAR/scaffolding, foto temuan, laporan PDF. _Untuk: Safety officer / Ahli K3._
- [ ] **Statistik Kecelakaan Kerja** (`#/statistik-kecelakaan-kerja`): Frequency Rate, Severity Rate, LTIFR, TRIR. _Untuk: Safety officer / Ahli K3._
- [ ] **Kalkulator APAR** (`#/kalkulator-apar`): Luas & kelas bahaya → jumlah, jenis, dan jarak APAR. _Untuk: Safety officer / Ahli K3._
- [ ] **Rambu & Poster K3** (`#/rambu-dan-poster-k3`): Pembuat rambu K3 (bahaya, wajib, larangan) siap cetak. _Untuk: Safety officer / Ahli K3._

## Profesi 005 · Fase 1 · K3 & Industri: Operator produksi & QC, Teknisi maintenance, Petugas gudang & logistik

- [ ] **Lembar Periksa (Check Sheet)** (`#/lembar-periksa-check-sheet`): Tally cacat per jenis per jam, rekap otomatis. _Untuk: Operator produksi & QC._
- [ ] **Diagram Pareto** (`#/diagram-pareto`): Data cacat → pareto 80/20. _Untuk: Operator produksi & QC._
- [ ] **Jadwal Perawatan Preventif** (`#/jadwal-perawatan-preventif`): Mesin & interval → kalender PM, status lewat jadwal. _Untuk: Teknisi maintenance._
- [ ] **Kalkulator Kapasitas Kontainer** (`#/kalkulator-kapasitas-kontainer`): Ukuran barang → muat berapa di kontainer 20/40 ft. _Untuk: Petugas gudang & logistik._

## Profesi 006 · Fase 1 · Pendidikan: Guru TK & PAUD, Guru SD/SMP/SMA

- [ ] **Lembar Menebalkan Huruf** (`#/lembar-menebalkan-huruf`): Generator latihan tracing huruf/angka/nama anak. _Untuk: Guru TK & PAUD._
- [ ] **Pembuat Soal & Paket Acak** (`#/pembuat-soal-dan-paket-acak`): Bank soal → paket A/B/C, kunci, ekspor DOCX/PDF. _Untuk: Guru SD/SMP/SMA._
- [ ] **Analisis Butir Soal** (`#/analisis-butir-soal`): Kesukaran, daya beda, pengecoh, KR-20 dari Excel. _Untuk: Guru SD/SMP/SMA._
- [ ] **Deskripsi Rapor Otomatis** (`#/deskripsi-rapor-otomatis`): Nilai per TP → kalimat capaian Kurikulum Merdeka. _Untuk: Guru SD/SMP/SMA._
- [ ] **Modul Ajar / RPP** (`#/modul-ajar-rpp`): Templat CP, TP, ATP, kegiatan, asesmen → DOCX. _Untuk: Guru SD/SMP/SMA._

## Profesi 007 · Fase 1 · Pendidikan: Guru SD/SMP/SMA, Guru BK, Dosen & peneliti

- [ ] **Lembar Kerja Matematika Acak** (`#/lembar-kerja-matematika-acak`): Soal hitung acak per level + kunci. _Untuk: Guru SD/SMP/SMA._
- [ ] **Angket Minat Bakat (RIASEC)** (`#/angket-minat-bakat-riasec`): Kuesioner Holland → tipe minat dan saran jurusan. _Untuk: Guru BK._
- [ ] **Kalkulator Ukuran Sampel** (`#/kalkulator-ukuran-sampel`): Slovin, Krejcie-Morgan, Cochran. _Untuk: Dosen & peneliti._
- [ ] **Uji Statistik Dasar** (`#/uji-statistik-dasar`): Uji t, chi-square, korelasi dari data tempel. _Untuk: Dosen & peneliti._
- [ ] **Uji Validitas & Reliabilitas** (`#/uji-validitas-dan-reliabilitas`): Korelasi item-total, Cronbach alpha dari data kuesioner. _Untuk: Dosen & peneliti._

## Profesi 008 · Fase 1 · Pendidikan: Pelajar & mahasiswa, Guru les & bimbel

- [ ] **Template Skripsi** (`#/template-skripsi`): Format margin, heading, daftar isi sesuai pedoman kampus. _Untuk: Pelajar & mahasiswa._
- [ ] **Tabel Periodik Interaktif** (`#/tabel-periodik-interaktif`): Unsur, massa atom, konfigurasi elektron. _Untuk: Pelajar & mahasiswa._
- [ ] **Kalkulator Kimia** (`#/kalkulator-kimia`): Mol, molaritas, pengenceran, pH. _Untuk: Pelajar & mahasiswa._
- [ ] **Grafik Fungsi** (`#/grafik-fungsi`): Gambar grafik f(x) dan titik potong. _Untuk: Pelajar & mahasiswa._
- [ ] **Jadwal & Absen Murid Les** (`#/jadwal-dan-absen-murid-les`): Jadwal per murid, absen, sisa pertemuan. _Untuk: Guru les & bimbel._

## Profesi 009 · Fase 1 · Pendidikan: Guru ngaji & TPQ, Pelatih & trainer korporat

- [ ] **Buku Prestasi Iqro/Tahfidz** (`#/buku-prestasi-iqro-tahfidz`): Catatan halaman/ayat per santri, grafik progres. _Untuk: Guru ngaji & TPQ._
- [ ] **Pre-test & Post-test** (`#/pre-test-dan-post-test`): Soal → skor sebelum/sesudah dan peningkatan. _Untuk: Pelatih & trainer korporat._

## Profesi 010 · Fase 1 · Kesehatan: Dokter umum, Perawat

- [ ] **Kalkulator Skor Klinis** (`#/kalkulator-skor-klinis`): GCS, qSOFA, CURB-65, Wells, CHA2DS2-VASc, NEWS2. _Untuk: Dokter umum._ Medis: disclaimer, sumber rumus, tandai `webOnly`.
- [ ] **Konversi Satuan Lab** (`#/konversi-satuan-lab`): mg/dL ⇄ mmol/L untuk gula, kolesterol, kreatinin, dll. _Untuk: Dokter umum._ Medis: disclaimer, sumber rumus, tandai `webOnly`.
- [ ] **Surat Keterangan Sehat** (`#/surat-keterangan-sehat`): Templat surat sehat/sakit klinik siap cetak. _Untuk: Dokter umum._
- [ ] **Tetesan Infus** (`#/tetesan-infus`): Volume, durasi, faktor tetes → tpm, dan kapan infus habis. _Untuk: Perawat._ Medis: disclaimer, sumber rumus, tandai `webOnly`.
- [ ] **Balance Cairan & IWL** (`#/balance-cairan-dan-iwl`): Intake, output, IWL → balance per 24 jam. _Untuk: Perawat._ Medis: disclaimer, sumber rumus, tandai `webOnly`.

## Profesi 011 · Fase 1 · Kesehatan: Perawat, Bidan

- [ ] **Skala Jatuh Morse & Humpty Dumpty** (`#/skala-jatuh-morse-dan-humpty-dumpty`): Skor risiko jatuh dewasa dan anak. _Untuk: Perawat._ Medis: disclaimer, sumber rumus, tandai `webOnly`.
- [ ] **Hitung Nadi & Napas** (`#/hitung-nadi-dan-napas`): Ketuk 15/30/60 detik → per menit. _Untuk: Perawat._
- [ ] **Jadwal Dinas Perawat** (`#/jadwal-dinas-perawat`): Shift pagi/sore/malam per bulan dengan aturan libur. _Untuk: Perawat._
- [ ] **Asuhan Keperawatan SDKI** (`#/asuhan-keperawatan-sdki`): Cari diagnosa SDKI, luaran SLKI, intervensi SIKI. _Untuk: Perawat._
- [ ] **Jadwal Imunisasi Anak** (`#/jadwal-imunisasi-anak`): Tanggal lahir → jadwal IDAI/Kemenkes, cetak. _Untuk: Bidan._

## Profesi 012 · Fase 1 · Kesehatan: Bidan, Apoteker & toko obat, Ahli gizi

- [ ] **Timer Kontraksi** (`#/timer-kontraksi`): Durasi dan jarak kontraksi, tanda ke faskes. _Untuk: Bidan._
- [ ] **Kalkulator KB Suntik** (`#/kalkulator-kb-suntik`): Tanggal suntik → jadwal kembali 1/3 bulan. _Untuk: Bidan._
- [ ] **Etiket Obat** (`#/etiket-obat`): Aturan pakai, etiket putih/biru, cetak label. _Untuk: Apoteker & toko obat._
- [ ] **Jadwal Minum Obat** (`#/jadwal-minum-obat`): Beberapa obat → jadwal dan pengingat. _Untuk: Apoteker & toko obat._
- [ ] **Kebutuhan Energi** (`#/kebutuhan-energi`): Harris-Benedict/Mifflin → kkal dan makronutrien. _Untuk: Ahli gizi._ Medis: disclaimer, sumber rumus, tandai `webOnly`.

## Profesi 013 · Fase 1 · Kesehatan: Ahli gizi, Fisioterapis, Dokter gigi

- [ ] **Tabel Komposisi Pangan** (`#/tabel-komposisi-pangan`): Cari kalori, protein, lemak per 100 g (TKPI). _Untuk: Ahli gizi._
- [ ] **Timer Latihan Repetisi** (`#/timer-latihan-repetisi`): Set, repetisi, istirahat dengan suara. _Untuk: Fisioterapis._
- [ ] **Odontogram** (`#/odontogram`): Tandai kondisi gigi pada diagram, ekspor PDF. _Untuk: Dokter gigi._
- [ ] **Kalkulator Pengenceran Larutan** (`#/kalkulator-pengenceran-larutan`): C1V1 = C2V2, serial dilution. _Untuk: Analis laboratorium._
- [ ] **Register Posyandu** (`#/register-posyandu`): Data balita, penimbangan bulanan, status N/T. _Untuk: Kader posyandu._

## Profesi 014 · Fase 1 · Kesehatan: Kader posyandu, Dokter hewan & groomer, Psikolog & konselor

- [ ] **Rekap SKDN** (`#/rekap-skdn`): Laporan S, K, D, N bulanan otomatis. _Untuk: Kader posyandu._
- [ ] **Kartu Vaksin Hewan** (`#/kartu-vaksin-hewan`): Jadwal vaksin kucing/anjing dan pengingat. _Untuk: Dokter hewan & groomer._
- [ ] **Latihan Napas Kotak** (`#/latihan-napas-kotak`): Panduan napas 4-4-4-4 dengan animasi. _Untuk: Psikolog & konselor._
- [ ] **Pencarian Kode ICD-10** (`#/pencarian-kode-icd-10`): Cari kode diagnosa ICD-10 bahasa Indonesia. _Untuk: Petugas rekam medis & admin klinik._

## Profesi 015 · Fase 1 · Transportasi & Logistik: Kurir paket, Ojol & taksi online, Sopir truk & ekspedisi

- [ ] **Daftar Antar** (`#/daftar-antar`): Daftar alamat, urutkan, buka di Maps, centang terkirim. _Untuk: Kurir paket._
- [ ] **Rekap COD & Setoran** (`#/rekap-cod-dan-setoran`): Uang ditagih vs disetor, selisih. _Untuk: Kurir paket._
- [ ] **Bukti Antar (POD)** (`#/bukti-antar-pod`): Foto + jam + GPS + tanda tangan penerima → PDF/WA. _Untuk: Kurir paket._
- [ ] **Pendapatan Bersih Ojol** (`#/pendapatan-bersih-ojol`): Order, potongan aplikasi, bensin, makan → bersih per jam. _Untuk: Ojol & taksi online._
- [ ] **Uang Jalan Sopir** (`#/uang-jalan-sopir`): Solar, tol, makan, retribusi → uang jalan per rit. _Untuk: Sopir truk & ekspedisi._

## Profesi 016 · Fase 1 · Transportasi & Logistik: Penerbangan & pelayaran (kru)

- [ ] **Konversi Zona Waktu Penerbangan** (`#/konversi-zona-waktu-penerbangan`): UTC ⇄ lokal, durasi terbang. _Untuk: Penerbangan & pelayaran (kru)._

## Profesi 017 · Fase 1 · Pertanian & Perikanan: Petani padi & palawija, Petani hortikultura & hidroponik

- [ ] **Kalkulator Pupuk** (`#/kalkulator-pupuk`): Dosis per ha → per luas sawah (m², tumbak, bata), campuran NPK. _Untuk: Petani padi & palawija._
- [ ] **Takaran Pestisida per Tangki** (`#/takaran-pestisida-per-tangki`): ml/gram per tangki 14/16 L, jumlah tangki. _Untuk: Petani padi & palawija._
- [ ] **Analisa Usaha Tani** (`#/analisa-usaha-tani`): Biaya vs hasil → laba, BEP harga gabah. _Untuk: Petani padi & palawija._
- [ ] **Konversi Luas Lokal** (`#/konversi-luas-lokal`): Tumbak, bata, bau, ru, are, hektare. _Untuk: Petani padi & palawija._
- [ ] **Kalkulator Nutrisi AB Mix** (`#/kalkulator-nutrisi-ab-mix`): Target PPM/EC → takaran AB mix per liter. _Untuk: Petani hortikultura & hidroponik._

## Profesi 018 · Fase 1 · Pertanian & Perikanan: Peternak sapi & kambing, Peternak ayam, Pembudidaya ikan

- [ ] **Taksiran Bobot Ternak** (`#/taksiran-bobot-ternak`): Lingkar dada → bobot (Schoorl/Winter). _Untuk: Peternak sapi & kambing._
- [ ] **HPL Ternak** (`#/hpl-ternak`): Tanggal kawin → perkiraan lahir sapi/kambing/domba. _Untuk: Peternak sapi & kambing._
- [ ] **FCR & IP Broiler** (`#/fcr-dan-ip-broiler`): Pakan, bobot, deplesi → FCR dan indeks performa. _Untuk: Peternak ayam._
- [ ] **Kalkulator Kolam Lele/Nila** (`#/kalkulator-kolam-lele-nila`): Padat tebar, pakan per hari, FCR, panen. _Untuk: Pembudidaya ikan._
- [ ] **Kalkulator Tambak Udang** (`#/kalkulator-tambak-udang`): Padat tebar, ABW, SR, biomassa, FCR. _Untuk: Petambak udang._

## Profesi 019 · Fase 1 · Usaha & Dagang: Pedagang warung & toko kelontong, Penjual online (marketplace)

- [ ] **Buku Kasbon Pelanggan** (`#/buku-kasbon-pelanggan`): Utang pelanggan per nama, tagih via WA. _Untuk: Pedagang warung & toko kelontong._
- [ ] **Label Harga Rak** (`#/label-harga-rak`): Label harga dengan barcode massal. _Untuk: Pedagang warung & toko kelontong._
- [ ] **Kalkulator Fee Marketplace** (`#/kalkulator-fee-marketplace`): Harga jual → potongan admin, ongkir, voucher → bersih. _Untuk: Penjual online (marketplace)._
- [ ] **Size Chart Maker** (`#/size-chart-maker`): Tabel ukuran jadi gambar untuk listing. _Untuk: Penjual online (marketplace)._
- [ ] **Foto Produk Latar Putih** (`#/foto-produk-latar-putih`): Batch latar putih 1:1 untuk marketplace. _Untuk: Penjual online (marketplace)._

## Profesi 020 · Fase 1 · Usaha & Dagang: Usaha kuliner & katering, Barista & kafe, Penjahit & konveksi

- [ ] **Skala Resep** (`#/skala-resep`): Ubah jumlah porsi, bahan menyesuaikan. _Untuk: Usaha kuliner & katering._
- [ ] **HPP per Porsi** (`#/hpp-per-porsi`): Resep + harga bahan → HPP, food cost %. _Untuk: Usaha kuliner & katering._
- [ ] **Label Makanan** (`#/label-makanan`): Komposisi, tanggal produksi/kedaluwarsa, P-IRT, halal. _Untuk: Usaha kuliner & katering._
- [ ] **Rasio Seduh Kopi** (`#/rasio-seduh-kopi`): Kopi : air untuk V60, French press, espresso. _Untuk: Barista & kafe._
- [ ] **Buku Ukur Pelanggan** (`#/buku-ukur-pelanggan`): Ukuran badan per pelanggan, cetak kartu ukur. _Untuk: Penjahit & konveksi._

## Profesi 021 · Fase 1 · Usaha & Dagang: Penjahit & konveksi, Salon, barbershop & MUA, Laundry

- [ ] **Kebutuhan Kain** (`#/kebutuhan-kain`): Model & ukuran → meter kain per lebar kain. _Untuk: Penjahit & konveksi._
- [ ] **Buku Booking** (`#/buku-booking`): Jadwal pelanggan per kapster/MUA. _Untuk: Salon, barbershop & MUA._
- [ ] **Nota Laundry** (`#/nota-laundry`): Kiloan/satuan, tanggal ambil, cetak nota. _Untuk: Laundry._
- [ ] **Nota Servis Bengkel** (`#/nota-servis-bengkel`): Plat, km, jasa + sparepart, garansi → nota. _Untuk: Montir & bengkel._
- [ ] **Kalkulator CC & Bore Up** (`#/kalkulator-cc-dan-bore-up`): Diameter × langkah → CC, rasio kompresi. _Untuk: Montir & bengkel._

## Profesi 022 · Fase 1 · Usaha & Dagang: Fotokopi & percetakan, Pemilik kos & kontrakan, Agen properti

- [ ] **Kalkulator Harga Cetak** (`#/kalkulator-harga-cetak`): Kertas, warna, jilid, laminasi → harga. _Untuk: Fotokopi & percetakan._
- [ ] **Imposition Booklet** (`#/imposition-booklet`): Susun halaman untuk cetak buku lipat. _Untuk: Fotokopi & percetakan._
- [ ] **Kwitansi Sewa Bulanan** (`#/kwitansi-sewa-bulanan`): Tagihan per kamar, kwitansi, pengingat WA. _Untuk: Pemilik kos & kontrakan._
- [ ] **Biaya Jual Beli Rumah** (`#/biaya-jual-beli-rumah`): BPHTB, PPh penjual, AJB, notaris. _Untuk: Agen properti._
- [ ] **Brosur Listing Properti** (`#/brosur-listing-properti`): Foto + spesifikasi → gambar feed/story & PDF. _Untuk: Agen properti._

## Profesi 023 · Fase 1 · Usaha & Dagang: Agen travel & umroh, Event organizer & wedding organizer, Hotel, homestay & resepsionis

- [ ] **Itinerary Maker** (`#/itinerary-maker`): Jadwal perjalanan harian → PDF cantik. _Untuk: Agen travel & umroh._
- [ ] **Anggaran Pernikahan** (`#/anggaran-pernikahan`): Kategori biaya, DP, sisa bayar. _Untuk: Event organizer & wedding organizer._
- [ ] **Daftar Tamu & RSVP** (`#/daftar-tamu-dan-rsvp`): Daftar undangan, konfirmasi, QR check-in. _Untuk: Event organizer & wedding organizer._
- [ ] **Kalender Okupansi Kamar** (`#/kalender-okupansi-kamar`): Kamar × tanggal, booking, check-in/out. _Untuk: Hotel, homestay & resepsionis._
- [ ] **Yield & Susut Bahan** (`#/yield-dan-susut-bahan`): Berat kotor → bersih, yield %, harga per kg bersih. _Untuk: Chef & dapur restoran._

## Profesi 024 · Fase 1 · Usaha & Dagang: Pedagang emas & pegadaian, Teknisi jaringan & RT-RW net, Pedagang pasar sayur, buah & daging

- [ ] **Kalkulator Harga Emas** (`#/kalkulator-harga-emas`): Gram × kadar (karat) × harga → nilai. _Untuk: Pedagang emas & pegadaian._
- [ ] **Tagihan Pelanggan RT-RW Net** (`#/tagihan-pelanggan-rt-rw-net`): Paket, tagihan bulanan, isolir telat bayar. _Untuk: Teknisi jaringan & RT-RW net._
- [ ] **Timbangan Hitung Harga** (`#/timbangan-hitung-harga`): Berat × harga per kg cepat dengan ons/kg. _Untuk: Pedagang pasar sayur, buah & daging._
- [ ] **Karcis Parkir** (`#/karcis-parkir`): Karcis bernomor, jam masuk, tarif per jam. _Untuk: Juru parkir & pengelola parkir._
- [ ] **Mockup Kaos & Merchandise** (`#/mockup-kaos-dan-merchandise`): Desain → mockup kaos, mug, totebag. _Untuk: Pengusaha percetakan sablon & merchandise._

## Profesi 025 · Fase 1 · Kantor & Profesional: HRD & personalia, Akuntan & finance

- [ ] **Sisa Cuti** (`#/sisa-cuti`): Jatah, terpakai, cuti bersama → sisa. _Untuk: HRD & personalia._
- [ ] **Surat Keputusan & Kontrak Kerja** (`#/surat-keputusan-dan-kontrak-kerja`): PKWT, PKWTT, SK pengangkatan, surat peringatan. _Untuk: HRD & personalia._
- [ ] **Jurnal Umum & Buku Besar** (`#/jurnal-umum-dan-buku-besar`): Jurnal → buku besar → neraca saldo. _Untuk: Akuntan & finance._
- [ ] **Penyusutan Aset** (`#/penyusutan-aset`): Garis lurus, saldo menurun, per kelompok pajak. _Untuk: Akuntan & finance._
- [ ] **Kalkulator NPV, IRR & Payback** (`#/kalkulator-npv-irr-dan-payback`): Kelayakan investasi. _Untuk: Akuntan & finance._

## Profesi 026 · Fase 1 · Kantor & Profesional: Akuntan & finance, Konsultan & staf pajak, Admin & sekretaris

- [ ] **Kalkulator BEP** (`#/kalkulator-bep`): Biaya tetap, variabel, harga → titik impas. _Untuk: Akuntan & finance._
- [ ] **Kalkulator PPh Badan** (`#/kalkulator-pph-badan`): Laba fiskal → PPh terutang, fasilitas pasal 31E. _Untuk: Konsultan & staf pajak._
- [ ] **Agenda Surat Masuk & Keluar** (`#/agenda-surat-masuk-dan-keluar`): Nomor surat otomatis, arsip. _Untuk: Admin & sekretaris._
- [ ] **Kop Surat Maker** (`#/kop-surat-maker`): Logo + identitas → kop surat DOCX/PDF. _Untuk: Admin & sekretaris._
- [ ] **Kalkulator Komisi Sales** (`#/kalkulator-komisi-sales`): Target, pencapaian, tier → komisi. _Untuk: Sales & marketing._

## Profesi 027 · Fase 1 · Kantor & Profesional: Sales & marketing, Notaris, pengacara & legal, Customer service

- [ ] **Penawaran Harga (Quotation)** (`#/penawaran-harga-quotation`): Produk, diskon, PPN → quotation PDF. _Untuk: Sales & marketing._
- [ ] **UTM Builder** (`#/utm-builder`): Link dengan parameter UTM. _Untuk: Sales & marketing._
- [ ] **Hitung Masa Daluwarsa & Tenggat** (`#/hitung-masa-daluwarsa-dan-tenggat`): Tanggal putusan → batas banding/kasasi. _Untuk: Notaris, pengacara & legal._
- [ ] **Template Balasan CS** (`#/template-balasan-cs`): Library balasan dengan variabel nama/nomor. _Untuk: Customer service._
- [ ] **Mock Data Generator** (`#/mock-data-generator`): Nama, NIK palsu, alamat Indonesia → JSON/CSV. _Untuk: Programmer & IT._

## Profesi 028 · Fase 1 · Kantor & Profesional: Desainer grafis, Penulis, jurnalis & penerjemah, Fotografer & videografer

- [ ] **Font Pairing** (`#/font-pairing`): Kombinasi font Google dengan pratinjau. _Untuk: Desainer grafis._
- [ ] **Kalkulator DPI & Ukuran Cetak** (`#/kalkulator-dpi-dan-ukuran-cetak`): Piksel ⇄ cm pada DPI tertentu. _Untuk: Desainer grafis._
- [ ] **Kamus KBBI Offline Ringkas** (`#/kamus-kbbi-offline-ringkas`): Ejaan baku vs tidak baku. _Untuk: Penulis, jurnalis & penerjemah._
- [ ] **Kalkulator Exposure** (`#/kalkulator-exposure`): Aperture, shutter, ISO setara. _Untuk: Fotografer & videografer._
- [ ] **Golden Hour & Blue Hour** (`#/golden-hour-dan-blue-hour`): Waktu cahaya terbaik di lokasi. _Untuk: Fotografer & videografer._

## Profesi 029 · Fase 1 · Kantor & Profesional: Konten kreator, Musisi & guru musik, MC, penyiar & pembicara

- [ ] **Kalkulator Pendapatan YouTube** (`#/kalkulator-pendapatan-youtube`): Views, RPM → perkiraan pendapatan. _Untuk: Konten kreator._
- [ ] **Lirik & Chord Sheet** (`#/lirik-dan-chord-sheet`): Tulis lirik + chord → cetak rapi. _Untuk: Musisi & guru musik._
- [ ] **Timer Pembicara** (`#/timer-pembicara`): Lampu hijau/kuning/merah sisa waktu. _Untuk: MC, penyiar & pembicara._
- [ ] **Pivot Table di Browser** (`#/pivot-table-di-browser`): CSV/Excel → pivot dan grafik. _Untuk: Data analyst._
- [ ] **Pembuat Grafik dari CSV** (`#/pembuat-grafik-dari-csv`): Bar, line, pie dari data tempel. _Untuk: Data analyst._

## Profesi 030 · Fase 1 · Kantor & Profesional: Agen asuransi & perencana keuangan, Investor & trader ritel, Freelancer & pekerja lepas

- [ ] **Kalkulator Uang Pertanggungan** (`#/kalkulator-uang-pertanggungan`): Penghasilan, utang, tanggungan → UP jiwa ideal. _Untuk: Agen asuransi & perencana keuangan._
- [ ] **Kalkulator Dana Pendidikan Anak** (`#/kalkulator-dana-pendidikan-anak`): Biaya sekarang, inflasi pendidikan → target & setoran. _Untuk: Agen asuransi & perencana keuangan._
- [ ] **Kalkulator Lot & Fee Saham** (`#/kalkulator-lot-dan-fee-saham`): Lot, harga, fee beli/jual → untung bersih. _Untuk: Investor & trader ritel._
- [ ] **Kalkulator Tarif Freelance** (`#/kalkulator-tarif-freelance`): Target pendapatan & jam → tarif per jam/proyek. _Untuk: Freelancer & pekerja lepas._
- [ ] **Time Tracker per Klien** (`#/time-tracker-per-klien`): Stopwatch per proyek → rekap jam & tagihan. _Untuk: Freelancer & pekerja lepas._

## Profesi 031 · Fase 1 · Kantor & Profesional: Teller & pegawai bank

- [ ] **Hitung Pecahan Uang** (`#/hitung-pecahan-uang`): Jumlah lembar per pecahan → total & terbilang. _Untuk: Teller & pegawai bank._
- [ ] **Simulasi Deposito** (`#/simulasi-deposito`): Nominal, bunga, tenor, pajak 20% → bunga bersih. _Untuk: Teller & pegawai bank._

## Profesi 032 · Fase 1 · Pemerintahan & Sosial: Perangkat desa, RT & RW, Satpam, Pengurus masjid & DKM

- [ ] **Surat Pengantar RT/RW** (`#/surat-pengantar-rt-rw`): Templat surat pengantar, domisili, keterangan usaha. _Untuk: Perangkat desa, RT & RW._
- [ ] **Data Warga per KK** (`#/data-warga-per-kk`): Daftar KK, anggota, rekap usia & jenis kelamin. _Untuk: Perangkat desa, RT & RW._
- [ ] **Buku Tamu Digital** (`#/buku-tamu-digital`): Tamu, keperluan, jam masuk/keluar, foto, rekap Excel. _Untuk: Satpam._
- [ ] **Patroli QR** (`#/patroli-qr`): QR per titik jaga, scan saat patroli, log jam. _Untuk: Satpam._
- [ ] **Jadwal Imam & Khatib** (`#/jadwal-imam-dan-khatib`): Rotasi imam, khatib, muadzin per pekan. _Untuk: Pengurus masjid & DKM._

## Profesi 033 · Fase 1 · Pemerintahan & Sosial: Pengurus masjid & DKM, Pengurus koperasi & arisan, Pelatih olahraga & personal trainer

- [ ] **Laporan Kas Masjid Mingguan** (`#/laporan-kas-masjid-mingguan`): Pemasukan/pengeluaran → poster laporan Jumat. _Untuk: Pengurus masjid & DKM._
- [ ] **Jam Masjid Digital** (`#/jam-masjid-digital`): Layar TV jadwal sholat + iqamah countdown. _Untuk: Pengurus masjid & DKM._
- [ ] **Simpan Pinjam Koperasi** (`#/simpan-pinjam-koperasi`): Simpanan pokok/wajib, pinjaman, angsuran. _Untuk: Pengurus koperasi & arisan._
- [ ] **Hitung SHU** (`#/hitung-shu`): Jasa modal & jasa usaha per anggota. _Untuk: Pengurus koperasi & arisan._
- [ ] **Timer Interval HIIT & Tabata** (`#/timer-interval-hiit-dan-tabata`): Kerja/istirahat, ronde, suara. _Untuk: Pelatih olahraga & personal trainer._

## Profesi 034 · Fase 1 · Pemerintahan & Sosial: Pelatih olahraga & personal trainer, Atlet & pemain e-sport

- [ ] **Kalkulator Pace Lari** (`#/kalkulator-pace-lari`): Jarak & waktu → pace, prediksi waktu. _Untuk: Pelatih olahraga & personal trainer._
- [ ] **Bagan Turnamen** (`#/bagan-turnamen`): Sistem gugur & setengah kompetisi. _Untuk: Pelatih olahraga & personal trainer._
- [ ] **Sensitivitas Mouse Antar Game** (`#/sensitivitas-mouse-antar-game`): Konversi sens & eDPI. _Untuk: Atlet & pemain e-sport._

## Profesi 035 · Fase 1 · Rumah Tangga: ART, pengasuh & ibu rumah tangga

- [ ] **Menu Mingguan Keluarga** (`#/menu-mingguan-keluarga`): Rencana menu + daftar belanja otomatis. _Untuk: ART, pengasuh & ibu rumah tangga._
- [ ] **Jadwal Menyusui & Tidur Bayi** (`#/jadwal-menyusui-dan-tidur-bayi`): Catat sisi, durasi, popok. _Untuk: ART, pengasuh & ibu rumah tangga._

## Profesi 036 · Fase 2 · Konstruksi & Teknik: Tukang bangunan & mandor

- [ ] **Kalkulator Tangga** (`#/kalkulator-tangga`): Tinggi lantai → jumlah anak tangga, optrede/antrede (2R+G). _Untuk: Tukang bangunan & mandor._
- [ ] **Kalkulator Atap & Genteng** (`#/kalkulator-atap-dan-genteng`): Sudut atap → panjang kaso, luas atap, jumlah genteng per jenis. _Untuk: Tukang bangunan & mandor._
- [ ] **Galian & Urugan** (`#/galian-dan-urugan`): Volume tanah galian/urugan dan jumlah rit truk. _Untuk: Tukang bangunan & mandor._
- [ ] **Laporan Harian Proyek** (`#/laporan-harian-proyek`): Foto progres + cuaca + tenaga kerja → PDF harian. _Untuk: Tukang bangunan & mandor._
- [ ] **Kalkulator Pondasi** (`#/kalkulator-pondasi`): Pondasi batu kali/footplat → volume batu, semen, pasir. _Untuk: Tukang bangunan & mandor._
- [ ] **Kalkulator Plafon** (`#/kalkulator-plafon`): Luas plafon → gypsum/PVC, rangka hollow, sekrup. _Untuk: Tukang bangunan & mandor._

## Profesi 037 · Fase 2 · Konstruksi & Teknik: Tukang bangunan & mandor

- [ ] **Kalkulator Pagar & Teralis** (`#/kalkulator-pagar-dan-teralis`): Panjang pagar → besi hollow, cat, ongkos. _Untuk: Tukang bangunan & mandor._
- [ ] **Kalkulator Paving & Batako** (`#/kalkulator-paving-dan-batako`): Luas → jumlah paving per jenis, pasir alas. _Untuk: Tukang bangunan & mandor._
- [ ] **Kalkulator Rangka Baja Ringan** (`#/kalkulator-rangka-baja-ringan`): Luas atap → batang kanal C, reng, sekrup. _Untuk: Tukang bangunan & mandor._
- [ ] **Kalkulator Kusen & Pintu** (`#/kalkulator-kusen-dan-pintu`): Jumlah bukaan → kayu/aluminium, kaca, engsel. _Untuk: Tukang bangunan & mandor._
- [ ] **Jadwal Proyek Kurva S** (`#/jadwal-proyek-kurva-s`): Bobot pekerjaan per minggu → kurva S rencana vs realisasi. _Untuk: Tukang bangunan & mandor._
- [ ] **Kalkulator Keramik Dinding Kamar Mandi** (`#/kalkulator-keramik-dinding-kamar-mandi`): Dinding + lantai, pola, nat, sisa potong. _Untuk: Tukang bangunan & mandor._

## Profesi 038 · Fase 2 · Konstruksi & Teknik: Tukang bangunan & mandor, Arsitek & drafter

- [ ] **Opname Pekerjaan** (`#/opname-pekerjaan`): Progres per item (%) → nilai tagihan termin. _Untuk: Tukang bangunan & mandor._
- [ ] **Penawaran Harga Borongan** (`#/penawaran-harga-borongan`): Surat penawaran jasa renovasi dari RAB. _Untuk: Tukang bangunan & mandor._
- [ ] **Hitung KDB & KLB** (`#/hitung-kdb-dan-klb`): Luas lahan → luas lantai dasar dan total bangunan yang diizinkan. _Untuk: Arsitek & drafter._
- [ ] **Kebutuhan Ruang** (`#/kebutuhan-ruang`): Jumlah penghuni/aktivitas → luas ruang standar (Neufert-ish). _Untuk: Arsitek & drafter._
- [ ] **Kop & Etiket Gambar** (`#/kop-dan-etiket-gambar`): Etiket gambar kerja (proyek, skala, nomor lembar) siap tempel. _Untuk: Arsitek & drafter._
- [ ] **Kalkulator Pencahayaan Ruang** (`#/kalkulator-pencahayaan-ruang`): Luas & fungsi ruang → lux, jumlah lampu. _Untuk: Arsitek & drafter._

## Profesi 039 · Fase 2 · Konstruksi & Teknik: Arsitek & drafter, Insinyur sipil & surveyor

- [ ] **Arah Matahari & Bayangan** (`#/arah-matahari-dan-bayangan`): Posisi matahari per jam di lokasi untuk orientasi bangunan. _Untuk: Arsitek & drafter._
- [ ] **Hitung Luas Bangunan Bertingkat** (`#/hitung-luas-bangunan-bertingkat`): Luas per lantai, teras setengah, total untuk IMB/PBG. _Untuk: Arsitek & drafter._
- [ ] **Estimasi Biaya per m²** (`#/estimasi-biaya-per-m`): Tipe bangunan & kota → kisaran biaya bangun. _Untuk: Arsitek & drafter._
- [ ] **Template Presentasi Desain** (`#/template-presentasi-desain`): Moodboard + denah + render jadi PDF presentasi klien. _Untuk: Arsitek & drafter._
- [ ] **Hitung Poligon & Luas Koordinat** (`#/hitung-poligon-dan-luas-koordinat`): Daftar koordinat → luas, keliling, gambar. _Untuk: Insinyur sipil & surveyor._
- [ ] **Kalkulator Kemiringan & Elevasi** (`#/kalkulator-kemiringan-dan-elevasi`): Beda tinggi, jarak → kemiringan %, derajat. _Untuk: Insinyur sipil & surveyor._

## Profesi 040 · Fase 2 · Konstruksi & Teknik: Insinyur sipil & surveyor

- [ ] **Kalkulator Volume Cut & Fill** (`#/kalkulator-volume-cut-dan-fill`): Grid elevasi → volume galian dan timbunan. _Untuk: Insinyur sipil & surveyor._
- [ ] **Kalkulator Balok Sederhana** (`#/kalkulator-balok-sederhana`): Momen & lendutan balok tumpuan sederhana (edukasi). _Untuk: Insinyur sipil & surveyor._
- [ ] **Hitung Debit Saluran** (`#/hitung-debit-saluran`): Dimensi saluran & kemiringan → debit (Manning). _Untuk: Insinyur sipil & surveyor._
- [ ] **Kalkulator Kuat Tekan Beton** (`#/kalkulator-kuat-tekan-beton`): Hasil uji silinder/kubus → konversi mutu K ⇄ fc'. _Untuk: Insinyur sipil & surveyor._
- [ ] **Logbook Lapangan Surveyor** (`#/logbook-lapangan-surveyor`): Catatan titik, foto, koordinat, ekspor CSV/KML. _Untuk: Insinyur sipil & surveyor._
- [ ] **Kalkulator Aspal & Jalan** (`#/kalkulator-aspal-dan-jalan`): Panjang × lebar × tebal → tonase aspal. _Untuk: Insinyur sipil & surveyor._

## Profesi 041 · Fase 2 · Konstruksi & Teknik: Teknisi listrik

- [ ] **RAB Instalasi Listrik** (`#/rab-instalasi-listrik`): Titik lampu, stop kontak, panel → bahan & jasa. _Untuk: Teknisi listrik._
- [ ] **Kalkulator Panel Surya** (`#/kalkulator-panel-surya`): Beban harian → kapasitas panel, baterai, inverter. _Untuk: Teknisi listrik._
- [ ] **Kalkulator Genset & UPS** (`#/kalkulator-genset-dan-ups`): Beban → kapasitas genset/UPS dan lama backup. _Untuk: Teknisi listrik._
- [ ] **Kalkulator Kapasitor** (`#/kalkulator-kapasitor`): Perbaikan cos φ → nilai kVAR yang dibutuhkan. _Untuk: Teknisi listrik._
- [ ] **Kalkulator Grounding** (`#/kalkulator-grounding`): Resistivitas tanah → panjang/jumlah batang arde. _Untuk: Teknisi listrik._
- [ ] **Hitung Lilitan Trafo** (`#/hitung-lilitan-trafo`): Tegangan primer/sekunder → jumlah lilitan dan kawat. _Untuk: Teknisi listrik._

## Profesi 042 · Fase 2 · Konstruksi & Teknik: Teknisi listrik, Teknisi AC & kulkas, Tukang las & bengkel bubut

- [ ] **Kode Warna Kabel** (`#/kode-warna-kabel`): Standar warna kabel PUIL/IEC untuk fasa, netral, arde. _Untuk: Teknisi listrik._
- [ ] **Nota Servis AC** (`#/nota-servis-ac`): Cuci, isi freon, bongkar pasang → nota & garansi. _Untuk: Teknisi AC & kulkas._
- [ ] **Pengingat Servis Pelanggan** (`#/pengingat-servis-pelanggan`): Daftar pelanggan dan jadwal cuci AC berikutnya. _Untuk: Teknisi AC & kulkas._
- [ ] **Kalkulator Pipa AC** (`#/kalkulator-pipa-ac`): Jarak indoor-outdoor → panjang pipa, tambahan freon. _Untuk: Teknisi AC & kulkas._
- [ ] **Kode Error AC** (`#/kode-error-ac`): Cari arti kode error per merek AC. _Untuk: Teknisi AC & kulkas._
- [ ] **Kalkulator Kawat Las** (`#/kalkulator-kawat-las`): Panjang sambungan & tebal → kebutuhan elektroda. _Untuk: Tukang las & bengkel bubut._

## Profesi 043 · Fase 2 · Konstruksi & Teknik: Tukang las & bengkel bubut, Tukang kayu & furnitur

- [ ] **Kecepatan Potong & RPM Bubut** (`#/kecepatan-potong-dan-rpm-bubut`): Diameter & material → RPM dan feeding. _Untuk: Tukang las & bengkel bubut._
- [ ] **Ukuran Mur Baut & Ulir** (`#/ukuran-mur-baut-dan-ulir`): Tabel metrik/inci, mata bor tap. _Untuk: Tukang las & bengkel bubut._
- [ ] **Konversi Kekerasan Material** (`#/konversi-kekerasan-material`): HRC, HB, HV. _Untuk: Tukang las & bengkel bubut._
- [ ] **Nota & Penawaran Bengkel Las** (`#/nota-dan-penawaran-bengkel-las`): Jenis pekerjaan, bahan, ongkos → nota. _Untuk: Tukang las & bengkel bubut._
- [ ] **Kalkulator Lemari & Rak** (`#/kalkulator-lemari-dan-rak`): Ukuran lemari → kebutuhan papan, engsel, rel. _Untuk: Tukang kayu & furnitur._
- [ ] **Kalkulator Finishing Kayu** (`#/kalkulator-finishing-kayu`): Luas → plitur/cat duco/melamin. _Untuk: Tukang kayu & furnitur._

## Profesi 044 · Fase 2 · Konstruksi & Teknik: Tukang kayu & furnitur, Tukang ledeng & sanitasi, Desainer interior

- [ ] **Katalog & Penawaran Furnitur** (`#/katalog-dan-penawaran-furnitur`): Foto produk + ukuran + harga → katalog PDF. _Untuk: Tukang kayu & furnitur._
- [ ] **Kalkulator Pipa Air** (`#/kalkulator-pipa-air`): Debit & panjang → diameter pipa, kehilangan tekanan. _Untuk: Tukang ledeng & sanitasi._
- [ ] **Kapasitas Toren & Pompa** (`#/kapasitas-toren-dan-pompa`): Jumlah penghuni → ukuran toren, daya pompa. _Untuk: Tukang ledeng & sanitasi._
- [ ] **Kalkulator Septic Tank** (`#/kalkulator-septic-tank`): Jumlah penghuni → dimensi septic tank. _Untuk: Tukang ledeng & sanitasi._
- [ ] **Kalkulator Talang Air** (`#/kalkulator-talang-air`): Luas atap & curah hujan → ukuran talang. _Untuk: Tukang ledeng & sanitasi._
- [ ] **Kalkulator Wallpaper** (`#/kalkulator-wallpaper`): Ukuran dinding → jumlah roll dengan motif repeat. _Untuk: Desainer interior._

## Profesi 045 · Fase 2 · Konstruksi & Teknik: Desainer interior

- [ ] **Kalkulator Gorden** (`#/kalkulator-gorden`): Lebar jendela → kain, rel, ring, ongkos jahit. _Untuk: Desainer interior._
- [ ] **Kalkulator Karpet & Vinyl** (`#/kalkulator-karpet-dan-vinyl`): Luas lantai → box vinyl/roll karpet. _Untuk: Desainer interior._
- [ ] **Penawaran Desain Interior** (`#/penawaran-desain-interior`): Item furnitur & jasa → penawaran PDF. _Untuk: Desainer interior._

## Profesi 046 · Fase 2 · K3 & Industri: Safety officer / Ahli K3

- [ ] **Papan Hari Tanpa Kecelakaan** (`#/papan-hari-tanpa-kecelakaan`): Layar penuh "X hari tanpa kecelakaan" untuk TV pabrik. _Untuk: Safety officer / Ahli K3._
- [ ] **Dosis Kebisingan** (`#/dosis-kebisingan`): Paparan dB × durasi → dosis vs NAB 85 dBA (Permenaker 5/2018). _Untuk: Safety officer / Ahli K3._
- [ ] **Heat Stress ISBB/WBGT** (`#/heat-stress-isbb-wbgt`): Suhu basah, kering, radiasi → ISBB dan rasio kerja-istirahat. _Untuk: Safety officer / Ahli K3._
- [ ] **Beban Angkat NIOSH** (`#/beban-angkat-niosh`): Rumus NIOSH → batas beban angkat yang aman. _Untuk: Safety officer / Ahli K3._
- [ ] **Izin Kerja (Permit to Work)** (`#/izin-kerja-permit-to-work`): Kerja panas, ketinggian, ruang terbatas → formulir PDF. _Untuk: Safety officer / Ahli K3._
- [ ] **Safety Talk / Toolbox Meeting** (`#/safety-talk-toolbox-meeting`): Topik, hadir, foto, tanda tangan → satu PDF. _Untuk: Safety officer / Ahli K3._

## Profesi 047 · Fase 2 · K3 & Industri: Safety officer / Ahli K3

- [ ] **Pengingat Masa Berlaku** (`#/pengingat-masa-berlaku`): APAR, sertifikat, SIO/SILO alat, dengan status kedaluwarsa. _Untuk: Safety officer / Ahli K3._
- [ ] **Laporan Kecelakaan / Nearmiss** (`#/laporan-kecelakaan-nearmiss`): Kronologi, foto, 5 Why, tindakan perbaikan → PDF. _Untuk: Safety officer / Ahli K3._
- [ ] **Investigasi Insiden Fishbone** (`#/investigasi-insiden-fishbone`): Diagram tulang ikan dan 5 Why interaktif. _Untuk: Safety officer / Ahli K3._
- [ ] **Matriks APD per Pekerjaan** (`#/matriks-apd-per-pekerjaan`): Pekerjaan → APD wajib, cetak poster. _Untuk: Safety officer / Ahli K3._
- [ ] **Kalkulator Pencahayaan Tempat Kerja** (`#/kalkulator-pencahayaan-tempat-kerja`): Jenis pekerjaan → standar lux vs hasil ukur. _Untuk: Safety officer / Ahli K3._
- [ ] **Jalur Evakuasi** (`#/jalur-evakuasi`): Denah sederhana + titik kumpul + jalur, cetak poster. _Untuk: Safety officer / Ahli K3._

## Profesi 048 · Fase 2 · K3 & Industri: Safety officer / Ahli K3

- [ ] **Simulasi Drill Timer** (`#/simulasi-drill-timer`): Timer evakuasi dengan catatan waktu per regu. _Untuk: Safety officer / Ahli K3._
- [ ] **Lembar Data Bahan (SDS) Ringkas** (`#/lembar-data-bahan-sds-ringkas`): Ringkasan SDS jadi label tempel GHS. _Untuk: Safety officer / Ahli K3._
- [ ] **Label GHS Bahan Kimia** (`#/label-ghs-bahan-kimia`): Piktogram GHS, kata sinyal, frasa H/P → label cetak. _Untuk: Safety officer / Ahli K3._
- [ ] **Inspeksi Scaffolding Tag** (`#/inspeksi-scaffolding-tag`): Tag hijau/kuning/merah siap cetak dengan tanggal. _Untuk: Safety officer / Ahli K3._
- [ ] **Kalkulator Ventilasi Ruang Terbatas** (`#/kalkulator-ventilasi-ruang-terbatas`): Volume ruang → laju udara dan waktu purging. _Untuk: Safety officer / Ahli K3._
- [ ] **Rekap Medical Check Up** (`#/rekap-medical-check-up`): Data MCU karyawan → rekap per kategori. _Untuk: Safety officer / Ahli K3._

## Profesi 049 · Fase 2 · K3 & Industri: Safety officer / Ahli K3, Operator produksi & QC

- [ ] **Program Kerja K3 Tahunan** (`#/program-kerja-k3-tahunan`): Kegiatan K3 per bulan → kalender & persentase realisasi. _Untuk: Safety officer / Ahli K3._
- [ ] **Penilaian SMK3 Mandiri** (`#/penilaian-smk3-mandiri`): Checklist kriteria PP 50/2012 → skor capaian. _Untuk: Safety officer / Ahli K3._
- [ ] **Peta Kendali (Control Chart)** (`#/peta-kendali-control-chart`): X̄-R, p-chart dari data ukur. _Untuk: Operator produksi & QC._
- [ ] **Kalkulator Cp & Cpk** (`#/kalkulator-cp-dan-cpk`): Data ukur & batas spesifikasi → kapabilitas proses. _Untuk: Operator produksi & QC._
- [ ] **Kalkulator OEE** (`#/kalkulator-oee`): Availability × performance × quality. _Untuk: Operator produksi & QC._
- [ ] **Takt Time & Cycle Time** (`#/takt-time-dan-cycle-time`): Permintaan & waktu kerja → takt time, jumlah operator. _Untuk: Operator produksi & QC._

## Profesi 050 · Fase 2 · K3 & Industri: Operator produksi & QC, Teknisi maintenance

- [ ] **Kalkulator Sampling AQL** (`#/kalkulator-sampling-aql`): Ukuran lot & level → jumlah sampel dan batas terima. _Untuk: Operator produksi & QC._
- [ ] **Laporan Produksi Shift** (`#/laporan-produksi-shift`): Target vs aktual, downtime, reject → laporan harian. _Untuk: Operator produksi & QC._
- [ ] **Papan Andon / Target Produksi** (`#/papan-andon-target-produksi`): Layar TV target vs aktual per jam. _Untuk: Operator produksi & QC._
- [ ] **Kartu Kanban** (`#/kartu-kanban`): Buat dan cetak kartu kanban. _Untuk: Operator produksi & QC._
- [ ] **Checklist 5S / 5R** (`#/checklist-5s-5r`): Audit 5R dengan skor dan foto. _Untuk: Operator produksi & QC._
- [ ] **Kalkulator MTBF & MTTR** (`#/kalkulator-mtbf-dan-mttr`): Data kerusakan → keandalan mesin. _Untuk: Teknisi maintenance._

## Profesi 051 · Fase 2 · K3 & Industri: Teknisi maintenance, Operator alat berat & tambang

- [ ] **Work Order Perbaikan** (`#/work-order-perbaikan`): Laporan kerusakan → WO, sparepart, waktu, tanda tangan. _Untuk: Teknisi maintenance._
- [ ] **Kalkulator Belt & Pulley** (`#/kalkulator-belt-dan-pulley`): Diameter pulley → rasio, RPM, panjang belt. _Untuk: Teknisi maintenance._
- [ ] **Kalkulator Bearing** (`#/kalkulator-bearing`): Kode bearing → ukuran, umur L10. _Untuk: Teknisi maintenance._
- [ ] **Kalkulator Pelumas** (`#/kalkulator-pelumas`): Kapasitas & interval → jadwal ganti oli/grease. _Untuk: Teknisi maintenance._
- [ ] **Kalkulator Pompa & Head** (`#/kalkulator-pompa-dan-head`): Debit & head → daya pompa. _Untuk: Teknisi maintenance._
- [ ] **Kalkulator Produktivitas Excavator** (`#/kalkulator-produktivitas-excavator`): Kapasitas bucket, cycle time → m³/jam. _Untuk: Operator alat berat & tambang._

## Profesi 052 · Fase 2 · K3 & Industri: Operator alat berat & tambang, Petugas gudang & logistik

- [ ] **Kalkulator Kebutuhan Dump Truck** (`#/kalkulator-kebutuhan-dump-truck`): Produksi excavator & jarak → jumlah truk. _Untuk: Operator alat berat & tambang._
- [ ] **Konsumsi BBM Alat Berat** (`#/konsumsi-bbm-alat-berat`): HM & konsumsi/jam → solar per hari/bulan. _Untuk: Operator alat berat & tambang._
- [ ] **Logbook Hour Meter** (`#/logbook-hour-meter`): Catat HM harian, jadwal servis per jam operasi. _Untuk: Operator alat berat & tambang._
- [ ] **Kalkulator Stripping Ratio** (`#/kalkulator-stripping-ratio`): Volume OB : tonase batubara. _Untuk: Operator alat berat & tambang._
- [ ] **Checklist P2H Unit** (`#/checklist-p2h-unit`): Pemeriksaan harian unit sebelum operasi → PDF. _Untuk: Operator alat berat & tambang._
- [ ] **Kalkulator Palet** (`#/kalkulator-palet`): Ukuran kardus → susunan per palet dan per layer. _Untuk: Petugas gudang & logistik._

## Profesi 053 · Fase 2 · K3 & Industri: Petugas gudang & logistik

- [ ] **Stock Opname** (`#/stock-opname`): Scan barcode, hitung fisik vs sistem, selisih. _Untuk: Petugas gudang & logistik._
- [ ] **Kalkulator FIFO/FEFO** (`#/kalkulator-fifo-fefo`): Daftar batch & ED → urutan keluar barang. _Untuk: Petugas gudang & logistik._
- [ ] **Kalkulator Reorder Point** (`#/kalkulator-reorder-point`): Pemakaian & lead time → titik pesan ulang, safety stock. _Untuk: Petugas gudang & logistik._
- [ ] **Surat Jalan** (`#/surat-jalan`): Surat jalan/DO dengan nomor otomatis, cetak rangkap. _Untuk: Petugas gudang & logistik._
- [ ] **Label Rak & Lokasi Gudang** (`#/label-rak-dan-lokasi-gudang`): Kode lokasi + barcode → label rak cetak. _Untuk: Petugas gudang & logistik._
- [ ] **Kalkulator Kubikasi CBM** (`#/kalkulator-kubikasi-cbm`): P × L × T × jumlah → CBM dan berat volumetrik. _Untuk: Petugas gudang & logistik._

## Profesi 054 · Fase 2 · Pendidikan: Guru TK & PAUD, Guru SD/SMP/SMA

- [ ] **Kartu Huruf & Angka** (`#/kartu-huruf-dan-angka`): Flashcard bergambar siap cetak. _Untuk: Guru TK & PAUD._
- [ ] **Laporan Perkembangan Anak** (`#/laporan-perkembangan-anak`): Ceklis STPPA per aspek → rapor naratif PAUD. _Untuk: Guru TK & PAUD._
- [ ] **Jadwal Kegiatan Harian PAUD** (`#/jadwal-kegiatan-harian-paud`): Rutinitas harian bergambar untuk ditempel. _Untuk: Guru TK & PAUD._
- [ ] **Lagu & Tepuk Anak** (`#/lagu-dan-tepuk-anak`): Kumpulan lirik tepuk dengan timer & metronom. _Untuk: Guru TK & PAUD._
- [ ] **Papan Bintang Hadiah** (`#/papan-bintang-hadiah`): Reward chart per anak, cetak atau layar. _Untuk: Guru TK & PAUD._
- [ ] **Jurnal Mengajar** (`#/jurnal-mengajar`): Catatan harian per kelas, rekap bulanan. _Untuk: Guru SD/SMP/SMA._

## Profesi 055 · Fase 2 · Pendidikan: Guru SD/SMP/SMA

- [ ] **Lampu Kebisingan Kelas** (`#/lampu-kebisingan-kelas`): Mikrofon → hijau/kuning/merah layar penuh. _Untuk: Guru SD/SMP/SMA._
- [ ] **Kisi-kisi Soal** (`#/kisi-kisi-soal`): Tabel KD/TP, indikator, level kognitif, nomor soal. _Untuk: Guru SD/SMP/SMA._
- [ ] **Rubrik Penilaian** (`#/rubrik-penilaian`): Buat rubrik kriteria × level, hitung skor. _Untuk: Guru SD/SMP/SMA._
- [ ] **Leger Nilai** (`#/leger-nilai`): Rekap semua mapel per siswa dengan peringkat, ekspor Excel. _Untuk: Guru SD/SMP/SMA._
- [ ] **Remedial & Pengayaan** (`#/remedial-dan-pengayaan`): Daftar siswa di bawah KKM dan jadwal remedial. _Untuk: Guru SD/SMP/SMA._
- [ ] **Timer Kelas Visual** (`#/timer-kelas-visual`): Timer besar dengan visual pasir/lingkaran untuk aktivitas. _Untuk: Guru SD/SMP/SMA._

## Profesi 056 · Fase 2 · Pendidikan: Guru SD/SMP/SMA

- [ ] **Pemilih Siswa Acak** (`#/pemilih-siswa-acak`): Nama keluar satu per satu tanpa ulang. _Untuk: Guru SD/SMP/SMA._
- [ ] **Kartu Pelajar & Nametag** (`#/kartu-pelajar-dan-nametag`): Data siswa → kartu nama meja/kartu pelajar massal. _Untuk: Guru SD/SMP/SMA._
- [ ] **Absensi QR Siswa** (`#/absensi-qr-siswa`): QR per siswa, scan untuk hadir. _Untuk: Guru SD/SMP/SMA._
- [ ] **Penilaian Sikap & Karakter** (`#/penilaian-sikap-dan-karakter`): Ceklis observasi P5 per siswa. _Untuk: Guru SD/SMP/SMA._
- [ ] **Jadwal Piket Guru** (`#/jadwal-piket-guru`): Rotasi piket dan pengawas ujian. _Untuk: Guru SD/SMP/SMA._
- [ ] **Kartu Peserta Ujian** (`#/kartu-peserta-ujian`): Nomor, ruang, foto → kartu ujian massal. _Untuk: Guru SD/SMP/SMA._

## Profesi 057 · Fase 2 · Pendidikan: Guru SD/SMP/SMA, Guru BK

- [ ] **Denah Ruang Ujian** (`#/denah-ruang-ujian`): Nomor peserta per meja dan per ruang. _Untuk: Guru SD/SMP/SMA._
- [ ] **Kalender Pendidikan** (`#/kalender-pendidikan`): Kalender akademik semester siap cetak. _Untuk: Guru SD/SMP/SMA._
- [ ] **Surat untuk Orang Tua** (`#/surat-untuk-orang-tua`): Templat undangan rapat, pemberitahuan, izin kegiatan. _Untuk: Guru SD/SMP/SMA._
- [ ] **Hitung Nilai Akhir Berbobot** (`#/hitung-nilai-akhir-berbobot`): Formatif, sumatif, proyek → nilai akhir. _Untuk: Guru SD/SMP/SMA._
- [ ] **Catatan Konseling** (`#/catatan-konseling`): Catatan sesi per siswa terkunci di perangkat. _Untuk: Guru BK._
- [ ] **Sosiogram Kelas** (`#/sosiogram-kelas`): Pilihan teman → peta hubungan sosial kelas. _Untuk: Guru BK._

## Profesi 058 · Fase 2 · Pendidikan: Guru BK, Dosen & peneliti

- [ ] **Daftar Cek Masalah (DCM)** (`#/daftar-cek-masalah-dcm`): Angket masalah siswa → rekap per bidang. _Untuk: Guru BK._
- [ ] **Kalkulator Peluang SNBP** (`#/kalkulator-peluang-snbp`): Nilai rapor & peringkat → gambaran peluang. _Untuk: Guru BK._
- [ ] **Pohon Karier** (`#/pohon-karier`): Jurusan → profesi dan kebutuhan keterampilan. _Untuk: Guru BK._
- [ ] **Statistik Deskriptif** (`#/statistik-deskriptif`): Mean, median, SD, kuartil, histogram. _Untuk: Dosen & peneliti._
- [ ] **Skala Likert ke Skor** (`#/skala-likert-ke-skor`): Jawaban kuesioner → skor dan kategori. _Untuk: Dosen & peneliti._
- [ ] **Format Tabel APA** (`#/format-tabel-apa`): Tempel data → tabel gaya APA siap salin. _Untuk: Dosen & peneliti._

## Profesi 059 · Fase 2 · Pendidikan: Dosen & peneliti

- [ ] **Pengatur Jadwal Bimbingan** (`#/pengatur-jadwal-bimbingan`): Jadwal bimbingan mahasiswa dan catatan per sesi. _Untuk: Dosen & peneliti._
- [ ] **Rekap Nilai Kuliah** (`#/rekap-nilai-kuliah`): Bobot tugas/UTS/UAS → nilai huruf per mahasiswa. _Untuk: Dosen & peneliti._
- [ ] **Pembuat Poster Ilmiah** (`#/pembuat-poster-ilmiah`): Templat poster A0/A1 dari teks dan gambar. _Untuk: Dosen & peneliti._
- [ ] **Kalkulator H-Index** (`#/kalkulator-h-index`): Daftar sitasi → h-index, i10. _Untuk: Dosen & peneliti._
- [ ] **Gantt Penelitian** (`#/gantt-penelitian`): Jadwal penelitian per bulan siap tempel di proposal. _Untuk: Dosen & peneliti._
- [ ] **Parafrase Kutipan Checker** (`#/parafrase-kutipan-checker`): Bandingkan dua teks untuk kemiripan (lokal). _Untuk: Dosen & peneliti._

## Profesi 060 · Fase 2 · Pendidikan: Pelajar & mahasiswa

- [ ] **Hitung Jumlah Kata Skripsi per Bab** (`#/hitung-jumlah-kata-skripsi-per-bab`): Target kata per bab dan progres. _Untuk: Pelajar & mahasiswa._
- [ ] **Kalkulator Nilai Minimal UAS** (`#/kalkulator-nilai-minimal-uas`): Target nilai akhir → nilai UAS yang dibutuhkan. _Untuk: Pelajar & mahasiswa._
- [ ] **Jadwal Belajar Ujian** (`#/jadwal-belajar-ujian`): Tanggal ujian & materi → rencana belajar harian. _Untuk: Pelajar & mahasiswa._
- [ ] **Kalkulator Biaya Kuliah** (`#/kalkulator-biaya-kuliah`): UKT, kos, makan, transport → biaya per semester. _Untuk: Pelajar & mahasiswa._
- [ ] **Latihan Soal UTBK** (`#/latihan-soal-utbk`): Soal penalaran umum dan kuantitatif acak. _Untuk: Pelajar & mahasiswa._
- [ ] **Kartu Rumus** (`#/kartu-rumus`): Rumus matematika/fisika/kimia per bab siap cetak. _Untuk: Pelajar & mahasiswa._

## Profesi 061 · Fase 2 · Pendidikan: Pelajar & mahasiswa, Guru les & bimbel

- [ ] **Kalkulator Fisika** (`#/kalkulator-fisika`): GLB/GLBB, gaya, energi, listrik dengan langkah. _Untuk: Pelajar & mahasiswa._
- [ ] **Kalkulator Matriks & Persamaan** (`#/kalkulator-matriks-dan-persamaan`): Determinan, invers, SPL dengan langkah. _Untuk: Pelajar & mahasiswa._
- [ ] **Kalkulator Statistika Tugas** (`#/kalkulator-statistika-tugas`): Mean, modus, simpangan dengan cara pengerjaan. _Untuk: Pelajar & mahasiswa._
- [ ] **Tagihan SPP Les** (`#/tagihan-spp-les`): Paket pertemuan → tagihan dan kwitansi bulanan. _Untuk: Guru les & bimbel._
- [ ] **Laporan Progres Murid** (`#/laporan-progres-murid`): Nilai latihan per sesi → grafik dan laporan ke ortu. _Untuk: Guru les & bimbel._
- [ ] **Rate Card Guru Privat** (`#/rate-card-guru-privat`): Paket harga per jenjang, gambar untuk promosi. _Untuk: Guru les & bimbel._

## Profesi 062 · Fase 2 · Pendidikan: Guru ngaji & TPQ, Pustakawan

- [ ] **Jadwal Setoran Hafalan** (`#/jadwal-setoran-hafalan`): Target juz → jadwal setoran harian. _Untuk: Guru ngaji & TPQ._
- [ ] **Kartu Huruf Hijaiyah** (`#/kartu-huruf-hijaiyah`): Flashcard hijaiyah dan harakat siap cetak. _Untuk: Guru ngaji & TPQ._
- [ ] **Rapor TPQ** (`#/rapor-tpq`): Nilai bacaan, hafalan, adab → rapor PDF. _Untuk: Guru ngaji & TPQ._
- [ ] **Syahriah & Infaq Santri** (`#/syahriah-dan-infaq-santri`): Iuran bulanan per santri dan rekap. _Untuk: Guru ngaji & TPQ._
- [ ] **Tajwid Interaktif** (`#/tajwid-interaktif`): Hukum bacaan dengan contoh dan latihan. _Untuk: Guru ngaji & TPQ._
- [ ] **Katalog Buku Sederhana** (`#/katalog-buku-sederhana`): Data buku, nomor panggil, label punggung cetak. _Untuk: Pustakawan._

## Profesi 063 · Fase 2 · Pendidikan: Pustakawan, Pelatih & trainer korporat

- [ ] **Peminjaman Buku** (`#/peminjaman-buku`): Pinjam/kembali, denda keterlambatan. _Untuk: Pustakawan._
- [ ] **Kalkulator Nomor DDC** (`#/kalkulator-nomor-ddc`): Panduan klasifikasi DDC ringkas. _Untuk: Pustakawan._
- [ ] **Kartu Anggota Perpustakaan** (`#/kartu-anggota-perpustakaan`): Kartu anggota dengan barcode massal. _Untuk: Pustakawan._
- [ ] **Evaluasi Pelatihan** (`#/evaluasi-pelatihan`): Formulir kepuasan peserta → rekap grafik. _Untuk: Pelatih & trainer korporat._
- [ ] **Ice Breaking Generator** (`#/ice-breaking-generator`): Ide permainan pembuka sesi per durasi. _Untuk: Pelatih & trainer korporat._
- [ ] **Sertifikat Pelatihan Instan** (`#/sertifikat-pelatihan-instan`): Daftar peserta → sertifikat PDF. _Untuk: Pelatih & trainer korporat._

## Profesi 064 · Fase 2 · Pendidikan: Pelatih & trainer korporat

- [ ] **Timer Aktivitas Kelompok** (`#/timer-aktivitas-kelompok`): Timer besar per kelompok. _Untuk: Pelatih & trainer korporat._

## Profesi 065 · Fase 2 · Kesehatan: Dokter umum

- [ ] **Kalkulator Klinis Ginjal** (`#/kalkulator-klinis-ginjal`): eGFR CKD-EPI, Cockcroft-Gault. _Untuk: Dokter umum._ Medis: disclaimer, sumber rumus, tandai `webOnly`.
- [ ] **Kalkulator BSA & Dosis per m²** (`#/kalkulator-bsa-dan-dosis-per-m`): Luas permukaan tubuh (Mosteller). _Untuk: Dokter umum._ Medis: disclaimer, sumber rumus, tandai `webOnly`.
- [ ] **Kalkulator Risiko Kardiovaskular** (`#/kalkulator-risiko-kardiovaskular`): Skor Framingham/Globorisk ringkas. _Untuk: Dokter umum._ Medis: disclaimer, sumber rumus, tandai `webOnly`.
- [ ] **Kalkulator Usia Kehamilan USG** (`#/kalkulator-usia-kehamilan-usg`): CRL/BPD → usia kehamilan. _Untuk: Dokter umum._ Medis: disclaimer, sumber rumus, tandai `webOnly`.
- [ ] **Kalkulator Anion Gap & Osmolalitas** (`#/kalkulator-anion-gap-dan-osmolalitas`): Dari elektrolit. _Untuk: Dokter umum._ Medis: disclaimer, sumber rumus, tandai `webOnly`.
- [ ] **Kalkulator Koreksi Natrium & Kalium** (`#/kalkulator-koreksi-natrium-dan-kalium`): Defisit dan kecepatan koreksi. _Untuk: Dokter umum._ Medis: disclaimer, sumber rumus, tandai `webOnly`.

## Profesi 066 · Fase 2 · Kesehatan: Dokter umum, Perawat

- [ ] **Diagram Anatomi Interaktif** (`#/diagram-anatomi-interaktif`): Penanda lokasi keluhan untuk edukasi pasien. _Untuk: Dokter umum._
- [ ] **Edukasi Pasien Siap Cetak** (`#/edukasi-pasien-siap-cetak`): Lembar edukasi diabetes, hipertensi, dll. _Untuk: Dokter umum._
- [ ] **Kalkulator Hari Rawat & Klaim** (`#/kalkulator-hari-rawat-dan-klaim`): Tanggal masuk/keluar → hari rawat. _Untuk: Dokter umum._
- [ ] **Skala Braden** (`#/skala-braden`): Risiko luka tekan. _Untuk: Perawat._ Medis: disclaimer, sumber rumus, tandai `webOnly`.
- [ ] **Kalkulator MAP** (`#/kalkulator-map`): Tekanan arteri rata-rata dari sistol/diastol. _Untuk: Perawat._ Medis: disclaimer, sumber rumus, tandai `webOnly`.
- [ ] **Kalkulator Dosis Obat Injeksi** (`#/kalkulator-dosis-obat-injeksi`): Dosis, sediaan, pengenceran → mL. _Untuk: Perawat._ Medis: disclaimer, sumber rumus, tandai `webOnly`.

## Profesi 067 · Fase 2 · Kesehatan: Perawat

- [ ] **Kalkulator Syringe Pump** (`#/kalkulator-syringe-pump`): mcg/kg/menit ⇄ mL/jam. _Untuk: Perawat._ Medis: disclaimer, sumber rumus, tandai `webOnly`.
- [ ] **Skala Nyeri** (`#/skala-nyeri`): NRS, Wong-Baker, FLACC untuk ditunjukkan ke pasien. _Untuk: Perawat._
- [ ] **Catatan Serah Terima SBAR** (`#/catatan-serah-terima-sbar`): Templat operan pasien SBAR. _Untuk: Perawat._
- [ ] **Timer Obat Pasien** (`#/timer-obat-pasien`): Jadwal pemberian obat per pasien dengan alarm. _Untuk: Perawat._
- [ ] **Kalkulator Kebutuhan Cairan Anak** (`#/kalkulator-kebutuhan-cairan-anak`): Holliday-Segar. _Untuk: Perawat._ Medis: disclaimer, sumber rumus, tandai `webOnly`.
- [ ] **Logbook Kompetensi** (`#/logbook-kompetensi`): Catat tindakan untuk STR/SKP. _Untuk: Perawat._

## Profesi 068 · Fase 2 · Kesehatan: Bidan

- [ ] **Kalkulator Taksiran Berat Janin** (`#/kalkulator-taksiran-berat-janin`): Tinggi fundus → TBJ (Johnson-Toshach). _Untuk: Bidan._ Medis: disclaimer, sumber rumus, tandai `webOnly`.
- [ ] **Kalkulator Kenaikan BB Hamil** (`#/kalkulator-kenaikan-bb-hamil`): BMI awal → target kenaikan per minggu. _Untuk: Bidan._
- [ ] **Skor Poedji Rochjati** (`#/skor-poedji-rochjati`): Skrining risiko kehamilan. _Untuk: Bidan._ Medis: disclaimer, sumber rumus, tandai `webOnly`.
- [ ] **Partograf Digital Sederhana** (`#/partograf-digital-sederhana`): Pembukaan, DJJ, kontraksi → grafik. _Untuk: Bidan._ Medis: disclaimer, sumber rumus, tandai `webOnly`.
- [ ] **Buku KIA Digital** (`#/buku-kia-digital`): Catatan kunjungan ANC, imunisasi, tumbuh kembang. _Untuk: Bidan._
- [ ] **Jadwal Kunjungan ANC & Nifas** (`#/jadwal-kunjungan-anc-dan-nifas`): Jadwal K1–K6 dan KF. _Untuk: Bidan._

## Profesi 069 · Fase 2 · Kesehatan: Bidan, Apoteker & toko obat

- [ ] **Skor APGAR** (`#/skor-apgar`): Penilaian bayi baru lahir. _Untuk: Bidan._ Medis: disclaimer, sumber rumus, tandai `webOnly`.
- [ ] **Kalkulator Dosis Obat Anak** (`#/kalkulator-dosis-obat-anak`): mg/kgBB → mL sirup. _Untuk: Apoteker & toko obat._ Medis: disclaimer, sumber rumus, tandai `webOnly`.
- [ ] **Kalkulator Pengenceran & Racikan** (`#/kalkulator-pengenceran-dan-racikan`): Puyer/kapsul racikan → takaran per bungkus. _Untuk: Apoteker & toko obat._ Medis: disclaimer, sumber rumus, tandai `webOnly`.
- [ ] **Hitung Harga Jual Obat** (`#/hitung-harga-jual-obat`): HNA + PPN + margin → HJA. _Untuk: Apoteker & toko obat._
- [ ] **Pengingat ED Dekat** (`#/pengingat-ed-dekat`): Daftar obat yang kedaluwarsa dalam 3/6 bulan. _Untuk: Apoteker & toko obat._
- [ ] **Kartu Stok Obat** (`#/kartu-stok-obat`): Kartu stok masuk/keluar per item cetak. _Untuk: Apoteker & toko obat._

## Profesi 070 · Fase 2 · Kesehatan: Apoteker & toko obat, Ahli gizi

- [ ] **Konseling Obat Siap Cetak** (`#/konseling-obat-siap-cetak`): Lembar informasi obat untuk pasien. _Untuk: Apoteker & toko obat._
- [ ] **Perencanaan Menu** (`#/perencanaan-menu`): Menu mingguan sesuai target kkal, cetak. _Untuk: Ahli gizi._
- [ ] **Status Gizi Dewasa & Lansia** (`#/status-gizi-dewasa-dan-lansia`): BMI, LILA, tinggi lutut → estimasi tinggi. _Untuk: Ahli gizi._
- [ ] **Penukar Bahan Makanan** (`#/penukar-bahan-makanan`): Daftar bahan penukar untuk diet diabetes. _Untuk: Ahli gizi._
- [ ] **Kalkulator Porsi MBG/Katering Sekolah** (`#/kalkulator-porsi-mbg-katering-sekolah`): Jumlah siswa → bahan per menu bergizi. _Untuk: Ahli gizi._
- [ ] **Food Recall 24 Jam** (`#/food-recall-24-jam`): Formulir recall → total zat gizi. _Untuk: Ahli gizi._

## Profesi 071 · Fase 2 · Kesehatan: Fisioterapis, Dokter gigi

- [ ] **Goniometer Kamera** (`#/goniometer-kamera`): Ukur sudut sendi dari foto. _Untuk: Fisioterapis._
- [ ] **Program Latihan Pasien** (`#/program-latihan-pasien`): Kartu latihan bergambar siap cetak untuk pasien. _Untuk: Fisioterapis._
- [ ] **Skala Fungsional** (`#/skala-fungsional`): Barthel Index, Berg Balance. _Untuk: Fisioterapis._ Medis: disclaimer, sumber rumus, tandai `webOnly`.
- [ ] **Jadwal Kontrol Pasien** (`#/jadwal-kontrol-pasien`): Pengingat scaling/kontrol behel. _Untuk: Dokter gigi._
- [ ] **Edukasi Sikat Gigi Anak** (`#/edukasi-sikat-gigi-anak`): Timer 2 menit sikat gigi dengan lagu. _Untuk: Dokter gigi._
- [ ] **Kalkulator Usia Gigi Anak** (`#/kalkulator-usia-gigi-anak`): Jadwal erupsi gigi susu dan tetap. _Untuk: Dokter gigi._

## Profesi 072 · Fase 2 · Kesehatan: Analis laboratorium, Kader posyandu

- [ ] **Kalkulator Molaritas & Normalitas** (`#/kalkulator-molaritas-dan-normalitas`): Massa ↔ konsentrasi larutan. _Untuk: Analis laboratorium._
- [ ] **Timer Lab Multi** (`#/timer-lab-multi`): Banyak timer inkubasi berjalan bersamaan. _Untuk: Analis laboratorium._
- [ ] **Hitung Sel Kamar Hitung** (`#/hitung-sel-kamar-hitung`): Tally sel per kotak → sel/µL. _Untuk: Analis laboratorium._
- [ ] **Kurva Standar** (`#/kurva-standar`): Absorbansi → regresi dan konsentrasi sampel. _Untuk: Analis laboratorium._
- [ ] **Jadwal Posyandu** (`#/jadwal-posyandu`): Jadwal dan undangan per RT, kirim WA. _Untuk: Kader posyandu._
- [ ] **Skrining Lansia** (`#/skrining-lansia`): Tensi, gula, BMI lansia → rekap. _Untuk: Kader posyandu._

## Profesi 073 · Fase 2 · Kesehatan: Kader posyandu, Dokter hewan & groomer

- [ ] **Jadwal Kapsul Vitamin A** (`#/jadwal-kapsul-vitamin-a`): Februari/Agustus per balita. _Untuk: Kader posyandu._
- [ ] **Kalkulator Dosis Obat Hewan** (`#/kalkulator-dosis-obat-hewan`): mg/kg per spesies. _Untuk: Dokter hewan & groomer._ Medis: disclaimer, sumber rumus, tandai `webOnly`.
- [ ] **Kalkulator Umur Hewan** (`#/kalkulator-umur-hewan`): Umur kucing/anjing ke tahun manusia. _Untuk: Dokter hewan & groomer._
- [ ] **Kalkulator Pakan Hewan** (`#/kalkulator-pakan-hewan`): Berat & aktivitas → gram pakan per hari. _Untuk: Dokter hewan & groomer._
- [ ] **Rekam Medis Hewan** (`#/rekam-medis-hewan`): Catatan per hewan per pemilik. _Untuk: Dokter hewan & groomer._
- [ ] **HPL Kucing & Anjing** (`#/hpl-kucing-dan-anjing`): Tanggal kawin → perkiraan lahir. _Untuk: Dokter hewan & groomer._

## Profesi 074 · Fase 2 · Kesehatan: Psikolog & konselor, Petugas rekam medis & admin klinik

- [ ] **Catatan Sesi Terkunci** (`#/catatan-sesi-terkunci`): Catatan per klien terenkripsi di perangkat. _Untuk: Psikolog & konselor._
- [ ] **Jurnal Mood** (`#/jurnal-mood`): Mood harian, pemicu, grafik bulanan. _Untuk: Psikolog & konselor._
- [ ] **Skrining PHQ-9 & GAD-7** (`#/skrining-phq-9-dan-gad-7`): Kuesioner depresi dan kecemasan. _Untuk: Psikolog & konselor._ Medis: disclaimer, sumber rumus, tandai `webOnly`.
- [ ] **Grounding 5-4-3-2-1** (`#/grounding-5-4-3-2-1`): Panduan menenangkan diri saat panik. _Untuk: Psikolog & konselor._
- [ ] **Antrian Klinik** (`#/antrian-klinik`): Nomor antrean per poli dengan panggilan suara. _Untuk: Petugas rekam medis & admin klinik._
- [ ] **Kartu Berobat Pasien** (`#/kartu-berobat-pasien`): Kartu pasien dengan nomor RM dan barcode. _Untuk: Petugas rekam medis & admin klinik._

## Profesi 075 · Fase 2 · Kesehatan: Petugas rekam medis & admin klinik, Terapis pijat, refleksi & bekam

- [ ] **Jadwal Praktik Dokter** (`#/jadwal-praktik-dokter`): Jadwal per poli siap tampil di TV. _Untuk: Petugas rekam medis & admin klinik._
- [ ] **Buku Booking Terapis** (`#/buku-booking-terapis`): Jadwal klien per terapis. _Untuk: Terapis pijat, refleksi & bekam._
- [ ] **Peta Titik Refleksi** (`#/peta-titik-refleksi`): Diagram titik refleksi kaki & tangan. _Untuk: Terapis pijat, refleksi & bekam._
- [ ] **Kartu Riwayat Klien** (`#/kartu-riwayat-klien`): Keluhan dan catatan per sesi. _Untuk: Terapis pijat, refleksi & bekam._
- [ ] **Timer Sesi Terapi** (`#/timer-sesi-terapi`): Durasi per sesi dengan alarm halus. _Untuk: Terapis pijat, refleksi & bekam._

## Profesi 076 · Fase 2 · Transportasi & Logistik: Kurir paket, Ojol & taksi online

- [ ] **Template Pesan Kurir** (`#/template-pesan-kurir`): Pesan WA cepat: sudah di depan, alamat tidak ketemu. _Untuk: Kurir paket._
- [ ] **Pendapatan per Paket** (`#/pendapatan-per-paket`): Insentif per paket, target harian. _Untuk: Kurir paket._
- [ ] **Target Harian Driver** (`#/target-harian-driver`): Target bersih → order yang masih dibutuhkan. _Untuk: Ojol & taksi online._
- [ ] **Catatan Servis & Oli Motor** (`#/catatan-servis-dan-oli-motor`): Km ganti oli, pengingat servis. _Untuk: Ojol & taksi online._
- [ ] **Cicilan vs Sewa Kendaraan** (`#/cicilan-vs-sewa-kendaraan`): Bandingkan beli kredit vs sewa harian. _Untuk: Ojol & taksi online._
- [ ] **Kalkulator Tarif Carter** (`#/kalkulator-tarif-carter`): Jarak, waktu tunggu, tol → tarif. _Untuk: Ojol & taksi online._

## Profesi 077 · Fase 2 · Transportasi & Logistik: Sopir truk & ekspedisi

- [ ] **Kalkulator Muatan & Tonase** (`#/kalkulator-muatan-dan-tonase`): Volume & berat jenis → tonase, cek overload ODOL. _Untuk: Sopir truk & ekspedisi._
- [ ] **Logbook Perjalanan** (`#/logbook-perjalanan`): Rute, km, jam berangkat/tiba, bongkar. _Untuk: Sopir truk & ekspedisi._
- [ ] **Tarif Ekspedisi** (`#/tarif-ekspedisi`): Tarif per kg/kubik per kota tujuan. _Untuk: Sopir truk & ekspedisi._
- [ ] **Surat Jalan Truk** (`#/surat-jalan-truk`): Nomor polisi, sopir, barang → surat jalan. _Untuk: Sopir truk & ekspedisi._
- [ ] **Jam Istirahat Sopir** (`#/jam-istirahat-sopir`): Timer jam mengemudi dan istirahat wajib. _Untuk: Sopir truk & ekspedisi._
- [ ] **Kalkulator Tol** (`#/kalkulator-tol`): Golongan & ruas → biaya tol (data manual). _Untuk: Sopir truk & ekspedisi._

## Profesi 078 · Fase 2 · Transportasi & Logistik: Nelayan & pelaut

- [ ] **Catatan Hasil Tangkapan** (`#/catatan-hasil-tangkapan`): Jenis ikan, berat, harga lelang → pendapatan. _Untuk: Nelayan & pelaut._
- [ ] **Bagi Hasil Nelayan** (`#/bagi-hasil-nelayan`): Hasil bersih → bagian pemilik kapal & ABK. _Untuk: Nelayan & pelaut._
- [ ] **Kompas & Koordinat Laut** (`#/kompas-dan-koordinat-laut`): Arah, posisi, simpan titik rumpon. _Untuk: Nelayan & pelaut._
- [ ] **Kalkulator BBM Kapal** (`#/kalkulator-bbm-kapal`): Jarak & konsumsi → solar dan biaya melaut. _Untuk: Nelayan & pelaut._
- [ ] **Kalkulator Es & Garam** (`#/kalkulator-es-dan-garam`): Berat ikan → kebutuhan es balok. _Untuk: Nelayan & pelaut._
- [ ] **Kode Morse & Sinyal Bendera** (`#/kode-morse-dan-sinyal-bendera`): Isyarat laut. _Untuk: Nelayan & pelaut._

## Profesi 079 · Fase 2 · Transportasi & Logistik: Penerbangan & pelayaran (kru)

- [ ] **Kalkulator Jam Terbang & Istirahat** (`#/kalkulator-jam-terbang-dan-istirahat`): Duty time dan rest minimum. _Untuk: Penerbangan & pelayaran (kru)._
- [ ] **Alfabet Fonetik NATO** (`#/alfabet-fonetik-nato`): Ejaan Alpha-Bravo dengan suara. _Untuk: Penerbangan & pelayaran (kru)._
- [ ] **Decode METAR** (`#/decode-metar`): Baca kode cuaca bandara jadi kalimat. _Untuk: Penerbangan & pelayaran (kru)._

## Profesi 080 · Fase 2 · Pertanian & Perikanan: Petani padi & palawija

- [ ] **Benih & Jarak Tanam** (`#/benih-dan-jarak-tanam`): Kebutuhan benih, populasi tegel/jajar legowo. _Untuk: Petani padi & palawija._
- [ ] **Konversi Gabah ke Beras** (`#/konversi-gabah-ke-beras`): GKP → GKG → beras (rendemen). _Untuk: Petani padi & palawija._
- [ ] **Kalender Tanam & Panen** (`#/kalender-tanam-dan-panen`): Tanggal tanam → jadwal pupuk dan perkiraan panen. _Untuk: Petani padi & palawija._
- [ ] **Catatan Kebun/Sawah** (`#/catatan-kebun-sawah`): Kegiatan, biaya, foto per petak per musim. _Untuk: Petani padi & palawija._
- [ ] **Pranata Mangsa** (`#/pranata-mangsa`): Kalender musim Jawa dengan anjuran tanam. _Untuk: Petani padi & palawija._
- [ ] **Ubinan Hasil Panen** (`#/ubinan-hasil-panen`): Hasil ubinan 2,5×2,5 m → ton per hektare. _Untuk: Petani padi & palawija._

## Profesi 081 · Fase 2 · Pertanian & Perikanan: Petani padi & palawija, Petani hortikultura & hidroponik

- [ ] **Hitung Air Irigasi** (`#/hitung-air-irigasi`): Luas & umur tanaman → kebutuhan air. _Untuk: Petani padi & palawija._
- [ ] **Konversi PPM ⇄ EC** (`#/konversi-ppm-ec`): Skala 500/700. _Untuk: Petani hortikultura & hidroponik._
- [ ] **Kalkulator Instalasi Hidroponik** (`#/kalkulator-instalasi-hidroponik`): Panjang pipa, lubang tanam, pompa. _Untuk: Petani hortikultura & hidroponik._
- [ ] **Jadwal Semai & Panen Sayur** (`#/jadwal-semai-dan-panen-sayur`): Umur panen per jenis sayur. _Untuk: Petani hortikultura & hidroponik._
- [ ] **Kalkulator pH Larutan** (`#/kalkulator-ph-larutan`): Penyesuaian pH up/down. _Untuk: Petani hortikultura & hidroponik._
- [ ] **Kalkulator Greenhouse** (`#/kalkulator-greenhouse`): Luas → plastik UV, rangka, biaya. _Untuk: Petani hortikultura & hidroponik._

## Profesi 082 · Fase 2 · Pertanian & Perikanan: Pekebun sawit, karet, kopi, kakao

- [ ] **Taksasi Produksi Sawit** (`#/taksasi-produksi-sawit`): Jumlah janjang & BJR → tonase panen. _Untuk: Pekebun sawit, karet, kopi, kakao._
- [ ] **Kalkulator Pupuk Sawit per Pokok** (`#/kalkulator-pupuk-sawit-per-pokok`): Umur tanaman → dosis per pokok per tahun. _Untuk: Pekebun sawit, karet, kopi, kakao._
- [ ] **Hitung Harga TBS** (`#/hitung-harga-tbs`): Rumus harga TBS dari CPO & PKO. _Untuk: Pekebun sawit, karet, kopi, kakao._
- [ ] **Kalkulator Lateks Karet** (`#/kalkulator-lateks-karet`): KKK & berat → karet kering. _Untuk: Pekebun sawit, karet, kopi, kakao._
- [ ] **Rendemen Kopi** (`#/rendemen-kopi`): Cherry → gabah → green bean → roasted. _Untuk: Pekebun sawit, karet, kopi, kakao._
- [ ] **Kalkulator Jarak Tanam Pohon** (`#/kalkulator-jarak-tanam-pohon`): Luas & jarak → jumlah bibit (segitiga/segi empat). _Untuk: Pekebun sawit, karet, kopi, kakao._

## Profesi 083 · Fase 2 · Pertanian & Perikanan: Pekebun sawit, karet, kopi, kakao, Peternak sapi & kambing

- [ ] **Catatan Panen per Blok** (`#/catatan-panen-per-blok`): Hasil per blok/pemanen, upah borongan. _Untuk: Pekebun sawit, karet, kopi, kakao._
- [ ] **Ransum Pakan (Pearson Square)** (`#/ransum-pakan-pearson-square`): Campuran bahan untuk target protein. _Untuk: Peternak sapi & kambing._
- [ ] **Kebutuhan Pakan Hijauan** (`#/kebutuhan-pakan-hijauan`): Bobot ternak → hijauan & konsentrat per hari. _Untuk: Peternak sapi & kambing._
- [ ] **Analisa Penggemukan** (`#/analisa-penggemukan`): Bobot awal, ADG, pakan → laba per ekor. _Untuk: Peternak sapi & kambing._
- [ ] **Kalender Birahi** (`#/kalender-birahi`): Siklus birahi dan jadwal IB. _Untuk: Peternak sapi & kambing._
- [ ] **Recording Ternak** (`#/recording-ternak`): Kartu per ekor: lahir, bobot, vaksin. _Untuk: Peternak sapi & kambing._

## Profesi 084 · Fase 2 · Pertanian & Perikanan: Peternak sapi & kambing, Peternak ayam

- [ ] **Kalkulator Qurban** (`#/kalkulator-qurban`): Bobot & harga → patungan 7 orang, perkiraan daging. _Untuk: Peternak sapi & kambing._
- [ ] **Hen Day Production** (`#/hen-day-production`): Telur harian → HDP layer. _Untuk: Peternak ayam._
- [ ] **Kebutuhan Kandang** (`#/kebutuhan-kandang`): Populasi → luas kandang, tempat pakan/minum. _Untuk: Peternak ayam._
- [ ] **Program Vaksin Ayam** (`#/program-vaksin-ayam`): Umur → jadwal vaksin ND/IB/Gumboro. _Untuk: Peternak ayam._
- [ ] **Analisa Usaha Ayam Petelur/Broiler** (`#/analisa-usaha-ayam-petelur-broiler`): Biaya DOC, pakan, obat → laba. _Untuk: Peternak ayam._
- [ ] **Kalkulator Pemanas Brooding** (`#/kalkulator-pemanas-brooding`): Suhu per umur DOC. _Untuk: Peternak ayam._

## Profesi 085 · Fase 2 · Pertanian & Perikanan: Pembudidaya ikan, Petambak udang

- [ ] **Kebutuhan Pakan Ikan** (`#/kebutuhan-pakan-ikan`): Biomassa × % pakan → kg per hari. _Untuk: Pembudidaya ikan._
- [ ] **Volume Kolam & Air** (`#/volume-kolam-dan-air`): Kolam bulat/terpal/beton → liter air. _Untuk: Pembudidaya ikan._
- [ ] **Analisa Usaha Budidaya Ikan** (`#/analisa-usaha-budidaya-ikan`): Benih, pakan, listrik → laba per siklus. _Untuk: Pembudidaya ikan._
- [ ] **Takaran Probiotik & Kapur** (`#/takaran-probiotik-dan-kapur`): Volume air → dosis. _Untuk: Pembudidaya ikan._
- [ ] **Sampling Pertumbuhan Ikan** (`#/sampling-pertumbuhan-ikan`): Berat sampel → ABW, SR, biomassa. _Untuk: Pembudidaya ikan._
- [ ] **Program Pakan Udang** (`#/program-pakan-udang`): Umur (DOC) → % pakan per hari. _Untuk: Petambak udang._

## Profesi 086 · Fase 2 · Pertanian & Perikanan: Petambak udang, Peternak lebah & usaha tani lain

- [ ] **Kalkulator Kincir Aerasi** (`#/kalkulator-kincir-aerasi`): Biomassa → jumlah kincir (HP). _Untuk: Petambak udang._
- [ ] **Analisa Panen Parsial** (`#/analisa-panen-parsial`): Size udang → harga per kg dan pendapatan. _Untuk: Petambak udang._
- [ ] **Log Kualitas Air Tambak** (`#/log-kualitas-air-tambak`): pH, DO, salinitas, suhu harian. _Untuk: Petambak udang._
- [ ] **Catatan Koloni Lebah** (`#/catatan-koloni-lebah`): Inspeksi stup, ratu, panen madu. _Untuk: Peternak lebah & usaha tani lain._
- [ ] **Kalkulator Jamur Tiram** (`#/kalkulator-jamur-tiram`): Baglog → hasil panen dan laba. _Untuk: Peternak lebah & usaha tani lain._
- [ ] **Kalkulator Maggot BSF** (`#/kalkulator-maggot-bsf`): Sampah organik → produksi maggot. _Untuk: Peternak lebah & usaha tani lain._

## Profesi 087 · Fase 2 · Pertanian & Perikanan: Peternak lebah & usaha tani lain

- [ ] **Kalkulator Kompos** (`#/kalkulator-kompos`): Rasio C:N bahan → campuran kompos. _Untuk: Peternak lebah & usaha tani lain._

## Profesi 088 · Fase 2 · Usaha & Dagang: Pedagang warung & toko kelontong, Penjual online (marketplace)

- [ ] **Daftar Harga Toko** (`#/daftar-harga-toko`): Harga barang siap cetak/tampil, update cepat. _Untuk: Pedagang warung & toko kelontong._
- [ ] **Hitung Kembalian** (`#/hitung-kembalian`): Kalkulator kasir cepat dengan pecahan uang. _Untuk: Pedagang warung & toko kelontong._
- [ ] **Belanja Kulakan** (`#/belanja-kulakan`): Daftar belanja grosir, harga modal per satuan. _Untuk: Pedagang warung & toko kelontong._
- [ ] **Promo & Diskon Bundling** (`#/promo-dan-diskon-bundling`): Hitung harga paket dan untung per paket. _Untuk: Pedagang warung & toko kelontong._
- [ ] **Poster Promo Toko** (`#/poster-promo-toko`): Desain poster harga coret siap cetak/WA. _Untuk: Pedagang warung & toko kelontong._
- [ ] **Harga Coret & Diskon Palsu Checker** (`#/harga-coret-dan-diskon-palsu-checker`): Hitung harga coret yang wajar. _Untuk: Penjual online (marketplace)._

## Profesi 089 · Fase 2 · Usaha & Dagang: Penjual online (marketplace)

- [ ] **Deskripsi Produk Templat** (`#/deskripsi-produk-templat`): Struktur deskripsi + kata kunci per kategori. _Untuk: Penjual online (marketplace)._
- [ ] **Kalkulator ROAS Iklan** (`#/kalkulator-roas-iklan`): Budget iklan, CPC, konversi → ROAS dan BEP. _Untuk: Penjual online (marketplace)._
- [ ] **Rekap Pesanan Harian** (`#/rekap-pesanan-harian`): Tempel pesanan → rekap per produk & kurir. _Untuk: Penjual online (marketplace)._
- [ ] **Template Balas Chat** (`#/template-balas-chat`): Balasan cepat pembeli tersimpan. _Untuk: Penjual online (marketplace)._
- [ ] **Kalkulator Dropship & Reseller** (`#/kalkulator-dropship-dan-reseller`): Harga supplier → harga reseller & ecer. _Untuk: Penjual online (marketplace)._
- [ ] **Invoice Pesanan WA** (`#/invoice-pesanan-wa`): Ringkasan pesanan rapi untuk dikirim di WA. _Untuk: Penjual online (marketplace)._

## Profesi 090 · Fase 2 · Usaha & Dagang: Penjual online (marketplace), Usaha kuliner & katering

- [ ] **Kalkulator Flash Sale** (`#/kalkulator-flash-sale`): Diskon & kuota → estimasi untung/rugi. _Untuk: Penjual online (marketplace)._
- [ ] **Hitung Katering** (`#/hitung-katering`): Pax & menu → total bahan dan anggaran. _Untuk: Usaha kuliner & katering._
- [ ] **Daftar Menu Digital** (`#/daftar-menu-digital`): Menu dengan foto & harga → QR menu. _Untuk: Usaha kuliner & katering._
- [ ] **Timer Masak Multi** (`#/timer-masak-multi`): Banyak timer masak bersamaan. _Untuk: Usaha kuliner & katering._
- [ ] **Kalkulator Frozen Food** (`#/kalkulator-frozen-food`): Batch produksi → kemasan & HPP per pack. _Untuk: Usaha kuliner & katering._
- [ ] **Pesanan Pre-Order** (`#/pesanan-pre-order`): Daftar PO per tanggal ambil, DP, pelunasan. _Untuk: Usaha kuliner & katering._

## Profesi 091 · Fase 2 · Usaha & Dagang: Usaha kuliner & katering, Barista & kafe, Penjahit & konveksi

- [ ] **Kalkulator Nasi Kotak & Tumpeng** (`#/kalkulator-nasi-kotak-dan-tumpeng`): Jumlah kotak → beras, lauk, kemasan. _Untuk: Usaha kuliner & katering._
- [ ] **Timer Seduh** (`#/timer-seduh`): Tahapan blooming dan tuang dengan timer. _Untuk: Barista & kafe._
- [ ] **HPP Minuman** (`#/hpp-minuman`): Komposisi per gelas → HPP dan harga jual. _Untuk: Barista & kafe._
- [ ] **Resep Minuman Kafe** (`#/resep-minuman-kafe`): Kartu resep standar untuk staf. _Untuk: Barista & kafe._
- [ ] **Kalkulator Roasting** (`#/kalkulator-roasting`): Berat green → roasted, susut. _Untuk: Barista & kafe._
- [ ] **HPP Konveksi per pcs** (`#/hpp-konveksi-per-pcs`): Kain, benang, aksesori, jahit, sablon → HPP. _Untuk: Penjahit & konveksi._

## Profesi 092 · Fase 2 · Usaha & Dagang: Penjahit & konveksi, Salon, barbershop & MUA

- [ ] **Pola Dasar Otomatis** (`#/pola-dasar-otomatis`): Ukuran badan → pola dasar badan/rok siap cetak skala 1:1. _Untuk: Penjahit & konveksi._
- [ ] **Order Konveksi** (`#/order-konveksi`): Daftar size per order (S–XXL), DP, deadline. _Untuk: Penjahit & konveksi._
- [ ] **Kalkulator Sablon** (`#/kalkulator-sablon`): Warna, ukuran, jumlah → harga sablon. _Untuk: Penjahit & konveksi._
- [ ] **Konversi Ukuran Baju** (`#/konversi-ukuran-baju`): S–XXL ke cm per merek/standar. _Untuk: Penjahit & konveksi._
- [ ] **Daftar Harga Layanan** (`#/daftar-harga-layanan`): Pricelist salon siap cetak & story. _Untuk: Salon, barbershop & MUA._
- [ ] **Komisi Kapster** (`#/komisi-kapster`): Layanan per kapster → komisi harian/bulanan. _Untuk: Salon, barbershop & MUA._

## Profesi 093 · Fase 2 · Usaha & Dagang: Salon, barbershop & MUA, Laundry

- [ ] **Kartu Member & Stempel** (`#/kartu-member-dan-stempel`): Kartu loyalitas digital/cetak. _Untuk: Salon, barbershop & MUA._
- [ ] **Portofolio Sebelum-Sesudah** (`#/portofolio-sebelum-sesudah`): Kolase hasil kerja untuk promosi. _Untuk: Salon, barbershop & MUA._
- [ ] **Penawaran Paket MUA Nikah** (`#/penawaran-paket-mua-nikah`): Paket, DP, jadwal trial. _Untuk: Salon, barbershop & MUA._
- [ ] **Daftar Cucian & Status** (`#/daftar-cucian-dan-status`): Masuk, proses, selesai, diambil, notifikasi WA. _Untuk: Laundry._
- [ ] **Kalkulator Harga Laundry** (`#/kalkulator-harga-laundry`): Per kg & satuan, ekspres. _Untuk: Laundry._
- [ ] **HPP Laundry** (`#/hpp-laundry`): Deterjen, listrik, air, gaji → HPP per kg. _Untuk: Laundry._

## Profesi 094 · Fase 2 · Usaha & Dagang: Montir & bengkel, Fotokopi & percetakan

- [ ] **Rasio Gir & Kecepatan** (`#/rasio-gir-dan-kecepatan`): Sprocket depan/belakang → kecepatan teoritis. _Untuk: Montir & bengkel._
- [ ] **Jadwal Ganti Komponen** (`#/jadwal-ganti-komponen`): Km → oli, kampas, busi, aki. _Untuk: Montir & bengkel._
- [ ] **Ukuran Ban** (`#/ukuran-ban`): Kode ban → diameter, keliling, beda speedometer. _Untuk: Montir & bengkel._
- [ ] **Antrian Bengkel** (`#/antrian-bengkel`): Nomor antre dan estimasi selesai. _Untuk: Montir & bengkel._
- [ ] **Kode OBD/Error Mobil** (`#/kode-obd-error-mobil`): Cari arti kode DTC. _Untuk: Montir & bengkel._
- [ ] **Kalkulator Kertas Rim** (`#/kalkulator-kertas-rim`): Lembar ↔ rim, gramatur ↔ berat. _Untuk: Fotokopi & percetakan._

## Profesi 095 · Fase 2 · Usaha & Dagang: Fotokopi & percetakan, Konter HP & pulsa

- [ ] **Kalkulator Banner & Spanduk** (`#/kalkulator-banner-dan-spanduk`): Ukuran → harga per meter, mata ayam. _Untuk: Fotokopi & percetakan._
- [ ] **Kartu Nama Massal** (`#/kartu-nama-massal`): Templat kartu nama 10/lembar A4. _Untuk: Fotokopi & percetakan._
- [ ] **Stiker Label Sheet** (`#/stiker-label-sheet`): Susun label ke kertas stiker berbagai ukuran. _Untuk: Fotokopi & percetakan._
- [ ] **Harga Jual Pulsa & Data** (`#/harga-jual-pulsa-dan-data`): Modal → harga jual per nominal. _Untuk: Konter HP & pulsa._
- [ ] **Nota Servis HP** (`#/nota-servis-hp`): Kerusakan, sparepart, garansi. _Untuk: Konter HP & pulsa._
- [ ] **Cek Garansi IMEI Format** (`#/cek-garansi-imei-format`): Validasi format IMEI (Luhn). _Untuk: Konter HP & pulsa._

## Profesi 096 · Fase 2 · Usaha & Dagang: Konter HP & pulsa, Pemilik kos & kontrakan, Agen properti

- [ ] **Rekap Transaksi Agen** (`#/rekap-transaksi-agen`): Transfer, tarik tunai, top up → fee harian. _Untuk: Konter HP & pulsa._
- [ ] **Kalkulator Fee Agen BRILink** (`#/kalkulator-fee-agen-brilink`): Nominal → fee transaksi. _Untuk: Konter HP & pulsa._
- [ ] **Hitung Listrik per Kamar** (`#/hitung-listrik-per-kamar`): Meteran kWh per kamar → tagihan. _Untuk: Pemilik kos & kontrakan._
- [ ] **Perjanjian Sewa** (`#/perjanjian-sewa`): Templat kontrak sewa kos/rumah. _Untuk: Pemilik kos & kontrakan._
- [ ] **ROI Bangun Kos** (`#/roi-bangun-kos`): Biaya bangun vs sewa → balik modal. _Untuk: Pemilik kos & kontrakan._
- [ ] **Kalkulator Komisi Agen** (`#/kalkulator-komisi-agen`): Harga deal → komisi & split co-broke. _Untuk: Agen properti._

## Profesi 097 · Fase 2 · Usaha & Dagang: Agen properti, Agen travel & umroh

- [ ] **Kalkulator Harga Tanah per m²** (`#/kalkulator-harga-tanah-per-m`): Bandingkan beberapa listing. _Untuk: Agen properti._
- [ ] **Konversi Luas & Sertifikat** (`#/konversi-luas-dan-sertifikat`): m², are, hektare, tumbak; jenis sertifikat. _Untuk: Agen properti._
- [ ] **Kalkulator Paket Tour** (`#/kalkulator-paket-tour`): Tiket, hotel, makan, guide → harga per pax. _Untuk: Agen travel & umroh._
- [ ] **Manifest Jamaah** (`#/manifest-jamaah`): Data peserta, paspor, kamar → Excel. _Untuk: Agen travel & umroh._
- [ ] **Tabungan Umroh** (`#/tabungan-umroh`): Target & tanggal → setoran per bulan. _Untuk: Agen travel & umroh._
- [ ] **Konversi Kurs** (`#/konversi-kurs`): Kurs manual SAR/USD/MYR ke rupiah. _Untuk: Agen travel & umroh._

## Profesi 098 · Fase 2 · Usaha & Dagang: Agen travel & umroh, Event organizer & wedding organizer

- [ ] **Checklist Perlengkapan Umroh** (`#/checklist-perlengkapan-umroh`): Daftar bawaan siap cetak. _Untuk: Agen travel & umroh._
- [ ] **Checklist Persiapan Nikah** (`#/checklist-persiapan-nikah`): Timeline H-12 bulan sampai hari H. _Untuk: Event organizer & wedding organizer._
- [ ] **Buku Tamu Digital Acara** (`#/buku-tamu-digital-acara`): Tamu isi nama di tablet, foto, ekspor. _Untuk: Event organizer & wedding organizer._
- [ ] **Kalkulator Kebutuhan Catering Acara** (`#/kalkulator-kebutuhan-catering-acara`): Tamu → porsi, piring, meja. _Untuk: Event organizer & wedding organizer._
- [ ] **Amplop & Angpao Tracker** (`#/amplop-dan-angpao-tracker`): Catat sumbangan per tamu. _Untuk: Event organizer & wedding organizer._
- [ ] **Vendor List** (`#/vendor-list`): Kontak vendor, status bayar, jadwal. _Untuk: Event organizer & wedding organizer._

## Profesi 099 · Fase 2 · Usaha & Dagang: Hotel, homestay & resepsionis, Chef & dapur restoran

- [ ] **Kalkulator Okupansi & ADR** (`#/kalkulator-okupansi-dan-adr`): Kamar terjual → okupansi, ADR, RevPAR. _Untuk: Hotel, homestay & resepsionis._
- [ ] **Bukti Reservasi** (`#/bukti-reservasi`): Konfirmasi booking PDF untuk tamu. _Untuk: Hotel, homestay & resepsionis._
- [ ] **Kartu Registrasi Tamu** (`#/kartu-registrasi-tamu`): Formulir check-in siap cetak. _Untuk: Hotel, homestay & resepsionis._
- [ ] **Tarif Musiman** (`#/tarif-musiman`): Harga weekday/weekend/high season. _Untuk: Hotel, homestay & resepsionis._
- [ ] **Checklist Housekeeping** (`#/checklist-housekeeping`): Status kamar bersih/kotor per lantai. _Untuk: Hotel, homestay & resepsionis._
- [ ] **Kartu Resep Standar** (`#/kartu-resep-standar`): Resep standar dengan foto plating untuk dapur. _Untuk: Chef & dapur restoran._

## Profesi 100 · Fase 2 · Usaha & Dagang: Chef & dapur restoran, Pramuwisata & guide

- [ ] **Par Stock Dapur** (`#/par-stock-dapur`): Kebutuhan harian bahan berdasarkan penjualan. _Untuk: Chef & dapur restoran._
- [ ] **Label Prep & Tanggal** (`#/label-prep-dan-tanggal`): Label FIFO bahan prep (dibuat, kedaluwarsa). _Untuk: Chef & dapur restoran._
- [ ] **Log Suhu Kulkas & Freezer** (`#/log-suhu-kulkas-dan-freezer`): Catat suhu harian untuk HACCP. _Untuk: Chef & dapur restoran._
- [ ] **Prep List Harian** (`#/prep-list-harian`): Daftar persiapan per station. _Untuk: Chef & dapur restoran._
- [ ] **Itinerary Tur Harian** (`#/itinerary-tur-harian`): Titik, jam, durasi → jadwal cetak. _Untuk: Pramuwisata & guide._
- [ ] **Frasa Wisata Multi-Bahasa** (`#/frasa-wisata-multi-bahasa`): Frasa umum ID/EN/JP/KR/AR dengan suara. _Untuk: Pramuwisata & guide._

## Profesi 101 · Fase 2 · Usaha & Dagang: Pramuwisata & guide, Pedagang emas & pegadaian, Teknisi servis elektronik

- [ ] **Daftar Peserta Tur** (`#/daftar-peserta-tur`): Absen naik bus per lokasi. _Untuk: Pramuwisata & guide._
- [ ] **Simulasi Gadai** (`#/simulasi-gadai`): Taksiran, uang pinjaman, sewa modal per 15 hari. _Untuk: Pedagang emas & pegadaian._
- [ ] **Kalkulator Ongkos Bikin Perhiasan** (`#/kalkulator-ongkos-bikin-perhiasan`): Berat + ongkos + susut. _Untuk: Pedagang emas & pegadaian._
- [ ] **Tabungan Emas** (`#/tabungan-emas`): Setoran rutin → gram terkumpul. _Untuk: Pedagang emas & pegadaian._
- [ ] **Nota Servis Elektronik** (`#/nota-servis-elektronik`): Barang, keluhan, estimasi, garansi. _Untuk: Teknisi servis elektronik._
- [ ] **Kalkulator Baterai & Daya Tahan** (`#/kalkulator-baterai-dan-daya-tahan`): mAh & beban → jam pemakaian. _Untuk: Teknisi servis elektronik._

## Profesi 102 · Fase 2 · Usaha & Dagang: Teknisi servis elektronik, Teknisi jaringan & RT-RW net

- [ ] **Kode Warna Kapasitor & SMD** (`#/kode-warna-kapasitor-dan-smd`): Kode angka → nilai. _Untuk: Teknisi servis elektronik._
- [ ] **Kalkulator LED & Resistor Seri** (`#/kalkulator-led-dan-resistor-seri`): Tegangan & arus → nilai resistor. _Untuk: Teknisi servis elektronik._
- [ ] **Pinout Konektor** (`#/pinout-konektor`): Referensi pin USB, HDMI, RJ45. _Untuk: Teknisi servis elektronik._
- [ ] **Kalkulator Bandwidth per Pelanggan** (`#/kalkulator-bandwidth-per-pelanggan`): Kapasitas → jumlah pelanggan per paket. _Untuk: Teknisi jaringan & RT-RW net._
- [ ] **Kode Warna Kabel LAN** (`#/kode-warna-kabel-lan`): Urutan T568A/T568B. _Untuk: Teknisi jaringan & RT-RW net._
- [ ] **Kalkulator Redaman Fiber** (`#/kalkulator-redaman-fiber`): Panjang, sambungan, splitter → loss budget. _Untuk: Teknisi jaringan & RT-RW net._

## Profesi 103 · Fase 2 · Usaha & Dagang: Teknisi jaringan & RT-RW net, Pengusaha cuci motor, air isi ulang & jasa lokal

- [ ] **Kalkulator Link Wireless** (`#/kalkulator-link-wireless`): Jarak & frekuensi → Fresnel zone, tinggi tiang. _Untuk: Teknisi jaringan & RT-RW net._
- [ ] **Uji Kecepatan Internet** (`#/uji-kecepatan-internet`): Tes unduh/unggah dan ping. _Untuk: Teknisi jaringan & RT-RW net._
- [ ] **Kartu Member Cuci Motor** (`#/kartu-member-cuci-motor`): Cuci ke-10 gratis, stempel digital. _Untuk: Pengusaha cuci motor, air isi ulang & jasa lokal._
- [ ] **HPP Air Isi Ulang** (`#/hpp-air-isi-ulang`): Biaya galon, filter, listrik → HPP per galon. _Untuk: Pengusaha cuci motor, air isi ulang & jasa lokal._
- [ ] **Catatan Pelanggan Antar Galon** (`#/catatan-pelanggan-antar-galon`): Antar & tagih per rumah. _Untuk: Pengusaha cuci motor, air isi ulang & jasa lokal._
- [ ] **Jadwal Ganti Filter** (`#/jadwal-ganti-filter`): Pengingat ganti filter dan UV. _Untuk: Pengusaha cuci motor, air isi ulang & jasa lokal._

## Profesi 104 · Fase 2 · Usaha & Dagang: Pengrajin batik, tenun & kerajinan, Florist & toko tanaman

- [ ] **HPP Kerajinan** (`#/hpp-kerajinan`): Bahan, jam kerja, tenaga → harga jual. _Untuk: Pengrajin batik, tenun & kerajinan._
- [ ] **Katalog Produk Kerajinan** (`#/katalog-produk-kerajinan`): Foto + ukuran + cerita → katalog PDF bilingual. _Untuk: Pengrajin batik, tenun & kerajinan._
- [ ] **Kalkulator Pewarna Kain** (`#/kalkulator-pewarna-kain`): Berat kain → takaran pewarna & fiksasi. _Untuk: Pengrajin batik, tenun & kerajinan._
- [ ] **Pola Motif Berulang** (`#/pola-motif-berulang`): Tile motif → kain penuh untuk pratinjau. _Untuk: Pengrajin batik, tenun & kerajinan._
- [ ] **Sertifikat Keaslian Produk** (`#/sertifikat-keaslian-produk`): Kartu autentikasi bernomor. _Untuk: Pengrajin batik, tenun & kerajinan._
- [ ] **Price List Buket** (`#/price-list-buket`): Paket buket siap story. _Untuk: Florist & toko tanaman._

## Profesi 105 · Fase 2 · Usaha & Dagang: Florist & toko tanaman, Pet shop & breeder

- [ ] **Kartu Ucapan Bunga** (`#/kartu-ucapan-bunga`): Kartu kecil siap cetak dengan pesan. _Untuk: Florist & toko tanaman._
- [ ] **Jadwal Siram & Pupuk Tanaman** (`#/jadwal-siram-dan-pupuk-tanaman`): Pengingat per jenis tanaman. _Untuk: Florist & toko tanaman._
- [ ] **Pesanan Bunga per Tanggal** (`#/pesanan-bunga-per-tanggal`): PO, alamat kirim, pesan kartu. _Untuk: Florist & toko tanaman._
- [ ] **Silsilah Hewan (Pedigree)** (`#/silsilah-hewan-pedigree`): Pohon keturunan kucing/anjing siap cetak. _Untuk: Pet shop & breeder._
- [ ] **Catatan Breeding** (`#/catatan-breeding`): Kawin, lahir, jumlah anak, vaksin. _Untuk: Pet shop & breeder._
- [ ] **Kalkulator Pasir & Pakan Bulanan** (`#/kalkulator-pasir-dan-pakan-bulanan`): Jumlah hewan → kebutuhan per bulan. _Untuk: Pet shop & breeder._

## Profesi 106 · Fase 2 · Usaha & Dagang: Pedagang pasar sayur, buah & daging, Juru parkir & pengelola parkir

- [ ] **Harga Eceran dari Grosir** (`#/harga-eceran-dari-grosir`): Harga per karung/peti → per kg/ikat. _Untuk: Pedagang pasar sayur, buah & daging._
- [ ] **Catatan Langganan Pasar** (`#/catatan-langganan-pasar`): Pelanggan, pesanan rutin, utang. _Untuk: Pedagang pasar sayur, buah & daging._
- [ ] **Kalkulator Susut Barang Segar** (`#/kalkulator-susut-barang-segar`): Susut % → harga jual minimal. _Untuk: Pedagang pasar sayur, buah & daging._
- [ ] **Papan Harga Lapak** (`#/papan-harga-lapak`): Harga hari ini layar penuh/cetak besar. _Untuk: Pedagang pasar sayur, buah & daging._
- [ ] **Rekap Setoran Parkir** (`#/rekap-setoran-parkir`): Kendaraan × tarif → setoran harian. _Untuk: Juru parkir & pengelola parkir._
- [ ] **Kalkulator Tarif Progresif Parkir** (`#/kalkulator-tarif-progresif-parkir`): Jam pertama & berikutnya → tarif. _Untuk: Juru parkir & pengelola parkir._

## Profesi 107 · Fase 2 · Usaha & Dagang: Pengusaha percetakan sablon & merchandise

- [ ] **Kalkulator Harga Merchandise** (`#/kalkulator-harga-merchandise`): Qty, bahan, sablon → harga per pcs bertingkat. _Untuk: Pengusaha percetakan sablon & merchandise._
- [ ] **Separasi Warna Sablon** (`#/separasi-warna-sablon`): Gambar → layer per warna untuk film sablon. _Untuk: Pengusaha percetakan sablon & merchandise._

## Profesi 108 · Fase 2 · Kantor & Profesional: HRD & personalia

- [ ] **KPI Scorecard** (`#/kpi-scorecard`): Target, realisasi, bobot → skor per karyawan. _Untuk: HRD & personalia._
- [ ] **Penilaian Kinerja** (`#/penilaian-kinerja`): Formulir appraisal dengan skala dan komentar. _Untuk: HRD & personalia._
- [ ] **Offering Letter** (`#/offering-letter`): Templat penawaran kerja. _Untuk: HRD & personalia._
- [ ] **Kalkulator UMK** (`#/kalkulator-umk`): Data UMP/UMK per daerah 2027. _Untuk: HRD & personalia._
- [ ] **Rekap Absensi dari Mesin** (`#/rekap-absensi-dari-mesin`): Tempel log fingerprint → jam kerja, telat, lembur. _Untuk: HRD & personalia._
- [ ] **Struktur & Skala Upah** (`#/struktur-dan-skala-upah`): Grade, golongan → tabel upah. _Untuk: HRD & personalia._

## Profesi 109 · Fase 2 · Kantor & Profesional: HRD & personalia, Akuntan & finance

- [ ] **Rencana Rekrutmen** (`#/rencana-rekrutmen`): Lowongan, tahap, kandidat (kanban). _Untuk: HRD & personalia._
- [ ] **Kalkulator Turnover** (`#/kalkulator-turnover`): Karyawan keluar/masuk → turnover rate. _Untuk: HRD & personalia._
- [ ] **Onboarding Checklist** (`#/onboarding-checklist`): Daftar tugas karyawan baru. _Untuk: HRD & personalia._
- [ ] **Exit Interview** (`#/exit-interview`): Formulir dan rekap alasan keluar. _Untuk: HRD & personalia._
- [ ] **PPh 21 Tahunan & 1721-A1** (`#/pph-21-tahunan-dan-1721-a1`): Rekap pajak tahunan per karyawan. _Untuk: HRD & personalia._
- [ ] **Rekonsiliasi Bank** (`#/rekonsiliasi-bank`): Mutasi bank vs catatan → selisih. _Untuk: Akuntan & finance._

## Profesi 110 · Fase 2 · Kantor & Profesional: Akuntan & finance

- [ ] **Arus Kas Sederhana** (`#/arus-kas-sederhana`): Kas masuk/keluar → laporan arus kas. _Untuk: Akuntan & finance._
- [ ] **Rasio Keuangan** (`#/rasio-keuangan`): Likuiditas, profitabilitas, solvabilitas dari neraca. _Untuk: Akuntan & finance._
- [ ] **Aging Piutang** (`#/aging-piutang`): Daftar invoice → umur piutang 30/60/90. _Untuk: Akuntan & finance._
- [ ] **Anggaran vs Realisasi** (`#/anggaran-vs-realisasi`): Budget per pos dan persentase serapan. _Untuk: Akuntan & finance._
- [ ] **Petty Cash** (`#/petty-cash`): Kas kecil, bukti, pengisian ulang. _Untuk: Akuntan & finance._
- [ ] **Kalkulator Kurs & Selisih Kurs** (`#/kalkulator-kurs-dan-selisih-kurs`): Transaksi valas → laba/rugi selisih. _Untuk: Akuntan & finance._

## Profesi 111 · Fase 2 · Kantor & Profesional: Akuntan & finance, Konsultan & staf pajak

- [ ] **Amortisasi Pinjaman** (`#/amortisasi-pinjaman`): Jadwal angsuran pokok & bunga. _Untuk: Akuntan & finance._
- [ ] **Koreksi Fiskal** (`#/koreksi-fiskal`): Laba komersial → fiskal dengan daftar koreksi. _Untuk: Konsultan & staf pajak._
- [ ] **Denda & Bunga Pajak** (`#/denda-dan-bunga-pajak`): Telat bayar/lapor → sanksi. _Untuk: Konsultan & staf pajak._
- [ ] **Kalender Pajak** (`#/kalender-pajak`): Batas setor & lapor per jenis pajak. _Untuk: Konsultan & staf pajak._
- [ ] **Kalkulator Pajak Warisan & Hibah** (`#/kalkulator-pajak-warisan-dan-hibah`): Ketentuan PPh hibah keluarga. _Untuk: Konsultan & staf pajak._
- [ ] **Validator NPWP 16 digit** (`#/validator-npwp-16-digit`): Cek format NPWP/NIK sebagai NPWP. _Untuk: Konsultan & staf pajak._

## Profesi 112 · Fase 2 · Kantor & Profesional: Admin & sekretaris

- [ ] **Penomoran Surat** (`#/penomoran-surat`): Format nomor/kode/bulan romawi/tahun. _Untuk: Admin & sekretaris._
- [ ] **Disposisi Surat** (`#/disposisi-surat`): Lembar disposisi siap cetak. _Untuk: Admin & sekretaris._
- [ ] **Buku Tamu Kantor** (`#/buku-tamu-kantor`): Tamu, keperluan, jam. _Untuk: Admin & sekretaris._
- [ ] **Booking Ruang Rapat** (`#/booking-ruang-rapat`): Jadwal ruangan per hari. _Untuk: Admin & sekretaris._
- [ ] **Daftar Inventaris Kantor** (`#/daftar-inventaris-kantor`): Aset, lokasi, label QR. _Untuk: Admin & sekretaris._
- [ ] **SPPD & Uang Harian** (`#/sppd-dan-uang-harian`): Tujuan, hari → uang harian sesuai standar biaya. _Untuk: Admin & sekretaris._

## Profesi 113 · Fase 2 · Kantor & Profesional: Sales & marketing

- [ ] **Funnel Konversi** (`#/funnel-konversi`): Lead → prospek → deal, rasio per tahap. _Untuk: Sales & marketing._
- [ ] **Pipeline Prospek** (`#/pipeline-prospek`): Kanban prospek dengan nilai deal. _Untuk: Sales & marketing._
- [ ] **Kalkulator CAC & LTV** (`#/kalkulator-cac-dan-ltv`): Biaya akuisisi vs nilai pelanggan. _Untuk: Sales & marketing._
- [ ] **Target Penjualan Harian** (`#/target-penjualan-harian`): Target bulanan → harian sisa. _Untuk: Sales & marketing._
- [ ] **Survey & NPS** (`#/survey-dan-nps`): Skor NPS dari jawaban. _Untuk: Sales & marketing._
- [ ] **Kalkulator Harga Tier & Grosir** (`#/kalkulator-harga-tier-dan-grosir`): Harga bertingkat per jumlah. _Untuk: Sales & marketing._

## Profesi 114 · Fase 2 · Kantor & Profesional: Project manager

- [ ] **RACI Matrix** (`#/raci-matrix`): Tugas × orang → R/A/C/I. _Untuk: Project manager._
- [ ] **Estimasi PERT** (`#/estimasi-pert`): Optimis/realistis/pesimis → estimasi. _Untuk: Project manager._
- [ ] **Burndown Chart** (`#/burndown-chart`): Story point per hari. _Untuk: Project manager._
- [ ] **Risk Register** (`#/risk-register`): Risiko, dampak, kemungkinan, mitigasi. _Untuk: Project manager._
- [ ] **Status Report Mingguan** (`#/status-report-mingguan`): Templat laporan progres. _Untuk: Project manager._
- [ ] **Earned Value** (`#/earned-value`): PV, EV, AC → SPI, CPI. _Untuk: Project manager._

## Profesi 115 · Fase 2 · Kantor & Profesional: Project manager, Notaris, pengacara & legal

- [ ] **Retrospektif Board** (`#/retrospektif-board`): Start/stop/continue sticky notes. _Untuk: Project manager._
- [ ] **Templat Surat Kuasa** (`#/templat-surat-kuasa`): Kuasa umum/khusus, somasi. _Untuk: Notaris, pengacara & legal._
- [ ] **Kalkulator Biaya Perkara** (`#/kalkulator-biaya-perkara`): Panjar biaya per pengadilan (data manual). _Untuk: Notaris, pengacara & legal._
- [ ] **Kalkulator Bunga Keterlambatan** (`#/kalkulator-bunga-keterlambatan`): Bunga 6% per tahun (KUHPerdata). _Untuk: Notaris, pengacara & legal._
- [ ] **Pembuat Perjanjian** (`#/pembuat-perjanjian`): Jual beli, sewa, kerja sama, pinjam meminjam. _Untuk: Notaris, pengacara & legal._
- [ ] **Pencari Pasal** (`#/pencari-pasal`): Cari pasal KUHP baru, KUHPerdata, UU Ketenagakerjaan (data lokal). _Untuk: Notaris, pengacara & legal._

## Profesi 116 · Fase 2 · Kantor & Profesional: Customer service, Programmer & IT

- [ ] **Kalkulator SLA** (`#/kalkulator-sla`): Waktu respon & penyelesaian vs target. _Untuk: Customer service._
- [ ] **Rekap Tiket Harian** (`#/rekap-tiket-harian`): Kategori keluhan → grafik. _Untuk: Customer service._
- [ ] **Skor CSAT** (`#/skor-csat`): Rating → CSAT %. _Untuk: Customer service._
- [ ] **Diagram ERD** (`#/diagram-erd`): Tulis skema → diagram relasi tabel. _Untuk: Programmer & IT._
- [ ] **Generator .gitignore** (`#/generator-gitignore`): Templat per bahasa/framework. _Untuk: Programmer & IT._
- [ ] **Konversi Warna** (`#/konversi-warna`): HEX, RGB, HSL, OKLCH. _Untuk: Programmer & IT._

## Profesi 117 · Fase 2 · Kantor & Profesional: Programmer & IT

- [ ] **Markdown Table Generator** (`#/markdown-table-generator`): Tabel dari CSV/Excel. _Untuk: Programmer & IT._
- [ ] **Kalkulator Bandwidth & Storage** (`#/kalkulator-bandwidth-dan-storage`): Ukuran file × user → bandwidth. _Untuk: Programmer & IT._
- [ ] **Cek Kekuatan Password** (`#/cek-kekuatan-password`): Entropi & waktu crack. _Untuk: Programmer & IT._
- [ ] **Diff JSON** (`#/diff-json`): Bandingkan dua JSON terstruktur. _Untuk: Programmer & IT._
- [ ] **HTML ke JSX** (`#/html-ke-jsx`): Konversi atribut. _Untuk: Programmer & IT._
- [ ] **Mermaid Editor** (`#/mermaid-editor`): Diagram dari teks. _Untuk: Programmer & IT._

## Profesi 118 · Fase 2 · Kantor & Profesional: Programmer & IT, Desainer grafis

- [ ] **Kalkulator Aspect Ratio** (`#/kalkulator-aspect-ratio`): Resolusi dan rasio layar. _Untuk: Programmer & IT._
- [ ] **Generator Logo Sederhana** (`#/generator-logo-sederhana`): Inisial + ikon + font → logo SVG. _Untuk: Desainer grafis._
- [ ] **Pembuat Pola Seamless** (`#/pembuat-pola-seamless`): Ikon → pola berulang. _Untuk: Desainer grafis._
- [ ] **Konversi Warna CMYK** (`#/konversi-warna-cmyk`): RGB ⇄ CMYK perkiraan. _Untuk: Desainer grafis._
- [ ] **Grid & Golden Ratio** (`#/grid-dan-golden-ratio`): Overlay grid untuk komposisi. _Untuk: Desainer grafis._
- [ ] **Brand Guideline Maker** (`#/brand-guideline-maker`): Logo, warna, font → PDF guideline. _Untuk: Desainer grafis._

## Profesi 119 · Fase 2 · Kantor & Profesional: Desainer grafis, Penulis, jurnalis & penerjemah

- [ ] **Kalkulator Rate Card Desain** (`#/kalkulator-rate-card-desain`): Jam × tarif → harga proyek. _Untuk: Desainer grafis._
- [ ] **Generator Ikon Aplikasi** (`#/generator-ikon-aplikasi`): Satu gambar → semua ukuran ikon iOS/Android. _Untuk: Desainer grafis._
- [ ] **Cek Keterbacaan** (`#/cek-keterbacaan`): Panjang kalimat, kata sulit, skor keterbacaan. _Untuk: Penulis, jurnalis & penerjemah._
- [ ] **Pemeriksa Ejaan EYD** (`#/pemeriksa-ejaan-eyd`): Kata tidak baku dan tanda baca umum. _Untuk: Penulis, jurnalis & penerjemah._
- [ ] **Tarif Terjemahan** (`#/tarif-terjemahan`): Kata/halaman × tarif → harga. _Untuk: Penulis, jurnalis & penerjemah._
- [ ] **Glosarium Penerjemah** (`#/glosarium-penerjemah`): Daftar istilah dua bahasa tersimpan. _Untuk: Penulis, jurnalis & penerjemah._

## Profesi 120 · Fase 2 · Kantor & Profesional: Penulis, jurnalis & penerjemah, Fotografer & videografer

- [ ] **Target Menulis Harian** (`#/target-menulis-harian`): Progres kata per hari untuk naskah. _Untuk: Penulis, jurnalis & penerjemah._
- [ ] **Pembuat Kerangka Artikel** (`#/pembuat-kerangka-artikel`): Struktur 5W1H/piramida terbalik. _Untuk: Penulis, jurnalis & penerjemah._
- [ ] **Hitung Waktu Baca** (`#/hitung-waktu-baca`): Jumlah kata → menit baca. _Untuk: Penulis, jurnalis & penerjemah._
- [ ] **Kalkulator Depth of Field** (`#/kalkulator-depth-of-field`): Lensa, aperture, jarak → DOF. _Untuk: Fotografer & videografer._
- [ ] **Kalkulator Storage Video** (`#/kalkulator-storage-video`): Bitrate & durasi → GB. _Untuk: Fotografer & videografer._
- [ ] **Price List Fotografer** (`#/price-list-fotografer`): Paket foto siap story. _Untuk: Fotografer & videografer._

## Profesi 121 · Fase 2 · Kantor & Profesional: Fotografer & videografer, Konten kreator

- [ ] **Kontrak Pemotretan** (`#/kontrak-pemotretan`): Templat perjanjian klien. _Untuk: Fotografer & videografer._
- [ ] **Shot List** (`#/shot-list`): Daftar adegan/foto untuk acara. _Untuk: Fotografer & videografer._
- [ ] **Kalkulator Timelapse** (`#/kalkulator-timelapse`): Interval & durasi → jumlah foto. _Untuk: Fotografer & videografer._
- [ ] **Hook & Ide Konten** (`#/hook-dan-ide-konten`): Templat hook per niche. _Untuk: Konten kreator._
- [ ] **Hashtag Organizer** (`#/hashtag-organizer`): Kelompok hashtag tersimpan. _Untuk: Konten kreator._
- [ ] **Kalkulator Rate Endorse** (`#/kalkulator-rate-endorse`): Followers, ER → rate card. _Untuk: Konten kreator._

## Profesi 122 · Fase 2 · Kantor & Profesional: Konten kreator, Musisi & guru musik

- [ ] **Naskah Video Pendek** (`#/naskah-video-pendek`): Templat hook-isi-CTA dengan timer baca. _Untuk: Konten kreator._
- [ ] **Safe Zone Overlay** (`#/safe-zone-overlay`): Area aman TikTok/Reels/Shorts di atas video. _Untuk: Konten kreator._
- [ ] **Jadwal & Tagihan Murid Musik** (`#/jadwal-dan-tagihan-murid-musik`): Jadwal les dan SPP. _Untuk: Musisi & guru musik._
- [ ] **Kalkulator Royalti & Bagi Hasil Manggung** (`#/kalkulator-royalti-dan-bagi-hasil-manggung`): Fee → bagian per personel. _Untuk: Musisi & guru musik._
- [ ] **Setlist Maker** (`#/setlist-maker`): Urutan lagu, kunci, durasi → PDF. _Untuk: Musisi & guru musik._
- [ ] **Kalkulator Delay & Reverb** (`#/kalkulator-delay-dan-reverb`): BPM → waktu delay ms. _Untuk: Musisi & guru musik._

## Profesi 123 · Fase 2 · Kantor & Profesional: MC, penyiar & pembicara, Data analyst

- [ ] **Pantun Pembuka Generator** (`#/pantun-pembuka-generator`): Kumpulan pantun per tema acara. _Untuk: MC, penyiar & pembicara._
- [ ] **Hitung Durasi Naskah** (`#/hitung-durasi-naskah`): Jumlah kata → durasi bicara. _Untuk: MC, penyiar & pembicara._
- [ ] **Regresi Linear** (`#/regresi-linear`): Data x,y → persamaan & R². _Untuk: Data analyst._
- [ ] **Deteksi Outlier** (`#/deteksi-outlier`): IQR & z-score. _Untuk: Data analyst._
- [ ] **Profil Dataset** (`#/profil-dataset`): Kolom, tipe, kosong, unik dari CSV. _Untuk: Data analyst._
- [ ] **Kalkulator A/B Test** (`#/kalkulator-a-b-test`): Signifikansi konversi dua varian. _Untuk: Data analyst._

## Profesi 124 · Fase 2 · Kantor & Profesional: Data analyst, Pengemudi & pecinta otomotif, Agen asuransi & perencana keuangan

- [ ] **Kalkulator Pertumbuhan CAGR** (`#/kalkulator-pertumbuhan-cagr`): Nilai awal-akhir → CAGR. _Untuk: Data analyst._
- [ ] **Masa Berlaku SIM & STNK** (`#/masa-berlaku-sim-dan-stnk`): Pengingat perpanjangan. _Untuk: Pengemudi & pecinta otomotif._
- [ ] **Ilustrasi Asuransi Sederhana** (`#/ilustrasi-asuransi-sederhana`): Premi × tahun vs manfaat, dengan catatan. _Untuk: Agen asuransi & perencana keuangan._
- [ ] **Financial Checkup** (`#/financial-checkup`): Rasio utang, tabungan, dana darurat → skor kesehatan keuangan. _Untuk: Agen asuransi & perencana keuangan._
- [ ] **Kalkulator Inflasi** (`#/kalkulator-inflasi`): Nilai uang dulu ⇄ sekarang. _Untuk: Agen asuransi & perencana keuangan._
- [ ] **Kalkulator FIRE** (`#/kalkulator-fire`): Pengeluaran → angka pensiun dini (aturan 4%). _Untuk: Agen asuransi & perencana keuangan._

## Profesi 125 · Fase 2 · Kantor & Profesional: Investor & trader ritel

- [ ] **Average Down / Up Saham** (`#/average-down-up-saham`): Harga rata-rata setelah beli lagi. _Untuk: Investor & trader ritel._
- [ ] **Kalkulator Dividen & Yield** (`#/kalkulator-dividen-dan-yield`): Dividen per lembar → yield, pajak 10%. _Untuk: Investor & trader ritel._
- [ ] **Kalkulator Reksa Dana** (`#/kalkulator-reksa-dana`): Setoran rutin → nilai akhir & return. _Untuk: Investor & trader ritel._
- [ ] **Kalkulator Obligasi & SBN** (`#/kalkulator-obligasi-dan-sbn`): Kupon, pajak → kupon bersih per bulan. _Untuk: Investor & trader ritel._
- [ ] **Kalkulator Position Size** (`#/kalkulator-position-size`): Modal, risiko %, stop loss → ukuran posisi. _Untuk: Investor & trader ritel._
- [ ] **Jurnal Trading** (`#/jurnal-trading`): Catat transaksi → win rate, profit factor. _Untuk: Investor & trader ritel._

## Profesi 126 · Fase 2 · Kantor & Profesional: Investor & trader ritel, Freelancer & pekerja lepas, Teller & pegawai bank

- [ ] **Kalkulator Kripto & Pajak** (`#/kalkulator-kripto-dan-pajak`): Beli/jual → untung dan PPh final kripto. _Untuk: Investor & trader ritel._
- [ ] **Kontrak Freelance** (`#/kontrak-freelance`): Templat lingkup kerja, revisi, pembayaran. _Untuk: Freelancer & pekerja lepas._
- [ ] **Proposal Proyek** (`#/proposal-proyek`): Templat proposal dengan harga & timeline → PDF. _Untuk: Freelancer & pekerja lepas._
- [ ] **Kalkulator Pajak Freelancer** (`#/kalkulator-pajak-freelancer`): PPh 21 bukan pegawai / NPPN → perkiraan pajak. _Untuk: Freelancer & pekerja lepas._
- [ ] **Portofolio Satu Halaman** (`#/portofolio-satu-halaman`): Karya + kontak → halaman portofolio siap bagikan. _Untuk: Freelancer & pekerja lepas._
- [ ] **Validasi Nomor Rekening & IBAN** (`#/validasi-nomor-rekening-dan-iban`): Cek format rekening/kartu (Luhn). _Untuk: Teller & pegawai bank._

## Profesi 127 · Fase 2 · Kantor & Profesional: Teller & pegawai bank

- [ ] **Kalkulator Kurs Jual Beli** (`#/kalkulator-kurs-jual-beli`): Kurs spread → nominal. _Untuk: Teller & pegawai bank._

## Profesi 128 · Fase 2 · Pemerintahan & Sosial: Perangkat desa, RT & RW

- [ ] **Iuran Warga** (`#/iuran-warga`): Iuran bulanan per rumah, tunggakan, kirim WA. _Untuk: Perangkat desa, RT & RW._
- [ ] **Jadwal Ronda** (`#/jadwal-ronda`): Rotasi ronda per malam, cetak. _Untuk: Perangkat desa, RT & RW._
- [ ] **Pengumuman Warga** (`#/pengumuman-warga`): Poster pengumuman siap WA. _Untuk: Perangkat desa, RT & RW._
- [ ] **Data Penerima Bantuan** (`#/data-penerima-bantuan`): Daftar penerima, verifikasi, cetak tanda terima. _Untuk: Perangkat desa, RT & RW._
- [ ] **Rekap Pemilu/Musdes** (`#/rekap-pemilu-musdes`): Tally suara per calon. _Untuk: Perangkat desa, RT & RW._
- [ ] **Kalkulator Dana Desa** (`#/kalkulator-dana-desa`): Pagu per bidang → persentase realisasi. _Untuk: Perangkat desa, RT & RW._

## Profesi 129 · Fase 2 · Pemerintahan & Sosial: Perangkat desa, RT & RW, ASN & PNS

- [ ] **Peta Wilayah RT** (`#/peta-wilayah-rt`): Gambar sederhana rumah per gang. _Untuk: Perangkat desa, RT & RW._
- [ ] **Undangan Kerja Bakti & Rapat** (`#/undangan-kerja-bakti-dan-rapat`): Templat undangan. _Untuk: Perangkat desa, RT & RW._
- [ ] **Kalkulator Pensiun PNS** (`#/kalkulator-pensiun-pns`): Gaji pokok, masa kerja → pensiun bulanan. _Untuk: ASN & PNS._
- [ ] **Kalkulator Angka Kredit** (`#/kalkulator-angka-kredit`): Butir kegiatan → angka kredit jabatan fungsional. _Untuk: ASN & PNS._
- [ ] **SKP & Rencana Kinerja** (`#/skp-dan-rencana-kinerja`): Templat SKP dengan indikator. _Untuk: ASN & PNS._
- [ ] **Kalkulator Kenaikan Pangkat** (`#/kalkulator-kenaikan-pangkat`): TMT & syarat → kapan naik. _Untuk: ASN & PNS._

## Profesi 130 · Fase 2 · Pemerintahan & Sosial: ASN & PNS, Satpam

- [ ] **SPJ Perjalanan Dinas** (`#/spj-perjalanan-dinas`): Kuitansi, rincian biaya, daftar pengeluaran riil. _Untuk: ASN & PNS._
- [ ] **Kalkulator Tunjangan Kinerja** (`#/kalkulator-tunjangan-kinerja`): Kelas jabatan & potongan absen. _Untuk: ASN & PNS._
- [ ] **Templat Nota Dinas** (`#/templat-nota-dinas`): Nota dinas, surat edaran, undangan resmi. _Untuk: ASN & PNS._
- [ ] **Serah Terima Shift Satpam** (`#/serah-terima-shift-satpam`): Kejadian, inventaris, tanda tangan. _Untuk: Satpam._
- [ ] **Laporan Kejadian** (`#/laporan-kejadian`): Kronologi + foto → laporan PDF. _Untuk: Satpam._
- [ ] **Jadwal Jaga Satpam** (`#/jadwal-jaga-satpam`): Rotasi shift dan libur. _Untuk: Satpam._

## Profesi 131 · Fase 2 · Pemerintahan & Sosial: Satpam, Pemadam & relawan bencana

- [ ] **Kartu Parkir & Kendaraan Tamu** (`#/kartu-parkir-dan-kendaraan-tamu`): Catat plat masuk/keluar. _Untuk: Satpam._
- [ ] **Kalkulator Kebutuhan Air Pemadaman** (`#/kalkulator-kebutuhan-air-pemadaman`): Luas kebakaran → debit air. _Untuk: Pemadam & relawan bencana._
- [ ] **Data Pengungsi** (`#/data-pengungsi`): Registrasi pengungsi, kelompok rentan, rekap. _Untuk: Pemadam & relawan bencana._
- [ ] **Assessment Cepat Bencana** (`#/assessment-cepat-bencana`): Formulir kaji cepat → rekap kerusakan. _Untuk: Pemadam & relawan bencana._
- [ ] **Skala Gempa & Tsunami Info** (`#/skala-gempa-dan-tsunami-info`): Magnitudo, intensitas MMI dijelaskan. _Untuk: Pemadam & relawan bencana._
- [ ] **Posko Logistik** (`#/posko-logistik`): Barang masuk/keluar bantuan. _Untuk: Pemadam & relawan bencana._

## Profesi 132 · Fase 2 · Pemerintahan & Sosial: Pemadam & relawan bencana, Pengurus masjid & DKM, Pengurus gereja & pelayanan

- [ ] **Triase START** (`#/triase-start`): Alur triase massal. _Untuk: Pemadam & relawan bencana._ Medis: disclaimer, sumber rumus, tandai `webOnly`.
- [ ] **Data Mustahik & Muzakki** (`#/data-mustahik-dan-muzakki`): Penerima & pembayar zakat, distribusi. _Untuk: Pengurus masjid & DKM._
- [ ] **Pembagian Daging Qurban** (`#/pembagian-daging-qurban`): Jumlah hewan & penerima → kupon dan porsi. _Untuk: Pengurus masjid & DKM._
- [ ] **Kupon Zakat & Qurban** (`#/kupon-zakat-dan-qurban`): Kupon bernomor siap cetak. _Untuk: Pengurus masjid & DKM._
- [ ] **Pengumuman Masjid** (`#/pengumuman-masjid`): Poster kajian & acara. _Untuk: Pengurus masjid & DKM._
- [ ] **Jadwal Pelayanan Ibadah** (`#/jadwal-pelayanan-ibadah`): Rotasi pemusik, singer, usher, liturgis. _Untuk: Pengurus gereja & pelayanan._

## Profesi 133 · Fase 2 · Pemerintahan & Sosial: Pengurus gereja & pelayanan, Pengurus koperasi & arisan

- [ ] **Warta Jemaat** (`#/warta-jemaat`): Templat warta mingguan PDF. _Untuk: Pengurus gereja & pelayanan._
- [ ] **Laporan Persembahan** (`#/laporan-persembahan`): Rekap kolekte per ibadah. _Untuk: Pengurus gereja & pelayanan._
- [ ] **Slide Lirik Ibadah** (`#/slide-lirik-ibadah`): Lirik → slide layar penuh. _Untuk: Pengurus gereja & pelayanan._
- [ ] **Data Jemaat** (`#/data-jemaat`): Keluarga, sektor/rayon, ulang tahun. _Untuk: Pengurus gereja & pelayanan._
- [ ] **Kartu Anggota Koperasi** (`#/kartu-anggota-koperasi`): Kartu dengan nomor anggota. _Untuk: Pengurus koperasi & arisan._
- [ ] **Arisan Online Tracker** (`#/arisan-online-tracker`): Urutan dapat, setoran, telat. _Untuk: Pengurus koperasi & arisan._

## Profesi 134 · Fase 2 · Pemerintahan & Sosial: Pelatih olahraga & personal trainer

- [ ] **Kalkulator 1RM** (`#/kalkulator-1rm`): Beban × repetisi → 1 rep max dan tabel %. _Untuk: Pelatih olahraga & personal trainer._
- [ ] **Zona Detak Jantung** (`#/zona-detak-jantung`): Usia & HR istirahat → zona latihan (Karvonen). _Untuk: Pelatih olahraga & personal trainer._
- [ ] **Program Latihan Klien** (`#/program-latihan-klien`): Kartu program mingguan per klien. _Untuk: Pelatih olahraga & personal trainer._
- [ ] **Pengukuran Tubuh Klien** (`#/pengukuran-tubuh-klien`): Lingkar & lemak tubuh → progres. _Untuk: Pelatih olahraga & personal trainer._
- [ ] **Klasemen Liga** (`#/klasemen-liga`): Input skor → klasemen otomatis. _Untuk: Pelatih olahraga & personal trainer._
- [ ] **Taktik & Formasi Bola** (`#/taktik-dan-formasi-bola`): Papan taktik drag pemain. _Untuk: Pelatih olahraga & personal trainer._

## Profesi 135 · Fase 2 · Pemerintahan & Sosial: Pelatih olahraga & personal trainer, Atlet & pemain e-sport, Penyuluh pertanian & kesehatan

- [ ] **Tes Kebugaran** (`#/tes-kebugaran`): Cooper test, beep test audio, sit-up → skor. _Untuk: Pelatih olahraga & personal trainer._
- [ ] **Jadwal Turnamen & Bracket** (`#/jadwal-turnamen-dan-bracket`): Bracket tim e-sport. _Untuk: Atlet & pemain e-sport._
- [ ] **Kalkulator Win Rate** (`#/kalkulator-win-rate`): Menang/kalah → WR dan target. _Untuk: Atlet & pemain e-sport._
- [ ] **Timer Latihan Reaksi** (`#/timer-latihan-reaksi`): Drill reaksi untuk atlet. _Untuk: Atlet & pemain e-sport._
- [ ] **Materi Penyuluhan Siap Cetak** (`#/materi-penyuluhan-siap-cetak`): Leaflet dari judul & poin. _Untuk: Penyuluh pertanian & kesehatan._
- [ ] **Daftar Hadir Penyuluhan Desa** (`#/daftar-hadir-penyuluhan-desa`): Hadir + foto kegiatan → laporan. _Untuk: Penyuluh pertanian & kesehatan._

## Profesi 136 · Fase 2 · Pemerintahan & Sosial: Penyuluh pertanian & kesehatan

- [ ] **Laporan Kunjungan Lapangan** (`#/laporan-kunjungan-lapangan`): Lokasi, temuan, saran, foto → PDF. _Untuk: Penyuluh pertanian & kesehatan._

## Profesi 137 · Fase 2 · Rumah Tangga: ART, pengasuh & ibu rumah tangga

- [ ] **Jadwal Bersih Rumah** (`#/jadwal-bersih-rumah`): Tugas harian/mingguan bergilir. _Untuk: ART, pengasuh & ibu rumah tangga._
- [ ] **Gaji & Kasbon ART** (`#/gaji-dan-kasbon-art`): Gaji, libur, kasbon, THR ART. _Untuk: ART, pengasuh & ibu rumah tangga._
- [ ] **Catatan MPASI** (`#/catatan-mpasi`): Menu MPASI per usia dan reaksi alergi. _Untuk: ART, pengasuh & ibu rumah tangga._
- [ ] **Anggaran Bulanan Rumah Tangga** (`#/anggaran-bulanan-rumah-tangga`): Amplop anggaran per pos. _Untuk: ART, pengasuh & ibu rumah tangga._

## Profesi · Perluasan tool yang sudah ada

Lebih cocok jadi tab, mode, atau halaman varian di tool lama daripada tool baru.

- [ ] **Konversi Satuan Teknik** (perluasan `#/unit-converter`): kN, kgf, MPa, psi, ton/m² dan lainnya. _Untuk: Insinyur sipil & surveyor._
- [ ] **Konversi Satuan Listrik** (perluasan `#/unit-converter`): VA, watt, kVA, HP, ampere dan lainnya. _Untuk: Teknisi listrik._
- [ ] **Kalkulator PK AC** (perluasan `#/listrik-rumah`): Luas ruangan, plafon, jendela, orang → PK/BTU. _Untuk: Teknisi AC & kulkas._
- [ ] **Konversi Satuan Pabrik** (perluasan `#/unit-converter`): Toleransi, mikron, inci, mesh. _Untuk: Operator produksi & QC._
- [ ] **Konversi Tekanan & Aliran** (perluasan `#/unit-converter`): bar, psi, kPa, m³/jam, GPM. _Untuk: Teknisi maintenance._
- [ ] **Konversi Satuan Obat** (perluasan `#/unit-converter`): mg, mcg, IU, mL, sendok. _Untuk: Apoteker & toko obat._
- [ ] **Konversi Satuan Hematologi** (perluasan `#/unit-converter`): Unit hematologi dan kimia klinik. _Untuk: Analis laboratorium._
- [ ] **Konversi Laut** (perluasan `#/unit-converter`): Knot, mil laut, depa, kecepatan → waktu tempuh. _Untuk: Nelayan & pelaut._
- [ ] **Hitung Margin & Markup** (perluasan `#/harga-jual`): Selisih markup vs margin. _Untuk: Pedagang warung & toko kelontong._
- [ ] **Konversi Takaran Dapur** (perluasan `#/unit-converter`): Cup, sendok, gram per bahan. _Untuk: Usaha kuliner & katering._
- [ ] **Konversi Torsi & Tekanan Ban** (perluasan `#/unit-converter`): Nm, kgf·m, psi, bar. _Untuk: Montir & bengkel._
- [ ] **Simulasi KPR Syariah** (perluasan `#/kpr`): Margin murabahah → cicilan. _Untuk: Agen properti._
- [ ] **Kalkulator BPJS Ketenagakerjaan & Kesehatan** (perluasan `#/gaji-bersih`): Iuran pekerja & pemberi kerja. _Untuk: HRD & personalia._
- [ ] **Hitung Prorata Gaji** (perluasan `#/gaji-bersih`): Gaji karyawan masuk/keluar tengah bulan. _Untuk: HRD & personalia._
- [ ] **Kalkulator PPN DPP Nilai Lain** (perluasan `#/pajak-umkm`): DPP 11/12, PPN 12%. _Untuk: Konsultan & staf pajak._
- [ ] **Kalkulator PBB** (perluasan `#/pajak-umkm`): NJOP, NJOPTKP → PBB terutang. _Untuk: Konsultan & staf pajak._
- [ ] **Kalkulator BPHTB** (perluasan `#/pajak-umkm`): NPOP − NPOPTKP × 5%. _Untuk: Konsultan & staf pajak._
- [ ] **Kartu Nama Digital** (perluasan `#/qr-generator`): vCard + QR. _Untuk: Sales & marketing._
- [ ] **Kalkulator Hari Kerja** (perluasan `#/date-calculator`): Tanggal mulai + hari kerja (skip libur nasional). _Untuk: Project manager._
- [ ] **Kalkulator Gaji PNS** (perluasan `#/gaji-bersih`): Golongan, masa kerja, tunjangan → gaji. _Untuk: ASN & PNS._
- [ ] **Kalkulator Tip & Bagi Biaya Rombongan** (perluasan `#/patungan`): Biaya bersama per peserta. _Untuk: Pramuwisata & guide._
- [ ] **Konversi Karat & Kadar** (perluasan `#/unit-converter`): 24K ⇄ persen ⇄ mas. _Untuk: Pedagang emas & pegadaian._
- [ ] **Konversi Satuan Aviasi** (perluasan `#/unit-converter`): Kaki, knot, inHg, hPa, lbs ⇄ kg. _Untuk: Penerbangan & pelayaran (kru)._
- [ ] **Kalkulator Konsumsi BBM Nyata** (perluasan `#/bbm-kendaraan`): Full to full → km/L sebenarnya. _Untuk: Pengemudi & pecinta otomotif._
- [ ] **Kalkulator Pajak Progresif Mobil Kedua** (perluasan `#/bbm-kendaraan`): PKB per kepemilikan. _Untuk: Pengemudi & pecinta otomotif._
- [ ] **Biaya Mudik** (perluasan `#/bbm-kendaraan`): Bensin, tol, makan, inap → total. _Untuk: Pengemudi & pecinta otomotif._
