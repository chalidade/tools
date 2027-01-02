# toowl

[English](README.md) · **Bahasa Indonesia**

Kotak perkakas file sehari-hari: **632 tools gratis** untuk PDF, Office, gambar
CAD, foto, video, audio, musik, dan hitungan sehari-hari yang jalan **sepenuhnya
di browser**. File diproses di perangkat pengguna: tidak di-upload ke server dan
tidak disimpan di mana pun.

**Live:** https://lab.covatom.com/

<a href="https://lab.covatom.com/"><img src="docs/intro-id.gif" alt="Pengenalan toowl: ketik yang dibutuhkan, buka Gambar ke SVG, jiplak logo, buka file Excel, lihat semua 118 tools" width="720"></a>

▶ [Tonton video pengenalan 30 detik (MP4)](docs/intro-id.mp4) · [Versi English](docs/intro-en.mp4)

<p>
  <img src="docs/screenshot-id.png" alt="Beranda di laptop: satu kotak pencarian berisi tools populer" width="68%">
  <img src="docs/screenshot-mobile-id.png" alt="Beranda di HP: kotak tools populer, kategori, dan kolom cari di bawah" width="26%">
</p>

Tersedia dalam **Bahasa Indonesia dan English** — ganti lewat tombol ID/EN di
header (atau lewat alamatnya: `/en/<tool>/` selalu English).

## Pasang di situsmu

Setiap tool boleh dipasang di website-mu sendiri, gratis. Tool tetap berjalan
di browser pengunjungmu, tanpa server. Lewat iframe, situsmu tidak ikut terikat
lisensi apa pun. Kalau memakai paket npm-nya, berlaku lisensi
[AGPL-3.0](#lisensi) (lihat di bawah).

**1. Iframe (semua tool, bisa dipakai sekarang).** Ganti `screen-recorder`
dengan alamat tool mana pun dari tabel di bawah, misalnya `whiteboard`,
`compress-image`, atau `qr-generator`:

```html
<iframe
  src="https://lab.covatom.com/#/screen-recorder?embed"
  title="Rekam Layar"
  style="width: 100%; height: 760px; border: 0; border-radius: 16px"
  allow="display-capture; microphone; camera; clipboard-write; fullscreen; picture-in-picture"
></iframe>
```

`?embed` menampilkan tool saja, tanpa header dan footer. Tambahkan
`&theme=light` atau `&theme=dark` untuk memaksa tema. Atribut `allow` hanya
dibutuhkan oleh tool yang memakai layar, mikrofon, atau kamera. Kode siap salin
juga ada di bagian **Pasang di situsmu** di halaman setiap tool.

**2. Paket npm / satu tag script** (dimulai dari Rekam Layar,
[`@chalidade/screen-recorder`](packages/screen-recorder)): elemen
`<screen-recorder>` yang gayanya terisolasi (Shadow DOM), bisa diatur warnanya,
dan mengirim event berisi file rekaman. Ada juga API tanpa UI untuk developer.

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@chalidade/screen-recorder@0/dist/element.js"></script>
<screen-recorder theme="auto"></screen-recorder>
```

> Paket npm-nya sedang menunggu diterbitkan. Sampai saat itu, pakai iframe di
> atas. Cara kerja, build, dan cara menambah paket untuk tool lain ada di
> [packages/README.md](packages/README.md).

## Daftar tools

| Tool | Alamat | Keterangan |
| --- | --- | --- |
| Baca PDF | [`/pdf-reader/`](https://lab.covatom.com/id/pdf-reader/) | Halaman digambar pdf.js + lapisan teks (bisa diseleksi, disalin, dicari dengan Ctrl+F), link aktif, PDF berpassword, zoom, lompat halaman, layar penuh. |
| Baca Word | [`/word-reader/`](https://lab.covatom.com/id/word-reader/) | `.docx` per halaman (docx-preview), zoom, layar penuh. |
| Baca Excel | [`/excel-reader/`](https://lab.covatom.com/id/excel-reader/) | `.xlsx`/`.csv` sebagai grid dengan huruf kolom, nomor baris, dan tab sheet; format angka, warna, border, sel gabungan. |
| Baca PowerPoint | [`/ppt-reader/`](https://lab.covatom.com/id/ppt-reader/) | Slide `.pptx` sesuai tata letaknya, plus mode presentasi satu slide per layar. |
| Word ke PDF | [`/doc-to-pdf/`](https://lab.covatom.com/id/doc-to-pdf/) | `.docx` → PDF (docx-preview + jsPDF). `.doc` lama belum didukung. |
| PDF ke Word | [`/pdf-to-word/`](https://lab.covatom.com/id/pdf-to-word/) | PDF → `.docx` yang bisa diedit (pdf.js + docx). Teks, ukuran, tebal/miring, font, tab, dan pemisah halaman ikut; gambar dan garis tabel tidak. PDF hasil scan belum didukung (butuh OCR). |
| DWG ke PDF | [`/dwg-to-pdf/`](https://lab.covatom.com/id/dwg-to-pdf/) | DWG (R14–2018) atau DXF → PDF vektor. Dibaca dengan LibreDWG versi WebAssembly (`@mlightcad/libredwg-web`, GPL-3.0, ±8 MB, dimuat saat tool dipakai), digambar sendiri: blok, dimensi, hatch berpola, tipe garis, ketebalan garis, ByLayer/ByBlock. Kertas A4–A0, pas kertas atau skala 1:N, warna asli atau hitam, layer bisa dimatikan. Model space saja. |
| Gambar ke PDF | [`/image-to-pdf/`](https://lab.covatom.com/id/image-to-pdf/) | JPG/PNG/WebP/GIF/BMP → satu PDF (jsPDF). Banyak gambar sekaligus, urutan bisa diatur, putar 90°, ukuran A4/Letter/sesuai gambar, orientasi, margin. Rotasi EXIF foto ponsel ikut. HEIC hanya terbaca di Safari. |
| PowerPoint ke PDF | [`/ppt-to-pdf/`](https://lab.covatom.com/id/ppt-to-pdf/) | `.pptx` → PDF, satu halaman per slide (@jvmr/pptx-to-html + jsPDF, HTML slide disanitasi dengan DOMPurify). Teks, bentuk, tabel, grafik, dan gambar ikut; animasi, transisi, dan video tidak. `.ppt` lama belum didukung. |
| Markdown & Teks ke PDF / Word | [`/markdown-to-pdf/`](https://lab.covatom.com/id/markdown-to-pdf/) | Tulis atau buka `.md`/`.txt`, lihat pratinjau halaman (A4/Letter, margin, huruf), lalu unduh PDF (halaman berupa gambar, atau teks bisa diseleksi lewat Cetak) atau DOCX dengan judul, daftar, tabel, dan kode asli (marked + DOMPurify, memakai ulang mesin halaman Word ke PDF). Gambar dari internet tidak pernah dimuat. |
| Excel ke PDF | [`/excel-to-pdf/`](https://lab.covatom.com/id/excel-to-pdf/) | `.xlsx`/`.csv` → PDF tabel dengan teks yang bisa diseleksi (ExcelJS + numfmt + jsPDF autotable). Warna (termasuk warna tema), tebal/miring, border, sel gabungan, format angka/tanggal/persen, teks terbungkus; baris/kolom/sheet tersembunyi dilewati. Pilihan kertas, orientasi, muat-ke-lebar atau ukuran asli, garis bantu, dan sheet mana yang dicetak. `.xls`/`.ods` belum didukung; huruf di luar Latin (mis. aksara CJK) belum tampil benar karena PDF memakai font Helvetica bawaan. |
| PDF ke Excel | [`/pdf-to-excel/`](https://lab.covatom.com/id/pdf-to-excel/) | Tabel di PDF → `.xlsx` (pdf.js + ExcelJS). Baris dari garis dasar teks, kolom dari celah vertikal yang kosong; sel yang terbungkus digabung kembali; header yang berulang tiap halaman diambil sekali. Angka (Rp, ribuan, desimal koma/titik, persen, negatif dalam kurung) jadi angka sungguhan dengan format Excel; nomor berawalan 0 tetap teks. Satu sheet gabungan atau satu per halaman. PDF hasil scan belum didukung. |
| PDF ke PowerPoint | [`/pdf-to-ppt/`](https://lab.covatom.com/id/pdf-to-ppt/) | Tiap halaman PDF → satu slide `.pptx` seukuran halaman (pdf.js + pptxgenjs). Mode **teks bisa diedit**: latar slide = halaman tanpa teks (bentuk, warna, gambar), teks jadi kotak teks di posisi aslinya dengan ukuran, tebal/miring, font, dan warna (warna dibaca dari selisih piksel render dengan/tanpa teks). Mode **persis seperti PDF**: tiap slide berupa gambar halaman. |
| PDF ke DWG | [`/pdf-to-dwg/`](https://lab.covatom.com/id/pdf-to-dwg/) | Garis, kurva (lingkaran tetap lingkaran), dan teks vektor PDF → DXF R12 (pdf.js operator list). Skala 1:N dan satuan mm/cm/m, beberapa halaman berjajar di satu file, layer PDF_GARIS/PDF_TEKS/PDF_ISIAN/PDF_HALAMAN. Buka di AutoCAD lalu Save As .dwg; DWG langsung tidak ditulis karena belum ada penulis DWG yang andal di browser. |
| PDF ke Gambar | [`/pdf-to-image/`](https://lab.covatom.com/id/pdf-to-image/) | Halaman PDF → PNG/JPG pada 72/150/300 dpi (pdf.js). Pilih halaman lewat pratinjau; satu halaman jadi gambar, beberapa jadi ZIP (jszip). |
| Gabung PDF | [`/merge-pdf/`](https://lab.covatom.com/id/merge-pdf/) | Beberapa PDF → satu PDF (pdf-lib). Urutan diatur dengan seret atau tombol kiri/kanan; pratinjau halaman pertama dan jumlah halaman tiap file. |
| Pisah PDF | [`/split-pdf/`](https://lab.covatom.com/id/split-pdf/) | Ambil halaman terpilih jadi satu PDF, pisah per rentang (`1-3, 5, 8-`), atau pecah tiap N halaman (pdf-lib). Lebih dari satu hasil diunduh sebagai ZIP. |
| Watermark PDF | [`/watermark-pdf/`](https://lab.covatom.com/id/watermark-pdf/) | Teks atau gambar/logo di semua halaman (pdf-lib): satu di tengah atau berulang, diagonal/mendatar, ukuran, warna, ketebalan; pratinjau memakai perhitungan tata letak yang sama dengan PDF-nya. Halaman yang diputar ikut benar. Teks memakai Helvetica bawaan, jadi hanya huruf Latin. |
| Atur Halaman PDF | [`/organize-pdf/`](https://lab.covatom.com/id/organize-pdf/) | Thumbnail semua halaman; seret atau pakai tombol untuk mengubah urutan, putar kiri/kanan, duplikat, dan hapus halaman, lalu simpan jadi PDF baru (pdf.js untuk pratinjau, pdf-lib untuk menyusun). |
| Nomor Halaman PDF | [`/page-numbers/`](https://lab.covatom.com/id/page-numbers/) | Nomor di enam posisi (atas/bawah × kiri/tengah/kanan), format `1`, `1 / 10`, `Halaman 1`, atau `- 1 -`, halaman awal dan nomor pertama bisa diatur (sampul dilewati). Halaman yang diputar ikut benar (pdf-lib). |
| Isi Formulir PDF | [`/fill-pdf/`](https://lab.covatom.com/id/fill-pdf/) | Kenali kolom AcroForm (teks, centang, pilihan, tombol radio), isi di samping pratinjau halaman, lalu simpan; opsi “ratakan” mengunci isiannya. Formulir XFA tidak didukung dan dikatakan jelas (pdf-lib). |
| Cetak Hemat Kertas | [`/pdf-n-up/`](https://lab.covatom.com/id/pdf-n-up/) | 2, 4, atau 8 halaman per lembar, atau susunan buku yang tinggal dilipat, di kertas A4, F4, atau Letter. Halaman disematkan (`embedPage`), jadi teks tetap tajam; halaman yang diputar ikut benar. |
| ZIP: Buat & Buka | [`/zip/`](https://lab.covatom.com/id/zip/) | Gabungkan file atau folder jadi ZIP (tanpa/biasa/maksimal), atau buka ZIP dan ambil isinya satu per satu. Memakai JSZip, semua di browser. |
| Kompres Word & PowerPoint | [`/compress-office/`](https://lab.covatom.com/id/compress-office/) | Kecilkan gambar di dalam `.docx`/`.pptx`/`.xlsx` (kualitas dan ukuran maksimum bisa dipilih); isi dokumen tidak disentuh. Ukuran sebelum/sesudah ditampilkan. |
| Hapus Metadata PDF & Office | [`/strip-metadata/`](https://lab.covatom.com/id/strip-metadata/) | Tampilkan lalu hapus penulis, perusahaan, software, tanggal, dan revisi dari PDF (Info + XMP) dan DOCX/XLSX/PPTX (`docProps/`). |
| Ekstrak Gambar dari PDF | [`/pdf-extract-images/`](https://lab.covatom.com/id/pdf-extract-images/) | Ambil semua gambar tertanam; JPEG disimpan apa adanya, sisanya PNG (dengan transparansi); unduh satuan atau ZIP. JPEG 2000/JBIG2 dilewati. |
| Tanda Tangan PDF | [`/sign-pdf/`](https://lab.covatom.com/id/sign-pdf/) | Gambar tanda tangan (mouse, jari, atau pena dengan tekanan) atau unggah fotonya — latar kertas dijadikan transparan — lalu tempel, geser, dan ubah ukurannya di halaman mana pun (pdf-lib). Tanda tangan berupa gambar, bukan TTE bersertifikat. |
| PDF Hemat Tinta | [`/pdf-grayscale/`](https://lab.covatom.com/id/pdf-grayscale/) | Ubah PDF jadi abu-abu atau hitam-putih (ambang bisa diatur, latar terang jadi putih) sebelum dicetak. Halaman dirender ulang jadi gambar, jadi teksnya tidak bisa dipilih lagi. |
| Edit PDF | [`/edit-pdf/`](https://lab.covatom.com/id/edit-pdf/) | Tambah teks (font, ukuran, warna), gambar, kotak, garis, centang, dan coretan di halaman mana pun untuk formulir yang bukan AcroForm; pratinjau dan penempatan memakai ruang halaman yang sama dengan hasilnya, halaman yang diputar ikut benar (pdf-lib). Kotak isi penuh hanya menutup tampilan, bukan menyensor. |
| Kompres PDF | [`/compress-pdf/`](https://lab.covatom.com/id/compress-pdf/) | Foto JPEG di dalam PDF diperkecil dan dikodekan ulang (Ringan/Sedang/Kuat), lalu struktur PDF dioptimasi dengan qpdf (object stream, rekompresi). Teks tetap teks. Gambar non-JPEG/CMYK tidak disentuh; hasil tidak pernah lebih besar dari aslinya. |
| PDF ke Markdown | [`/pdf-to-markdown/`](https://lab.covatom.com/id/pdf-to-markdown/) | Judul dari ukuran huruf, **tebal**/*miring*, daftar, dan tabel Markdown (mesin tabel PDF ke Excel + mesin paragraf PDF ke Word); tabel yang bersambung antar-halaman digabung. |
| Redaksi PDF | [`/redact-pdf/`](https://lab.covatom.com/id/redact-pdf/) | Seret di atas halaman untuk menandai area; halaman yang ditandai dirender ulang jadi gambar dengan area itu dihitamkan, jadi teks aslinya benar-benar hilang (bukan cuma tertutup). Teks di halaman itu tidak bisa disalin lagi; halaman lain tetap utuh. |
| Proteksi PDF | [`/protect-pdf/`](https://lab.covatom.com/id/protect-pdf/) | Password buka + izin cetak/salin/ubah, enkripsi AES-256 (qpdf). |
| Buka Proteksi PDF | [`/unlock-pdf/`](https://lab.covatom.com/id/unlock-pdf/) | Hapus password (dengan password yang benar) atau batasan cetak/salin/ubah dari PDF milik sendiri (qpdf). |
| Kompres Video | [`/compress-video/`](https://lab.covatom.com/id/compress-video/) | MP4/MOV/WebM/MKV → MP4 (Mediabunny + WebCodecs, encoder bawaan perangkat — biasanya lebih cepat dari durasi videonya). Kualitas Ringan/Sedang/Kuat (bitrate dari resolusi × fps), resolusi 1080p/720p/480p, audio dipertahankan atau dihapus; perkiraan ukuran sebelum mulai, progress + bisa dibatalkan. Butuh browser dengan WebCodecs. |
| Crop & Resize Gambar | [`/crop-resize-image/`](https://lab.covatom.com/id/crop-resize-image/) | Kotak potong yang bisa digeser/ditarik dengan rasio bebas, asli, 1:1, 4:3, 3:2, 16:9, 4:5, 9:16; putar 90° dan balik; ukuran hasil 100/75/50/25% atau piksel kustom (rasio bisa dikunci); simpan sebagai JPG/PNG/WebP. Rotasi EXIF foto ponsel ikut. |
| Ubah Format Gambar | [`/convert-image/`](https://lab.covatom.com/id/convert-image/) | HEIC (foto iPhone), WebP, AVIF, PNG, JPG, GIF, BMP, SVG → JPG/PNG/WebP, banyak file sekaligus (ZIP). HEIC didekode libheif (wasm) yang di-host sendiri; JPG meratakan transparansi ke putih. |
| ARW ke JPG | [`/arw-to-jpg/`](https://lab.covatom.com/id/arw-to-jpg/) | RAW Sony (ARW), juga CR2/CR3, NEF, RAF, ORF, RW2, DNG → JPG/PNG ukuran penuh dengan LibRaw (wasm) dan white balance kamera; di browser tanpa memori wasm bersama, pakai JPG bawaan kamera. |
| Gambar ke DNG | [`/image-to-dng/`](https://lab.covatom.com/id/image-to-dng/) | JPG/PNG/HEIC → DNG LinearRaw (sRGB linear 16-bit, tile lossless JPEG, profil linear) yang dibuka Lightroom, Photoshop, dan Snapseed; halamannya menjelaskan kenapa "JPG ke ARW" tidak mungkin. |
| Pas Foto | [`/pas-foto/`](https://lab.covatom.com/id/pas-foto/) | Potong 2×3, 3×4, 4×6 (geser + zoom), ganti latar merah/biru/putih (dikenali dari tepi atas foto, toleransi diatur), susun di kertas 4R/A4 300 dpi dengan garis potong. Simpan JPG/PNG/PDF. |
| Watermark KTP & Dokumen Identitas | [`/watermark-ktp/`](https://lab.covatom.com/id/watermark-ktp/) | Teks melintang berulang ("Hanya untuk verifikasi … · tanggal") di foto KTP/SIM/paspor; ukuran, sudut, transparansi, kerapatan, dan warna diatur; hasil digambar ulang tanpa EXIF (JPG/PNG). |
| Sensor Foto | [`/sensor-foto/`](https://lab.covatom.com/id/sensor-foto/) | Tutup NIK, wajah, plat, atau alamat dengan kotak atau kuas: blok hitam (bawaan), piksel, atau blur (box blur sendiri). Ada peringatan bahwa blur tipis pada teks kecil bisa ditebak; foto disimpan ulang tanpa EXIF. |
| Hapus Metadata Foto | [`/strip-exif/`](https://lab.covatom.com/id/strip-exif/) | Tampilkan EXIF (kamera, lensa, tanggal, bukaan/ISO, lokasi GPS dengan peta teks), lalu simpan tanpa metadata. JPG/PNG dibersihkan tanpa mengubah gambar; WebP dan foto berorientasi miring disimpan ulang. |
| Hapus Latar Gambar | [`/remove-background/`](https://lab.covatom.com/id/remove-background/) | Sekali ketuk dengan AI di perangkat (U²-Net-P, Apache-2.0, 4,6 MB, lewat ONNX Runtime Web; diunduh hanya saat dipakai) atau pilih latarnya sendiri: tongkat ajaib (area bersambung dengan warna mirip, toleransi diatur), pilih warna (semua piksel serupa di seluruh gambar), lasso, kotak (dalam/luar seleksi), dan kuas hapus/pulihkan; urungkan (Ctrl/⌘+Z), balik seleksi, zoom sampai 400%, mode tinjau. Tepi bisa dikikis (hilangkan sisa warna latar) dan dihaluskan. Hasil PNG transparan, latar diblur, atau putih/merah/biru/warna lain (PNG/JPG). Cocok untuk latar polos; rambut dan latar ramai perlu dirapikan manual. Gambar di atas 3000 px diperkecil agar tiap langkah tetap cepat. |
| Hapus Objek dari Foto | [`/remove-object/`](https://lab.covatom.com/id/remove-object/) | Warnai orang, benda, tulisan, atau coretan; MI-GAN (MIT, 26 MB, diekspor ke ONNX oleh `build-model.py`, WebGPU atau WebAssembly, diunduh hanya saat dipakai) mengisinya dari latar sekitar. Tiap area yang diwarnai diisi dalam jendela konteks 512 px sendiri lalu dibaurkan kembali, jadi bagian lain tetap resolusi penuh. Kuas tandai/hapus tanda, urungkan/ulangi (Ctrl/⌘+Z, Ctrl+Y), tahan untuk lihat asli; foto di atas 4096 px diperkecil. Untuk foto sendiri, bukan untuk menghapus watermark karya orang lain. |
| Tanda Tangan ke PNG | [`/signature-png/`](https://lab.covatom.com/id/signature-png/) | Gambar tanda tangan atau foto dari kertas; latar dan bintik dibuang, warna tinta bisa diganti, hasilnya PNG transparan yang dipotong rapat. |
| Scan Dokumen | [`/scan/`](https://lab.covatom.com/id/scan/) | Foto kertas, tarik empat sudut (tebakan awal otomatis), luruskan perspektif di canvas tanpa OpenCV, pilih hitam-putih/abu-abu/warna, lalu gabung beberapa halaman jadi satu PDF (pdf-lib). |
| OCR — Foto ke Teks | [`/ocr/`](https://lab.covatom.com/id/ocr/) | Teks Indonesia dan Inggris dari foto atau tangkapan layar dengan Tesseract (wasm); worker, core, dan data bahasa ikut dibundel situs, tanpa CDN, dan baru dimuat saat Baca teks ditekan. |
| Gambar ke SVG | [`/image-to-svg/`](https://lab.covatom.com/id/image-to-svg/) | Jiplak logo, ikon, stiker, atau tanda tangan dari PNG/JPG jadi vektor SVG dengan VTracer (wasm, MIT): berwarna atau hitam-putih, mode kurva/garis lurus/piksel, detail warna, dan pembersih bintik. Tiap jiplakan jalan di worker sendiri. Cocok untuk gambar dengan warna rata; foto biasa jadi ribuan bentuk kecil. |
| Upscale Gambar | [`/upscale-image/`](https://lab.covatom.com/id/upscale-image/) | Perbesar 2×/4× dengan Real-ESRGAN `realesr-general-x4v3` (BSD-3-Clause, 4,8 MB, diekspor ke ONNX oleh `build-model.py`) lewat ONNX Runtime Web: WebGPU bila ada, WebAssembly bila tidak. Diproses per petak dengan tumpang tindih supaya tidak ada sambungan; transparansi PNG ikut; penggeser sebelum/sesudah. |
| Kompres Gambar | [`/compress-image/`](https://lab.covatom.com/id/compress-image/) | Banyak gambar sekaligus → JPG/WebP (atau format asli), kualitas dan ukuran maksimum diatur, atau batas ukuran file (mis. maksimal 200 KB); rotasi EXIF diterapkan, metadata (termasuk GPS) dihapus, transparansi terjaga di WebP. Hasil yang tidak lebih kecil disimpan apa adanya. |
| Rekam Layar | [`/screen-recorder/`](https://lab.covatom.com/id/screen-recorder/) | Rekam seluruh layar, satu jendela, atau satu tab (getDisplayMedia + MediaRecorder, VP9/Opus WebM; MP4 di Safari). Suara tab/sistem dan mikrofon bisa dipakai bersamaan (dicampur lewat Web Audio), 30/60 fps, hitung mundur 3 detik, jeda/lanjut/batal, judul tab menunjukkan durasi rekaman, dan berhenti otomatis saat "Berhenti berbagi" ditekan. Kamera melayang lewat picture-in-picture (ikut terekam saat merekam seluruh layar). Rekaman tersimpan di IndexedDB browser ini; unduh WebM atau ubah ke MP4 (H.264/AAC, Mediabunny). Hanya di browser komputer. |
| Perekam Suara | [`/audio-recorder/`](https://lab.covatom.com/id/audio-recorder/) | Rekam dari mikrofon dengan MediaRecorder bawaan browser (Opus/WebM; AAC/M4A di Safari): jeda/lanjut/batal, timer, gelombang suara langsung, pilihan mikrofon, mode suara bicara (peredam bising, gema, volume otomatis) atau asli/stereo. Rekaman tersimpan di IndexedDB browser ini (tetap ada setelah reload), bisa diberi nama, diputar, dan diunduh asli atau diubah ke MP3 / M4A / WAV (Mediabunny). Pindah halaman saat merekam tetap menyimpan rekamannya. |
| Teks ke Suara | [`/text-to-speech/`](https://lab.covatom.com/id/text-to-speech/) | Teks jadi suara bahasa Indonesia atau Inggris, dibuat di perangkat: eSpeak NG (wasm, semua bahasa, pilihan suara pria/wanita, kecepatan, nada) dan suara AI Piper "Joe" (CC0) untuk bahasa Inggris lewat ONNX Runtime Web. Teks panjang dipotong per kalimat dengan progres dan tombol batal; hasil diputar langsung lalu diunduh sebagai MP3 / M4A (44,1 kHz) atau WAV untuk voice-over. |
| Tuner Gitar | [`/guitar-tuner/`](https://lab.covatom.com/id/guitar-tuner/) | Stem lewat mikrofon: nada dideteksi di browser dengan metode McLeod (tahan terhadap harmonik kedua yang lebih keras), senar terdekat dipilih otomatis atau dikunci manual, jarum −50…+50 cent, dan centang di tiap senar yang sudah pas. Tuning gitar standar, Drop D, turun ½ nada, DADGAD, Open G, bass 4 senar, ukulele, biola, viola, cello, dan mode kromatik; nada acuan tiap senar bisa diputar, plus drone (nada acuan yang berbunyi terus, senar atau nada bebas C2–C6); A4 bisa diatur 415–466 Hz. Suara tidak direkam atau dikirim. |
| Metronom | [`/metronome/`](https://lab.covatom.com/id/metronome/) | Ketukan 30–300 BPM yang dijadwalkan di jam Web Audio (tetap stabil walau tab sibuk), aksen ketukan pertama, 1–12 ketukan per birama, pembagian ♩/♫/triol/♬, ketuk tempo, dan pintasan keyboard (Spasi, panah). Bisa dibuka dengan tempo tertentu lewat `#/metronome?bpm=128`. |
| Kamus Chord & Transpose | [`/chords/`](https://lab.covatom.com/id/chords/) | Diagram chord gitar dan ukulele untuk 12 kunci × 16 jenis chord — bentuknya dihitung otomatis (bukan tabel) dan diurutkan dari yang paling mudah, lengkap dengan barre; ketuk diagram untuk mendengar bunyinya (Karplus–Strong). Mode transpose: tempel chord + lirik, geser ±nada, chord tetap sejajar dengan liriknya, chord dalam [kurung siku] ikut berubah, plus saran posisi capo. |
| Progresi Chord | [`/chord-progression/`](https://lab.covatom.com/id/chord-progression/) | 12 pola progresi (pop, tahun 50-an, canon, ii–V–I, blues 12 birama, loop minor) di kunci apa pun, dengan bentuk jari yang dibangkitkan dari Kamus Chord. Diputar dengan suara gitar atau piano di jadwal Web Audio, transpose per setengah nada, dan chord-nya bisa dibuka di Gitar Online lewat `?chords=C,G,Am,F`. |
| Perekam Latihan | [`/practice-recorder/`](https://lab.covatom.com/id/practice-recorder/) | Rekam mikrofon mentah sambil metronom berbunyi (klik tidak ikut terekam), hitung masuk satu birama, putar ulang dengan klik di atasnya (bisa digeser untuk latensi), simpan sebagai MP3/M4A/WAV lewat Mediabunny. |
| Deteksi BPM & Kunci Lagu | [`/bpm-key/`](https://lab.covatom.com/id/bpm-key/) | Dari file MP3/M4A/WAV/OGG/FLAC atau video: tempo dari pola lonjakan energi (onset) di 2 menit tengah lagu, kunci dari chromagram seluruh lagu yang dicocokkan dengan profil Krumhansl. Menampilkan pilihan ½×/2×, kode Camelot, kunci relatif, kemungkinan lain, dan chord diatonik; tautan langsung ke Metronom. Dianalisis di Web Worker. |
| Piano Online | [`/piano/`](https://lab.covatom.com/id/piano/) | 88 tuts penuh (A0–C8) dengan peta mini dan pilihan lebar tampilan 1–7 oktaf. Enam suara yang disintesis di browser tanpa file sampel: grand piano, piano elektrik (FM), organ, harpsichord, string, dan kotak musik. Mode latihan: lagu domain publik (Twinkle, Ode to Joy, Happy Birthday, Jingle Bells, Für Elise, Canon in D, Prelude in C Bach), tangga nada di semua kunci, atau file MIDI milikmu (dibaca di browser, bisa pilih satu tangan). Tuts berikutnya menyala hijau dan menunggu ditekan, ada demo dengan kecepatan 50–150%, serta skor benar/salah. Bisa dimainkan dengan mouse, multi-jari, keyboard komputer, atau keyboard MIDI, plus sustain dan nama chord. |
| Gitar Online | [`/guitar/`](https://lab.covatom.com/id/guitar/) | Senar Karplus–Strong dengan penundaan pecahan (nada tepat ±2 cent) dan eksitasi sesuai posisi petikan; suara akustik (resonansi badan), listrik, atau distorsi (amp + kabinet). Mode genjreng: usap jari melintasi senar atau pakai tombol/keyboard, daftar sampai 8 chord (bentuk dari generator Kamus Chord, bisa ganti bentuk), capo 0–7. Mode petik bebas di fretboard 12 fret, satu nada per senar. Iringan otomatis: 6 pola genjrengan (pop, folk, balada, rock, reggae, waltz) yang berpindah chord tiap birama. |
| Drum Online | [`/drums/`](https://lab.covatom.com/id/drums/) | 9 pad (kick, snare, hi-hat tutup/buka, 3 tom, crash, ride) yang disintesis tanpa file sampel; hi-hat dan cymbal memakai resep "metal" ala drum machine 808, dan hi-hat buka dipotong oleh hi-hat tutup seperti pedal sungguhan. Dipukul dengan jari (multi-jari, makin ke tengah makin keras), mouse, keyboard (Q W E R / A S D F / Spasi), atau drum elektrik lewat Web MIDI (peta General MIDI). Sequencer 16 langkah dengan aksen, BPM, swing, dan 9 pola siap pakai (rock, pop, disco, funk, hip-hop, shuffle, bossa nova, reggae, dangdut di drum set); polanya tersimpan di browser. |
| DJ Mixer | [`/dj-mixer/`](https://lab.covatom.com/id/dj-mixer/) | Dua deck dengan waveform dan grid ketukan, BPM dan kunci dihitung di perangkat, tempo ±8/16/50% dengan kunci nada, SYNC, loop ½–8 ketukan, 4 hot cue, EQ 3 band, filter, crossfader, efek echo/flanger/reverb, dan rekam hasil mix ke MP3/WAV. Lagu dari perangkat sendiri. |
| Beat Maker / Launchpad | [`/beat-maker/`](https://lab.covatom.com/id/beat-maker/) | 16 pad loop atau one-shot yang selalu pas tempo (loop menyala di awal birama): drum, bass, dan synth sintesis, atau sampel rekaman/file sendiri. Rekam pola, swing, proyek tersimpan di browser, rekam ke MP3/WAV. |
| Karaoke | [`/karaoke/`](https://lab.covatom.com/id/karaoke/) | Hapus vokal dengan AI (model Penghapus Vokal), ubah nada, lirik `.lrc` berjalan atau tandai waktunya dengan ketukan, rekam suara di atas musik dengan kompensasi latensi, unduh campuran MP3/WAV. Tanpa lagu/lirik bawaan. |
| Angklung Online | [`/angklung/`](https://lab.covatom.com/id/angklung/) | Angklung diatonis/kromatis yang bergetar selama ditahan, mode kelas satu HP satu nada (bisa digoyang), dan layar dirigen dari not angka. Suara sintesis. |
| Gamelan Online | [`/gamelan/`](https://lab.covatom.com/id/gamelan/) | Saron, bonang, gong, kempul, dan kendang dalam laras slendro dan pelog (frekuensi perkiraan, sumber disebut), plus pemutar notasi balungan dengan tanda gong. |
| Kalimba Online | [`/kalimba/`](https://lab.covatom.com/id/kalimba/) | 17 bilah dengan not angka, glissando dengan geser jari, setel ulang per bilah, lagu latihan domain publik yang dipandu, rekam ke MP3. |
| Biola, Suling & Ukulele | [`/biola/`](https://lab.covatom.com/id/biola/) | Papan jari biola dengan penjarian posisi pertama, suling diatonis bernot angka, dan ukulele yang bisa digenjreng. Suara sintesis untuk latihan nada. |
| Latihan Vokal | [`/latihan-vokal/`](https://lab.covatom.com/id/latihan-vokal/) | Grafik nada suara dari mikrofon dibanding nada target (tangga nada, interval, melodi not angka), skor dalam sen, dan tes jangkauan suara. |
| Not Angka ⇄ Not Balok | [`/not-angka/`](https://lab.covatom.com/id/not-angka/) | Ketik not angka → not balok (SVG) dengan angka di atasnya, putar dengan piano, transpos, cetak/PDF; juga nama nada → not angka. |
| Visualizer Audio ke Video | [`/audio-visualizer/`](https://lab.covatom.com/id/audio-visualizer/) | Lagu/podcast + cover jadi MP4 dengan batang spektrum, gelombang, atau lingkaran; 9:16, 1:1, 16:9. |
| Loop Station | [`/loop-station/`](https://lab.covatom.com/id/loop-station/) | 4 track rekam berlapis yang sinkron, overdub, undo, mute, volume, metronom dengan hitungan masuk, kompensasi latensi, ekspor MP3/WAV. |
| Soundboard | [`/soundboard/`](https://lab.covatom.com/id/soundboard/) | Tombol efek suara dari rekaman/file sendiri plus bunyi bawaan (benar, salah, tepuk tangan, drumroll, bel), mode sekali/tahan/loop, pintasan keyboard, layar penuh. |
| Spektrum & Generator Nada | [`/spektrum/`](https://lab.covatom.com/id/spektrum/) | Spektrum dan spektrogram live dari mikrofon/file dengan nada dominan; generator nada, sapuan, white/pink noise, tes speaker kiri/kanan/fase. |
| Kompres Audio | [`/compress-audio/`](https://lab.covatom.com/id/compress-audio/) | Audio (atau suara dari video) → MP3 / AAC (M4A) / Opus (OGG), 64–192 kbps, stereo/mono. MP3 dan AAC memakai encoder wasm Mediabunny bila browser tidak punya encoder bawaan. |
| Subtitle SRT ⇄ VTT | [`/subtitle/`](https://lab.covatom.com/id/subtitle/) | Geser waktu subtitle (maju/mundur), regangkan untuk beda frame rate, gabung dua file, ubah SRT ⇄ VTT; pratinjau di atas video milik pengguna lewat `<track>`. Tanpa dependensi. |
| Potong Video & Audio | [`/trim-media/`](https://lab.covatom.com/id/trim-media/) | Timeline dengan dua penanda (filmstrip untuk video, gelombang suara untuk audio), waktu bisa diketik, "putar bagian ini", ambil posisi putar sebagai awal/akhir. Hasil memakai format yang sama (MP4/MOV/WebM/MKV/MP3/M4A/WAV/OGG/FLAC/AAC); bagian yang tidak tersentuh disalin tanpa encode ulang, hanya tepi potongan yang di-encode ulang agar presisi (Mediabunny). |
| GIF ⇄ MP4 | [`/gif-mp4/`](https://lab.covatom.com/id/gif-mp4/) | GIF → MP4 (gifuct-js + Mediabunny): frame disusun persis seperti di browser (disposal), latar putih/hitam untuk bagian transparan, animasi bisa diulang 1–5× karena banyak aplikasi menolak video di bawah ~3 detik. Video → GIF (gifenc): pilih bagian, 8–24 fps, lebar 240–800 px, palet 256 warna per frame, delay disusun agar durasinya tepat. |
| Ekstrak Frame Video | [`/extract-frames/`](https://lab.covatom.com/id/extract-frames/) | Ambil frame di posisi putar (maju/mundur per frame), atau otomatis tiap N detik / N frame merata (maks. 300). Resolusi asli, PNG/JPG/WebP, unduh satuan atau ZIP. |
| Potong Video untuk Status WhatsApp | [`/status-wa/`](https://lab.covatom.com/id/status-wa/) | Pecah video panjang jadi bagian sama panjang (maks. 15/30/60 detik, pilih sesuai batas aplikasimu), tiap bagian di-encode ulang di bawah 16 MB (maks. 720p) lewat `convertMedia` dengan `trim`. Unduh satuan atau ZIP. |
| Kolase Foto | [`/kolase/`](https://lab.covatom.com/id/kolase/) | 2–9 foto dalam tata letak grid, strip tegak/datar, atau satu besar; atur urutan, jarak, sudut membulat, latar, rasio 1:1/4:5/9:16 (1080 px), unduh JPG/PNG. |
| Foto ke Video | [`/foto-ke-video/`](https://lab.covatom.com/id/foto-ke-video/) | Foto plus musik (opsional) jadi MP4 untuk status WA, Reels, atau TikTok; seret untuk urutan, durasi per foto, transisi pudar, zoom pelan, rasio 9:16/1:1/16:9. |
| Potong Foto untuk Grid & Carousel | [`/grid-instagram/`](https://lab.covatom.com/id/grid-instagram/) | Satu foto jadi 3, 6, atau 9 kotak feed Instagram, atau slide carousel yang nyambung; urutan unggah ditampilkan, unduh satuan atau ZIP. |
| Ubah Kecepatan | [`/change-speed/`](https://lab.covatom.com/id/change-speed/) | 0,25×–4× untuk video dan audio. Nada suara tetap normal (time-stretch WSOLA sendiri, streaming per potongan) atau ikut berubah. Video jadi MP4 dengan frame rate tetap saat dipercepat; audio jadi MP3/M4A/WAV. Pratinjau langsung memakai kecepatan yang dipilih. |
| Edit Video Ringan | [`/edit-video/`](https://lab.covatom.com/id/edit-video/) | Putar 90°/180°/270°, crop tengah ke rasio 1:1, 16:9, 9:16, 4:3, atau 4:5, hapus suara, dan gabung beberapa klip berurutan jadi satu MP4. Frame dibaca Mediabunny, digambar ke satu canvas (klip beda rasio diberi pinggiran hitam) lalu di-encode; suara dialirkan ke satu encoder AAC. |
| Ubah Nada Lagu | [`/ubah-nada/`](https://lab.covatom.com/id/ubah-nada/) | Naik/turunkan kunci −12 sampai +12 semiton tanpa mengubah tempo: regangkan waktu (WSOLA dari Ubah Kecepatan) lalu resample dengan rasio yang sama. Pratinjau 20 detik, kunci asal dan kunci baru dari Deteksi BPM & Kunci Lagu bila dikenali, simpan MP3/M4A/WAV. |
| Cari Foto Duplikat | [`/duplicate-photos/`](https://lab.covatom.com/id/duplicate-photos/) | Kelompokkan foto sama/mirip dengan dHash di Web Worker, pilih mana yang disimpan, unduh yang disimpan sebagai ZIP. |
| Transkrip Suara ke Teks | [`/transkrip/`](https://lab.covatom.com/id/transkrip/) | Rekaman, voice note, atau video jadi teks dengan Whisper base yang di-host situs ini dan jalan di perangkat. Hasil bisa diedit, lalu diunduh sebagai TXT, SRT, atau VTT. |
| Peredam Noise | [`/denoise/`](https://lab.covatom.com/id/denoise/) | Hilangkan bising, desis, dan dengung dari suara di video atau audio dengan DeepFilterNet 3 (bawaan) atau RNNoise yang lebih ringan, keduanya wasm yang di-host situs ini. Jeda model dikompensasi, jadi suara tetap pas dengan gerak bibir. |
| Tambah Musik ke Video | [`/add-music/`](https://lab.covatom.com/id/add-music/) | Musik latar di bawah video: atur volume, ulangi, fade masuk/keluar, dan kecilkan otomatis saat ada yang bicara (ducking). Hasil MP4. |
| Gabung Audio | [`/merge-audio/`](https://lab.covatom.com/id/merge-audio/) | Banyak file audio (atau suara dari video), boleh beda format/sample rate/kanal, digabung berurutan dengan jeda 0–2 detik → MP3/M4A/WAV. Tiap file di-decode dan di-resample oleh Mediabunny lalu dialirkan ke satu encoder, jadi file panjang tidak dimuat utuh ke memori. |
| Generator QR Code | [`/qr-generator/`](https://lab.covatom.com/id/qr-generator/) | Tautan, teks, Wi-Fi (langsung tersambung saat dipindai), WhatsApp (nomor 08… jadi +62), kontak vCard, email, telepon (node-qrcode). Bentuk kotak/membulat/titik, warna, tepi kosong, logo di tengah (koreksi kesalahan otomatis H), unduh PNG 512–2048 px atau SVG. Hasil langsung dipindai ulang (zxing-wasm) untuk memastikan terbaca; peringatan untuk warna terbalik atau kontras rendah. |
| Pembaca QR & Barcode | [`/qr-reader/`](https://lab.covatom.com/id/qr-reader/) | Dari gambar, screenshot yang ditempel, atau kamera (zxing-wasm, wasm-nya ikut di-host situs — tidak dari CDN). Membaca QR, Micro QR, Data Matrix, Aztec, PDF417, dan barcode EAN/UPC/Code 128/Code 39/ITF; beberapa kode dalam satu gambar; kode terbalik warna dan miring. Isi Wi-Fi, kontak, WhatsApp, email, dan tautan ditampilkan per kolom dengan tombol salin; password Wi-Fi disembunyikan dulu. Tautan tidak pernah dibuka otomatis, dan hanya http/https/mailto/tel/sms yang bisa diklik. |
| JSON Beautifier | [`/json-beautify/`](https://lab.covatom.com/id/json-beautify/) | Indentasi 2/4/tab, urutkan key, kesalahan sintaks dengan baris:kolom dan lompat ke posisinya. Parser sendiri: angka dan teks disalin persis (tidak ada pembulatan seperti `JSON.parse`). |
| JSON Minify | [`/json-minify/`](https://lab.covatom.com/id/json-minify/) | Hapus semua spasi di luar teks; angka dan teks tidak berubah. |
| Generator Favicon | [`/favicon-generator/`](https://lab.covatom.com/id/favicon-generator/) | Dari gambar/logo (termasuk SVG) atau huruf/emoji: bentuk persegi/membulat/lingkaran, latar warna atau transparan, jarak tepi. ZIP berisi `favicon.ico` (16/32/48), PNG 16 & 32, `apple-touch-icon` 180, `android-chrome` 192 & 512, `site.webmanifest`, dan potongan HTML untuk `<head>`. |
| Gambar ⇄ Base64 | [`/image-to-base64/`](https://lab.covatom.com/id/image-to-base64/) | Gambar (atau tempel dari clipboard) → data URL, Base64 saja, `<img>`, CSS, atau Markdown, tanpa encode ulang. Arah sebaliknya menerima data URL atau Base64 biasa/URL-safe, mengenali jenis gambar dari byte-nya, lalu bisa diunduh. |
| Color Picker | [`/color-picker/`](https://lab.covatom.com/id/color-picker/) | Ketik warna (HEX/rgb/hsl/oklch), pakai pemilih warna, ambil dari layar (EyeDropper, Chrome/Edge), atau klik piksel gambar dengan kaca pembesar; warna utama gambar otomatis. Nilai HEX/RGB/HSL/OKLCH/HSV/CMYK siap salin, kontras WCAG terhadap teks putih/hitam, dan gradasi 50–950 (OKLCH). |
| Gabung & Pisah Excel/CSV | [`/merge-excel/`](https://lab.covatom.com/id/merge-excel/) | Gabung banyak file/sheet jadi satu (kolom dicocokkan dari judulnya, bisa tambah kolom Sumber) atau pecah satu sheet menurut nilai sebuah kolom jadi sheet-sheet atau ZIP `.xlsx`/`.csv` (ExcelJS + JSZip). |
| CSV ⇄ JSON | [`/csv-json/`](https://lab.covatom.com/id/csv-json/) | Pemisah koma, titik koma (ekspor Excel berbahasa Indonesia), atau tab dikenali otomatis; sel berkutip dan baris baru di dalam sel; baris pertama jadi kunci; angka dan true/false bisa jadi tipe aslinya (nomor berawalan 0 tetap teks); pratinjau tabel. JSON ke CSV menerima array objek, array of array, atau objek berisi array; CSV unduhan diberi BOM UTF-8 untuk Excel. |
| YAML ⇄ JSON | [`/yaml-json/`](https://lab.covatom.com/id/yaml-json/) | Dua arah dengan `yaml` (ISC): pesan galat berisi baris dan kolom, beberapa dokumen `---` jadi satu array, anchor dan alias diuraikan, pilihan indentasi. |
| SQL Formatter | [`/sql-formatter/`](https://lab.covatom.com/id/sql-formatter/) | Rapikan atau padatkan query (`sql-formatter`, MIT) untuk SQL umum, MySQL, PostgreSQL, SQLite, SQL Server, dan BigQuery; kata kunci huruf besar/kecil/biarkan; indentasi 2/4. Query tidak pernah dijalankan. |
| Konverter Basis Bilangan | [`/basis-bilangan/`](https://lab.covatom.com/id/basis-bilangan/) | Biner, oktal, desimal, heksadesimal dan basis 2–36 dengan BigInt (64 bit ke atas tetap tepat), awalan 0x/0b/0o, plus tampilan komplemen dua 8/16/32/64 bit. |
| Kalkulator Subnet IP | [`/subnet/`](https://lab.covatom.com/id/subnet/) | IPv4 dari CIDR atau netmask: network, broadcast, rentang dan jumlah host, wildcard, kelas dan jenis; bagi jadi subnet lebih kecil. IPv6 dasar: singkat/lengkap, prefix, rentang alamat. |
| JSON ke Tipe Kode | [`/json-to-types/`](https://lab.covatom.com/id/json-to-types/) | Contoh JSON jadi interface TypeScript, skema Zod, struct Go (tag json), dataclass/Pydantic, data class Kotlin dan class C#; tipe array digabung, kunci opsional dan nullable. |
| cURL ke Kode | [`/curl/`](https://lab.covatom.com/id/curl/) | Parser argumen cURL sendiri (kutip, `\` lanjutan, -H -d -F -u --json…) → fetch, axios, Python requests, Go, PHP, dan susun balik jadi cURL. Perintah tidak dijalankan. |
| Parser URL | [`/url-parser/`](https://lab.covatom.com/id/url-parser/) | Pecah URL jadi protokol/pengguna/host/port/path/query/fragmen; tabel query bisa diedit (encode otomatis) lalu URL disusun ulang. |
| Generator CSS | [`/css-generator/`](https://lab.covatom.com/id/css-generator/) | Gradient linear/radial/conic, box-shadow berlapis, border-radius dan blob, glassmorphism, palet warna (harmoni, shade/tint, kontras); salin CSS atau Tailwind. |
| Optimasi SVG | [`/optimize-svg/`](https://lab.covatom.com/id/optimize-svg/) | SVGO (MIT) di browser, preset aman/agresif, pratinjau sebelum/sesudah, banyak file (ZIP), salin data URI atau komponen JSX. |
| Meta Tag & Pratinjau Link | [`/meta-tag/`](https://lab.covatom.com/id/meta-tag/) | Pratinjau Google, WhatsApp, X, Facebook, LinkedIn, Telegram, cek panjang teks, tag HTML (OG, Twitter card, canonical); pembuat robots.txt dan sitemap.xml. |
| Playground HTML/CSS/JS | [`/playground/`](https://lab.covatom.com/id/playground/) | Tiga editor CodeMirror 6 (dimuat dinamis), pratinjau di iframe `sandbox`, console, proyek tersimpan di perangkat, unduh ZIP atau satu HTML. |
| Kalkulator chmod | [`/chmod/`](https://lab.covatom.com/id/chmod/) | Centang izin ⇄ 755 ⇄ rwxr-xr-x, setuid/setgid/sticky, preset umum dan perintah chmod siap salin. |
| Kode Status HTTP | [`/http-status/`](https://lab.covatom.com/id/http-status/) | Referensi 1xx–5xx dua bahasa dengan penjelasan, kapan muncul dan cara menanganinya; cari dengan angka atau kata. |
| Generator Hash | [`/hash/`](https://lab.covatom.com/id/hash/) | MD5, SHA-1, SHA-256, SHA-384, SHA-512 untuk teks (langsung saat mengetik) atau file. File dibaca per 4 MB di Web Worker (`hash-wasm`, MIT), jadi file berukuran GB tidak dimuat utuh. Tempel checksum untuk dicocokkan otomatis dengan kelima hash. Juga bcrypt (`bcryptjs`, di worker): buat hash password dan cek kecocokannya. |
| Regex Tester | [`/regex/`](https://lab.covatom.com/id/regex/) | Pola dan flag g/i/m/s/u, kecocokan disorot, tabel grup tangkapan (termasuk grup bernama), mode ganti dengan `$1`/`$<nama>`, contekan, dan contoh (email, nomor HP Indonesia, tanggal, rupiah, URL). Jalan di Web Worker yang dihentikan setelah 1,5 detik. Mesinnya RegExp JavaScript. |
| Minify HTML/CSS/JS | [`/minify/`](https://lab.covatom.com/id/minify/) | Terser untuk JS, CSSO untuk CSS, dan peringkas HTML sendiri (spasi dirapatkan, komentar dibuang, `<pre>`/`<textarea>` utuh, `<script>`/`<style>` ikut dikecilkan). Ukuran sebelum/sesudah dan setelah gzip; mode rapikan dengan js-beautify. Satu worker per library, galat sintaks dengan baris dan kolom. |
| Unix Timestamp | [`/timestamp/`](https://lab.covatom.com/id/timestamp/) | Epoch detik/milidetik/mikrodetik/nanodetik dikenali dari panjangnya, atau teks tanggal apa pun; hasil di WIB, WITA, WIT, UTC, zona perangkat, dan ISO 8601, plus selisih relatif. Tanggal dan jam di zona tertentu → epoch. Jam sekarang yang berjalan. |
| Penjelas Cron | [`/cron/`](https://lab.covatom.com/id/cron/) | Parser sendiri: 5 kolom atau 6 dengan detik, `* , - /`, nama bulan/hari, `@daily`/`@hourly`/dll., aturan tanggal-atau-hari crontab. Kalimat penjelas Indonesia/Inggris, 5 jadwal berikutnya di zona perangkat dan UTC, pembuat ekspresi, kolom yang salah ditandai. |
| Cek Kontras Warna | [`/kontras-warna/`](https://lab.covatom.com/id/kontras-warna/) | Rasio WCAG 2.2 (ditampilkan terpotong, tidak dibulatkan ke atas) dengan status AA/AAA untuk teks biasa dan besar, pratinjau, saran warna teks terdekat yang lolos (hue dan saturasi tetap), tukar warna, dan pipet layar. Terima HEX, rgb(), hsl(), oklch(). |
| Lorem Ipsum | [`/lorem-ipsum/`](https://lab.covatom.com/id/lorem-ipsum/) | Paragraf, kalimat, atau kata; lorem ipsum klasik atau teks contoh bahasa Indonesia; pembuka tetap opsional; bungkus `<p>`; hitungan kata dan karakter. |
| Mockup Screenshot | [`/mockup/`](https://lab.covatom.com/id/mockup/) | Bingkai browser (dengan alamat), HP, laptop, atau tanpa bingkai, digambar sendiri di canvas tanpa aset merek. Latar gradasi, warna, gambar sendiri, atau transparan; bayangan, jarak tepi, rasio 16:9/4:3/1:1/4:5/9:16. PNG pada ukuran asli tangkapan layar. |
| Catatan | [`/notes/`](https://lab.covatom.com/id/notes/) | Catatan dengan Markdown (judul, tebal/miring, daftar, kutipan, kode, tautan): toolbar dan Ctrl+B/I/K, daftar dan checklist berlanjut sendiri saat Enter, checklist bisa dicentang langsung di Pratinjau (marked + DOMPurify). Cari, sematkan, beri warna, unduh .md. Tersimpan otomatis di IndexedDB browser ini; Cadangkan/Pulihkan semua catatan lewat file .json untuk pindah perangkat. |
| Kalkulator | [`/calculator/`](https://lab.covatom.com/id/calculator/) | Kalkulator biasa dan ilmiah (sin/cos/tan dan inversnya, ln, log, pangkat, akar, faktorial, π, e, Ans) dengan derajat/radian. Parser sendiri (bukan `eval`): perkalian tersirat (2π, 3(4+5)), persen ala kalkulator HP (200 + 10% = 220), koma atau titik sebagai desimal, dan pembulatan 12 digit agar 0,1 + 0,2 = 0,3. Pratinjau hasil saat mengetik, bisa diketik dari keyboard, riwayat yang bisa dipakai ulang. |
| Enkripsi & Dekripsi File | [`/encrypt-file/`](https://lab.covatom.com/id/encrypt-file/) | Kunci file apa saja dengan password lewat WebCrypto (AES-256-GCM, kunci dari PBKDF2-SHA-256 600.000 iterasi, salt acak); nama file asli disimpan di dalamnya dan file `.enc` dibuka lagi di tool yang sama. Password yang lupa tidak bisa dipulihkan. |
| Brankas Dokumen | [`/brankas/`](https://lab.covatom.com/id/brankas/) | Simpan foto/PDF KTP, KK, BPJS, dan polis di IndexedDB browser ini, dienkripsi per file dengan AES-256-GCM (kunci dari PBKDF2-SHA-256 600.000 iterasi, salt acak, IV baru tiap file; nama file ikut terenkripsi). Password tidak pernah disimpan, dan lupa password berarti data tidak bisa dibuka. Terkunci otomatis saat tab disembunyikan; cadangan terenkripsi satu file (.twlvault) bisa dipulihkan di perangkat lain. |
| Pembuat Password | [`/password-generator/`](https://lab.covatom.com/id/password-generator/) | Password acak 4–64 karakter (huruf kecil/besar, angka, simbol, opsi hindari karakter mirip) atau passphrase 3–10 kata Indonesia/Inggris dengan pemisah dan angka opsional. Memakai `crypto.getRandomValues` dengan rejection sampling (tanpa bias), dan setiap jenis karakter yang dipilih pasti muncul. Ada bar kekuatan dengan bit entropi dan estimasi waktu menebak (10 miliar tebakan/detik), plus mode cek password ketikanmu (pola urut, pengulangan, dan kata umum dihukum; tidak dikirim atau disimpan). |
| Penghitung Kata | [`/word-counter/`](https://lab.covatom.com/id/word-counter/) | Kata, karakter (dengan/tanpa spasi, emoji dihitung satu), kalimat, paragraf, baris, waktu baca (230 kata/menit) dan bicara (130 kata/menit), serta bilah batas karakter X, Instagram, TikTok, WhatsApp status, LinkedIn, SMS, judul SEO, dan meta description. |
| Konversi Satuan | [`/unit-converter/`](https://lab.covatom.com/id/unit-converter/) | Panjang, berat (ons, kuintal), luas (are, hektare, tumbak = 14 m²), volume, suhu (Celsius, Fahrenheit, Kelvin, Reamur), kecepatan, dan data (desimal KB/MB dan biner KiB/MiB). Bisa mengetik koma desimal, tombol tukar, dan tabel hasil ke semua satuan sekaligus. Juga angka Romawi (1–3999, tanggal, penulisan tidak baku ditandai) dan ukuran sepatu & baju (EU, US, UK, panjang kaki, lingkar dada/pinggang). |
| Kalender Siap Cetak | [`/kalender-cetak/`](https://lab.covatom.com/id/kalender-cetak/) | Kalender setahun atau per bulan (PDF vektor, A4/A3, potret/lanskap) dengan libur nasional dan cuti bersama SKB 3 Menteri (2027 sudah ada), tanggal Hijriah, pasaran Jawa, dan logo sendiri di kepala halaman. |
| Kalkulator Tanggal | [`/date-calculator/`](https://lab.covatom.com/id/date-calculator/) | Umur tepat (tahun, bulan, hari) dan hitung mundur ulang tahun, selisih dua tanggal, jumlah hari kerja dengan libur nasional dan cuti bersama Indonesia 2025–2026 (dibundel sebagai JSON, periksa SKB resmi), serta tambah/kurang hari, minggu, bulan, tahun, atau hari kerja. |
| Jadwal Sholat | [`/jadwal-sholat/`](https://lab.covatom.com/id/jadwal-sholat/) | Waktu sholat harian dan sebulan dari daftar kota yang dibundel atau GPS, dihitung dari posisi matahari dengan sudut Kemenag (Subuh 20°, Isya 18°, Asar bayangan 1×, ihtiyat 2 menit), bisa dicetak, tanpa API. |
| Arah Kiblat | [`/arah-kiblat/`](https://lab.covatom.com/id/arah-kiblat/) | Sudut kiblat dengan rumus lingkaran besar ke Ka'bah, plus kompas HP langsung lewat `DeviceOrientationEvent` (izin di iOS, peringatan kalibrasi). |
| Konversi Hijriah ⇄ Masehi | [`/hijriah/`](https://lab.covatom.com/id/hijriah/) | Lewat kalender `islamic-umalqura` bawaan `Intl`, plus hari besar Islam setahun. Tanggal resmi Kemenag (rukyat) bisa selisih satu hari. |
| Kalkulator Zakat | [`/zakat/`](https://lab.covatom.com/id/zakat/) | Zakat penghasilan (nisab seperduabelas per bulan), harta/mal, emas/perak (dalam gram dan rupiah), dan fitrah (2,5 kg beras per jiwa). Nisab dari harga emas yang diisi pengguna, tanpa internet; rumus ditampilkan. |
| Cek HP/Laptop Bekas | [`/cek-perangkat/`](https://lab.covatom.com/id/cek-perangkat/) | Tes yang dicentang satu per satu: layar warna penuh (dead pixel), sentuh, speaker kiri/kanan, mikrofon (rekam + putar), kamera depan/belakang, getar, sensor gerak, dan keyboard, plus info yang bisa dibaca browser; ringkasan bisa disalin. Juga untuk tes kamera/mic sebelum rapat. |
| Tasbih Digital | [`/tasbih/`](https://lab.covatom.com/id/tasbih/) | Penghitung besar dengan target 33/99/bebas/sendiri, getar saat target tercapai (`navigator.vibrate`), pintasan Spasi/Enter/Backspace, total dan riwayat tersimpan di perangkat. |
| Dzikir Pagi Petang & Doa Harian | [`/dzikir/`](https://lab.covatom.com/id/dzikir/) | Dzikir pagi/petang, setelah salat, dan doa harian dengan teks Arab, Latin, arti, sumber, dan penghitung harian |
| Flashcard Hafalan | [`/flashcard/`](https://lab.covatom.com/id/flashcard/) | Dek kartu dengan pengulangan berjarak (SM-2), balik kartu/pilihan ganda, impor CSV, ekspor CSV/Excel |
| Jadwal Pelajaran & Kuliah | [`/jadwal-pelajaran/`](https://lab.covatom.com/id/jadwal-pelajaran/) | Jadwal mingguan berwarna dengan peringatan bentrok, tema, gambar ukuran HP dan cetak/PDF |
| Jurnal Harian Terkunci | [`/jurnal/`](https://lab.covatom.com/id/jurnal/) | Catatan per tanggal dengan mood, foto, tag; dienkripsi kata sandi (AES-256), kalender, "hari ini di tahun lalu", PDF, cadangan terenkripsi |
| Hitung Kalori Harian | [`/kalori/`](https://lab.covatom.com/id/kalori/) | Catat makanan Indonesia dengan ukuran rumah tangga, kalori dan gizi per hari, target dari BMR, ringkasan mingguan |
| Daftar Belanja | [`/daftar-belanja/`](https://lab.covatom.com/id/daftar-belanja/) | Daftar per toko dengan harga dan total, mode belanja, bagikan lewat link atau WhatsApp, menerima daftar dari Buku Resep |
| Terbilang | [`/terbilang/`](https://lab.covatom.com/id/terbilang/) | Angka ke teks Indonesia dan Inggris sampai 18 digit, desimal, akhiran rupiah dan sen, pilihan huruf kecil/kapital/judul/besar semua. Pemisah titik dan koma dikenali otomatis. |
| QRIS Nominal | [`/qris/`](https://lab.covatom.com/id/qris/) | Baca QRIS statis toko (gambar atau kamera), sisipkan nominal (tag 54), ubah ke dinamis, hitung ulang CRC-16, lalu unduh QR baru PNG/SVG. Semua di perangkat. |
| Generator Surat | [`/surat/`](https://lab.covatom.com/id/surat/) | Surat lamaran kerja, izin tidak masuk, kuasa, pernyataan, dan pengunduran diri: isi formulir, pratinjau, unduh PDF (pdf-lib) atau Word (docx); isian terakhir tersimpan di perangkat. |
| Pembuat CV | [`/cv/`](https://lab.covatom.com/id/cv/) | CV satu kolom yang ramah ATS (teks asli, heading standar), bagian bisa diurutkan, tiga tata letak, contoh Indonesia dan Inggris; unduh PDF (pdf-lib) atau Word (docx); data tersimpan di perangkat dan bisa diekspor/impor JSON. |
| Ubah Huruf | [`/ubah-huruf/`](https://lab.covatom.com/id/ubah-huruf/) | HURUF BESAR, huruf kecil, Judul Tiap Kata, kalimat biasa, hapus spasi ganda dan baris kosong, atau satukan baris; sekali ketuk lalu salin, bisa diurungkan. |
| Kalkulator Harga Jual & HPP | [`/harga-jual/`](https://lab.covatom.com/id/harga-jual/) | HPP per unit dari satu kali produksi, lalu harga jual dari margin atau markup yang diinginkan setelah potongan admin, biaya layanan, diskon, dan pajak yang diisi sendiri (tarif tidak ditanam). Laba per unit, titik impas, isian terakhir tersimpan di perangkat. |
| Label Pengiriman | [`/label-pengiriman/`](https://lab.covatom.com/id/label-pengiriman/) | Pengirim diisi sekali, penerima ditempel dari Excel/CSV; label banyak per lembar A4, satu per halaman A6, atau stiker resi 100 × 150 mm, unduh PDF (pdf-lib). |
| Twibbon | [`/twibbon/`](https://lab.covatom.com/id/twibbon/) | Foto di belakang bingkai twibbon: PNG transparan dari panitia (lubangnya dicari otomatis) atau template 17 Agustus, Ramadan, Hari Guru, wisuda, MPLS yang teksnya bisa diubah; geser, cubit untuk zoom, putar, unduh PNG/JPG ukuran asli bingkai atau bagikan. Tiap template punya halaman sendiri, mis. [`/twibbon-ramadan/`](https://lab.covatom.com/id/twibbon-ramadan/). |
| Ukuran Sosmed | [`/ukuran-sosmed/`](https://lab.covatom.com/id/ukuran-sosmed/) | Satu foto jadi 14 ukuran post, story, sampul, dan thumbnail (crop dengan titik fokus, latar blur atau warna), ZIP. |
| Palet Warna dari Foto | [`/palet-warna/`](https://lab.covatom.com/id/palet-warna/) | k-means di OKLab, kunci warna, ekspor CSS, Tailwind, JSON, ASE, dan kartu palet. |
| Mesh Gradient & Pola | [`/mesh-gradient/`](https://lab.covatom.com/id/mesh-gradient/) | Gradient mesh lembut dan pola SVG tanpa sambungan sebagai PNG, SVG, atau CSS. |
| Sebelum–Sesudah | [`/sebelum-sesudah/`](https://lab.covatom.com/id/sebelum-sesudah/) | Video slider (MP4/GIF) atau gambar berdampingan. |
| Proofing Foto | [`/proofing/`](https://lab.covatom.com/id/proofing/) | Lembar kontak PDF bernomor dan ber-watermark untuk klien, plus daftar pilihan. |
| Caption Otomatis ke Video | [`/caption-video/`](https://lab.covatom.com/id/caption-video/) | Suara ditranskrip di browser, caption kata per kata dibakar ke MP4, juga SRT. |
| Video ke 9:16 | [`/video-vertikal/`](https://lab.covatom.com/id/video-vertikal/) | Landscape jadi 9:16, 1:1, atau 4:5 dengan latar blur, warna, atau crop, plus safe zone Reels/TikTok/Shorts. |
| Hapus Jeda Diam | [`/hapus-jeda/`](https://lab.covatom.com/id/hapus-jeda/) | Buang jeda diam dari video dan audio bicara, ambang bisa diatur, timeline. |
| Carousel Maker | [`/carousel-maker/`](https://lab.covatom.com/id/carousel-maker/) | Teks jadi slide 1:1 atau 4:5 dengan templat, ZIP PNG atau PDF. |
| Foto Profil Maker | [`/foto-profil/`](https://lab.covatom.com/id/foto-profil/) | Latar dihapus, latar baru warna/gradient/pola, cincin dan bayangan, PNG 1024 px. |
| Kartu Kutipan | [`/kartu-kutipan/`](https://lab.covatom.com/id/kartu-kutipan/) | Kutipan jadi kartu story, feed, atau persegi dengan empat gaya tipografi. |
| Kartu Ucapan & Undangan | [`/kartu-ucapan/`](https://lab.covatom.com/id/kartu-ucapan/) | Kartu ulang tahun, nikah, Lebaran, Natal, tahun baru, atau undangan dengan nama, tanggal, tempat, peta, dan foto sendiri; PNG, PDF, teks WA. |
| Hitung Mundur Acara | [`/hitung-mundur/`](https://lab.covatom.com/id/hitung-mundur/) | Hari sampai detik menuju nikahan, ulang tahun, Lebaran, Ramadan, atau tahun baru; layar penuh, bagikan lewat link atau gambar. |
| Jujur atau Tantangan | [`/truth-or-dare/`](https://lab.covatom.com/id/truth-or-dare/) | Kartu pertanyaan dan tantangan per tingkat (keluarga, teman, pasangan, kantor), giliran pemain, lewati, dan kartu buatan sendiri. |
| Tebak Kata di Dahi | [`/tebak-kata/`](https://lab.covatom.com/id/tebak-kata/) | HP di dahi, miringkan ke bawah = benar, ke atas = lewati; timer 60/90 detik, kategori kata Indonesia, daftar kata sendiri, layar penuh. |
| Pembagi Peran Werewolf / Mafia | [`/bagi-peran/`](https://lab.covatom.com/id/bagi-peran/) | Peran rahasia lewat satu HP yang diedarkan, panduan narator per malam (suara opsional), timer diskusi. |
| Dadu, Koin & Siapa yang Bayar? | [`/dadu/`](https://lab.covatom.com/id/dadu/) | Dadu d4–d20, koin, batu-gunting-kertas lawan HP, jari di layar dan roda nama; acak `crypto.getRandomValues` tanpa bias. |
| Buku Mewarnai | [`/mewarnai/`](https://lab.covatom.com/id/mewarnai/) | Gambar garis buatan sendiri diwarnai dengan ketukan atau kuas, batalkan, simpan PNG atau cetak kosong; bisa dari fotomu yang dijadikan garis. |
| Puzzle dari Foto Sendiri | [`/puzzle-foto/`](https://lab.covatom.com/id/puzzle-foto/) | Fotomu jadi jigsaw 3×3–8×8 yang diseret ke tempatnya atau puzzle geser, dengan timer dan jumlah langkah. |
| Hitung Cepat & Belajar Baca | [`/hitung-cepat/`](https://lab.covatom.com/id/hitung-cepat/) | Latihan + − × ÷ per tingkat dengan waktu dan bintang, tabel perkalian, kenal huruf, angka, dan suku kata dengan suara. |
| Kuis Indonesia | [`/kuis-indonesia/`](https://lab.covatom.com/id/kuis-indonesia/) | Ibu kota dan pulau 38 provinsi, bendera, pahlawan nasional, dan lagu daerah; mode belajar dan kuis berwaktu. |
| Pixel Art Maker | [`/pixel-art/`](https://lab.covatom.com/id/pixel-art/) | Kanvas 8×8–128×128 dengan pensil, penghapus, ember, garis, cermin, palet, lapisan, dan frame animasi; ekspor PNG diperbesar tanpa blur dan GIF. |
| Avatar Maker | [`/avatar/`](https://lab.covatom.com/id/avatar/) | Wajah kartun dari bagian SVG buatan sendiri (rambut, hijab, peci, kacamata, baju), acak satu tombol, unduh PNG/SVG persegi atau bulat. |
| Generator Nama | [`/generator-nama/`](https://lab.covatom.com/id/generator-nama/) | Nama bayi beserta arti dan asal (saring huruf awal, suku kata, asal), rangkai 2–3 kata, nama tim, username, dan nama usaha; simpan favorit. |
| Solitaire, Ranjau & Ular | [`/game-klasik/`](https://lab.covatom.com/id/game-klasik/) | Klondike solitaire, ranjau (ketukan pertama aman), dan ular dengan kontrol sentuh, suara bawaan, dan rekor di perangkat. |
| Susun Kata & Anagram | [`/susun-kata/`](https://lab.covatom.com/id/susun-kata/) | Susun kata dari huruf acak dalam mode berwaktu dan pemecah anagram dengan daftar kata buatan sendiri. |
| Kartu Remi Virtual & Putar Botol | [`/kartu-remi/`](https://lab.covatom.com/id/kartu-remi/) | Kocok dan bagi kartu ke 2–12 pemain (tangan dilihat bergantian), tarik kartu dengan/tanpa joker, putar botol dengan nama pemain. |
| Kuis Buatan Sendiri | [`/kuis/`](https://lab.covatom.com/id/kuis/) | Soal pilihan ganda, benar-salah, isian (impor CSV/Excel, bagikan sebagai file), timer layar besar, skor tim, papan peringkat. |
| Kartu Bingo & Pemanggil | [`/bingo/`](https://lab.covatom.com/id/bingo/) | Kartu bingo angka 1–75 atau kata sendiri dalam PDF siap cetak, plus pemanggil angka tanpa pengulangan. |
| Sudoku, TTS & Cari Kata | [`/teka-teki/`](https://lab.covatom.com/id/teka-teki/) | Sudoku berjawaban tunggal (3 tingkat), teka-teki silang dari kata dan petunjuk, cari kata; PDF dengan solusi. |
| Photobooth | [`/photobooth/`](https://lab.covatom.com/id/photobooth/) | Kamera depan/belakang dengan hitung mundur dan kilat layar, 1/3/4 jepretan jadi strip atau kotak 2×2 dengan bingkai, teks acara, tanggal, stiker dan filter; PNG atau PDF cetak 4R/2R, mode kios layar penuh. |
| Pengubah Suara | [`/pengubah-suara/`](https://lab.covatom.com/id/pengubah-suara/) | Rekam atau buka audio/video; robot, chipmunk, raksasa, gema, radio/telepon, gua, terbalik; simpan WAV/MP3/M4A atau ganti suara video. |
| Permainan Papan | [`/permainan-papan/`](https://lab.covatom.com/id/permainan-papan/) | Catur beraturan lengkap, dam, congklak beranimasi, ular tangga buatan sendiri dan tic-tac-toe; dua pemain atau lawan komputer. |
| Kartu Memori | [`/kartu-memori/`](https://lab.covatom.com/id/kartu-memori/) | Cocokkan pasangan 4×3 sampai 6×6 dengan ikon bawaan atau fotomu, satu atau dua pemain, langkah, waktu dan rekor. |
| Thumbnail YouTube Maker | [`/thumbnail-youtube/`](https://lab.covatom.com/id/thumbnail-youtube/) | Editor berlapis 1280 × 720: subjek tanpa latar, teks ber-outline, panah, emoji, JPG di bawah 2 MB. |
| Bio Link | [`/bio-link/`](https://lab.covatom.com/id/bio-link/) | Halaman link-in-bio yang tersimpan di link-nya sendiri, tanpa akun; file HTML dan QR. |
| Engagement Rate & Rate Card | [`/engagement-rate/`](https://lab.covatom.com/id/engagement-rate/) | ER per pengikut atau jangkauan, pembanding per ukuran akun, perkiraan tarif endorse. |
| Kalender Konten | [`/kalender-konten/`](https://lab.covatom.com/id/kalender-konten/) | Rencana posting bulanan dengan seret-lepas, status, ekspor Excel/PDF, sinkron terenkripsi. |
| Caption & Hashtag | [`/caption/`](https://lab.covatom.com/id/caption/) | Batas karakter semua platform sekaligus, baris kosong yang bertahan di Instagram, set hashtag tersimpan. |
| Tulisan Keren | [`/tulisan-keren/`](https://lab.covatom.com/id/tulisan-keren/) | 20 gaya huruf Unicode untuk bio, salin satu ketukan. |
| Pemilih Pemenang Giveaway | [`/pemilih-pemenang-giveaway/`](https://lab.covatom.com/id/pemilih-pemenang-giveaway/) | Tempel komentar, atur aturan, undi pemenang dan cadangan dengan bukti ber-hash. |
| Watermark Foto Massal | [`/watermark-foto/`](https://lab.covatom.com/id/watermark-foto/) | Logo atau teks toko di banyak foto produk sekaligus: posisi atau pola berulang, ukuran, opasitas; diproses di Web Worker, metadata dibuang, unduh ZIP. |
| Generator Barcode | [`/barcode/`](https://lab.covatom.com/id/barcode/) | EAN-13, EAN-8, UPC-A, Code 128, Code 39 dengan digit cek otomatis, unduh PNG/SVG, dan lembar label A4 siap cetak (pdf-lib). |
| Kwitansi & Invoice | [`/kwitansi/`](https://lab.covatom.com/id/kwitansi/) | Kwitansi atau invoice PDF dengan item, diskon, pajak, dan nominal terbilang otomatis; data terakhir tersimpan di perangkat (pdf-lib). |
| Sertifikat & Surat Massal | [`/mail-merge/`](https://lab.covatom.com/id/mail-merge/) | Sertifikat atau surat untuk tiap baris daftar Excel/CSV: kotak teks di atas latar sendiri, QR verifikasi opsional, ZIP berisi PDF atau satu PDF (pdf-lib). |
| Slip Gaji Massal | [`/slip-gaji/`](https://lab.covatom.com/id/slip-gaji/) | Satu slip gaji PDF per karyawan dari Excel, BPJS dan PPh 21 dihitung, terbilang, kata sandi PDF per slip (pdf-lib, qpdf). |
| ID Card & Kartu Nama Massal | [`/id-card/`](https://lab.covatom.com/id/id-card/) | ID card atau kartu nama dari Excel, foto dicocokkan dari nama file, QR atau Code 128 dari kolom, A4 dengan garis potong (pdf-lib). |
| Bersihkan & Olah Data Excel | [`/olah-excel/`](https://lab.covatom.com/id/olah-excel/) | Hapus duplikat, rapikan spasi dan huruf, format nomor HP, NIK jadi teks, pecah/gabung kolom, isi sel kosong, saring baris, dan gabung dua tabel ala VLOOKUP; tiap langkah bisa dibatalkan (ExcelJS). |
| Bandingkan Dokumen | [`/bandingkan-dokumen/`](https://lab.covatom.com/id/bandingkan-dokumen/) | Dua versi DOCX/PDF/teks disorot per kata atau paragraf, berdampingan atau menyatu, ringkasan perubahan dan laporan PDF (pdf.js, pdf-lib). |
| Cap PDF | [`/cap-pdf/`](https://lab.covatom.com/id/cap-pdf/) | Cap teks (LUNAS, DRAFT, DISETUJUI + tanggal) atau gambar sendiri dengan bingkai, kemiringan, pilihan halaman, dan penomoran berurutan per halaman/file; banyak PDF sekaligus jadi ZIP (pdf-lib). |
| Form Reimburse & Perjalanan Dinas | [`/reimburse/`](https://lab.covatom.com/id/reimburse/) | Daftar biaya dengan foto nota (OCR opsional), uang harian, uang muka dan selisih, satu PDF rekap + lampiran nota + kolom tanda tangan (pdf-lib, Tesseract). |
| Notulen Rapat | [`/notulen/`](https://lab.covatom.com/id/notulen/) | Notulen dari templat (peserta, agenda, pembahasan, keputusan, tindak lanjut dengan PIC dan tenggat) jadi PDF atau DOCX; daftar tindak lanjut disalin untuk WhatsApp (pdf-lib, docx). |
| Jadwal Shift Karyawan | [`/jadwal-shift/`](https://lab.covatom.com/id/jadwal-shift/) | Jadwal shift bulanan dengan kebutuhan orang per hari, libur per minggu, jeda antar shift dan permintaan libur; jam dibagi rata, suntingan manual diperiksa aturan, cetak atau Excel. |
| Bagan Organisasi & Flowchart | [`/bagan/`](https://lab.covatom.com/id/bagan/) | Bagan organisasi dari teks berindentasi atau Excel (nama, jabatan, atasan) dengan foto opsional, flowchart dari langkah bertulis, tata letak otomatis buatan sendiri, PNG, SVG, atau PDF. |
| Gantt Chart | [`/gantt/`](https://lab.covatom.com/id/gantt/) | Tugas dengan mulai, durasi, PJ, progres, ketergantungan dan milestone; hari kerja melewati akhir pekan dan libur nasional, seret batang, impor/ekspor Excel, PNG atau PDF. |
| Penerjemah Braille | [`/braille/`](https://lab.covatom.com/id/braille/) | Teks ⇄ Braille Unicode (Grade 1) dengan angka dan kapital, pratinjau titik, ketik 6 tombol ala Perkins, BRF untuk embosser dan PDF titik timbul (pdf-lib). |
| Zona Waktu & Jadwal Rapat | [`/zona-waktu/`](https://lab.covatom.com/id/zona-waktu/) | Jam beberapa kota berdampingan dari data zona waktu peramban, jam kerja bersama, undangan teks dan file .ics, timer agenda layar penuh. |
| Kalkulator Cicilan | [`/cicilan/`](https://lab.covatom.com/id/cicilan/) | Cicilan bunga flat atau anuitas (efektif), tabel angsuran per bulan, total bunga, dan ekspor CSV. |
| Kalkulator Pinjaman & Bunga Asli | [`/bunga-pinjaman/`](https://lab.covatom.com/id/bunga-pinjaman/) | Bunga flat dan biaya admin jadi bunga efektif (APR), bandingkan dua tawaran, peringatan batas bunga harian OJK. |
| Kalkulator BBM & Pajak Kendaraan | [`/bbm-kendaraan/`](https://lab.covatom.com/id/bbm-kendaraan/) | Biaya bensin per perjalanan dibagi beberapa orang, perkiraan pajak STNK tahunan dan ganti pelat 5 tahunan. |
| Kalkulator Bahan Bangunan | [`/bahan-bangunan/`](https://lab.covatom.com/id/bahan-bangunan/) | Keramik per dus, cat, bata merah/hebel, semen dan pasir plesteran dari ukuran ruangan. |
| Dana Darurat & Pensiun | [`/dana-darurat/`](https://lab.covatom.com/id/dana-darurat/) | Target dana darurat dan kapan tercapai, dana pensiun dan setoran bulanannya. |
| Kalkulator PPN & Pajak UMKM | [`/pajak-umkm/`](https://lab.covatom.com/id/pajak-umkm/) | Tambah atau pisahkan PPN, PPh final 0,5% per bulan dengan omzet bebas pajak Rp500 juta, rekap setahun. |
| Nilai Rapor & Rata-rata | [`/nilai-rapor/`](https://lab.covatom.com/id/nilai-rapor/) | Rata-rata berbobot, nilai UAS minimal untuk KKM, rata-rata rapor per semester untuk SNBP. |
| Catatan Keuangan | [`/catatan-keuangan/`](https://lab.covatom.com/id/catatan-keuangan/) | Pemasukan, pengeluaran, budget, foto nota dibaca otomatis (OCR), grafik, ekspor Excel/PDF; data di perangkat. |
| Catatan Utang Piutang | [`/utang-piutang/`](https://lab.covatom.com/id/utang-piutang/) | Dipinjam, dicicil, sisa, jatuh tempo per orang, tagih sopan lewat WhatsApp, foto bukti. |
| Buku Resep | [`/buku-resep/`](https://lab.covatom.com/id/buku-resep/) | Resep dengan foto, skala porsi otomatis, mode masak dengan timer, daftar belanja gabungan. |
| Pelacak Kebiasaan & Target Khatam | [`/kebiasaan/`](https://lab.covatom.com/id/kebiasaan/) | Centang kebiasaan, streak, kalender panas, rencana khatam per hari dan per salat. |
| Kas RT, Kas Kelas & Arisan | [`/kas/`](https://lab.covatom.com/id/kas/) | Centang iuran per periode, kas masuk/keluar, laporan siap kirim ke grup WA, kocok arisan. |
| Hitung IPK | [`/ipk/`](https://lab.covatom.com/id/ipk/) | IPS per semester dan IPK dari SKS × nilai huruf (skala A/AB/B atau A/A-/B+), simulasi butuh rata-rata berapa untuk target IPK, rata-rata nilai rapor berbobot; tersimpan di perangkat. |
| Kalkulator Tabungan & Investasi | [`/tabungan/`](https://lab.covatom.com/id/tabungan/) | Bunga majemuk deposito (frekuensi bunga, pajak bunga 20% opsional), nabung rutin per bulan, dan target dana; grafik SVG dan tabel per tahun. |
| Hitung Weton | [`/weton/`](https://lab.covatom.com/id/weton/) | Tanggal → hari pasaran (Legi/Pahing/Pon/Wage/Kliwon), neptu, wuku, dan tanggal Jawa; kebalikannya cari tanggal dengan weton tertentu. Hitungan kalender murni, tanpa ramalan. |
| Cek NIK | [`/cek-nik/`](https://lab.covatom.com/id/cek-nik/) | Baca susunan 16 digit NIK: provinsi, kabupaten/kota, kecamatan (tabel wilayah 2025 dibundel), tanggal lahir, jenis kelamin. Hanya membaca format; tidak disimpan atau dikirim. |
| Patungan & Split Bill | [`/patungan/`](https://lab.covatom.com/id/patungan/) | Bagi tagihan per item atau rata, pajak dan service dibagi proporsional, pembulatan yang jumlahnya tetap pas, rangkuman siap kirim ke WhatsApp. |
| Undian & Arisan | [`/undian/`](https://lab.covatom.com/id/undian/) | Acak nama dengan `crypto.getRandomValues` tanpa bias dan animasi singkat; mode arisan mengecualikan pemenang sebelumnya sampai semua dapat giliran; riwayat tersimpan di perangkat. Juga roda putar (pemenang diundi dulu, roda berhenti di sana) dan bagi kelompok acak yang seimbang. |
| Kalender & Libur Nasional | [`/kalender/`](https://lab.covatom.com/id/kalender/) | Tampilan bulan dengan tanggal Hijriah, pasaran, nomor minggu, dan acara sendiri (berulang tiap tahun, impor/ekspor .ics, sinkron), plus daftar libur dan long weekend. |
| Jam & Alarm | [`/jam/`](https://lab.covatom.com/id/jam/) | Jam digital/analog, mode malam layar penuh, alarm dengan hari berulang dan tunda, jam dunia. |
| Stopwatch & Timer | [`/stopwatch/`](https://lab.covatom.com/id/stopwatch/) | Putaran dengan tercepat/terlambat, beberapa timer sekaligus, dihitung dari jam dinding agar tetap tepat di tab latar. |
| Pomodoro | [`/pomodoro/`](https://lab.covatom.com/id/pomodoro/) | Siklus fokus/istirahat, mulai otomatis, bunyi, grafik fokus 7 hari. |
| To-Do List | [`/todo/`](https://lab.covatom.com/id/todo/) | Tambah cepat ("besok 09:00 #kerja !!"), tenggat, pengingat, berulang, subtugas, daftar, sinkron terenkripsi. |
| Penggaris & Busur | [`/penggaris/`](https://lab.covatom.com/id/penggaris/) | Penggaris di layar yang dikalibrasi dengan kartu ATM, busur derajat dengan lengan yang bisa digeser di atas kamera. |
| Senter | [`/senter/`](https://lab.covatom.com/id/senter/) | Lampu kamera bila browser mengizinkan, lampu layar dengan suhu warna, strobo. |
| Volume Booster | [`/volume-booster/`](https://lab.covatom.com/id/volume-booster/) | Keraskan audio/video dengan limiter, bass, EQ 10 band, dan target LUFS (−14/−16/−23), simpan MP3/AAC/WAV atau MP4. |
| Kamera & Cermin | [`/kamera/`](https://lab.covatom.com/id/kamera/) | Foto dan video dengan timer, burst, grid, filter; halaman cermin dan tes webcam; kirim hasil ke editor. |
| Kaca Pembesar | [`/kaca-pembesar/`](https://lab.covatom.com/id/kaca-pembesar/) | Zoom kamera (optik dulu, lalu digital), bekukan gambar, lampu, mode kontras tinggi. |
| Pemutar Musik & Video | [`/pemutar/`](https://lab.covatom.com/id/pemutar/) | Playlist dari file atau folder, subtitle (SRT/VTT), kecepatan, ulang A–B, picture-in-picture. |
| Angka & Pilihan Acak | [`/acak/`](https://lab.covatom.com/id/acak/) | Angka dengan atau tanpa pengulangan, pilih atau acak urutan daftar, ya/tidak, koin, dan dadu. |
| Papan Klip | [`/papan-klip/`](https://lab.covatom.com/id/papan-klip/) | Teks tersimpan yang disalin sekali ketuk, grup, pencarian, isian `{{nama}}` saat menyalin, sinkron terenkripsi. |
| Waterpass & Meter Desibel | [`/waterpass/`](https://lab.covatom.com/id/waterpass/) | Waterpass gelembung dan mode sisi dari sensor gerak dengan kalibrasi; meter dB(A) dari mikrofon (filter pembobotan A, Leq, min/maks). |
| Kalkulator Token Listrik | [`/token-listrik/`](https://lab.covatom.com/id/token-listrik/) | Nominal pembelian token PLN menjadi perkiraan kWh per golongan tarif (setelah PPJ, biaya admin, dan PPN bila berlaku) plus berapa hari habis; tarif di satu berkas. |
| Kalkulator THR & Lembur | [`/thr-lembur/`](https://lab.covatom.com/id/thr-lembur/) | THR penuh atau prorata dan upah lembur menurut PP 35/2021 (hari kerja vs libur, 5 atau 6 hari kerja) dengan rincian per jam; aturan di satu berkas. |
| Kalkulator Pesangon | [`/pesangon/`](https://lab.covatom.com/id/pesangon/) | Uang pesangon, penghargaan masa kerja, dan penggantian hak menurut PP 35/2021 untuk tiap alasan PHK, dengan rumus dan pasalnya; aturan di satu berkas. |
| Cek Stunting & Kurva Tumbuh Anak | [`/kurva-tumbuh/`](https://lab.covatom.com/id/kurva-tumbuh/) | Z-score berat, tinggi, IMT, dan lingkar kepala anak 0–5 tahun menurut standar WHO (kategori Permenkes 2/2020), kurva pertumbuhan, dan riwayat di perangkat; tabel LMS WHO di satu berkas. |
| Hitung HPL Kehamilan | [`/hpl/`](https://lab.covatom.com/id/hpl/) | HPL dari HPHT (rumus Naegele, panjang siklus bisa diatur) atau dari USG, plus usia kehamilan, trimester, dan tonggak penting. Hanya perkiraan; bidan/dokter yang menentukan. |
| Kalkulator Masa Subur & Haid | [`/masa-subur/`](https://lab.covatom.com/id/masa-subur/) | Perkiraan ovulasi, jendela subur, dan haid berikutnya dari satu atau beberapa tanggal haid, dalam kalender tiga bulan. Metode kalender saja, bukan kontrasepsi; data hanya di perangkat. |
| Tes Buta Warna | [`/tes-buta-warna/`](https://lab.covatom.com/id/tes-buta-warna/) | Pelat titik-titik merah-hijau dan biru-kuning yang dibuat acak di perangkat, dengan hasil perkiraan. Skrining kasar, bukan tes resmi. |
| Tes Waktu Reaksi & Daya Ingat | [`/tes-reaksi/`](https://lab.covatom.com/id/tes-reaksi/) | Waktu reaksi (rata-rata 5 ketukan dari `performance.now()`), ingatan angka, urutan kotak, dan pola visual; rekor di perangkat, hasil bisa dibagikan sebagai gambar. |
| Tes Pendengaran & Cek Headset | [`/tes-pendengaran/`](https://lab.covatom.com/id/tes-pendengaran/) | Nada murni 125 Hz–16 kHz per telinga, naik dari sangat pelan sampai batas aman (Web Audio), grafik sederhana, dan cek kiri/kanan headset. Bukan audiometri. |
| Tes Kecepatan Membaca | [`/tes-membaca/`](https://lab.covatom.com/id/tes-membaca/) | Bacaan Indonesia/Inggris buatan sendiri di tiga tingkat, hitung kata per menit, lalu soal pemahaman untuk kecepatan efektif (WPM × % benar). |
| Tes Gaya Belajar | [`/gaya-belajar/`](https://lab.covatom.com/id/gaya-belajar/) | Kuesioner 15 soal buatan sendiri (bukan VARK): persen visual, auditori, kinestetik dengan tips belajar, plus catatan bahwa gaya belajar bukan ukuran kemampuan. |
| Tes Stres, Cemas & Depresi (DASS-21) | [`/dass-21/`](https://lab.covatom.com/id/dass-21/) | DASS-21 (Lovibond & Lovibond; bebas dipakai nonkomersial/klinis): skor depresi, kecemasan, stres dari normal sampai sangat berat dan kontak bantuan. Skrining, bukan diagnosis; tidak ada yang disimpan. |
| Tes Mengetik | [`/tes-mengetik/`](https://lab.covatom.com/id/tes-mengetik/) | Tes 15/30/60 detik dengan kata umum Indonesia atau Inggris; kata per menit, akurasi, kesalahan disorot, riwayat dan rekor di perangkat. Waktu dibaca dari jam, bukan interval. |
| Ganti Nama Banyak File | [`/batch-rename/`](https://lab.covatom.com/id/batch-rename/) | Pola nama dengan nomor urut, nama asli, tanggal file, atau tanggal foto dari EXIF; pratinjau nama baru, hasil berupa ZIP salinan. |
| Papan Skor | [`/papan-skor/`](https://lab.covatom.com/id/papan-skor/) | Dua sampai enam tim dengan nama dan warna, ketuk tambah, geser kurang, set/babak, stopwatch atau hitung mundur, layar penuh dengan Wake Lock, tersimpan di perangkat. |
| Teleprompter | [`/teleprompter/`](https://lab.covatom.com/id/teleprompter/) | Naskah bergulir dengan kecepatan, ukuran huruf, dan margin, mode cermin, hitung mundur 3-2-1, kontrol keyboard, layar penuh dengan Wake Lock. |
| BMI & Berat Ideal | [`/bmi/`](https://lab.covatom.com/id/bmi/) | BMI dengan kategori Asia-Pasifik, Kemenkes, atau WHO, rentang berat ideal, dan kebutuhan kalori harian (Mifflin-St Jeor); ambang di satu berkas data. Skrining, bukan diagnosis. |
| SOS & Senter | [`/sos/`](https://lab.covatom.com/id/sos/) | Satu tombol: senter HP (Chrome Android) berkedip pola morse SOS, layar putih berkedip, sirene Web Audio, mode senter biasa, dan Wake Lock; di iPhone hanya layar. Kategori Darurat, jalan offline. |
| Info Darurat | [`/darurat/`](https://lab.covatom.com/id/darurat/) | Nomor darurat Indonesia sebagai tombol `tel:` (daftar dan tanggal pengecekan di satu berkas), plus lokasi GPS jadi teks dengan link peta yang dibagikan lewat Bagikan atau WhatsApp, lengkap dengan akurasi. |
| Kartu Medis / ICE | [`/kartu-medis/`](https://lab.covatom.com/id/kartu-medis/) | Golongan darah, alergi, obat rutin, kondisi medis, dan kontak darurat tersimpan di perangkat, lalu diekspor jadi wallpaper layar kunci PNG dengan kartu di bawah area jam. |
| Panduan CPR | [`/cpr/`](https://lab.covatom.com/id/cpr/) | Ketukan 100–120/menit (klik metronom), hitungan 30 : 2 atau tekan saja, langkah singkat bergambar, pengingat telepon 112 dulu, dan Wake Lock; mengikuti AHA/PMI, bukan pengganti pelatihan. |
| Panduan P3K | [`/p3k/`](https://lab.covatom.com/id/p3k/) | Kartu langkah bergambar: tersedak (termasuk bayi), luka bakar, pendarahan, pingsan, kejang, gigitan ular, patah tulang; tombol 112/119 selalu terlihat; teks dan sumber di satu file data, mengikuti PMI/WHO, bukan pengganti pelatihan. |
| Panggilan Palsu | [`/panggilan-palsu/`](https://lab.covatom.com/id/panggilan-palsu/) | Layar telepon masuk tiruan: nama penelepon bisa diatur, nada dering Web Audio dan getar, langsung atau dengan timer, layar penuh + Wake Lock dan durasi panggilan berjalan. |
| Papan Pesan Darurat | [`/papan-pesan/`](https://lab.covatom.com/id/papan-pesan/) | Teks raksasa satu layar penuh untuk ditunjukkan ke orang lain, frasa siap pakai dalam 8 bahasa yang dibacakan dengan suara bawaan perangkat (Web Speech), frasa sendiri, kontras tinggi, dan Wake Lock. |
| Kembali ke Titik | [`/kembali-ke-titik/`](https://lab.covatom.com/id/kembali-ke-titik/) | Lokasi bernama disimpan di perangkat, lalu panah kompas dan jarak kembali ke titik itu, lengkap dengan akurasi GPS dan pengingat kalibrasi. |
| Checklist Tas Siaga Bencana | [`/tas-siaga/`](https://lab.covatom.com/id/tas-siaga/) | Daftar isi tas siaga yang bisa dicentang dan ditambah, tanggal kedaluwarsa dengan penanda, bisa dicetak, tersimpan di perangkat. |
| Kode Morse | [`/morse/`](https://lab.covatom.com/id/morse/) | Teks ⇄ morse, dimainkan sebagai bunyi, kedip layar, atau senter HP dengan kecepatan (WPM) yang bisa diatur. |
| Jarak Petir | [`/jarak-petir/`](https://lab.covatom.com/id/jarak-petir/) | Ketuk saat kilat dan guntur untuk jarak petir, saran berlindung aturan 30-30, dan tren dari hitungan terakhir. |
| Koordinat Saya | [`/koordinat/`](https://lab.covatom.com/id/koordinat/) | Lokasi dalam desimal, DMS, UTM, dan Plus Code plus ketinggian dan akurasi GPS, bisa disalin, dengan cara membacakannya ke petugas SAR. |
| Kalkulator Logistik Pengungsian | [`/logistik-pengungsian/`](https://lab.covatom.com/id/logistik-pengungsian/) | Jumlah orang × hari → kebutuhan air, pangan, selimut, pembalut, popok menurut acuan Sphere/BNPB; cetak atau salin sebagai daftar donasi. |
| Link WhatsApp | [`/link-wa/`](https://lab.covatom.com/id/link-wa/) | Link chat `wa.me` dari nomor (08…, +62…) dan pesan opsional, tombol salin, dan QR-nya; chat tanpa simpan kontak. |
| Kalkulator Persen & Diskon | [`/persen/`](https://lab.covatom.com/id/persen/) | X% dari Y, berapa persen, naik/turun, dan diskon bertingkat dengan tabel langkah (50% + 20% = 60%). |
| Mana Lebih Murah | [`/mana-lebih-murah/`](https://lab.covatom.com/id/mana-lebih-murah/) | Bandingkan kemasan lewat harga per satuan (g/kg/ml/L/pcs, isi per kemasan); termurah ditandai beserta selisihnya. |
| Kalkulator Waris | [`/kalkulator-waris/`](https://lab.covatom.com/id/kalkulator-waris/) | Pembagian warisan menurut faraid: bagian tiap ahli waris, yang terhalang, aul dan radd, dan rupiah per orang. |
| Kalkulator Gaji Bersih | [`/gaji-bersih/`](https://lab.covatom.com/id/gaji-bersih/) | Perkiraan gaji bersih: PPh 21 (tarif Pasal 17, PTKP), BPJS Kesehatan, JHT, dan JP dengan rincian langkah; tarif di satu berkas. |
| Encode / Decode | [`/encode-decode/`](https://lab.covatom.com/id/encode-decode/) | Base64 teks (UTF-8, opsi URL-safe), URL encode (komponen atau seluruh URL), HTML entities, dan baca JWT (header + payload, waktu `iat`/`nbf`/`exp` dan status kedaluwarsa). Tanda tangan JWT tidak diverifikasi. |
| Generator UUID | [`/uuid/`](https://lab.covatom.com/id/uuid/) | UUID v4 (acak) dan v7 (urut waktu, tetap berurutan dalam milidetik yang sama) lewat `crypto.getRandomValues`, 1–1000 sekaligus, huruf besar, tanpa tanda hubung, atau dengan kurung kurawal. |
| Bandingkan Teks | [`/text-diff/`](https://lab.covatom.com/id/text-diff/) | Diff per baris dengan sorotan per kata pada baris yang berubah, tampilan gabung atau berdampingan, opsi abaikan huruf besar/kecil dan spasi, serta tombol tukar. |
| Papan Tulis | [`/whiteboard/`](https://lab.covatom.com/id/whiteboard/) | Whiteboard / blackboard (pola polos, kotak, garis, titik) dengan pena peka tekanan stylus (perfect-freehand), stabilo, penghapus sebagian atau per objek, garis, panah, kotak, lingkaran (Shift = lurus/bujur sangkar), dan teks. Pilih & geser objek, undo/redo, banyak halaman, geser/zoom (scroll, Ctrl+scroll, cubit dua jari), layar penuh. Warna mengikuti papan, jadi tetap terbaca saat papan dibalik. Tersimpan otomatis di browser; unduh PNG (halaman) atau PDF (semua halaman), simpan/buka file `.board.json`. |

## Beranda

Halaman depan adalah satu kotak pencarian. Di laptop bentuknya command palette
di tengah layar: tekan **/** atau **Ctrl/⌘+K**, pilih dengan panah, buka dengan
Enter; saat kosong ia menampilkan tool yang terakhir kamu buka dan yang
populer. Di HP kotaknya menempel di bawah (mudah dijangkau jempol), dengan
kotak tool populer dan daftar kategori di atasnya. Katalog lengkap ada di
[`/all/`](https://lab.covatom.com/id/all/). Animasinya CSS saja, tanpa library
animasi, jadi tetap cepat di ponsel.

Desainnya hitam pekat dengan satu aksen hijau limau, font Geist (sans dan mono)
yang disajikan dari situs ini sendiri, gelap secara default dengan pilihan tema
terang di header.

## Pasang sebagai aplikasi

Situs ini bisa dipasang di HP atau komputer seperti aplikasi biasa: terbuka
tanpa bilah browser, punya ikon di layar utama, dan tool yang sudah pernah
dibuka tetap bisa dipakai tanpa internet.

- **Android / Chrome / Edge (komputer):** ketuk **Pasang aplikasi** di header,
  lalu **Pasang**.
- **iPhone / iPad:** buka di Safari, ketuk **Bagikan**, lalu
  **Tambahkan ke Layar Utama**. Tombol **Pasang** di header menampilkan
  langkah ini.

Di balik layar: `public/manifest.webmanifest` dan service worker `sw.js`.
Service worker itu dibuat saat build dari `pwa/sw.js` oleh plugin di
`vite.config.ts`. Halaman diambil dari jaringan dulu (jadi update langsung
terlihat), sedangkan file build di-cache saat pertama kali dipakai. Instalasi
tidak mengunduh semua tool sekaligus.

## Layar penuh untuk alat musik

Piano, Gitar, dan Drum punya tombol **Layar penuh**. Di HP layar dicoba diputar
ke posisi mendatar, dan instrumen mengisi seluruh layar: piano otomatis
menampilkan oktaf sebanyak yang muat dengan tuts selebar ±46 px. Di iPhone
(Safari tidak mengizinkan layar penuh selain untuk video), tampilannya berupa
lapisan yang menutupi halaman, dengan petunjuk untuk memutar HP.

## Menjalankan

```bash
npm install
npm run dev       # dev server
npm run build     # type-check + build (gerbang kebenaran)
npm run lint      # oxlint
```

Setiap push ke `main` otomatis di-deploy ke GitHub Pages (domain
`lab.covatom.com`) lewat
`.github/workflows/pages.yml`.

## Menambah tool baru

1. Buat folder `src/tools/<slug>/` berisi komponen yang di-*export default*.
   Taruh logika berat di file terpisah dan pakai `import()` dinamis, supaya
   library-nya hanya dimuat saat tool itu dibuka.
   Untuk antarmuka, pakai komponen bersama di `src/components/tool/`
   (`FileDrop`, `ErrorNote`, `Segmented`, `PasswordInput`, `IconButton`, `CopyButton`, `SizeResult`/`ProgressCard`) dan `downloadBlob` dari `src/lib/download.ts`.
   Tool yang membaca teks PDF memakai `src/lib/pdf-text.ts`; tool yang mengubah
   PDF yang sudah ada (gabung, pisah, watermark, tanda tangan) memakai `src/lib/pdf-doc.ts`.
2. Tambahkan satu entri di `src/tools/registry.ts`, lengkap dengan `category`
   (grup di halaman depan) dan `keywords` (kata yang orang ketik saat mencari,
   misalnya ekstensi file dan istilah sehari-hari) (slug, judul, deskripsi,
   ikon lucide, format, `lazy(() => import(...))`).

Hasil pencarian, halaman `/<slug>/` dan `/en/<slug>/`, serta sitemap muncul
otomatis. `scripts/seo.mjs` menulis `index.html` untuk tiap halaman saat build,
jadi reload tidak 404 walau hostingnya statis. Teks Inggris tool ditaruh di
`src/tools/registry-en.ts`.

**Aturan main:** semua pemrosesan wajib di sisi klien. Jangan menambahkan
backend atau mengirim file pengguna ke layanan pihak ketiga.

## Preview link (Open Graph)

Saat tautan dibagikan (WhatsApp, Telegram, Slack, X, LinkedIn), gambar
`public/og.png` (1200×630) tampil sebagai kartu. Meta tag-nya ada di
`index.html`. Gambar itu dirender dari `og/og.html`; setelah mengubah
templatenya, jalankan:

```bash
npm run og    # butuh Google Chrome/Chromium terpasang
```

Jaga ukurannya di bawah ~300 KB agar WhatsApp mau menampilkannya. Aplikasi
chat menyimpan cache preview, jadi perubahan baru terlihat untuk tautan yang
belum pernah dibagikan (atau setelah cache-nya kedaluwarsa).

## Stack

Vite + React 19 + TypeScript, Tailwind CSS v4, shadcn/ui, ikon lucide-react, font Geist (disajikan dari situs ini sendiri). Tema gelap secara default;
pengunjung bisa beralih ke terang dari header.

## Lisensi

[AGPL-3.0-only](LICENSE) © Chalid Ade Rahman.

Singkatnya: kode ini boleh dipakai, dipelajari, diubah, dan dibagikan, termasuk
untuk keperluan komersial. Tapi kalau kamu mendistribusikannya atau menjalankan
versi yang sudah diubah untuk orang lain lewat jaringan (situs, aplikasi, paket
yang dipasang di situs), seluruh kode sumbermu juga wajib dibuka dengan lisensi
AGPL. Memasang tool dari lab.covatom.com lewat `<iframe>` tidak membuat situsmu ikut
AGPL.

**Lisensi komersial.** Kalau ingin memakai kode toowl di produk tertutup tanpa
kewajiban AGPL, tersedia lisensi komersial; hubungi lewat
[GitHub](https://github.com/chalidade). Lisensi ini tidak mencakup kode pihak
ketiga berlisensi GPL, yaitu LibreDWG di tool DWG ke PDF.

**Versi sebelumnya.** Semua kode sampai commit
[43c1e4a](https://github.com/chalidade/tools/commit/43c1e4a) (19 November 2026)
dirilis dengan lisensi MIT dan tetap berlaku MIT; perubahan sesudahnya
AGPL-3.0-only.
