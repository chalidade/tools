# Riwayat update

Catatan harian apa yang berubah di [tools](https://lab.covatom.com/),
terbaru di atas. Rencana hari berikutnya ada di [ROADMAP.md](ROADMAP.md).

## 2027-01-02 — Hari 59: Darurat, lokasi & posko

- Dua tool baru di kategori Darurat; total kini 632 tool.
- **Koordinat Saya** (`/koordinat/`): lokasi dari GPS dalam desimal, derajat-menit-detik, UTM, dan Plus Code sekaligus (masing-masing bisa disalin), plus ketinggian dan akurasi GPS, dan panduan membacakannya lewat telepon ke petugas SAR (angka dieja satu per satu). UTM memakai `konversi-koordinat-utm-lat-long/utm.ts`; Plus Code dihitung sendiri (`koordinat/plus.ts`, diuji dengan contoh resmi spesifikasi). Ditautkan dari Info Darurat.
- **Kalkulator Logistik Pengungsian** (`/logistik-pengungsian/`): jumlah dewasa, perempuan usia subur, lansia, bayi/balita × hari → kebutuhan air, pangan, selimut, pembalut, popok, jamban, dan lainnya. Semua angka ada di satu berkas (`data.ts`) dengan acuan Sphere Handbook dan BNPB; bisa dicetak atau disalin sebagai daftar donasi. Angka acuan belum diverifikasi online.

## 2027-01-01 — Hari 58: Darurat, siaga

- Tiga tool baru di kategori Darurat; total kini 630 tool.
- **Checklist Tas Siaga Bencana** (`/tas-siaga/`): daftar isi tas siaga (dokumen, air & makanan, obat & P3K, alat, pakaian, kebersihan) yang bisa dicentang, ditambah barang sendiri, dan diberi tanggal kedaluwarsa untuk obat, makanan, dan baterai; yang sudah atau hampir kedaluwarsa (30 hari) ditandai dan dirangkum di atas. Tersimpan di perangkat, bisa dicetak. Daftar adalah ringkasan dari panduan BNPB dan daftar kesiapsiagaan umum; tanggal rujukan belum diverifikasi online, jadi halaman mengarahkan ke bnpb.go.id.
- **Kode Morse** (`/morse/`): teks ⇄ morse, lalu kirim sebagai bunyi, kedipan layar penuh, atau kedipan senter HP (Chrome Android) dengan kecepatan 5–30 WPM. Tabel dan pewaktuan morse dipindah ke `src/lib/morse.ts` dan dipakai bersama SOS & Senter; senter tetap lewat `src/lib/torch.ts`.
- **Jarak Petir** (`/jarak-petir/`): ketuk saat kilat dan saat guntur → jarak (≈ 343 m/s), saran berlindung bila dalam ±10 km (aturan 30-30), dan penanda badai mendekat/menjauh dari hitungan terakhir (disimpan di perangkat).

## 2026-12-31 — Hari 57: Darurat, arah & pesan

- Dua tool baru di kategori Darurat; total kini 489 tool.
- **Papan Pesan Darurat** (`/papan-pesan/`): teks raksasa satu layar penuh yang otomatis menyesuaikan ukuran supaya muat, untuk ditunjukkan ke orang lain ("Tolong panggil ambulans", "Saya tuli", "Saya punya alergi berat", dll.). Frasa siap pakai tersedia dalam 8 bahasa (Indonesia, Inggris, Arab, Jepang, Mandarin, Spanyol, Prancis, Jerman) di satu berkas data dan bisa dibacakan dengan suara bawaan perangkat lewat Web Speech; bahasa yang suaranya tidak terpasang tetap tampil sebagai teks. Bisa menambah frasa sendiri (disimpan di perangkat), mode kontras tinggi, dan layar dijaga menyala.
- **Kembali ke Titik** (`/kembali-ke-titik/`): simpan beberapa lokasi bernama (titik kumpul keluarga, mobil, tenda) di perangkat, lalu lihat panah kompas dan jarak ke titik itu. Menampilkan akurasi GPS dan mengingatkan bahwa kompas HP perlu dikalibrasi.
- Pembacaan kompas HP dipindah ke `src/lib/compass.ts` dan dipakai bersama Arah Kiblat dan Kembali ke Titik.
## 2027-01-01 — Profesi 034: dokter umum & perawat

Sepuluh tool baru dari roadmap "Tool per profesi" (total 596 tool):

- **Kalkulator Anion Gap & Osmolalitas** — anion gap (dengan/tanpa K), koreksi albumin, rasio delta dengan tafsirannya, osmolalitas hitung dan efektif, gap osmolal, Na koreksi glukosa.
- **Kalkulator Koreksi Natrium & Kalium** — Adrogué–Madias per jenis cairan, volume dan mL/jam menuju target dengan batas aman 24 jam, defisit natrium/air bebas; perkiraan defisit kalium dan cek infus KCl.
- **Diagram Anatomi Interaktif** — ketuk tubuh depan/belakang untuk menandai keluhan dengan skala dan catatan, nama area dan sisi pasien otomatis, PNG atau cetak.
- **Edukasi Pasien Siap Cetak** — 8 lembar edukasi (diabetes, hipertensi, kolesterol, asam urat, maag, diare anak, DBD, TBC) dengan kop klinik, pesan dokter, jadwal kontrol dan huruf besar.
- **Kalkulator Hari Rawat & Klaim** — hari rawat dari tanggal/jam masuk-keluar, pindah ruang dengan tarif masing-masing, visite dan biaya lain, selisih terhadap tarif paket/INA-CBG.
- **Skala Braden** — enam aspek dengan deskripsi ringkas kami sendiri, kategori risiko luka tekan, intervensi dan lembar cetak.
- **Kalkulator MAP** — MAP terhadap target, tekanan nadi, indeks syok dan CPP.
- **Kalkulator Dosis Obat Injeksi** — dosis tetap atau per kg dengan batas maksimal, sediaan cairan/serbuk, pengenceran → mL, ukuran spuit, jumlah vial.
- **Kalkulator Syringe Pump** — mcg/kg/menit, mcg/menit, mg/jam, unit/jam ⇄ mL/jam, tabel titrasi, lama spuit habis.
- **Skala Nyeri** — skala 0–10 dengan wajah gambar sendiri untuk ditunjukkan ke pasien (layar penuh), FLACC, catatan skor per jam.

## 2027-01-01 — Profesi 033: pustakawan, pelatih & trainer korporat, dokter umum

Sepuluh tool baru dari roadmap "Tool per profesi" (total 586 tool):

- **Kalkulator Nomor DDC** — cari nomor dari subjek (termasuk notasi 2X Islam), telusuri 10 kelas dan 100 divisi, rakit nomor dengan subdivisi standar dan wilayah, plus nomor panggil.
- **Kartu Anggota Perpustakaan** — kartu 85,6 × 54 mm dengan barcode Code 128 nomor anggota, 10 per A4; anggota bisa diambil dari Peminjaman Buku.
- **Evaluasi Pelatihan** — skala 1–5 per aspek, respons diketuk atau ditempel dari Google Form, rata-rata, persen puas, grafik sebaran, komentar, laporan cetak dan Excel.
- **Ice Breaking Generator** — 30 permainan pembuka (ditulis sendiri) disaring menurut waktu, jumlah peserta, tempat dan energi, dengan pilihan acak dan daftar cetak.
- **Sertifikat Pelatihan Instan** — tiga gaya, logo, dua penanda tangan, nomor otomatis → satu PDF A4 mendatar berisi sertifikat tiap peserta.
- **Timer Aktivitas Kelompok** — timer besar per kelompok (hitung mundur atau lomba dengan urutan juara), layar penuh untuk proyektor.
- **Kalkulator Klinis Ginjal** — eGFR CKD-EPI 2021 dengan kategori KDIGO, eGFR non-indeks untuk dosis, CrCl Cockcroft–Gault dengan BB aktual/ideal/disesuaikan.
- **Kalkulator BSA & Dosis per m²** — LPT Mosteller, Du Bois dan Haycock, dosis dari mg/m² protokol dengan batas LPT, persen dosis dan pembulatan.
- **Kalkulator Risiko Kardiovaskular** — risiko 10 tahun Framingham 2008, pita risiko, usia jantung, efek memperbaiki faktor yang bisa diubah.
- **Kalkulator Usia Kehamilan USG** — CRL (Robinson) atau BPD/HC/AC/FL (Hadlock) → usia kehamilan, HPL, dan saran redating menurut batas ACOG.

## 2026-12-31 — Profesi 032: guru les, guru ngaji & TPQ, pustakawan

Sepuluh tool baru dari roadmap "Tool per profesi" (total 576 tool):

- **Tagihan SPP Les** — tagihan bulanan per murid (paket atau per pertemuan, tambahan, potongan), kwitansi dengan terbilang, pesan WhatsApp, status lunas per bulan, Excel; jumlah pertemuan bisa diambil dari Jadwal & Absen Murid Les.
- **Laporan Progres Murid** — grafik nilai per pertemuan dengan garis KKM dan tren, ringkasan otomatis, catatan guru, cetak dan salin untuk WhatsApp.
- **Rate Card Guru Privat** — gambar daftar harga les 1080×1350 atau 1080×1920 dengan foto, empat tema, unduh PNG.
- **Jadwal Setoran Hafalan** — juz/surah, ayat per setoran atau tanggal khatam target → jadwal rentang ayat per hari, hari murojaah pekanan, centang, cetak.
- **Kartu Huruf Hijaiyah** — 30 huruf dengan harakat dan tanwin, tabel bentuk sambung, kuis, cetak 12 kartu per A4.
- **Rapor TPQ** — nilai per aspek (bisa diubah), predikat mumtaz sampai maqbul, peringkat, rapor A4 per santri, Excel.
- **Syahriah & Infaq Santri** — iuran Juli–Juni per santri (tarif khusus atau dibebaskan), tunggakan, kwitansi, catatan infaq, rekap cetak dan Excel.
- **Tajwid Interaktif** — hukum nun/mim mati, alif lam, mad, qalqalah, ra dan lafaz Allah dengan contoh Arab, plus latihan acak dengan pembahasan.
- **Katalog Buku Sederhana** — data buku dengan cek ISBN dan kelas DDC → nomor panggil, cari, tempel/ekspor Excel, cetak label punggung per eksemplar.
- **Peminjaman Buku** — anggota dan buku dari katalog, jatuh tempo, batas pinjam, denda per hari saat kembali, daftar terlambat, riwayat, Excel.

## 2026-12-30 — Profesi 031: dosen, peneliti, pelajar & mahasiswa

Sepuluh tool baru dari roadmap "Tool per profesi" (total 566 tool):

- **Cek Parafrase & Kutipan** — teks sumber vs parafrase → persentase kata yang sama persis, rangkaian terpanjang, bagian yang sama ditandai, kalimat yang masih terlalu mirip; semua di peramban.
- **Hitung Kata Skripsi per Bab** — target kata per bab, jumlah dari ketikan, teks tempelan atau file .docx per judul bab → progres, sisa kata, kata per hari sampai tenggat.
- **Kalkulator Nilai Minimal UAS** — bobot dan nilai yang sudah ada → nilai UAS minimal untuk target, plus tabel per huruf.
- **Jadwal Belajar Ujian** — tanggal ujian dan materi → rencana harian dengan ujian terdekat didahulukan, sesi mengulang sehari sebelumnya, hari libur, centang, cetak.
- **Kalkulator Biaya Kuliah** — UKT, biaya sekali dan biaya hidup → per bulan, per semester, total studi dengan kenaikan tahunan, tabungan per bulan.
- **Latihan Soal UTBK** — set soal acak bergaya penalaran UTBK dengan timer, skor per topik dan pembahasan.
- **Kartu Rumus** — rumus matematika, fisika, kimia SMA per bab → lembar rumus, kartu hafalan, cetak 8 kartu per A4.
- **Kalkulator Fisika** — GLB/GLBB, gaya, energi, momentum, fluida, gelombang, listrik dengan diketahui–ditanya–rumus–substitusi; hambatan seri/paralel.
- **Kalkulator Matriks & Persamaan** — determinan, invers dan SPL 2×2–4×4 dengan langkah Gauss–Jordan dalam pecahan eksak.
- **Kalkulator Statistika Tugas** — data tunggal atau kelompok → mean, median, modus, kuartil, ragam, simpangan baku dengan cara pengerjaan.

## 2026-12-30 — Profesi 030: guru BK, dosen & peneliti

Sepuluh tool baru dari roadmap "Tool per profesi" (total 556 tool):

- **Kalkulator Peluang SNBP** — akreditasi, e-Rapor, jumlah siswa dan peringkat paralel → masuk kuota eligible SNBP 2027 atau tidak, plus keketatan prodi pilihan.
- **Pohon Karier** — rumpun ilmu → jurusan → pekerjaan dengan kode Holland, bekal dan mapel pendukung; cari, saring kode, cetak.
- **Statistik Deskriptif** — mean, median, modus, SD, kuartil, skewness, kurtosis, CI 95%, pencilan, histogram dan box plot untuk beberapa kolom.
- **Skala Likert ke Skor** — jawaban angket → skor dengan butir negatif dibalik, skor dimensi, kategori dan rata-rata butir, Excel.
- **Format Tabel APA** — tabel dari Excel/SPSS → gaya APA 7, salin ke Word atau unduh .docx.
- **Pengatur Jadwal Bimbingan** — mahasiswa bimbingan, sesi, tugas bertenggat → agenda, tugas terlambat, file kalender, kartu bimbingan.
- **Rekap Nilai Kuliah** — komponen berbobot → nilai akhir, huruf dari skala yang bisa diubah, sebaran huruf, Excel dan daftar nilai.
- **Pembuat Poster Ilmiah** — poster A0/A1/A2 dalam 2–4 kolom, dicetak pada ukuran asli untuk PDF siap cetak.
- **Kalkulator h-index** — sitasi → h, i10, g-index, m-quotient, sitasi untuk h + 1, kurva sitasi.
- **Gantt Penelitian** — tahap dan kegiatan → tabel jadwal penelitian berarsir, salin ke Word, .docx, PNG, cetak.

## 2026-12-29 — Profesi 029: guru SD/SMP/SMA & guru BK

Sepuluh tool baru dari roadmap "Tool per profesi" (total 546 tool):

- **Penilaian Sikap & Karakter** — ceklis observasi 8 dimensi profil lulusan (Permendikdasmen 13/2025) atau 6 dimensi P5, BB/MB/BSH/SB dan catatan anekdot → deskripsi sikap otomatis, rekap kelas.
- **Jadwal Piket Guru** — piket harian merata dengan hari berhalangan, atau pengawas ujian per sesi dan ruang tanpa bentrok; beban tiap guru, acak ulang.
- **Kartu Peserta Ujian** — nomor peserta, pembagian ruang dengan kelas diselang-seling, kartu dengan kotak foto dan tanda tangan kepala sekolah 8 per A4, daftar per ruang di Excel.
- **Denah Ruang Ujian** — memakai daftar yang sama: denah meja per ruang (1/2 per meja, baris atau zig-zag), warna per kelas, satu halaman per ruang.
- **Kalender Pendidikan** — Juli–Juni dengan libur nasional dan cuti bersama, agenda sekolah, hari efektif per bulan dan semester, cetak satu A4 lanskap.
- **Surat untuk Orang Tua** — undangan rapat, pemberitahuan, izin dengan surat balasan, panggilan, libur; berkop sekolah, satu surat bernama per siswa.
- **Hitung Nilai Akhir Berbobot** — formatif, sumatif lingkup materi, sumatif akhir semester, proyek sekelas → nilai akhir, predikat, ketuntasan, Excel.
- **Catatan Konseling** — catatan sesi BK per siswa terenkripsi AES-GCM dengan kata sandi, terkunci otomatis, cadangan terenkripsi.
- **Sosiogram Kelas** — pilihan dan penolakan teman → indeks pemilihan, bintang, terisolasi, pasangan saling pilih, kelompok, gambar sosiogram melingkar.
- **Daftar Cek Masalah (DCM)** — 64 pernyataan buatan sendiri dalam 8 bidang; siswa mengirim kode, guru BK merekap per bidang dan prioritas siswa.

## 2026-12-29 — Profesi 028: guru SD/SMP/SMA

Sepuluh tool baru dari roadmap "Tool per profesi" (total 536 tool):

- **Jurnal Mengajar** — catatan tiap selesai mengajar (kelas, mapel, JP, materi, kegiatan, siswa tidak hadir, refleksi) → rekap pertemuan dan JP per kelas tiap bulan, cetak dengan tanda tangan atau Excel.
- **Lampu Kebisingan Kelas** — mikrofon → lampu hijau/kuning/merah atau wajah layar penuh, batas bisa diatur, lonceng bila terlalu ramai, porsi waktu tiap warna; suara tidak direkam.
- **Kisi-kisi Soal** — TP/KD, materi, indikator, level C1–C6 atau L1–L3, bentuk dan jumlah soal → nomor soal otomatis (bisa per bentuk), sebaran LOTS/MOTS/HOTS, cetak lanskap dan Excel.
- **Rubrik Penilaian** — kriteria berbobot × level berdeskriptor (contoh presentasi, laporan, proyek), nilai 0–100 dan predikat per siswa, cetak rubrik dan lembar nilai.
- **Leger Nilai** — tempel nilai dari Excel → jumlah, rata-rata, peringkat (nilai sama peringkat sama), nilai di bawah KKM per mapel, statistik tiap mapel, Excel dan cetak.
- **Remedial & Pengayaan** — nilai dan KKM → daftar remedial terurut dan pengayaan, jadwal dan materi tiap kelompok, nilai remedial dengan aturan nilai akhir sekolah.
- **Timer Kelas Visual** — lingkaran menyusut, jam pasir atau batang, layar penuh, kuning dan merah menjelang habis, lonceng di akhir.
- **Pemilih Siswa Acak** — daftar per kelas, nama keluar tanpa ulang sampai semua dapat giliran, 1–4 sekaligus, animasi dan layar penuh.
- **Kartu Pelajar & Nametag** — kartu pelajar ukuran KTP dengan kotak foto dan QR NIS, nametag dada, atau papan nama meja lipat, dicetak massal.
- **Absensi QR Siswa** — kartu QR per siswa, scan kamera atau scanner USB untuk hadir dengan jam, S/I/A sekali ketuk, rekap bulanan dan Excel.

## 2026-12-28 — Paket batch 20: K3 dan mutu

- Delapan tool kini punya paket (elemen + API headless) dan ikut plugin WordPress Pro: HIRADC / JSA Builder, Checklist Inspeksi K3, Statistik Kecelakaan Kerja, Kalkulator APAR, Rambu & Poster K3, Lembar Periksa (Check Sheet), Diagram Pareto, Jadwal Perawatan Preventif.
- Diagram Pareto: tombol simpan Excel yang dijanjikan di deskripsi kini ada, "1.200" dibaca seribu dua ratus (bukan 1,2), dan angka sumbu tepat untuk jumlah kecil.
- Perbaikan Checklist Inspeksi K3: jawaban yang diisi saat foto masih diproses tidak lagi hilang, tanda tangan tetap tersimpan walau jari keluar kotak, dan muncul lagi setelah halaman dibuka ulang.
- Perbaikan Lembar Periksa: hitungan di kolom jam yang dihapus tidak muncul lagi saat kolom baru ditambah.
- Contoh isian delapan tool ini berbahasa Inggris di halaman Inggris.

## 2026-12-28 — Profesi 027: gudang & logistik, guru TK & PAUD

Sepuluh tool baru dari roadmap "Tool per profesi" (total 526 tool):

- **Kalkulator FIFO/FEFO** — batch dengan tanggal masuk dan kedaluwarsa → urutan ambil dan jumlah per batch, batch kedaluwarsa ditahan, peringatan yang segera habis.
- **Kalkulator Reorder Point** — pemakaian dan lead time (cara terburuk atau tingkat layanan) → stok pengaman, ROP, EOQ, stok maksimum, status stok.
- **Surat Jalan** — nomor otomatis SJ/tahun/bulan/urut, daftar barang, kendaraan dan sopir; cetak 2–4 rangkap berlabel Asli/Copy.
- **Label Rak & Lokasi Gudang** — rentang zona-rak-tingkat-bin atau daftar sendiri → label dengan barcode Code 128 dan panah tingkat.
- **Kalkulator Kubikasi CBM** — CBM, berat volumetrik udara/kurir/laut, berat ditagih, ongkos, isi kontainer 20/40/40 HC.
- **Kartu Huruf & Angka** — flashcard A–Z bergambar (kata Indonesia atau Inggris) dan angka 1–20, berwarna atau garis untuk diwarnai.
- **Laporan Perkembangan Anak** — ceklis BB/MB/BSH/BSB per elemen Kurikulum Merdeka atau aspek K13 → narasi rapor otomatis, cetak per anak atau sekelas.
- **Jadwal Kegiatan Harian PAUD** — rutinitas bergambar → poster A4 kartu atau daftar, kegiatan sekarang ditandai.
- **Lagu & Tepuk Anak** — tepuk yang ditulis khusus (bisa ditambah), metronom berkedip dan timer kegiatan.
- **Papan Bintang Hadiah** — reward chart layar penuh dengan tombol tambah bintang dan suara, atau papan kosong untuk dicetak.

## 2026-12-28 — Profesi 026: maintenance, alat berat & gudang

Sepuluh tool baru dari roadmap "Tool per profesi" (total 516 tool):

- **Kalkulator Pelumas** — titik pelumasan dengan interval jam dan HM terakhir → yang lewat jadwal, sisa jam, perkiraan tanggal, pelumas yang disiapkan; takaran grease bearing.
- **Kalkulator Pompa & Head** — debit, tinggi hisap/buang, pipa (Hazen–Williams) → head total, kecepatan aliran, daya hidrolik dan poros, ukuran motor.
- **Kalkulator Produktivitas Excavator** — bucket, faktor isi, waktu siklus, efisiensi, faktor pengembangan → LCM/BCM per jam, hari, bulan dan jam alat untuk target.
- **Kalkulator Kebutuhan Dump Truck** — siklus excavator dan truk → bucket per truk, jumlah truk, match factor, produksi armada.
- **Konsumsi BBM Alat Berat** — jam kerja dan L/jam per unit (atau perkiraan dari HP) → solar dan biaya per hari/bulan, cek pemakaian nyata.
- **Logbook Hour Meter** — HM harian → jam per hari, rata-rata, servis berkala berikutnya dengan perkiraan tanggal; Excel.
- **Kalkulator Stripping Ratio** — OB (BCM) : batubara (ton) → SR, biaya dan margin per ton, SR impas.
- **Checklist P2H Unit** — LV, dump truck, excavator, dozer: OK/rusak/N/A, butir kritis menentukan layak operasi, tanda tangan, cetak A4.
- **Kalkulator Palet** — ukuran palet dan kardus → pola susun terbaik (satu arah atau campuran), lapis, kardus per palet, tampak atas.
- **Stock Opname** — stok sistem dari Excel/CSV, hitung dengan scanner barcode, kamera HP atau ketik → selisih dan nilainya, kode di luar sistem, berita acara dan Excel.

## 2026-12-27 — Paket batch 19: teknik

- Delapan tool kini punya paket (elemen + API headless) dan ikut plugin WordPress Pro: Hukum Ohm & Daya, Ukuran Kabel & MCB, Kode Warna Resistor, Tabel Tekanan Freon, Kalkulator Berat Plat & Pipa Besi, Optimasi Potong Plywood, Kalkulator Kapasitas Kontainer, Kalkulator Pengenceran Larutan.
- Perbaikan Pengenceran Larutan: angka nol tidak lagi menghasilkan "∞", petunjuk "ambil … mL" tidak muncul bila larutan justru harus dipekatkan, dan faktor seperti 2,5 tidak dibulatkan di tabel.
- Perbaikan kecil: resistor 0 Ω tidak menampilkan "NaN", Ukuran Kabel tidak menulis susut 0% untuk beban di atas 125 A, dan contoh potongan plywood berbahasa Inggris di halaman Inggris.

## 2026-12-27 — Paket batch 18: konstruksi

- Delapan tool kini punya paket (elemen + API headless) dan ikut plugin WordPress Pro: RAB Sederhana, Kalkulator Besi Beton, Kalkulator Cor Beton, Absen & Upah Tukang, Skala Gambar, Denah Sederhana, Konversi Koordinat UTM ⇄ Lat/Long, Kalkulator Kubikasi Kayu.
- Perbaikan Denah Sederhana: ukuran desimal seperti 4,5 kini bisa diketik di kotak ukuran, lahan sangat besar tidak lagi terpotong di PDF (skala 1:1000), dan PDF jauh lebih kecil.
- Perbaikan Konversi UTM: "48S" di daftar titik dibaca sebagai zona 48 belahan selatan, sama dengan yang ditulis tool ini.
- Contoh isian tool konstruksi ikut berbahasa Inggris di halaman Inggris, begitu juga format angka di laporan cetak.

## 2026-12-27 — Profesi 025: operator produksi, QC & teknisi maintenance

Sepuluh tool baru dari roadmap "Tool per profesi" (total 506 tool):

- **Takt Time & Cycle Time** — waktu kerja dan permintaan → takt time; waktu siklus per proses → bottleneck, operator minimum, efisiensi lini, kapasitas harian.
- **Kalkulator Sampling AQL** — ukuran lot, level inspeksi, AQL kritis/mayor/minor → huruf kode, jumlah sampel, Ac/Re (tabel ISO 2859-1 inspeksi normal) dan hasil diterima/ditolak.
- **Laporan Produksi Shift** — target, aktual, reject per produk dan downtime → capaian dan persen reject; cetak A4, Excel atau teks WhatsApp.
- **Papan Andon / Target Produksi** — layar penuh untuk TV line: target, rencana saat ini, aktual dengan tombol +1 besar (atau spasi), selisih, tabel per jam, lampu status.
- **Kartu Kanban** — data part → kartu pengambilan/produksi bernomor 1/N dengan QR, 4 atau 8 per A4.
- **Checklist 5S / 5R** — 25 butir skor 0–4, catatan dan foto per R → skor, grafik radar, temuan, laporan A4.
- **Kalkulator MTBF & MTTR** — catatan kerusakan → MTBF, MTTR, ketersediaan, laju kerusakan, keandalan R(t), penyebab terbesar.
- **Work Order Perbaikan** — WO bernomor: waktu berhenti/mulai/selesai, tindakan, sparepart dan biaya, tanda tangan teknisi dan peminta; cetak atau PDF.
- **Kalkulator Belt & Pulley** — rasio, RPM, kecepatan belt, panjang belt atau jarak sumbu, sudut lilit, pulley untuk RPM target.
- **Kalkulator Bearing** — kode seperti 6205-2RS C3 → ukuran (seri 60/62/63/68/69, ISO 15) dan arti akhiran, bearing untuk ukuran as, umur L10.

## 2026-12-27 — Profesi 024: K3 & QC produksi

Sembilan tool baru dari roadmap "Tool per profesi" (total 496 tool):

- **Label GHS Bahan Kimia** — cari frasa H dan P dari daftar, piktogram dan kata sinyal terpilih otomatis; cetak 1/2/4/8 label per A4.
- **Lembar Data Bahan (SDS) Ringkas** — isi pokok SDS → ringkasan satu halaman untuk ditempel, lengkap dengan label GHS.
- **Inspeksi Scaffolding Tag** — tag hijau/kuning/merah dengan daftar periksa dan catatan inspeksi, 2 atau 4 per A4.
- **Kalkulator Ventilasi Ruang Terbatas** — volume kotak/tangki dan blower → pertukaran udara per jam, waktu purging, blower yang dibutuhkan.
- **Rekap Medical Check Up** — tempel atau buka data MCU → rekap kesimpulan, per bagian, temuan IMT/tensi/gula/kolesterol, daftar tindak lanjut; data tidak disimpan. Hanya di web.
- **Program Kerja K3 Tahunan** — kegiatan per bulan, ketuk untuk rencana/terlaksana → realisasi per kegiatan, bulan dan tahun; cetak A4 mendatar atau Excel.
- **Peta Kendali (Control Chart)** — X̄-R, I-MR dan p-chart dengan batas 3 sigma; titik di luar batas dan 7 berturut di satu sisi ditandai.
- **Kalkulator Cp & Cpk** — Cp, Cpk, Pp, Ppk, perkiraan ppm di luar spek, histogram dengan kurva normal.
- **Kalkulator OEE** — ketersediaan × performa × kualitas, dan menit yang hilang di tiap kerugian.

Dilewati: **Penilaian SMK3 Mandiri**, karena butuh 166 kriteria PP 50/2012 Lampiran II yang belum ada di repo.

## 2026-12-27 — Profesi 023: safety officer / ahli K3

Sepuluh tool baru dari roadmap "Tool per profesi" (total 487 tool):

- **Beban Angkat NIOSH** — posisi tangan awal dan akhir, frekuensi, lama kerja, pegangan → enam pengali, batas beban aman (RWL) dan indeks angkat (LI).
- **Izin Kerja (Permit to Work)** — kerja panas, ketinggian, ruang terbatas, listrik/LOTO, galian, pengangkatan → daftar periksa, uji gas, APD, kolom persetujuan; cetak atau PDF.
- **Safety Talk / Toolbox Meeting** — topik, pokok bahasan, peserta tanda tangan langsung di layar, foto → satu catatan PDF.
- **Pengingat Masa Berlaku** — APAR, SIO, SILO/SIA, kalibrasi, P3K, sertifikat → status kedaluwarsa, tombol sudah diperbarui, cetak, CSV, kalender .ics.
- **Laporan Kecelakaan / Nearmiss** — kronologi, foto, 5 Why, akar masalah, tindakan perbaikan dengan PIC → laporan PDF.
- **Investigasi Insiden Fishbone** — diagram tulang ikan 6M yang langsung tergambar, 5 Why untuk penyebab terpilih; PNG, SVG atau cetak.
- **Matriks APD per Pekerjaan** — pekerjaan × APD dengan contoh umum → matriks A4 atau poster "Wajib memakai APD".
- **Kalkulator Pencahayaan Tempat Kerja** — standar lux Permenaker 5/2018, titik ukur SNI 7062:2019, hasil lux meter → rata-rata, minimum, keseragaman.
- **Jalur Evakuasi** — denah ruang, pintu darurat, titik kumpul, APAR, P3K, alarm dan jalur berpanah → poster A4 atau PNG.
- **Simulasi Drill Timer** — alarm mulai, catat tiba dan jumlah hadir per regu → waktu terhadap target, yang belum terhitung, laporan dan CSV.

## 2026-12-26 — Paket batch 17: tes dan psikotes

- Tujuh tool kini punya paket (elemen + API headless) dan ikut plugin WordPress Pro: Tes Waktu Reaksi & Daya Ingat, Tes Kecepatan Membaca, Tes Gaya Belajar, Latihan Tes Kraepelin / Pauli, Latihan Soal Psikotes, Tes Kepribadian Big Five, Angket Minat Bakat (RIASEC).
- Perbaikan: setelah menekan "Lihat hasil" di Tes Gaya Belajar dan Angket Minat Bakat, halaman kembali ke atas hasil. Di situs lain, ketiga kuesioner panjang (termasuk Big Five) kembali ke awal tool, bukan ke puncak halaman situs itu.

## 2026-12-26 — Profesi 022: tukang ledeng, desainer interior & ahli K3

Sepuluh tool baru dari roadmap "Tool per profesi" (total 477 tool):

- **Kapasitas Toren & Pompa** — jenis bangunan dan penghuni → kebutuhan air harian, toren atas dan tandon bawah ukuran pasaran, debit, head dan daya pompa.
- **Kalkulator Septic Tank** — penghuni, air limbah, jadwal kuras → volume cair dan lumpur, ukuran tangki dua ruang, galian, bidang atau sumur resapan (cara SNI 2398:2017).
- **Kalkulator Talang Air** — luas dan kemiringan atap, intensitas hujan → debit, ukuran talang setengah lingkaran/kotak dan pipa tegak.
- **Kalkulator Wallpaper** — lebar dinding, tinggi, bukaan, ukuran roll, motif lurus atau half-drop → panjang lembar, lembar per roll, jumlah roll, biaya.
- **Kalkulator Gorden** — tiap jendela, model smokering/lipit/wave, kain 280 atau 150 cm, vitrase → meter kain, rel, ring/hook, ongkos jahit.
- **Kalkulator Karpet & Vinyl** — ruang-ruang, vinyl/SPC/laminate per box, karpet tile atau roll (arah bentang paling hemat) → jumlah beli, plint, biaya.
- **Penawaran Desain Interior** — item per ruang dengan spesifikasi, jasa desain persen atau per m², diskon, PPN, termin → cetak/PDF dan ringkasan WhatsApp.
- **Papan Hari Tanpa Kecelakaan** — layar penuh untuk TV pabrik: hari aman yang bertambah sendiri, jam kerja aman, rekor dan target.
- **Dosis Kebisingan** — paparan dBA × lama → batas waktu, dosis, TWA 8 jam vs NAB 85 dBA (Permenaker 5/2018).
- **Heat Stress ISBB/WBGT** — suhu basah alami, bola, kering → ISBB dan pengaturan waktu kerja-istirahat per beban kerja (Permenaker 5/2018).

## 2026-12-26 — Profesi 021: tukang las, bubut, kayu & ledeng

Sembilan tool baru dari roadmap "Tool per profesi" (total 467 tool):

- **Kalkulator Kawat Las** — sambungan fillet/kampuh V/tumpul, tebal dan panjang → berat logam las, batang elektroda per diameter, dus, ampere, waktu dan biaya.
- **Kecepatan Potong & RPM Bubut** — material, pahat HSS/karbida, diameter → RPM bubut/bor/frais, putaran terdekat di mesin, feeding, waktu potong.
- **Ukuran Mur Baut & Ulir** — ulir metrik kasar/halus dan UNC/UNF: kisar, mata bor tap, lubang lolos, kunci pas ISO/DIN, kunci L.
- **Konversi Kekerasan Material** — HRC ⇄ HV ⇄ HB untuk baja, perkiraan kuat tarik, tabel kekerasan.
- **Nota & Penawaran Bengkel Las** — bahan, jasa, untung bahan → surat penawaran atau nota dengan uang muka, terbilang, cetak A4, WhatsApp.
- **Kalkulator Lemari & Rak** — ukuran, ambalan, pintu, laci → daftar potong, lembar papan, edging, engsel, rel laci, biaya; cetak daftar potong.
- **Kalkulator Finishing Kayu** — melamin, NC/duco, plitur, PU, water-based, cat → liter dan kaleng per lapis, thinner, amplas, biaya.
- **Katalog & Penawaran Furnitur** — foto produk, ukuran, bahan, harga → katalog PDF dengan sampul dan daftar harga.
- **Kalkulator Pipa Air** — titik air atau debit, PVC/PPR/galvanis → ukuran pipa, kecepatan, kehilangan tekanan (Hazen–Williams), head pompa.

Kode Error AC belum dibuat: butuh data kode error per merek yang belum ada di repo.

## 2026-12-26 — Profesi 020: teknisi listrik & teknisi AC

Sepuluh tool baru dari roadmap "Tool per profesi" (total 458 tool):

- **RAB Instalasi Listrik** — titik lampu, sakelar, stop kontak, AC → kabel NYM, pipa, dus, MCB dan box, grounding, jasa per titik; cetak atau Excel.
- **Kalkulator Panel Surya** — beban harian → jumlah panel, kWp, baterai Ah, MPPT, inverter, luas atap, produksi, biaya dan balik modal.
- **Kalkulator Genset & UPS** — daya jalan dan lonjakan start motor → kVA genset, BBM per jam, VA UPS, lama backup aki.
- **Kalkulator Kapasitor (cos φ)** — kVAR, µF per fasa, bank bertahap, arus sebelum-sesudah, hemat denda kVARh.
- **Kalkulator Grounding** — resistivitas tanah, batang arde → tahanan, jumlah batang untuk target ohm, tabel per jumlah batang.
- **Hitung Lilitan Trafo** — VA dan tegangan (bisa CT) → lilit per volt, lilitan primer/sekunder, diameter kawat email.
- **Kode Warna Kabel** — PUIL 2011/IEC, PUIL lama, NEC, DC, peta warna lama ke baru, jenis kabel NYA/NYM/NYY/NYAF/NYMHY/BC.
- **Nota Servis AC** — pekerjaan dengan harga cepat → nota 58/80 mm, garansi, jadwal cuci berikutnya, kirim WhatsApp.
- **Pengingat Servis Pelanggan** — jatuh tempo berurutan, yang terlewat, pengingat WhatsApp, ekspor CSV dan kalender .ics.
- **Kalkulator Pipa AC** — ukuran dan panjang pipa, tambahan freon per gram, kabel, selang, oil trap, batas umum, biaya.

## 2026-12-25 — Profesi 019: arsitek & insinyur sipil

Sepuluh tool baru dari roadmap "Tool per profesi" (total 448 tool):

- **Estimasi Biaya Bangun per m²** — tipe bangunan, wilayah, lantai, luas → kisaran biaya, nilai tengah, jasa desain, pembagian per kelompok pekerjaan; harga bisa diganti.
- **Template Presentasi Desain** — moodboard, denah, render dengan judul dan keterangan → PDF presentasi klien A4 landscape dengan sampul, tema gelap/terang.
- **Hitung Poligon & Luas Koordinat** — X/Y meter atau lintang/bujur GPS → luas, keliling, jarak, azimut, sudut dalam, gambar berskala, Excel/SVG.
- **Kalkulator Kemiringan & Elevasi** — %, derajat, 1:n, beda tinggi, tabel elevasi patok, cek batas ramp, saluran dan jalan.
- **Kalkulator Volume Cut & Fill** — grid elevasi vs rencana datar/miring → galian, timbunan, sisa tanah, rit truk, elevasi seimbang, peta.
- **Kalkulator Balok Sederhana** — beban terpusat/merata → reaksi, diagram lintang, momen, lendutan, tegangan lentur, cek L/240 dan L/360 (edukasi).
- **Hitung Debit Saluran** — Manning untuk persegi, trapesium, segitiga, pipa → kecepatan, debit, Froude, tinggi air untuk debit rencana.
- **Kalkulator Kuat Tekan Beton** — silinder/kubus, koreksi umur → fc′ 28 hari, simpangan baku, karakteristik, penerimaan SNI 2847, konversi K ⇄ fc′.
- **Logbook Lapangan Surveyor** — titik dengan GPS ponsel, akurasi, elevasi, catatan, foto → ekspor CSV dan KML.
- **Kalkulator Aspal & Jalan** — AC-WC, AC-BC, AC-Base, agregat kelas A → tonase, rit truk, prime/tack coat, biaya per m².

`dec()` baru di `Form.tsx` membaca angka ukur seperti 0,013 atau 100,125 apa adanya (`num()` membaca tiga digit sebagai ribuan).

## 2026-12-23 — Aksesibilitas: Braille

Satu tool baru di kategori Produktivitas; total sekarang **487 tools**.

- **Penerjemah Braille** (`/braille/`): teks Indonesia/Inggris ⇄ Braille Unicode tanpa singkatan (Grade 1), dengan tanda angka ⠼, tanda kapital ⠠ (⠠⠠ untuk satu kata kapital), desimal dan tanda baca umum. Ada pratinjau titik besar untuk belajar, salin, unduh BRF untuk embosser, PDF titik timbul (jarak titik 2,5 mm, jarak sel 6 mm), dan arah sebaliknya: Braille → teks atau ketik pola titik dengan 6 tombol S-D-F-J-K-L ala Perkins (juga tombol layar untuk sentuh). Tanda baca memakai tabel Grade 1 umum dan belum dicocokkan dengan pedoman resmi Braille Indonesia; Grade 2 (liblouis) belum ada.
- **Bahasa Isyarat BISINDO & SIBI** belum dikerjakan: ilustrasi abjad jari harus akurat dan ditinjau komunitas Tuli sebelum rilis, jadi dibiarkan di ROADMAP.
- Tanpa dependensi baru (pdf-lib yang sudah ada, dimuat lazy). Logika dicek di Node; tampilan belum dicoba di peramban.

## 2026-12-25 — Profesi 018: kontraktor & arsitek

Sepuluh tool baru dari roadmap "Tool per profesi" (total 438 tool):

- **Jadwal Proyek & Kurva S** — nilai, minggu mulai dan durasi → bobot, bagan per minggu, kurva S rencana vs realisasi dan deviasi; bisa dari RAB tersimpan, cetak atau Excel.
- **Kalkulator Keramik Kamar Mandi** — dinding dan lantai dengan ukuran keramik sendiri, sisa potong per pola, adukan atau perekat, nat dan biaya.
- **Opname Pekerjaan** — progres lalu vs kini per item → progres kumulatif, nilai periode ini, potongan uang muka dan retensi, tagihan termin; berita acara cetak/Excel.
- **Surat Penawaran Harga Borongan** — borongan penuh atau jasa, rincian (atau dari RAB), tahap pembayaran 100%, waktu, garansi → surat dengan terbilang, cetak atau Word.
- **Hitung KDB & KLB** — kavling, KDB, KLB, KDH dan sempadan → lantai dasar/total maksimal, ruang hijau, tapak terbangun dan cek rancangan.
- **Program Kebutuhan Ruang** — penghuni dan keinginan → daftar ruang dengan luas yang bisa diubah, sirkulasi, total luas, cek 9 m²/orang dan perkiraan tanah.
- **Kop & Etiket Gambar** — bingkai A4–A0 dengan etiket kanan bawah dan catatan → PDF vektor ukuran asli atau SVG milimeter.
- **Kalkulator Pencahayaan Ruang** — metode lumen: jumlah titik lampu, susunan dan jarak, lux tercapai, W/m², biaya listrik per bulan.
- **Arah Matahari & Bayangan** — posisi matahari per jam (algoritma NOAA), terbit/tengah hari/terbenam, diagram lintasan, panjang dan arah bayangan, fasad terkena sinar.
- **Hitung Luas Bangunan Bertingkat** — per lantai tertutup 100%, terbuka beratap 50%, void dikurangi, input ukuran 8x10 → total luas, KDB/KLB dan biaya.

Tiga tool proyek (kurva S, opname, penawaran) bisa mengambil item dari RAB Sederhana yang tersimpan di perangkat (`opname-pekerjaan/rab.ts`).

## 2026-12-25 — Profesi 017: tukang bangunan & mandor

Sepuluh tool baru dari roadmap "Tool per profesi" (total 428 tool):

- **Kalkulator Tangga** — tinggi lantai → jumlah anak tangga, optrede/antrede (2R + G), kemiringan, bordes, gambar samping, volume beton.
- **Kalkulator Atap & Genteng** — pelana/limasan/sandar: tinggi kuda-kuda, panjang kaso, luas atap miring, genteng per jenis, bubungan, kaso, reng, lisplang.
- **Galian & Urugan** — volume parit trapesium dan lubang, faktor mengembang atau pemadatan, jumlah rit dan biaya angkut.
- **Laporan Harian Proyek** — cuaca, tenaga kerja, bahan masuk, pekerjaan, kendala dan foto → laporan cetak/PDF bertanda tangan.
- **Kalkulator Pondasi** — batu kali dengan koefisien SNI 2836:2008 atau footplat dengan pedestal → batu, semen, pasir, kerikil.
- **Kalkulator Plafon** — gypsum/GRC/PVC, rangka hollow, penggantung, sekrup, list dan kompon.
- **Kalkulator Pagar & Teralis** — profil hollow per bagian, batang 6 m, berat besi, cat dan perkiraan biaya.
- **Kalkulator Paving & Batako** — paving per jenis, pasir alas, kanstin; dinding batako/roster dengan perkiraan adukan.
- **Kalkulator Rangka Baja Ringan** — kuda-kuda, kanal C, reng, sekrup, angkur dan perkiraan harga.
- **Kalkulator Kusen & Pintu** — panjang/volume kusen kayu atau batang aluminium, kaca, engsel, kunci, hak angin, grendel.

## 2026-12-25 — Profesi 016: koperasi, olahraga, e-sport & rumah tangga

Delapan tool baru dari roadmap "Tool per profesi" (total 418 tool):

- **Simpan Pinjam Koperasi** — anggota, simpanan pokok/wajib/sukarela, penarikan, pinjaman flat/menurun/anuitas dengan jadwal angsuran yang dicentang, rekap kas, Excel dan cadangan.
- **Hitung SHU Koperasi** — alokasi SHU sesuai AD/ART, lalu jasa modal dan jasa usaha per anggota menurut simpanan dan transaksi; tempel dari Excel, cetak.
- **Timer Interval HIIT & Tabata** — kerja/istirahat, ronde dan set, bunyi tiap pergantian, preset Tabata/HIIT/EMOM/tinju, layar penuh berwarna.
- **Kalkulator Pace Lari** — jarak, waktu dan pace saling menghitung, kecepatan treadmill, split per km/mil, prediksi 5K sampai maraton (Riegel).
- **Bagan Turnamen** — sistem gugur dengan unggulan dan bye, atau setengah kompetisi dengan skor dan klasemen otomatis; undian acak dan cetak.
- **Sensitivitas Mouse Antar Game** — konversi sens antar CS2, Valorant, Apex, Overwatch 2, Call of Duty dan lainnya, cm/360°, eDPI, ganti DPI.
- **Menu Mingguan Keluarga** — menu 7 hari (isi acak atau pilih), jumlah orang, daftar belanja otomatis, masakan sendiri, cetak dan salin.
- **Catatan Menyusui & Tidur Bayi** — timer menyusui kiri/kanan, botol, tidur, popok; total harian, sisi berikutnya, riwayat dan Excel.

## 2026-12-25 — Profesi 015: freelancer, bank, RT/RW, satpam & masjid

Sepuluh tool baru dari roadmap "Tool per profesi" (total 410 tool):

- **Time Tracker per Klien** — timer per klien/proyek yang tetap jalan walau halaman ditutup, catatan manual, rekap jam & tagihan per rentang tanggal, teks tagihan dan Excel.
- **Hitung Pecahan Uang** — lembar/keping per pecahan rupiah → total dan terbilang dengan slip cetak; nominal → pecahan paling sedikit.
- **Simulasi Deposito** — bunga harian (hari ÷ 365), pajak final 20% (bebas sampai Rp7,5 juta), bunga bersih, dan ARO beberapa periode.
- **Surat Pengantar RT/RW** — pengantar umum, domisili, keterangan usaha, SKTM; nomor surat otomatis, cetak/PDF atau Word.
- **Data Warga per KK** — anggota per kartu keluarga, rekap jiwa, L/P dan kelompok umur, cek NIK ganda, Excel dan cadangan.
- **Buku Tamu Digital** — tamu masuk/keluar dengan foto kecil opsional, daftar per tanggal, cetak dan Excel.
- **Patroli QR Satpam** — cetak QR titik patroli, pindai saat keliling, kemajuan putaran, riwayat dan Excel.
- **Jadwal Imam & Khatib** — giliran petugas Jumat atau imam lima waktu, sel bisa ditukar, cetak, Excel, teks WhatsApp.
- **Laporan Kas Masjid Mingguan** — saldo awal, pemasukan, pengeluaran → poster PNG 1080×1350, lembar cetak dan teks; saldo terbawa ke pekan berikutnya.
- **Jam Masjid Digital** — layar TV: jam besar, tanggal Masehi & Hijriah, jadwal salat, hitung mundur, iqamah, layar salat dan teks berjalan; jalan tanpa internet.

## 2026-12-24 — Paket batch 16: catatan dan keuangan

- Delapan tool kini punya paket (elemen + API headless) dan ikut plugin WordPress Pro: Catatan Keuangan, Utang Piutang, Kas & Arisan, Daftar Hadir, Kebiasaan & Target Khatam, Buku Resep, Imsakiyah, Papan Tugas. Di paket, Catatan Keuangan hanya melampirkan foto nota; membaca isinya otomatis tetap khusus di situs.
- Perbaikan: ekspor Excel Utang Piutang dalam bahasa Inggris tidak lagi gagal, dua papan bernama sama di Papan Tugas bisa diekspor, satuan resep ditampilkan seperti yang ditulis (tbsp, sendok makan), kategori awal Catatan Keuangan ikut bahasa Inggris, dan perkiraan khatam muncul walau bacaan dicatat sebelum rencana dimulai.
- Perbaikan paket: mencetak dari Kalender, menyeret kartu di Papan Tugas, dan menggeser jari di Piano dan Gitar kini jalan saat tool dipasang di situs lain.

## 2026-12-24 — Paket batch 15: waktu dan produktivitas

- Delapan tool kini punya paket (elemen + API headless) dan ikut plugin WordPress Pro: Jam & Alarm, Stopwatch & Timer, Pomodoro, Hitung Mundur, To-Do List, Acak, Papan Klip, Timer Latihan & Repetisi.
- Perbaikan: tombol matikan alarm kini muncul juga saat Jam atau Stopwatch layar penuh, tugas To-Do bulanan dari tanggal 31 tidak lagi melompati bulan yang lebih pendek, dan Papan Klip bisa dipakai di halaman http.

## 2026-12-24 — Profesi 014: kreator, data analyst & perencana keuangan

Sepuluh tool baru untuk fotografer, konten kreator, musisi, pembicara, data analyst, agen asuransi, investor dan freelancer. Semua berjalan di browser.

- **Golden Hour & Blue Hour**: jam cahaya terbaik pagi dan sore, terbit/terbenam beserta arahnya, garis waktu, tujuh hari ke depan.
- **Kalkulator Pendapatan YouTube**: views × RPM (atau CPM), video panjang dan Shorts, views untuk target penghasilan.
- **Lirik & Chord Sheet**: chord [di dalam kurung] atau di atas lirik, transpose, cetak 1–2 kolom, ChordPro, buku lagu.
- **Timer Pembicara**: lampu hijau/kuning/merah, hitungan lebih waktu, layar penuh, bunyi.
- **Pivot Table di Browser**: CSV/Excel → pivot (jumlah, hitung, rata-rata, min, max), total, grafik, Excel.
- **Pembuat Grafik dari CSV**: batang, garis, area, pie, donut; PNG atau SVG.
- **Kalkulator Uang Pertanggungan**: analisis kebutuhan UP jiwa atau cara cepat 10× penghasilan.
- **Kalkulator Dana Pendidikan Anak**: biaya TK–kuliah nanti dan setoran bulanan per jenjang, Excel.
- **Kalkulator Lot & Fee Saham**: untung bersih, harga impas dan target sesuai fraksi BEI, modal → lot, harga rata-rata.
- **Kalkulator Tarif Freelance**: tarif per jam, per hari dan harga proyek dari target pendapatan.

## 2026-12-24 — Profesi 013: sales, legal, CS, developer & desainer

Sepuluh tool baru untuk sales dan marketing, pengacara, customer service, programmer, desainer, penulis dan fotografer. Semua berjalan di browser.

- **Kalkulator Komisi Sales**: skema flat, tier, atau tier progresif plus bonus; tarif efektif, sisa penjualan ke tier berikutnya, tabel tim dan Excel.
- **Penawaran Harga (Quotation)**: kop dan logo, diskon per item dan total, PPN 12% (DPP 11/12 atau penuh), masa berlaku, PDF, riwayat penawaran.
- **UTM Builder**: preset saluran, banyak saluran sekaligus, QR code, baca kembali link ber-UTM.
- **Hitung Masa Daluwarsa & Tenggat**: batas banding, kasasi, memori, verzet, PK dan gugatan TUN (termasuk KUHAP baru), hari kerja PHI, daluwarsa penuntutan KUHP baru dan lama, simpan ke kalender.
- **Template Balasan CS**: pustaka balasan dengan /pintasan dan variabel {nama}, salin atau WhatsApp, ekspor/impor.
- **Mock Data Generator**: nama, NIK dummy, alamat dengan wilayah asli, email, HP, sebagai JSON, CSV atau SQL dengan seed.
- **Font Pairing**: 20 pasangan Google Fonts dengan alasannya, pratinjau tanpa memuat font dari luar, salin CSS.
- **Kalkulator DPI & Ukuran Cetak**: piksel ⇄ cm, piksel untuk A4/4R/pasfoto, cek foto di tiap ukuran kertas.
- **Cek Kata Baku (KBBI Ringkas)**: 220+ kata tidak baku, tandai di teks dan perbaiki sekaligus, offline.
- **Kalkulator Exposure**: EV, setelan setara, shutter tiap bukaan, filter ND.

## 2026-12-23 — Profesi 012: kantor, keuangan & HR

Sepuluh tool baru untuk admin kantor, akuntan, HRD, konsultan pajak dan usaha sablon. Semua berjalan di browser.

- **Kalkulator BEP**: titik impas unit dan rupiah, unit untuk target laba, margin of safety, grafik.
- **Kalkulator NPV, IRR & Payback**: arus kas tahunan atau bulanan, NPV, IRR, profitability index, payback dan discounted payback.
- **Penyusutan Aset**: garis lurus, saldo menurun, saldo menurun ganda; kelompok harta pajak 1–4 dan bangunan; Excel.
- **Kalkulator PPh Badan**: tarif 22% dengan fasilitas Pasal 31E, kredit PPh 22/23/24/25, PPh 29 dan angsuran PPh 25, pembanding PP 55/2022.
- **Sisa Cuti**: jatah tahunan setelah 12 bulan, cuti bersama, cuti terpakai dalam hari kerja, rekap Excel.
- **Jurnal Umum & Buku Besar**: jurnal seimbang, buku besar dengan saldo berjalan, neraca saldo, Excel.
- **Agenda Surat Masuk & Keluar**: nomor surat otomatis dengan bulan romawi, mulai ulang tiap tahun, disposisi, Excel.
- **Kop Surat Maker**: logo dan identitas jadi kop surat di header Word, atau PDF.
- **Surat Keputusan & Kontrak Kerja**: draf PKWT, PKWTT, SK pengangkatan dan SP-1 sampai SP-3 (Word atau cetak).
- **Mockup Kaos & Merchandise**: desain di kaos, mug melengkung atau totebag, warna produk, unduh PNG.

## 2026-12-23 — Paket batch 14: permainan

- Delapan tool permainan kini punya paket (elemen + API headless) dan ikut plugin WordPress Pro: Jujur atau Tantangan, Tebak Kata, Bagi Peran, Dadu & Koin, Kuis, Bingo, Teka-Teki, Kartu Memori.
- Perbaikan: PDF Bingo tidak lagi bertumpuk (dua kartu kini muat di satu halaman A4), Tebak Kata bisa dimulai di halaman http tanpa sensor gerak, nama tim awal di Kuis dan contoh isian di Teka-Teki ikut bahasa Inggris.

## 2026-12-22 — Paket batch 13: developer dan desain

- Tujuh tool kini punya paket (elemen + API headless) dan ikut plugin WordPress Pro: Generator Meta Tag, Playground HTML/CSS/JS, Palet Warna dari Foto, Mesh Gradient & Pola, Ukuran Gambar Sosmed, Tulisan Keren, Kalkulator Engagement Rate. Contoh kode awal di Playground kini ikut bahasa (bahasa Inggris saat situs berbahasa Inggris). Optimasi SVG belum dikemas karena soal lisensi salah satu library-nya.

## 2026-12-22 — Profesi 011: agen properti & travel, WO, hotel, dapur, emas, RT-RW net, pasar & parkir

Sepuluh tool baru dari daftar "Tool per profesi" (total 370 tool).

- **Brosur Listing Properti**: foto + spesifikasi rumah → gambar feed 4:5, story 9:16 dan PDF A4 dengan kontak agen.
- **Itinerary Maker**: jadwal perjalanan per hari → cetak PDF rapi atau teks WhatsApp.
- **Anggaran Pernikahan**: biaya per kategori, harga deal, DP, sisa dan jatuh tempo pelunasan, biaya per tamu, Excel.
- **Daftar Tamu & RSVP**: undangan WA dengan nama tamu, konfirmasi, kartu QR, check-in dengan kamera.
- **Kalender Okupansi Kamar**: papan kamar × tanggal, bentrok ditandai, okupansi, ADR dan RevPAR.
- **Yield & Susut Bahan**: berat beli, buangan, susut masak → yield %, harga per kg bersih, biaya per porsi.
- **Kalkulator Harga Emas**: gram × kadar × harga emas murni, ongkos bikin, buyback, tabel semua kadar.
- **Tagihan Pelanggan RT-RW Net**: paket, status bayar per bulan, daftar isolir, tagihan WA, struk bukti bayar.
- **Timbangan Hitung Harga**: harga per kg × kg/ons/gram, pembulatan, keranjang belanja dan kembalian.
- **Karcis Parkir**: karcis bernomor dengan QR, tarif per jam dengan batas harian atau sekali bayar, pendapatan hari ini.

## 2026-12-22 — Harian: catatan pribadi

Tiga tool baru di kategori Produktivitas; total sekarang **398 tools**.

- **Jurnal Harian Terkunci** (`/jurnal/`): catatan per tanggal dengan suasana hati (5 tingkat), sampai 6 foto (diperkecil ke 1280 px), dan tag. Semuanya dienkripsi AES-256-GCM dengan kunci dari kata sandi (PBKDF2, memakai mesin `brankas/vault.ts`) dan disimpan di IndexedDB; jurnal terkunci lagi saat tab disembunyikan. Ada kalender bulan dengan titik di hari yang berisi, pencarian teks dan tag, "hari ini di tahun lalu", hitungan hari beruntun, ekspor PDF (cetak), ekspor teks (tidak terenkripsi, ada peringatan), serta cadangan terenkripsi `.twljurnal`. Lupa kata sandi = catatan tidak bisa dipulihkan, dan ini ditulis jelas sebelum jurnal dibuat.
- **Hitung Kalori Harian** (`/kalori/`, `webOnly`): ±85 makanan dan minuman sehari-hari dengan ukuran rumah tangga (centong, piring, potong, mangkuk, gelas), catatan per waktu makan, kalori dan protein-karbo-lemak per hari, target dari BMR Mifflin-St Jeor × aktivitas (−500/+300 kkal, tidak di bawah 1.500/1.200), grafik 7 hari, makanan favorit, dan makanan buatan sendiri dari label kemasan. **Data TKPI Kemenkes tidak dipakai**: lisensi dan sumbernya tidak bisa dipastikan dari lingkungan pembuat, jadi angka di `foods.ts` adalah perkiraan bulat yang disusun sendiri dan halaman menyebut TKPI hanya sebagai pembanding. Perlu ditinjau ahli gizi sebelum dipromosikan; bukan nasihat medis.
- **Daftar Belanja** (`/daftar-belanja/`): ketik "2 kg beras" atau "telur 10" dan jumlah, satuan serta nama terpisah otomatis; daftar per toko/kategori, harga satuan dan total, centang, mode belanja (layar tetap menyala lewat Wake Lock), barang yang sering dibeli, teks WhatsApp dan link bagikan yang menyimpan seluruh daftar di bagian `#` alamat (deflate-raw + base64url, tanpa server; daftar masuk menunggu persetujuan sebelum digabung). **Buku Resep** kini punya tombol "Kirim ke Daftar Belanja" untuk daftar belanja gabungannya.
- Tanpa dependensi baru. Logika (tag, kalender, hari ini tahun lalu, beruntun, total kalori, target, pengurai baris belanja, kode link) dicek di Node; enkripsi dipakai ulang dari Brankas. Tampilan belum dicoba di peramban.

## 2026-12-21 — Harian: ibadah & belajar

Tiga tool baru di kategori Produktivitas; total sekarang **385 tools**.

- **Dzikir Pagi Petang & Doa Harian** (`/dzikir/`): dzikir pagi/petang (Ayat Kursi, tiga Qul, Sayyidul Istighfar, dan lainnya), dzikir setelah salat, dan doa sehari-hari dengan teks Arab, Latin, arti, dan sumber hadis. Tiap bacaan punya penghitung yang kembali nol keesokan harinya; ukuran huruf Arab bisa diatur, pagi/petang dipilih dari jam perangkat. Teks diketik sendiri dari kumpulan doa umum dan perlu dibaca ulang oleh orang yang paham sebelum rilis.
- **Flashcard Hafalan** (`/flashcard/`): dek kartu tanya–jawab, penjadwal SM-2 sederhana (`sm2.ts`: Lagi/Sulit/Bagus/Mudah, ease minimal 1,3), mode balik kartu atau pilihan ganda (butuh 4 kartu), balik arah, hitungan kartu jatuh tempo dan hari beruntun. Impor CSV, ekspor CSV dan Excel, cadangan JSON seluruh dek; dua dek contoh (kosakata Inggris, tabel perkalian). Kartu bergambar belum ada.
- **Jadwal Pelajaran & Kuliah** (`/jadwal-pelajaran/`): jadwal mingguan berwarna (mapel, jam, ruang, guru/dosen), peringatan jam bertabrakan, empat tema, simpan PNG selebar 1080 px untuk layar HP, cetak/PDF, dan cadangan JSON.
- **Al-Qur'an offline belum dibuat**: sumber teks (Tanzil) tidak bisa diakses dari lingkungan pembuat dan lisensi/keaslian teks harus dipastikan dulu, jadi bagian ini tetap di ROADMAP.
- Tanpa dependensi baru. Logika SM-2, pilihan ganda, impor CSV, streak, deteksi bentrok jadwal, dan pemilihan warna dicek di Node; tampilan belum dicoba di peramban.

## 2026-12-20 — Hiburan: kreatif & klasik

Enam tool baru di kategori Hiburan & Permainan; total sekarang **372 tools**.

- **Pixel Art Maker** (`/pixel-art/`): kanvas 8×8 sampai 128×128, pensil, penghapus, ember (flood fill), garis (Bresenham), cermin horizontal/vertikal/keduanya, tiga palet bawaan plus warna sendiri, sampai 4 lapisan, frame animasi dengan pratinjau fps, batalkan/ulangi 50 langkah. Ekspor PNG diperbesar 1–32× tanpa blur dan GIF animasi (gifenc, dimuat saat dipakai; piksel transparan tetap transparan).
- **Avatar Maker** (`/avatar/`): wajah kartun dari bagian SVG yang digambar sendiri (4 bentuk wajah, 6 warna kulit, 6 gaya rambut, mata, alis, mulut, kacamata, hijab/peci/topi, baju, latar), acak dengan satu tombol, unduh PNG 1024 px atau SVG, persegi atau bulat.
- **Generator Nama** (`/generator-nama/`): ±100 nama bayi dengan arti dan asal bahasa (data disusun sendiri di `names.ts`), saring jenis/huruf awal/jumlah suku kata/asal, rangkai dua–tiga kata; nama tim, username, dan nama usaha dari kata kunci dan pola. Favorit disimpan di perangkat.
- **Solitaire, Ranjau & Ular** (`/game-klasik/`): Klondike solitaire (ketuk kartu lalu tujuannya, ketuk dua kali ke tumpukan atas, batalkan), ranjau 9×9/16×16/24×16 dengan jumlah ranjau bebas dan ketukan pertama selalu aman (tekan lama atau klik kanan untuk bendera), ular dengan panah/WASD/geser/tombol arah. Kartu, papan, dan bunyi (Web Audio) dibuat sendiri; rekor di perangkat.
- **Susun Kata & Anagram** (`/susun-kata/`): huruf acak (6 atau 7) yang selalu punya jawaban penuh, mode berwaktu 60/90/120 detik dengan skor menurut panjang kata, dan pemecah anagram untuk huruf buatan sendiri. Daftar ±600 kata disusun sendiri dari kosakata sehari-hari dan bebas kata kasar.
- **Kartu Remi Virtual & Putar Botol** (`/kartu-remi/`): kocok (Fisher–Yates dengan `crypto.getRandomValues`) dan bagi 52/54 kartu ke 2–12 pemain yang membuka tangannya bergantian, tarik kartu dari dek, dan botol putar dengan nama pemain. Kartu digambar sendiri dengan CSS.
- Satu-satunya dependensi adalah `gifenc` yang sudah ada (dipakai Kompres GIF). Logika (piksel, flood fill, solitaire, ranjau, ular, anagram, kocokan) dicek di Node; semua halaman dibuka di Chromium tanpa galat konsol, tetapi tata letak di HP sungguhan belum dicoba.

## 2026-12-19 — Hiburan: anak & keluarga

Empat tool baru di kategori Hiburan & Permainan; total sekarang **336 tools**.

- **Buku Mewarnai** (`/mewarnai/`): 14 gambar garis buatan sendiri (ikan, rumah, bunga, mobil, apel, kucing, pesawat, matahari, motif batik, huruf, angka) yang semua bidangnya tertutup. `fill.ts` mengisi satu bidang dengan flood fill scanline terhadap topeng garis; lapisan warna dan garis dipisah supaya tepi garis tidak kotor. Palet besar, kuas, batalkan (30 langkah), simpan PNG, cetak halaman kosong. Foto sendiri bisa dijadikan garis lewat deteksi tepi Sobel di perangkat.
- **Puzzle dari Foto Sendiri** (`/puzzle-foto/`): jigsaw 3×3–8×8 dengan bentuk potongan dibangkitkan sendiri (`puzzle.ts`: tab dan lekuk bersisian saling cocok), diseret dan menempel di tempatnya; puzzle geser 3–5 yang diacak lewat langkah sah sehingga selalu bisa diselesaikan. Timer, jumlah langkah, dan tiga gambar contoh buatan sendiri.
- **Hitung Cepat & Belajar Baca** (`/hitung-cepat/`): soal + − × ÷ dan campuran dalam tiga tingkat, 10 soal per ronde dengan batas 60 detik, bintang 0–3 dan rekor per tingkat di perangkat; tabel perkalian 1–12; huruf, angka 0–20, suku kata, dan kata dasar yang diucapkan suara bawaan perangkat.
- **Kuis Indonesia** (`/kuis-indonesia/`): ibu kota dan kelompok pulau 38 provinsi, 27 bendera (digambar dari bentuk sederhana), pahlawan nasional, dan asal lagu daerah; mode belajar (tabel) dan kuis 15 soal dengan 20 detik per soal. Data di satu file (`data.ts`) dengan sumbernya. Peta provinsi belum ada: tidak ada data batas wilayah berlisensi terbuka yang bisa dibundel saat ini, jadi provinsi ditanyakan lewat ibu kota dan pulau.
- Tanpa dependensi baru. Logika (flood fill dan deteksi tepi, bentuk potongan jigsaw dan keterselesaian puzzle geser, pembuat soal hitung, pembuat pilihan kuis) dicek di Node; tampilan belum dicoba di peramban sungguhan.

## 2026-12-18 — Kantor: rapat & perencanaan

Lima tool baru di kategori Produktivitas; total sekarang **332 tools**.

- **Notulen Rapat** (`/notulen/`): templat judul, waktu, tempat, pimpinan, notulis, peserta, agenda, pembahasan, keputusan, dan tindak lanjut (tugas, PIC, tenggat) jadi PDF (pdf-lib) atau DOCX (docx); bagian kosong tidak dicetak. Kolom bahan untuk tempelan hasil Transkrip (tanpa ringkasan otomatis) dan daftar tindak lanjut siap salin untuk WhatsApp.
- **Jadwal Shift Karyawan** (`/jadwal-shift/`): shift dengan jam dan kebutuhan orang per hari, libur minimal per minggu, istirahat minimal antar shift (shift malam tidak disusul pagi), dan permintaan libur per orang. `shift.ts` mengisi hari demi hari dengan orang yang jamnya paling sedikit lalu menyeimbangkan jam lewat perbaikan lokal; tiap sel bisa diganti manual dan pelanggaran aturan (kurang orang, istirahat, libur mingguan, libur diminta) langsung diberi peringatan. Rekap jam dan libur per orang, cetak lanskap, ekspor Excel.
- **Bagan Organisasi & Flowchart** (`/bagan/`): bagan organisasi dari teks berindentasi ("Nama - Jabatan") atau Excel (kolom nama, jabatan, atasan; siklus diputus) dengan foto opsional yang dicocokkan dari nama file; flowchart dari langkah bertulis (baris berakhiran "?" jadi keputusan dengan cabang "Ya:"/"Tidak:", "-> langkah" untuk kembali). Tata letak ditulis sendiri (pohon rapi; graf berlapis dengan simpul bantu dan jalur kembali di sisi kanan), digambar sebagai satu SVG yang dipakai layar, PNG, SVG, dan PDF.
- **Gantt Chart** (`/gantt/`): tugas dengan mulai, durasi (0 = milestone), PJ, progres, dan "Setelah #" (selesai-lalu-mulai; siklus diabaikan). Hari kerja melewati akhir pekan dan libur nasional/cuti bersama dari `holidays.json`; skala hari, minggu, bulan; garis hari ini, panah ketergantungan, seret batang untuk menggeser mulai; impor/ekspor Excel, PNG dan PDF lewat ekspor SVG bersama Bagan.
- **Zona Waktu & Jadwal Rapat** (`/zona-waktu/`): kota berdampingan dari basis data `Intl` peramban (tanpa library zona waktu, jam musim panas ikut), geser jam, rentang yang masuk jam kerja semua kota, WIB/WITA/WIT cepat, undangan teks dan file `.ics` (UTC). Tab timer agenda rapat: mata acara berdurasi, layar penuh, bunyi tiap pindah mata acara dan saat habis, dihitung dari `Date.now()`.
- Tanpa dependensi baru. Logika (susunan notulen dan teks WhatsApp, penjadwal shift dan pemeriksa aturan, parser dan tata letak bagan, penjadwalan Gantt dengan hari libur, zona waktu, jendela bersama, `.ics`) dicek di Node; tampilan dicoba sekilas di Chromium headless, belum di perangkat sungguhan.

## 2026-12-17 — Kantor: data & dokumen

Empat tool baru di kategori Produktivitas; total sekarang **268 tools**.

- **Bersihkan & Olah Data Excel** (`/olah-excel/`): langkah demi langkah di atas tabel dari Excel/CSV (`merge-excel/io.ts`): hapus duplikat per kolom pilihan, rapikan spasi, huruf besar/kecil, format nomor HP (08… ⇄ 62… ⇄ +62…), NIK/angka panjang jadi teks, pecah dan gabung kolom, isi sel kosong (nilai tetap atau dari atasnya), saring baris, dan gabung dua tabel ala VLOOKUP (kiri/dalam, kunci tak peduli huruf besar dan spasi ganda, baris yang tidak cocok dilaporkan dan bisa diunduh). Tiap langkah punya pratinjau, catatan jumlah perubahan, dan bisa dibatalkan; unduh XLSX atau CSV.
- **Bandingkan Dokumen** (`/bandingkan-dokumen/`): dua versi DOCX, PDF, atau teks dibaca jadi paragraf (teks PDF dari `pdf-text.ts`, DOCX dari `word/document.xml`) lalu dibandingkan dengan diff Bandingkan Teks; sorotan per kata atau per paragraf, tampilan menyatu atau berdampingan, ringkasan paragraf diubah/ditambah/dihapus dan jumlah kata, lalu laporan PDF. PDF hasil scan diarahkan ke OCR.
- **Cap PDF** (`/cap-pdf/`): cap teks (LUNAS, RAHASIA, COPY, DRAFT, DISETUJUI + tanggal, atau teks sendiri dengan `{tanggal} {no} {halaman} {total} {berkas}`) atau gambar sendiri; bingkai tunggal/ganda, warna, kemiringan, ketebalan, sembilan posisi, halaman pilihan, penomoran berurutan (awalan, nomor awal, digit; naik per halaman atau per file), banyak PDF sekaligus jadi ZIP. Lewat `pdf-doc.ts`; ini bukan tanda tangan digital, cap instansi, atau meterai.
- **Form Reimburse & Perjalanan Dinas** (`/reimburse/`): daftar biaya (tanggal, kategori, keterangan, jumlah) dengan foto nota dan isi otomatis tanggal/toko/total lewat OCR Catatan Keuangan, uang harian dari tanggal berangkat–pulang, uang muka dan selisih, terbilang; satu PDF berisi rekap per kategori, kolom tanda tangan pemohon/atasan/keuangan, lalu satu halaman per nota. Isian (tanpa foto) diingat di peramban.
- Tanpa dependensi baru. Logika (operasi tabel, paragraf DOCX/PDF, diff dan tata letak laporan, placeholder/nomor/rentang halaman cap, hitungan hari dan selisih biaya) dicek di Node; tampilan belum dicoba di peramban.

## 2026-12-16 — Kantor: dokumen massal

Tiga tool baru di kategori Produktivitas, plus satu halaman pendaratan; total sekarang **264 tools**. Ketiganya membaca daftar dari Excel/CSV (`merge-excel/io.ts`), menggambar PDF dengan pdf-lib, dan menyimpan hasil sebagai ZIP (satu PDF per baris) atau satu PDF gabungan; helper bersama ada di `src/lib/bulk.ts` dan `src/components/tool/Bulk.tsx`.

- **Sertifikat & Surat Massal** (`/mail-merge/`, halaman varian `/sertifikat-massal/`): mode sertifikat dengan latar gambar/PDF sendiri atau bingkai bawaan, kotak teks `{{kolom}}` (posisi, ukuran, warna, rata, satu baris yang mengecil atau membungkus) dan QR verifikasi opsional; mode surat dengan templat teks (bisa diambil dari .docx, formatnya tidak ikut), kop surat, dan pindah halaman otomatis. Pratinjau per baris, nama file dari kolom. Font bawaan PDF (Latin).
- **Slip Gaji Massal** (`/slip-gaji/`): Excel gaji (templat bisa diunduh) → slip PDF per karyawan dengan logo dan data perusahaan, pendapatan dan potongan, BPJS dan PPh 21 dihitung dengan `gaji-bersih/payroll.ts` (atau PPh diisi dari kolom), terbilang, tanda tangan, dan kata sandi AES-256 per slip dari kolom (qpdf). Kolom dipasangkan otomatis dari judulnya dan bisa diubah.
- **ID Card & Kartu Nama Massal** (`/id-card/`): CR80 atau kartu nama 90×55 mm, mendatar atau tegak, depan dan belakang, foto dicocokkan dari nama file dengan isi kolom, QR atau barcode Code 128 dari kolom, disusun di A4 dengan garis potong (belakang dicerminkan untuk cetak bolak-balik) atau satu kartu per halaman.
- Tanpa dependensi baru. Logika (pemetaan kolom, hitungan slip, pengisian templat, nama file, PDF) dicek di Node; tampilan belum dicoba di peramban.
## 2026-12-21 — Profesi 010: penjahit, salon, laundry, bengkel, percetakan, kos & properti

Sepuluh tool baru dari daftar "Tool per profesi" (total 360 tool).

- **Buku Ukur Pelanggan**: ukuran badan atasan/bawahan per pelanggan, cetak kartu ukur, Excel.
- **Kebutuhan Kain**: model + ukuran badan → meter kain untuk lebar 90/115/150 cm, gambar tata letak pola, biaya kain.
- **Buku Booking**: jadwal harian per kapster/MUA, bentrok ditandai, konfirmasi WA, perkiraan pendapatan.
- **Nota Laundry**: kiloan/satuan, express, tanggal ambil otomatis, DP, struk 58/80 mm, kabari lewat WA, daftar cucian per status.
- **Nota Servis Bengkel**: plat, km, jasa + part, garansi dan servis berikutnya, struk atau A4, riwayat per plat.
- **Kalkulator CC & Bore Up**: bore × stroke → cc, rasio kompresi dari ruang bakar/gasket/dome, bore up, tabel piston oversize.
- **Kalkulator Harga Cetak**: halaman, rangkap, kertas, warna, bolak-balik, jilid, laminasi → harga dari daftar harga toko sendiri.
- **Imposition Booklet**: susun PDF jadi buku lipat (A4 → A5, A3 → A4), katern, halaman kosong otomatis, file duplex atau dua file manual.
- **Kwitansi Sewa Bulanan**: kamar dan penyewa, status bayar per bulan, kwitansi dengan terbilang, pengingat WA, Excel.
- **Biaya Jual Beli Rumah**: BPHTB, PPh penjual, PPN rumah baru dengan PPN DTP, honor PPAT, PNBP balik nama, komisi agen.

## 2026-12-20 — Paket batch 12: alat developer

- Delapan tool developer kini punya paket (elemen + API headless) dan ikut plugin WordPress Pro (161 tool): Konversi Basis Bilangan, Kalkulator Subnet IP, JSON ke Tipe Kode, cURL ke Kode, Pengurai URL, Kalkulator chmod, Kode Status HTTP, CSS Generator. Nama file contoh di Kalkulator chmod kini ikut bahasa (`file-name` dalam bahasa Inggris).

## 2026-12-20 — Profesi 009: petambak, warung, penjual online & kuliner

Sepuluh tool baru dari daftar "Tool per profesi" (total 350 tool).

- **Kalkulator Tambak Udang**: dari size sampling → ABW, populasi, biomassa, FCR, ADG, pakan harian dan proyeksi panen.
- **Buku Kasbon Pelanggan**: kasbon dan bayar per pelanggan, sisa per nama, tagih lewat WA, Excel.
- **Label Harga Rak**: label harga massal dengan harga coret dan barcode EAN-13/Code 128, cetak A4.
- **Kalkulator Fee Marketplace**: diskon, voucher, biaya admin dan program → uang diterima dan laba, atau harga dari target laba.
- **Size Chart Maker**: tabel ukuran jadi gambar 1080 px untuk listing, cm ⇄ inch otomatis.
- **Foto Produk Latar Putih**: hapus latar di perangkat, produk di tengah kotak putih 1:1, simpan JPG/ZIP.
- **Skala Resep**: ubah porsi atau patokan satu bahan, semua takaran menyesuaikan.
- **HPP per Porsi**: biaya resep + kemasan + overhead → HPP, food cost %, saran harga jual.
- **Label Makanan**: label kemasan P-IRT dengan komposisi, berat bersih, kode produksi, tanggal baik digunakan sebelum.
- **Rasio Seduh Kopi**: rasio kopi : air tujuh metode, gilingan, suhu, waktu, jadwal tuang V60.

## 2026-12-20 — Profesi 008: kru pesawat, petani, peternak & pembudidaya ikan

Sepuluh tool baru dari daftar "Tool per profesi" (total 340 tool).

- **Konversi Zona Waktu Penerbangan**: jam lokal berangkat ⇄ tiba, UTC/Zulu, lama terbang, selisih zona dan pergantian hari.
- **Kalkulator Pupuk**: dosis per ha → kebutuhan untuk luas sawah (m², tumbak, bata, bau), per aplikasi, kg/karung, atau racik dari target N-P-K.
- **Takaran Pestisida per Tangki**: dosis label → ml/gram per tangki, jumlah tangki dan total produk.
- **Analisa Usaha Tani**: biaya satu musim vs hasil × harga → laba, R/C, BEP harga dan produksi, cetak.
- **Konversi Luas Lokal**: m², are, ha, tumbak, bata, ru, bau, rante, dan satuan daerah sendiri.
- **Kalkulator Nutrisi AB Mix**: target ppm/EC → ml pekatan A dan B, koreksi tandon, tabel ppm tanaman.
- **Taksiran Bobot Ternak**: lingkar dada dan panjang badan → bobot (Schoorl, Smith, Winter, Lambourne).
- **HPL Ternak**: tanggal kawin/IB → perkiraan lahir 7 jenis ternak, cek birahi ulang, kering kandang, .ics.
- **FCR & IP Broiler**: daya hidup, bobot rata-rata, FCR, indeks performa dan rugi laba per ekor.
- **Kalkulator Kolam Lele/Nila**: volume, padat tebar, perkiraan panen, pakan total dan harian, untung.

## 2026-12-20 — Profesi 007: kader posyandu, kurir, ojol & sopir

Sepuluh tool baru dari daftar "Tool per profesi" (total 330 tool). Register Posyandu, Rekap SKDN dan Pencarian Kode ICD-10 ditandai `webOnly`.

- **Register Posyandu**: data balita dan berat bulanan, status N/T/O/B otomatis dari KBM umur, tanda 2T, cetak dan Excel.
- **Rekap SKDN**: S, K, D, N dari register atau isi manual, indikator K/S, D/S, N/D, N/S, D/K, tren 6 bulan, cetak.
- **Kartu Vaksin Hewan**: jadwal vaksin kucing/anjing dan obat cacing dari tanggal lahir, catat tanggal diberikan, pengingat .ics, cetak kartu.
- **Latihan Napas Kotak**: panduan napas 4-4-4-4, 4-7-8 atau 5-5 dengan kotak beranimasi dan bunyi lembut.
- **Pencarian Kode ICD-10**: kode diagnosa yang paling sering dipakai di puskesmas/klinik, cari dengan kata sehari-hari, pilih dan salin.
- **Daftar Antar**: tempel alamat, urutkan, rute Google Maps, WA penerima, centang terkirim/gagal, total COD.
- **Rekap COD & Setoran**: COD tertagih vs disetor, selisih, tarik dari Daftar Antar, salin rekap untuk WA, Excel.
- **Bukti Antar (POD)**: foto, jam, GPS, nama dan tanda tangan penerima jadi satu JPG/PDF siap kirim.
- **Pendapatan Bersih Ojol**: potongan aplikasi, BBM, makan, parkir, kuota, penyusutan → bersih per jam/order/km, catatan harian.
- **Uang Jalan Sopir**: solar, tol, makan, inap, retribusi, kuli, biaya lain, panjar → uang jalan per rit, slip cetak.

## 2026-12-18 — Profesi 006: bidan, apoteker & ahli gizi

Sembilan tool baru dari daftar "Tool per profesi" (total 320 tool). Tool klinis ditandai `webOnly` dan memuat catatan alat bantu beserta sumbernya. Tabel Komposisi Pangan ditunda karena butuh data TKPI yang belum tersedia di repo.

- **Jadwal Imunisasi Anak**: tanggal lahir → jadwal imunisasi rutin Kemenkes per dosis, centang yang sudah, cetak.
- **Timer Kontraksi**: catat mulai/berhenti, rata-rata durasi dan jarak, tanda 5-1-1 dan tanda bahaya.
- **Kalkulator KB Suntik**: tanggal suntik 1 atau 3 bulan → jadwal kembali, rentang aman, pengingat kalender (.ics).
- **Etiket Obat**: etiket putih (obat dalam) dan biru (obat luar) dengan aturan pakai, cetak lembar label.
- **Jadwal Minum Obat**: beberapa obat → jam minum per hari, lembar centang, pengingat kalender (.ics).
- **Kebutuhan Energi**: Mifflin–St Jeor atau Harris–Benedict, faktor aktivitas dan stres, pembagian makronutrien.
- **Timer Latihan Repetisi**: set, repetisi, tahan, istirahat dengan aba-aba suara.
- **Odontogram**: diagram gigi FDI (dewasa dan anak), kondisi per permukaan, cetak/PDF.
- **Kalkulator Pengenceran Larutan**: C₁V₁ = C₂V₂, pengenceran bertingkat, larutan dari padatan (% b/v).

## 2026-12-18 — Profesi 005: trainer, dokter umum & perawat

Sepuluh tool baru dari daftar "Tool per profesi" (total 311 tool). Tool klinis ditandai `webOnly` (tidak tampil di aplikasi Play/App Store) dan memuat catatan bahwa ini alat bantu, bukan pengganti penilaian klinis, beserta sumber rumusnya.

- **Pre-test & Post-test**: kenaikan per peserta, N-gain Hake, kelulusan, uji t berpasangan, Excel.
- **Kalkulator Skor Klinis**: GCS, qSOFA, CURB-65, Wells (PE), CHA₂DS₂-VASc, NEWS2.
- **Konversi Satuan Lab**: mg/dL ⇄ mmol/L/µmol/L untuk 17 pemeriksaan, HbA1c ⇄ mmol/mol dan eAG.
- **Surat Keterangan Sehat**: surat sehat/sakit dengan kop klinik, cetak A4/A5.
- **Tetesan Infus**: tpm, detik per tetes, mL/jam, jam infus habis.
- **Balance Cairan & IWL**: intake, output, IWL dengan koreksi demam, air metabolisme, diuresis.
- **Skala Jatuh Morse & Humpty Dumpty**: skor, kategori, tindakan pencegahan, lembar cetak.
- **Hitung Nadi & Napas**: ketuk 15/30/60 detik atau ikuti irama → per menit.
- **Jadwal Dinas Perawat**: pola rotasi P/S/M/L, cek jumlah minimal dan dinas setelah malam, cetak/Excel.
- **Asuhan Keperawatan SDKI**: rencana askep berstruktur SDKI–SLKI–SIKI dari pustaka awal, DOCX/cetak.

## 2026-12-18 — Profesi 004: guru BK, dosen, pelajar, guru les & TPQ

Sepuluh tool baru dari daftar "Tool per profesi" (total 301 tool):

- **Angket Minat Bakat (RIASEC)**: 42 pernyataan → kode minat Holland, saran jurusan dan pekerjaan, cetak.
- **Kalkulator Ukuran Sampel**: Slovin, Krejcie–Morgan, Cochran/Lemeshow, sampel untuk rata-rata dan per strata.
- **Uji Statistik Dasar**: uji t (satu sampel, dua kelompok + Levene/Welch, berpasangan), chi-square, korelasi Pearson/Spearman.
- **Uji Validitas & Reliabilitas**: r hitung vs r tabel, korelasi item-total terkoreksi, Cronbach's alpha, Excel.
- **Template Skripsi**: DOCX sesuai pedoman kampus, nomor halaman romawi/arab, daftar isi otomatis.
- **Tabel Periodik Interaktif**: 118 unsur, massa atom, konfigurasi elektron, model Bohr.
- **Kalkulator Kimia**: massa molar dari rumus, mol, molaritas, pengenceran, pH.
- **Grafik Fungsi**: sampai 5 fungsi, akar, titik puncak, perpotongan, PNG.
- **Jadwal & Absen Murid Les**: jadwal mingguan, absen, sisa paket, pengingat WA, rekap bulanan.
- **Buku Prestasi Iqro/Tahfidz**: setoran Iqro dan hafalan per santri, juz selesai, grafik, cetak.

Pustaka bersama baru: `src/lib/stats.ts` (distribusi t/χ²/normal, dicek dengan SciPy) dan `src/lib/elements.ts` (data 118 unsur).

## 2026-12-18 — Profesi 003: QC, maintenance, gudang & guru

Sepuluh tool baru dari daftar "Tool per profesi" (total 291 tool):

- **Lembar Periksa (Check Sheet)**: tally cacat per jenis per jam, rekap dan pareto otomatis, Excel.
- **Diagram Pareto**: kategori & jumlah → pareto dengan garis kumulatif dan batas 80%, PNG/Excel.
- **Jadwal Perawatan Preventif**: mesin & interval → kalender PM 12 bulan, status lewat jadwal, tombol selesai.
- **Kalkulator Kapasitas Kontainer**: ukuran & berat karton → muat berapa di 20GP/40GP/40HC/45HC.
- **Lembar Menebalkan Huruf**: latihan tracing huruf, angka, kata atau nama anak → PDF A4.
- **Pembuat Soal & Paket Acak**: bank soal → paket A/B/C teracak + kunci, DOCX/PDF.
- **Analisis Butir Soal**: kesukaran, daya beda, pengecoh dan KR-20 dari jawaban murid.
- **Deskripsi Rapor Otomatis**: nilai per TP → kalimat capaian Kurikulum Merdeka.
- **Modul Ajar / RPP**: templat CP, TP, profil lulusan, kegiatan, asesmen → DOCX.
- **Lembar Kerja Matematika Acak**: soal hitung acak per tingkat kelas, beberapa paket, kunci jawaban.

Pustaka bersama baru: `src/lib/simple-doc.ts` (dokumen sederhana → DOCX atau cetak).

## 2026-12-18 — Profesi 002: teknisi AC, bengkel, kayu & K3

Batch kedua "tool per profesi" (ROADMAP: Profesi 002), sepuluh tool baru; total sekarang **281 tools**.

- **Tabel Tekanan Freon** (`/tabel-tekanan-freon/`): R32, R410A, R22, R134a, R290, R600a, R404A, R407C; suhu ⇄ tekanan dalam psig/bar g/kPa, kolom cair dan uap untuk campuran yang glide, superheat dan subcool dari tekanan manifold + suhu pipa. Tabel −40…65 °C dibuat sekali dengan CoolProp (MIT) dan disimpan sebagai data; tidak ada library baru di situs.
- **Kalkulator Berat Plat & Pipa Besi** (`/kalkulator-berat-plat-dan-pipa-besi/`): plat, pipa bulat, hollow, siku, strip, as bulat dan kotak; besi, stainless, aluminium, kuningan, tembaga; per meter, per batang, total dan harga; patokan plat 4×8.
- **Kalkulator Kubikasi Kayu** (`/kalkulator-kubikasi-kayu/`): baris usuk/reng/balok, m³, batang per kubik, cadangan, harga per m³.
- **Optimasi Potong Plywood** (`/optimasi-potong-plywood/`): MaxRects (best short side fit) dengan tebal gergaji dan opsi putar, pola per lembar berwarna, persentase pemakaian, cetak. Dicek di Node: tanpa tumpang tindih dan tidak keluar lembar.
- **Moodboard Maker** (`/moodboard-maker/`): foto tersusun rata (justified), palet warna otomatis dari foto, catatan material, latar terang/gelap, PNG 2000 px.
- **HIRADC / JSA Builder** (`/hiradc-jsa-builder/`): langkah, bahaya, akibat, L×S 5×5 berwarna, lima tingkat pengendalian, risiko sisa, PIC, peta matriks; Excel dan cetak A4 lanskap.
- **Checklist Inspeksi K3** (`/checklist-inspeksi-k3/`): templat APD, APAR, scaffolding, P3K, listrik, housekeeping; sesuai/tidak/N/A, catatan, foto dari kamera, tanda tangan, laporan PDF (jsPDF).
- **Statistik Kecelakaan Kerja** (`/statistik-kecelakaan-kerja/`): FR/LTIFR, SR (fatal = 6.000 hari), rata-rata hari hilang, TRIR (200.000 jam), TRIFR, AIFR.
- **Kalkulator APAR** (`/kalkulator-apar/`): jumlah = terbesar dari aturan jarak 15 m (PER.04/MEN/1980) dan luas maksimum NFPA 10 per tingkat bahaya; jenis per kelas A/B/C/D/K; aturan pemasangan.
- **Rambu & Poster K3** (`/rambu-dan-poster-k3/`): lima keluarga ISO 7010 (warna dan bentuk), 16 contoh siap pakai, ikon umum, tulisan sendiri, PDF A4 atau PNG.

## 2026-12-18 — Profesi 001: konstruksi & listrik

Batch pertama "tool per profesi" (ROADMAP: Profesi 001), sepuluh tool baru untuk tukang, mandor, arsitek, surveyor dan teknisi listrik; total sekarang **271 tools**.

- **RAB Sederhana** (`/rab-sederhana/`): kelompok pekerjaan (I, II, III…), item × volume × harga satuan, jasa/overhead dan PPN, total dibulatkan; simpan Excel atau cetak PDF. Mesinnya `src/lib/line-items.ts` (Fondasi bersama di ROADMAP) supaya RAB listrik, penawaran dan nota servis nanti tinggal memakainya.
- **Kalkulator Besi Beton** (`/kalkulator-besi-beton/`): berat per meter d²/162 (SNI 2052:2017), daftar potongan per diameter jadi jumlah batang 12 m dengan pola potong first-fit decreasing, sisa potongan dan harga per kg.
- **Kalkulator Cor Beton** (`/kalkulator-cor-beton/`): volume kolom, balok/sloof, plat, footplat, bore pile; semen (sak 40/50 kg), pasir, split dan air per mutu K-100–K-300 dari SNI 7394:2008.
- **Absen & Upah Tukang** (`/absen-dan-upah-tukang/`): ketuk ✓/½/– per hari, jam lembur, kasbon, rekap gajian per orang, Excel/PDF, tombol minggu baru.
- **Skala Gambar** (`/skala-gambar/`): nyata ⇄ di kertas, cari skala dari dua ukuran (dengan skala standar terdekat), skala terbesar yang muat di A4–A0.
- **Denah Sederhana** (`/denah-sederhana/`): editor SVG di grid (seret buat/pindah/ubah ukuran ruang, luas otomatis), PNG atau PDF A4 lanskap dengan skala standar yang benar (1:50/1:75/1:100…).
- **Konversi Koordinat UTM ⇄ Lat/Long** (`/konversi-koordinat-utm-lat-long/`): WGS84, deret Krüger orde 3 (dicek di Node: 40°N 105°W → 4.427.757,22 N; bolak-balik Monas selisih < 1 mm), desimal atau DMS, mode banyak titik dengan CSV.
- **Hukum Ohm & Daya** (`/hukum-ohm-dan-daya/`): dua dari V/I/R/P → sisanya; AC 1 dan 3 fasa dengan cos φ (W, VA, VAR).
- **Ukuran Kabel & MCB** (`/ukuran-kabel-dan-mcb/`): arus beban + cadangan → MCB, kabel tembaga/aluminium dari KHA IEC 60364-5-52 metode B1 dikoreksi suhu sekitar, dinaikkan bila susut tegangan melewati batas; tabel semua ukuran.
- **Kode Warna Resistor** (`/kode-warna-resistor/`): 3–6 gelang ⇄ nilai, toleransi, koefisien suhu, cek E12/E24/E96; ketik "4k7" untuk melihat warnanya.
- `src/lib/use-saved.ts`: `useSaved` (state yang tersimpan di localStorage) untuk tool yang isiannya perlu ada lagi saat dibuka ulang.

## 2026-12-15 — Developer: web & desain

Empat tool baru di kategori Developer & Design; total sekarang **261 tools**.

- **Generator CSS** (`/css-generator/`): gradient linear/radial/conic dengan banyak titik warna, box-shadow berlapis, border-radius (termasuk bentuk blob acak), glassmorphism dan palet warna (harmoni, shade/tint, rasio kontras terhadap putih/hitam); pratinjau langsung, salin CSS atau Tailwind.
- **Optimasi SVG** (`/optimize-svg/`): SVGO 4 (MIT) dimuat dinamis, preset aman (id dan ukuran tetap) atau agresif, presisi angka, pratinjau sebelum/sesudah dengan `SizeResult`, banyak file sekaligus (unduh ZIP), salin sebagai data URI CSS atau komponen JSX.
- **Meta Tag & Pratinjau Link** (`/meta-tag/`): pratinjau Google, WhatsApp, X, Facebook, LinkedIn dan Telegram (digambar sendiri, tanpa aset merek), peringatan panjang judul/deskripsi/URL/gambar, salin tag HTML (title, description, OG, Twitter card, canonical); plus pembuat robots.txt dan sitemap.xml dari daftar URL.
- **Playground HTML/CSS/JS** (`/playground/`): tiga editor CodeMirror 6 (MIT, dimuat dinamis), pratinjau di iframe `sandbox` tanpa `allow-same-origin`, console tertangkap lewat postMessage, proyek tersimpan di IndexedDB perangkat, unduh ZIP atau satu file HTML. Tanpa library dari CDN.
- Dependensi baru: `svgo` dan paket `@codemirror/*` (semua MIT), keduanya hanya lewat `import()` di dalam tool.

## 2026-12-14 — Developer: jaringan & kode

Tujuh tool baru di kategori Developer & Design plus dua tambahan di tool lama; total sekarang **257 tools**.

- **Konverter Basis Bilangan** (`/basis-bilangan/`): biner, oktal, desimal, heksadesimal dan basis 2–36 dengan BigInt (tetap tepat di atas 64 bit), awalan 0x/0b/0o, pemisah spasi/garis bawah, angka negatif, dan tampilan komplemen dua untuk 8/16/32/64 bit.
- **Kalkulator Subnet IP** (`/subnet/`): IPv4 dari CIDR atau netmask/wildcard (network, broadcast, rentang dan jumlah host, kelas, jenis privat/publik), bagi jadi subnet lebih kecil; IPv6 dasar (singkat/lengkap sesuai RFC 5952, prefix, rentang, jenis). Dicek di Node dengan contoh /26, /31, /32, ::ffff:1.2.3.4 dan /64.
- **JSON ke Tipe Kode** (`/json-to-types/`): TypeScript (interface atau type), Zod, Go (tag json), Python (dataclass atau Pydantic), Kotlin dan C#. Elemen array digabung sehingga kunci yang tak selalu ada jadi opsional, angka bulat/pecahan dibedakan, null jadi nullable, nama tipe dari kunci.
- **cURL ke Kode** (`/curl/`): parser argumen cURL sendiri (kutip tunggal/ganda/`$'…'`, `\` lanjutan baris, -X -H -d -F -u -G -I --json …) lalu fetch, axios, Python requests, Go (net/http, multipart) dan PHP, dan susun balik jadi cURL. Permintaan bisa diedit; perintah tidak pernah dijalankan.
- **Parser URL** (`/url-parser/`): pecah jadi protokol, pengguna, host, port, path, query dan fragmen; tabel query bisa diedit (di-encode otomatis) lalu URL disusun ulang.
- **Kalkulator chmod** (`/chmod/`): centang izin ⇄ angka octal ⇄ rwxr-xr-x, setuid/setgid/sticky, preset umum, dan perintah chmod (angka maupun simbolik) siap salin.
- **Kode Status HTTP** (`/http-status/`): referensi 1xx–5xx dua bahasa dengan arti, kapan muncul dan cara menanganinya; dicari dengan angka atau kata.
- **JWT Decoder** (halaman di `/encode-decode/`): kini menampilkan "x menit lagi / yang lalu" untuk exp/nbf/iat, menyorot klaim umum dengan penjelasan, dan memverifikasi tanda tangan HS/RS/PS/ES 256/384/512 dengan secret, PEM kunci publik atau JWK lewat Web Crypto. Diuji di Node dengan token bertanda tangan OpenSSL/Node crypto untuk semua keluarga algoritma.
- **bcrypt** di `/hash/`: buat hash bcrypt (cost 4–14) dan cek password terhadap hash, memakai `bcryptjs` (BSD-3-Clause) di worker yang dimuat hanya saat tab bcrypt dipakai.

## 2026-12-13 — Paket: 8 tool lagi untuk plugin WordPress Pro (batch 11)

- Paket baru (belum terbit di npm): Cek Bunga Pinjaman (`<loan-interest-checker>`), BBM & Pajak Kendaraan (`<vehicle-cost-calculator>`), Bahan Bangunan (`<building-materials-calculator>`), Dana Darurat & Pensiun (`<emergency-fund-planner>`), Pajak UMKM & PPN (`<small-business-tax-calculator>`), Nilai Rapor (`<report-grade-calculator>`), Kalender Libur (`<holiday-calendar>`), Kalender Cetak (`<printable-calendar>`). Total 161 paket; plugin Pro ter-build dengan 153 tool. API headless dicoba di Node (PDF kalender dibaca ulang dengan pypdf), elemen dicek di halaman uji berbahasa Inggris.
- Mode bahasa Inggris: tanggal harga BBM tidak lagi "Desember", satuan bahan bangunan jadi "boxes/bags", dan nama bagian awal Nilai Rapor jadi "Daily/assignments, Mid-term, Final exam".

## 2026-12-13 — Hiburan: kamera, suara & papan

Empat tool baru di kategori Hiburan & Permainan; total sekarang **250 tools**.

- **Photobooth** (`/photobooth/`): kamera depan/belakang dengan hitung mundur dan kilat layar, 1, 3 atau 4 jepretan disusun jadi strip atau kotak 2×2 dengan bingkai berwarna, teks acara, tanggal, stiker gambar sendiri dan filter dari Edit Foto & Preset. Unduh PNG atau PDF cetak 4R/2R (strip sempit dicetak dua kali berdampingan); tanpa kamera bisa dari foto galeri. Mode kios layar penuh kembali ke awal sendiri 15 detik setelah hasil tampil.
- **Pengubah Suara** (`/pengubah-suara/`): rekam atau buka audio/video lalu jadikan robot, chipmunk, raksasa, gema, radio/telepon, gua atau terbalik; dengarkan langsung, simpan WAV/MP3/M4A atau ganti suara video (MP4, gambar disalin). Chipmunk dan raksasa menggeser nada tanpa mengubah durasi (time-stretch + resample dari Ubah Kecepatan); gema dan gua memakai ekor suara. Dicek di Node: nada 440 Hz jadi 770 Hz dan 299 Hz, durasi tetap.
- **Permainan Tradisional & Papan** (`/permainan-papan/`): catur beraturan lengkap (rokade, en passant, promosi, skakmat, pat, remis 50 langkah dan bidak kurang; pembangkit langkah dicocokkan dengan angka perft standar sampai kedalaman 4), dam (wajib makan, makan berantai, raja terbang), congklak beranimasi, ular tangga dengan papan yang bisa diatur atau diacak, dan tic-tac-toe; dua pemain di satu perangkat atau lawan komputer. Papan dan bidak digambar sendiri.
- **Kartu Memori** (`/kartu-memori/`): cocokkan pasangan 4×3 sampai 6×6 dengan 36 ikon bawaan atau foto sendiri (dipangkas persegi di perangkat), satu atau dua pemain, hitung langkah dan waktu, rekor per ukuran tersimpan di perangkat.

## 2026-12-12 — Hiburan & Permainan: kategori baru dan tujuh game kumpul

Kategori baru **Hiburan & Permainan** (`fun`); Panggilan Palsu dan Hitung Weton pindah ke sana. Tujuh tool baru; total sekarang **246 tools**.

- **Jujur atau Tantangan** (`/truth-or-dare/`): kartu pertanyaan dan tantangan untuk keluarga, teman, pasangan, dan kantor (semuanya sopan), giliran pemain dengan nama, lewati, dan kartu buatan sendiri yang tersimpan di perangkat.
- **Tebak Kata di Dahi** (`/tebak-kata/`): HP di dahi, miringkan ke bawah = benar, ke atas = lewati (sensor orientasi; iPhone minta izin; ada tombol sebagai cadangan), timer 60/90 detik, bunyi dan getar, lima kategori kata Indonesia plus daftar kata sendiri, rekap per ronde, layar penuh dan Wake Lock.
- **Pembagi Peran Werewolf / Mafia** (`/bagi-peran/`): atur jumlah pemain dan peran, HP diedarkan dan tiap orang membuka perannya lalu menutupnya, panduan narator per malam, timer diskusi siang, dan pembacaan opsional lewat suara perangkat.
- **Dadu, Koin & Siapa yang Bayar?** (`/dadu/`): 1–6 dadu d4–d20, lempar koin, batu-gunting-kertas lawan HP, jari di layar (yang terpilih ditandai) dan roda nama. Acak dari `crypto.getRandomValues` tanpa bias.
- **Kuis Buatan Sendiri** (`/kuis/`): soal pilihan ganda, benar-salah, atau isian; impor CSV atau Excel, bagikan sebagai file JSON; tampil di layar besar (`Stage`) dengan timer, skor per tim yang diberikan pembawa acara, dan papan peringkat.
- **Kartu Bingo & Pemanggil** (`/bingo/`): kartu bingo angka 1–75 atau kata sendiri, dua kartu per halaman A4 dalam PDF (jsPDF, dimuat saat dipakai), plus pemanggil angka tanpa pengulangan.
- **Sudoku, TTS & Cari Kata** (`/teka-teki/`): sudoku berjawaban tunggal (mudah/sedang/sulit), teka-teki silang dari daftar kata + petunjuk, dan cari kata; PDF berisi soal dan halaman solusi. Semua dibangkitkan di browser.

## 2026-12-12 — Perbaikan kecil: nama file, teks, durasi rekaman layar

- Nama file hasil di halaman Inggris kini berbahasa Inggris (`-images.zip`, `-grayscale.pdf`, `-black-white.pdf`, `-redacted.pdf`, `-music.mp4`, `kept-photos.zip`, `book.pdf`).
- Ubah Nada: nama file `lagu_-2.mp3`, bukan `lagu--2.mp3`.
- Rekam Layar: unduhan .webm di-remux (tanpa encode ulang) sehingga durasinya tersimpan dan bisa digeser di pemutar lain.
- Hasil kompres yang malah lebih besar tidak lagi ditampilkan dengan warna lime; ukuran di Kompres Office memakai satu desimal seperti kartu hasil; "1 page" dan "frames" dalam bahasa Inggris.

## 2026-12-12 — Tool dasar: acak, papan klip, roda putar, Romawi & ukuran, waterpass & desibel

Tiga tool baru, dua tab baru di tool lama, dan delapan halaman varian; total sekarang **237 tools**.

- **Angka & Pilihan Acak** (`/acak/`): angka dalam rentang bebas, banyak sekaligus, tanpa pengulangan (rentang padat dikocok utuh, rentang lebar ditarik sampai unik), pilih atau acak urutan dari daftar, ya/tidak, koin, dan 1–10 dadu. Semua lewat `randomInt` dari `undian/draw.ts` (`crypto.getRandomValues` tanpa bias modulo). Varian `lempar-koin` dan `dadu-online`.
- **Papan Klip** (`/papan-klip/`): teks yang sering diketik, salin sekali ketuk, grup, cari, sematkan, urut menurut seberapa sering dipakai. Isian `{{nama}}` ditanya saat menyalin; `{{tanggal}}`, `{{jam}}`, `{{hari}}` terisi otomatis. Teks yang terlihat seperti kata sandi, PIN, token, atau nomor kartu (cek Luhn) diberi peringatan dan diarahkan ke Brankas. Satu record per teks di `collection('papan-klip')`, jadi ikut sinkron; backup file.
- **Roda Putar & Bagi Kelompok** di `/undian/` (tab baru, varian `roda-putar` dan `bagi-kelompok`): pemenang diundi dulu, lalu roda SVG berputar ke irisan itu (titik henti di dalam irisan juga acak); keluarkan pemenang otomatis, layar penuh, riwayat. Bagi kelompok menurut jumlah kelompok atau orang per kelompok, selisih anggota paling banyak satu. Paket `@chalidade/undian` tetap hanya undian.
- **Angka Romawi & Ukuran Sepatu/Baju** di `/unit-converter/` (tab baru, varian `angka-romawi`, `ukuran-sepatu`, `ukuran-baju`): Romawi ⇄ angka 1–3999, penulisan tidak baku seperti IIII dibaca tapi ditandai dengan bentuk bakunya, tanggal dalam Romawi. Sepatu pria/wanita/anak EU/US/UK/cm atau dari panjang kaki; baju XS–3XL dari lingkar dada dan pinggang dengan padanan EU/US/UK. Catatan bahwa tiap merek berbeda. Paket `@chalidade/unit-converter` tetap hanya satuan.
- **Waterpass & Meter Desibel** (`/waterpass/`, varian `meter-desibel`): gelembung dari `deviceorientation` (beta/gamma) untuk permukaan rebah, mode sisi dari gravitasi `devicemotion` yang dilipat ke ±45° sehingga tidak bergantung tanda sumbu iOS/Android; sudut, persen kemiringan, kunci angka, kalibrasi tersimpan, izin iOS. Meter desibel dari mikrofon mentah dengan filter pembobotan A (IEC 61672: biquad dan `IIRFilterNode` orde satu, dinormalkan 0 dB di 1 kHz), pembobotan waktu Fast pada energi, min/maks/Leq, grafik 60 detik, geser kalibrasi, dan tabel pembanding; ditulis jelas sebagai perkiraan.

## 2026-12-12 — Tool dasar: volume booster, kamera, kaca pembesar, pemutar

Empat tool baru dan dua halaman varian; total sekarang **234 tools**.

- **Volume Booster & Equalizer** (`/volume-booster/`): pratinjau langsung lewat rantai Web Audio (gain, bass shelf, EQ 10 band dengan preset, limiter), ukur loudness BS.1770 (K-weighting, gating) dan tombol target −14/−16/−23 LUFS. Simpan: dirender dengan `OfflineAudioContext`, lalu sampel diganti di hook `process` `convertMedia`; audio ke MP3/AAC/WAV, video disalin ke MP4 dengan suara AAC.
- **Kamera & Cermin** (`/kamera/`, varian `cermin` dan `tes-webcam`): foto dan video, pilih kamera dan resolusi, cermin, grid, timer, burst, filter, galeri dengan unduh atau kirim ke Edit Foto/Potong Media (`deliverIncoming`). `src/lib/camera.ts` baru (buka kamera, daftar kamera, pesan galat).
- **Kaca Pembesar** (`/kaca-pembesar/`): zoom optik dari kemampuan track dulu, sisanya digital; bekukan gambar, lampu, mode kontras tinggi, simpan JPG.
- **Pemutar Musik & Video** (`/pemutar/`): playlist dari file atau folder, subtitle SRT (diubah ke VTT lewat parser `subtitle`) dan VTT, acak/ulang, kecepatan tanpa mengubah nada, ulang A–B, picture-in-picture, Media Session, pintasan keyboard.

## 2026-12-12 — Tool dasar: to-do, penghitung, penggaris, senter

Tiga tool baru dan satu halaman varian; total sekarang **230 tools**.

- **To-Do List & Pengingat** (`/todo/`): tambah cepat dengan bahasa sehari-hari (`besok 09:00 #kerja !!`), tenggat, pengingat (bunyi dan notifikasi selama halaman terbuka), berulang harian/mingguan/bulanan, subtugas, daftar, tag, salin/WhatsApp. Satu record per tugas di `collection('todo')`, ikut sinkron; backup file.
- **Penghitung** (`/penghitung/`, varian `tasbih`): beberapa penghitung bernama, langkah, batas, warna, layar penuh ketuk di mana saja, batalkan, riwayat. Paket `@chalidade/tasbih` tetap tasbih.
- **Penggaris & Busur** (`/penggaris/`): penggaris cm/inci yang dikalibrasi dengan kartu ATM (85,6 mm), busur derajat dengan dua lengan yang bisa digeser, bisa di atas kamera.
- **Senter & Lampu Layar** (`/senter/`): lampu kamera lewat `applyConstraints({ torch })` (modul `src/lib/torch.ts` baru, dipakai juga oleh SOS), lampu layar dengan suhu warna dan kecerahan, lampu baca, strobo dengan peringatan.

## 2026-12-12 — Tool dasar: kalender, jam & alarm, stopwatch, pomodoro

Tiga tool baru, tampilan bulan di Kalender, dan satu halaman varian; total sekarang **227 tools**.

- **Kalender** (`/kalender/`): tampilan bulan jadi bawaan, dengan tanggal Hijriah, pasaran, libur dan cuti bersama, nomor minggu, Senin/Minggu di awal, lompat ke tanggal, acara sendiri (sekali atau tiap tahun) di `collection('kalender')` yang ikut sinkron, impor/ekspor `.ics`, cetak bulan ini. Daftar libur dan long weekend tetap ada di tab lain.
- **Jam, Alarm & Jam Dunia** (`/jam/`): jam digital/analog, detik, 12/24 jam, mode malam redup, layar penuh; alarm dengan hari berulang, bunyi pilihan, tunda 5 menit; jam dunia dari semua zona waktu `Intl`.
- **Stopwatch & Timer** (`/stopwatch/`, varian `timer`): lap dengan tercepat dan terlambat, beberapa timer sekaligus dengan preset, semuanya dihitung dari `Date.now()` agar tetap tepat di tab latar.
- **Timer Pomodoro** (`/pomodoro/`): fokus/istirahat pendek/panjang yang bisa diatur, mulai otomatis, bunyi dan notifikasi, Wake Lock, grafik fokus 7 hari.
- `src/lib/alarm.ts` baru: nada (Web Audio), dering sampai dihentikan dengan getar, notifikasi, Wake Lock, `useNow`, format durasi.

## 2026-12-12 — Panduan: 10 panduan audio, dokumen & foto sosmed (total 73)

- Panduan baru: Perekam Suara (`/guides/voice-recorder/`), Teks ke Suara (`/guides/text-to-speech/`), Kompres Audio (`/guides/compress-audio/`), Scan Dokumen (`/guides/document-scanner/`), OCR Foto ke Teks (`/guides/photo-to-text-ocr/`), Potong Video untuk Status WA (`/guides/split-video-whatsapp-status/`), Kolase Foto (`/guides/photo-collage/`), Foto ke Video (`/guides/photos-to-video/`), Grid & Carousel Instagram (`/guides/split-photo-instagram-grid/`), Watermark Foto Massal (`/guides/bulk-watermark-photos/`). Hasil dicek: WAV 30,3 MB → MP3 1,4 MB (ffprobe), video 1:15 → 3 bagian 25 detik 9,2 MB H.264 720×1280, PDF scan terbaca, hasil watermark tanpa EXIF.
- Watermark Foto Massal: teks bawaan di halaman bahasa Inggris sekarang "© My Shop" (sebelumnya selalu "© Toko Saya").

## 2026-12-11 — Ucapan & hitung mundur: hitung mundur acara, kartu ucapan

Dua tool baru; total sekarang **239 tools**.

- **Hitung Mundur Acara** (`/hitung-mundur/`): hari, jam, menit, dan detik menuju acara. Tambah acara sendiri (nama, tanggal, jam) atau pilih yang siap pakai: Tahun Baru, Awal Ramadan, Idulfitri, Iduladha (kalender Umm al-Qura dari tool Hijriah, bisa beda sehari dengan Kemenag), Natal, 17 Agustus. Acara tersimpan di perangkat, tampilan layar penuh (`Stage`), bagikan lewat link (data acara ada di alamat `?n=…&at=…`, tanpa server) atau unduh gambar PNG. Acara yang sudah lewat dihitung mundur sejak kejadian.
- **Kartu Ucapan & Undangan** (`/kartu-ucapan/`): kartu ulang tahun, nikah, Lebaran, Natal, tahun baru, dan undangan acara dengan bentuk dan huruf digambar sendiri (tanpa aset berhak cipta). Isi nama, pesan, tanggal, jam, tempat, peta (teks/link), dan foto sendiri (bulat); ukuran story 9:16 atau feed 4:5, warna bisa diubah. Unduh PNG atau PDF, plus salin teks siap tempel ke WhatsApp.

## 2026-12-11 — Ucapan & hitung mundur: hitung mundur acara, kartu ucapan

Dua tool baru; total sekarang **226 tools**.

- **Hitung Mundur Acara** (`/hitung-mundur/`): hari, jam, menit, dan detik menuju acara. Tambah acara sendiri (nama, tanggal, jam) atau pilih yang siap pakai: Tahun Baru, Awal Ramadan, Idulfitri, Iduladha (kalender Umm al-Qura dari tool Hijriah, bisa beda sehari dengan Kemenag), Natal, 17 Agustus. Acara tersimpan di perangkat, tampilan layar penuh (`Stage`), bagikan lewat link (data acara ada di alamat `?n=…&at=…`, tanpa server) atau unduh gambar PNG. Acara yang sudah lewat dihitung mundur sejak kejadian.
- **Kartu Ucapan & Undangan** (`/kartu-ucapan/`): kartu ulang tahun, nikah, Lebaran, Natal, tahun baru, dan undangan acara dengan bentuk dan huruf digambar sendiri (tanpa aset berhak cipta). Isi nama, pesan, tanggal, jam, tempat, peta (teks/link), dan foto sendiri (bulat); ukuran story 9:16 atau feed 4:5, warna bisa diubah. Unduh PNG atau PDF, plus salin teks siap tempel ke WhatsApp.

## 2026-12-11 — Panduan: 10 panduan video & audio (total 63)

- Panduan baru: Potong Video & Audio (`/guides/trim-media/`), Subtitle SRT ⇄ VTT (`/guides/subtitle/`), GIF ⇄ MP4 (`/guides/gif-mp4/`), Ambil Frame Video (`/guides/extract-frames/`), Ubah Kecepatan (`/guides/change-speed/`), Ubah Nada Lagu (`/guides/ubah-nada/`), Cari Foto Duplikat (`/guides/duplicate-photos/`), Tambah Musik ke Video (`/guides/add-music/`), Gabung Audio (`/guides/merge-audio/`), Rekam Layar (`/guides/screen-recorder/`). Hasil dicek dengan ffprobe: potongan MP4 tanpa encode ulang, nada −2 semitone jadi G minor dengan tempo tetap (BPM & Key Finder), stream video tidak berubah saat ditambah musik, rekaman layar WebM dan MP4 dengan durasi yang benar.

## 2026-12-11 — Panduan: 10 panduan lagi, pembaca dokumen, gambar & video (total 53)

- Panduan baru: PDF ke DWG (`/guides/pdf-to-dwg/`), PDF ke Markdown (`/guides/pdf-to-markdown/`), Pembaca PDF (`/guides/pdf-reader/`), Pembaca Word (`/guides/word-reader/`), Pembaca Excel (`/guides/excel-reader/`), Pembaca PowerPoint (`/guides/ppt-reader/`), Konversi Video (`/guides/convert-video/`), Crop & Resize Gambar (`/guides/crop-resize-image/`), Konversi Format Gambar (`/guides/convert-image/`), Kompres GIF (`/guides/compress-gif/`). Hasil dicek: skala DXF diukur dengan ezdxf (dinding 9000 mm pada 1:100), MOV→MP4 disalin tanpa encode ulang (ffprobe), HEIC→JPG ukuran piksel sama, GIF 7,8 MB → 634 KB dengan durasi tetap.

## 2026-12-11 — Panduan: 10 panduan konverter PDF (total 43)

- Panduan baru: PDF ke Gambar (`/guides/pdf-to-jpg/`), Ekstrak Gambar dari PDF (`/guides/extract-images-from-pdf/`), PDF ke Excel (`/guides/pdf-to-excel/`), PDF ke PowerPoint (`/guides/pdf-to-powerpoint/`), PowerPoint ke PDF (`/guides/powerpoint-to-pdf/`), Excel ke PDF (`/guides/excel-to-pdf/`), PDF Hemat Tinta (`/guides/pdf-grayscale/`), Kompres Word/PowerPoint/Excel (`/guides/compress-word-powerpoint-excel/`), Markdown ke PDF (`/guides/markdown-to-pdf/`), EPUB & ODT ke PDF (`/guides/epub-to-pdf/`). Hasil tiap tool dicek (dibuka ulang di LibreOffice/pdftotext, total angka dicocokkan).

## 2026-12-11 — Panduan: 10 panduan PDF (total 33)

- Panduan baru: Pisah PDF (`/guides/split-pdf/`), Watermark PDF (`/guides/watermark-pdf/`), Atur Halaman PDF (`/guides/organize-pdf/`), Nomor Halaman PDF (`/guides/page-numbers/`), Edit PDF (`/guides/edit-pdf/`), Isi Formulir PDF (`/guides/fill-pdf/`), Hemat Kertas (`/guides/pdf-n-up/`), PDF ke PDF/A (`/guides/pdf-to-pdfa/`), Buka Kunci PDF (`/guides/unlock-pdf/`), Sensor PDF (`/guides/redact-pdf/`). Screenshot asli dari build lokal dengan file contoh buatan sendiri; hasil tiap tool dicek (isi file keluaran dibaca ulang).
- `QUEUE.md`: tool khas Indonesia akan dapat panduan dua bahasa (keputusan pemilik).

## 2026-12-11 — Panduan: 10 panduan lagi (total 23) dan antrean untuk semua tool

- Panduan baru: PDF ke Word (`/guides/pdf-to-word/`), Hapus Objek (`/guides/remove-object/`), BPM & Key (`/guides/find-bpm-and-key-of-a-song/`), Proteksi PDF (`/guides/password-protect-pdf/`), JPG ke DNG (`/guides/jpg-to-dng/`), Tuner Gitar (`/guides/tune-guitar-online/`), QR Code (`/guides/free-qr-code-that-never-expires/`), Kompres Gambar (`/guides/compress-image/`), JPG ke PDF (`/guides/jpg-to-pdf/`), Word ke PDF (`/guides/word-to-pdf/`). Screenshot asli dari build lokal dengan file contoh buatan sendiri.
- `content/guides/QUEUE.md` sekarang memuat semua 224 tool: 23 sudah ada panduannya, 175 menyusul berurutan, 26 tool khas Indonesia dipisah karena bahasa panduannya belum diputuskan.

## 2026-12-11 — Panduan: 10 panduan baru

Panduan bahasa Inggris di `/guides/` sekarang **13**, masing-masing dengan screenshot asli dari tool dan file contoh buatan sendiri.

- ARW ke JPG (`/guides/arw-to-jpg/`), Hapus Background (`/guides/remove-background/`), Transkrip (`/guides/transcribe-audio-to-text/`), DWG ke PDF (`/guides/dwg-to-pdf/`), Upscale (`/guides/upscale-image/`), Hapus EXIF & GPS (`/guides/remove-exif-gps-from-photos/`), Hapus Noise (`/guides/remove-background-noise/`), Gabung PDF (`/guides/merge-pdf/`), Kompres Video (`/guides/compress-video/`), Tanda Tangan PDF (`/guides/sign-pdf/`). Antrean di `content/guides/QUEUE.md` ikut dicentang; sitemap otomatis dari `scripts/guides.mjs`.

## 2026-12-11 — Sosmed: bio link, engagement rate, kalender konten, giveaway, caption

Lima tool baru dan satu halaman varian; total sekarang **224 tools**.

- **Bio Link** (`/bio-link/`): nama, foto (diperkecil jadi JPEG 160 px), bio, tautan yang bisa diurutkan, sembilan ikon sosial, enam tema. Isi halaman dikompres (deflate-raw, base64url) ke bagian `#` alamat `/l/`, penampil ringan statis (`public/l/index.html`, noindex, tanpa React) yang hanya membuka tautan http(s)/mailto/tel. Unduh satu file HTML berisi data untuk di-host sendiri, QR bila link cukup pendek (tanpa foto), dan link edit yang memuat halaman kembali ke editor.
- **Engagement Rate & Rate Card** (`/engagement-rate/`): ER per pengikut dan per jangkauan, kategori nano–mega dengan ER wajar tiap kelompok, perkiraan tarif endorse per format (feed, reels, story, TikTok) sebagai rentang rupiah atau dolar, rumus dan tanggal cek ditulis di layar.
- **Kalender Konten** (`/kalender-konten/`): rencana posting per bulan, seret kartu antar tanggal, platform, status (ide, produksi, terjadwal, tayang), caption dan hashtag. Disimpan sebagai satu record per rencana di `collection('kalender-konten')`, jadi ikut sinkron antar perangkat; ekspor Excel/PDF dan backup file.
- **Pemilih Pemenang Giveaway** (`/pemilih-pemenang-giveaway/`, varian `undian`): tempel komentar, aturan satu akun satu kesempatan, minimal tag teman, kata kunci, akun dikecualikan; pemenang dan cadangan diundi dengan `crypto.getRandomValues` beranimasi, bukti TXT berisi waktu, aturan, peserta, dan hash SHA-256 daftar peserta.
- **Caption & Hashtag** (`/caption/`): hitung karakter (grafem) terhadap batas IG, TikTok, X, Threads, LinkedIn, YouTube, Facebook dan titik potong "lainnya" (data di `limits.ts`), baris kosong diisi U+2800 agar bertahan di IG, set hashtag tersimpan di perangkat.
- **Tulisan Keren** (`/tulisan-keren/`): 20 gaya huruf Unicode, salin satu ketukan, catatan soal pembaca layar.

## 2026-12-11 — Sosmed: carousel, foto profil, kartu kutipan, thumbnail

Empat tool baru; total sekarang **219 tools**.

- **Carousel Maker** (`/carousel-maker/`): teks jadi slide 1:1 atau 4:5, dipecah per blok (baris kosong = slide baru, baris pertama judul, `-` untuk poin) atau otomatis per kalimat (±200 karakter per slide). Empat templat buatan sendiri (Minimal, Bold, Gelap, Kartu), warna merek, foto profil, nama dan @akun, nomor slide, penanda geser; teks dikecilkan otomatis sampai muat (`src/lib/canvas-text.ts`, baru: bungkus baris dan cari ukuran huruf). Unduh PNG per slide (ZIP) atau PDF untuk LinkedIn.
- **Foto Profil Maker** (`/foto-profil/`): latar dihapus dengan mesin U²-Net-P milik Hapus Background (`remove-background/cutout.ts`, baru, dipakai bersama Thumbnail), latar warna/gradient/pola (tile SVG dari Mesh Gradient), cincin polos atau gradient, bayangan, zoom dan geser posisi wajah langsung di pratinjau, pratinjau bulat 40/96/180 px, PNG 1024 × 1024.
- **Kartu Kutipan** (`/kartu-kutipan/`): story 9:16, feed 4:5, atau 1:1 dengan empat gaya tipografi sendiri (Klasik, Bold, Mono, Pita), latar warna, gradient, atau foto sendiri yang bisa digelapkan, nama penulis dan akun. Tidak ada gaya yang meniru tampilan postingan platform.
- **Thumbnail YouTube Maker** (`/thumbnail-youtube/`): kanvas 1280 × 720 berlapis: latar foto/gradient/warna, foto subjek dengan latar dihapus dan garis tepi putih, teks tebal ber-outline, panah, lingkaran, emoji; ketuk untuk memilih, geser untuk memindah, atur ukuran, putaran, warna, urutan. Pratinjau 246 dan 168 px dengan lencana durasi untuk cek keterbacaan; JPG diturunkan kualitasnya bertahap sampai di bawah 2 MB.

## 2026-12-11 — Sosmed: caption otomatis, video 9:16, hapus jeda

Tiga tool baru; total sekarang **215 tools**.

- **Caption Otomatis ke Video** (`/caption-video/`): suara video ditranskrip dengan mesin `transkrip` (Whisper base, worker yang sama), lalu tiap kata diberi waktu dengan perataan sederhana (bagian segmen sebanding panjang kata). Teks dan waktu tiap segmen bisa dikoreksi; gaya caption: 1–3 kata per layar, kata yang diucapkan disorot, huruf Sans/Rounded/Serif/Mono, ukuran, warna, sorotan, garis tepi, posisi atas/tengah/bawah (bawah di 68% tinggi, di atas area caption aplikasi), huruf besar. Pratinjau langsung di atas video; dibakar ke MP4 lewat `src/lib/video-redraw.ts` (baru: `convertMedia` dengan hook `process`, suara ikut apa adanya atau AAC), juga unduh SRT. Lama proses di HP dan akurasi bahasa Indonesia ditulis di layar.
- **Video ke 9:16** (`/video-vertikal/`): landscape/persegi jadi 9:16, 1:1, atau 4:5 dengan latar blur, warna, atau crop dengan titik fokus dan zoom (memakai `render.ts` dari Ukuran Sosmed per frame). Safe zone Reels, TikTok, dan Shorts digambar di pratinjau (ukuran dan tanggal cek di `zones.ts`). Halaman varian `video-ke-reels` dan `video-ke-tiktok`.
- **Hapus Jeda Diam** (`/hapus-jeda/`): loudness tiap 20 ms dari `audioMono`, ambang awal ditebak dari lantai suara rekaman, durasi minimum dan jeda yang disisakan bisa diatur. Timeline menampilkan jeda yang dibuang (ketuk untuk menyimpan satu jeda). Pemotongan dalam satu konversi: frame video di dalam potongan dibuang, audio dipecah tepat per sampel, timestamp sesudahnya digeser. Video → MP4, audio → M4A; durasi sebelum/sesudah ditampilkan.

## 2026-12-11 — Foto & desain: ukuran sosmed, palet, gradient, before/after, proofing

Lima tool baru; total sekarang **212 tools**.

- **Satu Gambar ke Semua Ukuran Sosmed** (`/ukuran-sosmed/`): satu gambar jadi 14 ukuran (feed IG 1:1 dan 4:5, story/reels, TikTok, status WA, thumbnail dan banner YouTube, sampul dan postingan Facebook, banner dan postingan LinkedIn, header dan gambar X, foto profil bulat). Tiap ukuran bisa dipotong dengan titik fokus yang digeser langsung di pratinjau plus zoom, atau diberi latar blur/warna tanpa memotong; centang yang perlu, unduh satu per satu atau ZIP. Daftar ukuran dan tanggal ceknya di `sizes.ts`; `render.ts` (crop/blur/warna) dipakai ulang oleh tool video berikutnya. Blur dibuat dengan perkecil-perbesar, bukan `ctx.filter`, supaya sama di Safari.
- **Palet Warna dari Foto** (`/palet-warna/`): 5–8 warna dominan lewat k-means di OKLab (k-means++, di Web Worker, foto diperkecil ke 256 px dulu), dengan persentase, HEX/RGB/OKLCH yang bisa disalin, urutkan (terbanyak, terang→gelap, rona), kunci warna lalu acak sisanya. Ekspor CSS variables, Tailwind, JSON, ASE (Adobe Swatch Exchange, ditulis sendiri), dan kartu palet PNG 1080×1350. Tautan ke Color Picker dan Cek Kontras.
- **Mesh Gradient & Pola** (`/mesh-gradient/`): 2–8 titik warna yang bisa digeser, dicampur dengan inverse-distance weighting di OKLab, ketegasan batas dan grain; atau 7 pola SVG (titik, garis miring, kotak, catur, gelombang, zigzag, segitiga). Tombol acak memilih warna yang serasi, ukuran wallpaper HP/desktop/story/1:1/bebas, ekspor PNG, SVG (pola), dan CSS (mesh sebagai pendekatan radial-gradient).
- **Slider Sebelum/Sesudah** (`/sebelum-sesudah/`): dua foto (dipotong ke bentuk foto "sebelum") jadi video MP4 (Mediabunny, 1–4 sapuan) atau GIF loop (gifenc, 540 px, 15 fps) dengan garis geser kiri-kanan atau atas-bawah, kecepatan dan label Before/After yang bisa diubah, plus gambar berdampingan.
- **Galeri Proofing untuk Klien** (`/proofing/`): banyak foto (urut nama file) jadi contact sheet PDF (pdf-lib, A4/F4/Letter, 2–6 kolom) dengan kop studio, logo, nomor dan/atau nama file, dan watermark berulang dari `watermark-foto`; foto diperkecil ke 600–1500 px. Juga ZIP foto proof bernomor plus `daftar-pilihan.txt`/`.csv` untuk dicentang klien.

## 2026-12-10 — Catatan harian: resep dan kebiasaan

Dua tool baru; total sekarang **207 tools**.

- **Buku Resep** (`/buku-resep/`): resep dengan foto; bahan ditempel satu per baris dan dibaca jadi jumlah + satuan (pecahan `1/2`, `1½`, `1 1/2`, desimal koma, rentang `2-3`, satuan menempel seperti `250gr`). Ubah porsi dan semua jumlah dihitung ulang (pecahan dirapikan ke ½ ¼ ⅓, g↔kg dan ml↔l menyesuaikan). Mode masak: satu langkah per layar, layar tetap menyala (Wake Lock), timer dideteksi dari teks langkah ("rebus 10 menit", "20-25 minutes") dengan bunyi dan getar. Daftar belanja dari beberapa resep sekaligus, bahan sama dijumlahkan, bisa dikirim ke WhatsApp. Resep dibagikan sebagai teks, gambar (canvas) atau PDF. Data di IndexedDB, dengan cadangan satu file.
- **Pelacak Kebiasaan & Target Khatam** (`/kebiasaan/`): kebiasaan harian atau mingguan (N kali per minggu) dengan centang, streak, streak terpanjang, persentase 30 hari dan kalender panas 20 minggu; hari lain bisa dicentang belakangan. Pengingat lewat notifikasi bila diizinkan, hanya selama halaman terbuka (situs tidak punya server). Rencana khatam: dari tanggal target dan halaman sekarang jadi halaman per hari dan per salat (604 halaman Mushaf standar), catat bacaan, sisa, dan perkiraan khatam dari rata-rata 7 hari terakhir. Preset Ramadan 1/2/3 kali khatam memakai tanggal Ramadan dari kalender Hijriah.
- **4 tool jadi paket** (elemen + API headless, batch 10, batch terakhir antrean): Baca PDF (`<pdf-reader>`), Baca Word (`<word-reader>`), Baca Excel (`<excel-reader>`) dan Baca PowerPoint (`<ppt-reader>`). Keempatnya satu `Reader` yang membuka semua format; deteksi format dipisah ke `reader/detect.ts` (`detectDocument`, `acceptAll`) untuk API headless, dan CSS lapisan teks PDF ikut masuk Shadow DOM. Perbaikan di situs: Baca Excel dan Excel ke PDF menampilkan `[object Object]` untuk rumus yang disimpan tanpa hasil (file dari skrip seperti openpyxl); sekarang sel itu kosong. Elemen dicek di Chromium dengan file PDF, Word, Excel dan PowerPoint asli sampai tampil. Paket jadi 153, plugin WordPress Pro ter-build dengan 145 tool (ZIP di Gumroad belum di-upload ulang).

## 2026-12-09 — Tes lainnya: membaca, gaya belajar, DASS-21

Tiga tool baru; total sekarang **205 tools**.

- **Tes Kecepatan Membaca** (`/tes-membaca/`): bacaan Indonesia dan Inggris buatan sendiri di tiga tingkat (mudah, sedang, sulit); waktu baca dihitung dari `performance.now()` jadi kata per menit, lalu tiga soal pemahaman memberi kecepatan efektif (WPM × persen benar) dengan penilaian kasar. Waktu yang terlalu singkat ditandai sebagai membaca sekilas. Tanpa jaringan.
- **Tes Gaya Belajar** (`/gaya-belajar/`): kuesioner 15 soal buatan sendiri (bukan VARK) dengan persen visual, auditori, kinestetik dan tips belajar per gaya. Tertulis bahwa gaya belajar bukan ukuran kemampuan dan buktinya terbatas; jawaban tidak disimpan.
- **Tes Stres, Cemas & Depresi** (`/dass-21/`): DASS-21 (Lovibond & Lovibond, 1995), skor dikali dua per skala dengan kategori normal sampai sangat berat. Terjemahan Indonesia disusun sendiri (versi tervalidasi: Damanik, 2006), sumber disebut. Skrining, bukan diagnosis; tidak ada yang disimpan, ada saran ke psikolog dan kontak bantuan (119 ext. 8, 112). Ditandai `webOnly` bersama tes kesehatan lainnya.

## 2026-12-09 — Panduan: kompres PDF tanpa upload

- Panduan baru: [How to Compress a PDF Without Uploading It](https://lab.covatom.com/guides/compress-pdf/), dengan screenshot asli Compress PDF (mode tingkat dan target ukuran).

## 2026-12-08 — Tes ringan: reaksi, daya ingat, pendengaran

Dua tool baru; total sekarang **202 tools**.

- **Tes Waktu Reaksi & Daya Ingat** (`/tes-reaksi/`): waktu reaksi (layar merah → hijau, ketuk; rata-rata 5 percobaan dalam ms, terlalu cepat diulang, median dan penilaian), ingatan angka (digit span), ingatan urutan kotak 3×3, dan ingatan visual 4×4. Waktu dibaca dari `performance.now()`; rekor di perangkat; hasil disimpan atau dibagikan sebagai gambar (canvas, tanpa jaringan). Tertulis bahwa layar dan perangkat memengaruhi hasil.
- **Tes Pendengaran & Cek Headset** (`/tes-pendengaran/`): nada murni 125 Hz–16 kHz per telinga (Web Audio, `StereoPannerNode`) naik 4 dB tiap 0,65 detik dari sangat pelan sampai batas aman −14 dBFS; ketuk atau Spasi saat terdengar, grafik kiri/kanan sederhana dan catatan beda antartelinga. Ada peringatan volume, langkah atur volume dengan nada 1 kHz, dan cek kiri/kanan headset. Bukan audiometri. Ditandai `webOnly` bersama Tes Buta Warna (aturan fitur medis Play Store).
- **8 tool jadi paket** (elemen + API headless, batch 9): Hapus Metadata PDF & Office (`<strip-metadata>`), Edit Video Ringan (`<video-editor>`), Ubah Nada Lagu (`<pitch-shifter>`), Tes Mengetik (`<typing-test>`), Ganti Nama Banyak File (`<batch-rename>`), Cari Foto Duplikat (`<duplicate-photo-finder>`), Papan Skor (`<game-scoreboard>`) dan Teleprompter (`<web-teleprompter>`). Logika Papan Skor dan Teleprompter dipisah dari komponen (`board.ts`, `prompter.ts`), hash foto duplikat ke `hash-image.ts`; worker foto duplikat dan deteksi kunci lagu di-inline supaya jalan dari CDN. Papan Skor, Teleprompter dan Tes Mengetik punya atribut `persist="false"`; pintasan Teleprompter di situs orang hanya aktif saat fokus di dalam elemen; nama tim bawaan dan bahasa kata Tes Mengetik ikut bahasa halaman. Perbaikan di situs: Hapus Metadata gagal membaca PDF tanpa kamus Info (termasuk PDF yang baru dibersihkan). API headless diuji di Node, elemen dicek di Chromium (foto duplikat dan dokumen Word dicoba sampai hasil). Paket jadi 149, plugin WordPress Pro ter-build dengan 141 tool (ZIP di Gumroad belum di-upload ulang).

## 2026-12-07 — Panduan: PNG/JPG ke SVG

- Panduan baru: [How to Convert a PNG or JPG Logo to SVG for Free](https://lab.covatom.com/guides/png-to-svg/), dengan screenshot asli Image to SVG (mode warna dan hitam-putih).

## 2026-12-07 — Tool yang kelewat dari roadmap

Delapan tool baru; total sekarang **199 tools**.

- **Cetak KTP Ukuran Asli** (`/cetak-ktp/`): foto KTP depan dan belakang (atau SIM, NPWP, BPJS) diluruskan dengan homografi Scan Dokumen, lalu disusun di A4 seukuran kartu asli 85,6 × 53,98 mm seperti fotokopi. Berwarna atau hitam-putih, 1–4 salinan per lembar, watermark "Hanya untuk …" dari Watermark KTP (`drawIdWatermark`), PDF lewat pdf-lib, dengan pengingat cetak skala 100%. Penyunting sudut Scan Dokumen dipindah ke `scan/CornerEditor.tsx` supaya dipakai bersama.
- **Stiker WhatsApp** (`/stiker-wa/`): foto jadi stiker 512×512 WebP di bawah 100 KB (kualitas diturunkan bertahap), latar dihapus dengan mesin U²-Net-P milik Hapus Background, garis tepi putih, bayangan, teks atas/bawah; banyak foto jadi ZIP plus `tray.png` 96×96. Cara memasukkannya ke WhatsApp ditulis apa adanya (Web/Desktop: Buat stiker; HP: lewat aplikasi pembuat paket).
- **Edit Foto & Preset** (`/edit-foto/`): eksposur, kecerahan, kontras, highlight/bayangan, saturasi, vibrance, kehangatan, tint, pudar, ketajaman, grain, vinyet, putar/balik, tahan untuk bandingkan. 21 preset dengan nama sendiri dan kekuatan 0–100%, simpan/ekspor/impor preset sendiri (JSON di perangkat), buka LUT 3D `.cube`, terapkan ke banyak foto (ZIP). Hitungan piksel sendiri (`adjust.ts`), jadi hasilnya sama di semua browser.
- **Tulis Teks di Foto & Meme** (`/teks-foto/`): beberapa kotak teks yang bisa digeser langsung di foto, huruf Sans/Serif/Meme/Mono, ukuran, lebar baris, garis tepi, bayangan, kotak latar, huruf besar, rata; templat meme atas/bawah. Hanya foto milik pengguna, tanpa gambar meme bawaan. Simpan JPG atau PNG di resolusi asli.
- **Invoice** (`/invoice/`, halaman baru dari Kwitansi & Invoice): logo usaha, jatuh tempo, uang muka dan sisa tagihan, cara bayar (rekening) dan gambar QRIS, mata uang selain rupiah (angka bulat, terbilang + kode mata uang), dan "Dokumen baru" menaikkan nomor (INV-2026-007 → 008). `DocData` paket `@chalidade/kwitansi` mendapat field opsional yang sama.
- **Daftar Hadir & Jadwal Piket** (`/daftar-hadir/`): tempel nama atau buka CSV; daftar hadir dengan kolom tanda tangan (plus kolom tambahan dan baris kosong) atau kolom tanggal (lewati akhir pekan), jadwal piket Senin–Jumat/Sabtu/setiap hari dibagi rata urut atau acak. Judul, keterangan, logo, penanda tangan, kertas A4/F4/Letter; unduh PDF (pdf-lib) atau Excel (exceljs).
- **Latihan Tes Kraepelin / Pauli** (`/kraepelin/`): mode Kraepelin (bawah → atas) dan Pauli (atas → bawah), 10–50 kolom, 10–30 detik per kolom, papan angka besar dan keyboard. Hasil: grafik jawaban dan salah per kolom, kecepatan, ketelitian, keajegan, ketahanan (kemiringan garis) dengan penjelasan; riwayat di perangkat. Bukan skor resmi.
- **Latihan Soal Psikotes** (`/latihan-psikotes/`): deret angka dan huruf, sinonim, antonim, analogi, silogisme, hitung cepat, dan pola gambar prosedural; soal dibangkitkan atau dari bank kata buatan sendiri (`bank.ts`, ID/EN), diacak tiap sesi, timer per subtes, pembahasan tiap jawaban. Bukan skor IQ.
- **Tes Kepribadian Big Five** (`/big-five/`): 50 butir IPIP Big-Five Factor Markers (Goldberg, 1992; domain publik, sumber disebut) dengan terjemahan Indonesia sendiri, skala 1–5, skor 10–50 per dimensi dengan penjelasan rendah/sedang/tinggi. Tertulis jelas: untuk mengenal diri, bukan diagnosis atau alat seleksi; tanpa nama tipe MBTI.
- **6 tool jadi paket** (elemen + API headless, batch 8): EPUB ke PDF (`<epub-to-pdf>`), Enkripsi File (`<encrypt-file>`), Brankas Dokumen (`<file-vault>`), Cek Perangkat (`<device-test>`), RAW ke JPG (`<raw-to-jpg>`) dan Gambar ke DNG (`<image-to-dng>`). Worker DNG di-inline supaya jalan dari CDN; worker LibRaw dimuat relatif terhadap paket (`base: './'`), jadi decode penuh jalan kalau `dist/` disajikan dari situs sendiri (plugin WordPress), dan dari CDN jatuh ke pratinjau JPG bawaan file RAW. Perbaikan di situs: Brankas tampil kosong untuk pengunjung yang belum punya brankas (IndexedDB menjawab `undefined`, dikira masih memuat). Enkripsi, brankas, cadangan dan DNG diuji di Node; EPUB, Gambar ke DNG dan decode LibRaw dicek di Chromium. LibRaw (LGPL-2.1), libheif (LGPL-3.0), JSZip, DOMPurify, html2canvas-pro dan jsPDF dicatat di `THIRD-PARTY-NOTICES.md`. Paket jadi 141, plugin WordPress Pro ter-build dengan 133 tool (ZIP di Gumroad belum di-upload ulang).

## 2026-12-07 — Kalender Siap Cetak

Satu tool baru; total sekarang **200 tools**.

- **Kalender Siap Cetak** (`/kalender-cetak/`, melengkapi Kalender & Libur Nasional di `/kalender/`): kalender setahun (1 halaman) atau per bulan (12 halaman), A4/A3, potret/lanskap, awal pekan Minggu/Senin, libur nasional dan cuti bersama, tanggal Hijriah dan pasaran Jawa per hari, logo atau foto sendiri di kepala halaman; PDF vektor. Memakai data libur 2027 di `holidays.json` (sama dengan Kalkulator Tanggal).

## 2026-12-06 — Musim libur & Ramadan, halaman pencarian baru

- **Kalender & Libur Nasional** (`/kalender/`): kalender setahun dengan libur nasional dan cuti bersama dari SKB 3 Menteri (2025–2027), daftar libur, long weekend, dan hari kejepit (cuti 1 hari → libur panjang). Cuti bersama bisa dimatikan; cetak/simpan PDF A4 (lanskap untuk setahun) lewat `printElement` di `src/lib/print.ts`, yang mencetak satu bagian halaman saja, hitam di atas putih.
- **Jadwal Imsakiyah Ramadan 1448 H** (`/imsakiyah/`): imsak sampai isya 30 hari per kota (mesin `jadwal-sholat`, metode Kemenag), versi pemerintah (30 hari, perkiraan MABIMS) atau Muhammadiyah (29 hari), 1 Ramadan bisa digeser setelah sidang isbat, judul masjid/usaha opsional, cetak A4, dan unduh gambar PNG untuk WhatsApp/IG. Data awal Ramadan di `imsakiyah/ramadan.ts`.
- **Halaman pencarian baru**: `kalender-2027`, `libur-nasional-2027`, `cuti-bersama-2027`, `long-weekend-2027` (FAQ di halaman statis berisi daftar tanggal lengkap, jadi terbaca Google tanpa JavaScript), `imsakiyah-<kota>` untuk 48 kota, Kompres Foto 20 KB / 300 KB / 1 MB, Kompres PDF 2 MB, dan Ganti Background Foto Jadi Putih. Judul halaman musiman di `seo-content.ts`.
- **7 tool video dan media jadi paket** (elemen + API headless, batch 7): Ubah Format Video (`<convert-video>`), Kompres GIF (`<compress-gif>`), Tambah Musik ke Video (`<add-music-to-video>`), Foto ke Video (`<photo-slideshow>`), Scan Dokumen (`<document-scanner>`), Mockup Screenshot (`<screenshot-mockup>`) dan Kompres Word/PowerPoint/Excel (`<compress-office>`). API murninya diuji di Node (deteksi sudut kertas, timeline slideshow, kompres DOCX), elemen dicek di Chromium dengan `lang="en"`. Teks ke Suara tidak dikemas: eSpeak NG berlisensi GPL-3.0, tidak cocok dengan plugin WordPress (GPL-2.0-or-later). Mediabunny, gifenc, JSZip, UPNG.js dan pdf-lib dicatat di `THIRD-PARTY-NOTICES.md`. Paket jadi 135, plugin WordPress Pro ter-build dengan 127 tool (ZIP di Gumroad belum di-upload ulang).
- **SVG ke PNG** (`/svg-to-png/`, bagian dari Ubah Format Gambar): pilihan **Ukuran SVG** 1×/2×/4×/8× — SVG digambar ulang tajam di ukuran itu (maks 8192 px), jadi ikon 24×24 tidak lagi keluar sekecil itu; halaman SVG ke PNG mulai di 4×. Ubah Format Gambar kini juga muncul saat orang mencari "svg".
- `homepage` 120 paket npm menunjuk ke alamat tool (`/<slug>/`), bukan `/#/<slug>`, supaya backlink dari npm sampai ke halaman tool.

## 2026-12-05 — Paket PDF

- **8 tool PDF jadi paket** (elemen + API headless): Edit PDF (`<edit-pdf>`), Isi Formulir PDF (`<fill-pdf>`), N-up & Booklet (`<pdf-n-up>`), PDF ke PDF/A (`<pdf-to-pdfa>`), PDF Hitam Putih (`<pdf-grayscale>`), Sensor PDF (`<redact-pdf>`), Ambil Gambar dari PDF (`<pdf-extract-images>`) dan Markdown ke PDF (`<markdown-to-pdf>`). Semua API diuji di Node dan Chromium (hasilnya dicek dengan poppler: teks yang disensor benar-benar hilang, metadata PDF/A ada). pdf-lib, PDF.js, qpdf, JSZip, marked, DOMPurify, docx, html2canvas-pro dan jsPDF dicatat di `THIRD-PARTY-NOTICES.md`. Paket jadi 120, plugin WordPress Pro ter-build dengan 112 tool (ZIP di Gumroad belum di-upload ulang).
- **8 tool foto jadi paket** (elemen + API headless, batch 6): Watermark Foto Massal (`<photo-watermark>`), Watermark KTP (`<id-watermark>`), Sensor Foto (`<censor-photo>`), Tanda Tangan ke PNG (`<signature-png>`), Kolase Foto (`<photo-collage>`), Grid Instagram (`<instagram-grid>`), Twibbon (`<twibbon-maker>`) dan Potong Video Status WA (`<whatsapp-status-splitter>`). Worker Watermark Foto di-inline supaya jalan dari CDN; gambar watermark KTP kini fungsi `drawIdWatermark` di `tile.ts` (situs ikut memakainya). Semua API diuji di Node dan Chromium. JSZip dan Mediabunny dicatat di `THIRD-PARTY-NOTICES.md`. Paket jadi 128, plugin WordPress Pro ter-build dengan 120 tool (ZIP di Gumroad belum di-upload ulang).
- **Twibbon**: teks bingkai 17 Agustus berbahasa Inggris kini "HAPPY 82ND", bukan "82TH" (juga di situs).
- **Edit PDF**: id gambar/objek tidak lagi memakai `crypto.randomUUID`, yang tidak ada di halaman HTTP biasa, jadi elemen tetap jalan di situs tanpa HTTPS (juga di situs).
- **Markdown ke PDF**: contoh di kotak teks kosong ("# Judul") kini ikut bahasa.
- **Favicon di Google**: ada `/favicon.ico` (16/32/48 px) dan favicon 96 px, karena Google hanya memakai favicon kelipatan 48 px dan sebelumnya menampilkan ikon globe untuk lab.covatom.com. Gambar pratinjau tautan (`og.png`) dirender ulang dalam bahasa Inggris dengan alamat baru.

## 2026-12-04 — Papan Tugas & sinkron antar perangkat

Satu tool baru; total sekarang **189 tools**.

- **Papan Tugas (Kanban)** (`/papan-tugas/`): papan ala Jira/Trello. Kolom bisa ditambah, diganti nama, digeser, diberi batas WIP, dan ditandai "selesai"; kartu bernomor otomatis per papan (`TO-12`) dengan jenis Tugas/Bug/Cerita, prioritas, label berwarna, penanggung jawab, tenggat (merah kalau lewat), deskripsi, dan checklist. Seret kartu antar kolom dengan mouse atau sentuh (tekan-tahan di HP), banyak papan, cari dan filter (orang, label, prioritas, lewat tenggat), ekspor Excel, cadangan/pulihkan JSON. Sprint dan burndown belum.
- **Sinkron antar perangkat** (`src/lib/sync/`, relay `workers/sync/`): data tetap disimpan dulu di perangkat (offline-first), lalu dienkripsi end-to-end (AES-GCM, kunci hanya di link/QR pasangan) dan dikirim lewat Cloudflare Worker + Durable Object yang hanya menyimpan ciphertext. Gabung per record, versi terbaru menang; hapus ikut tersinkron; perangkat lain dapat kabar lewat WebSocket. Satu pasangan berlaku untuk semua tool yang mendukung sinkron, siap dipakai Catatan Keuangan, Utang Piutang, dan Kas berikutnya. Aktif setelah Worker di-deploy dan `SYNC_URL` diisi.

## 2026-12-04 — Paket bisnis dan dokumen

- **8 tool bisnis dan dokumen jadi paket** (elemen + API headless): Harga Jual & HPP (`<selling-price-calculator>`), BMI (`<bmi-calculator>`), Label Pengiriman (`<shipping-label>`), Generator Surat (`<letter-generator>`), Pembuat CV (`<cv-builder>`), Gabung & Pisah Excel (`<merge-excel>`), Excel ⇄ CSV ⇄ JSON (`<convert-excel>`) dan ZIP (`<zip-archiver>`). Logikanya sudah di file `.ts` sendiri; pdf-lib, docx, ExcelJS dan JSZip (MIT) dicatat di `THIRD-PARTY-NOTICES.md`. API ZIP hanya membuat ZIP (membuka ZIP ada di elemen, karena hasilnya objek JSZip). Paket jadi 112, plugin WordPress Pro ter-build dengan 104 tool (ZIP di Gumroad belum di-upload ulang).
- **Harga Jual**: pilihan satuan % / Rp di biaya potongan tidak lagi memakan seluruh lebar sehingga kotak angkanya tinggal 26 px (juga di situs).

## 2026-12-04 — Panduan (guides) untuk SEO internasional

- Bagian baru **/guides/**: artikel how-to English, satu per tool, halaman statis (cepat, terbaca crawler) dengan data Article + Breadcrumb untuk Google, masuk sitemap; dibuat `scripts/guides.mjs` dari `content/guides/<slug>/index.md` + screenshot asli tool.
- Artikel pertama: [How to Remove Vocals From a Song for Free](https://lab.covatom.com/guides/remove-vocals-from-song/).
- Antrean topik di `content/guides/QUEUE.md`, cara kerja rutin Sen/Rab/Jum di `content/guides/ROUTINE.md`; link "Guides" di footer.
- Tampilan /guides/ disamakan dengan tema situs: font Geist, warna dan aksen lime yang sama, logo dan header seperti app, tombol tema terang/gelap (mengikuti pilihan di app), langkah bernomor, kartu CTA, gambar dengan caption, kartu artikel di halaman daftar.

## 2026-12-04 — Pindah ke lab.covatom.com, English jadi bahasa utama

- **Alamat baru: https://lab.covatom.com/.** Domain .id dianggap Google untuk Indonesia saja; pindah ke .com supaya bisa bersaing di pencarian luar negeri.
- **English di root, Indonesia di `/id/`** (`/pas-foto/` English, `/id/pas-foto/` Indonesia); hreflang x-default sekarang English. `langPath` di `seo.ts` satu-satunya tempat pemetaan bahasa → awalan alamat.
- **toowl.my.id tetap jalan sebagai penerus** (`scripts/legacy.mjs`, repo chalidade/toowl-legacy): tiap halaman lama diteruskan ke halaman yang sama (`/x/` → `/id/x/`, `/en/x/` → `/x/`) dengan canonical + redirect, service worker lama dibersihkan.
- **Data pengunjung ikut pindah**: kunjungan pertama dari domain lama membawa localStorage (catatan, kas, pengaturan, kunci lisensi…) lewat fragment alamat (`src/lib/migrate.ts`); Brankas (IndexedDB) dipindah dengan satu klik dari bar `MigrateBar`. Diuji end-to-end di Chromium (Playwright) dengan data dan Brankas palsu.
- **Saran bahasa**: pembaca berbahasa Indonesia di halaman English melihat bar kecil "Buka versi Indonesia" (`LangSuggest`), tidak dipindah otomatis.
- Semua link toowl.my.id di app, plugin WordPress, extension Chrome, app Android (TWA), README paket dan Apify diganti ke alamat baru.

## 2026-12-04 — Kalkulator sehari-hari & catatan keuangan

Sembilan tool baru (batch Hari 45 dan sebagian 45i); total sekarang **188 tools**. Tarif dan koefisien tiap kalkulator ada di satu file data dengan sumber dan tanggalnya.

- **Kalkulator Pinjaman & Bunga Asli** (`/bunga-pinjaman/`): bunga flat/efektif per bulan atau tahun dan biaya dipotong di depan → bunga efektif (IRR dari uang yang diterima), APR dan majemuk; mode pinjol harian sekali bayar; tabel sisa utang sebenarnya; bandingkan dua tawaran; peringatan batas OJK 0,1%/hari konsumtif dan 0,067%/hari produktif (SEOJK 19/2023, berlaku 2026).
- **Kalkulator BBM & Pajak Kendaraan** (`/bbm-kendaraan/`): harga BBM Pertamina per 1 Des 2026 (bisa diubah), jarak, konsumsi, pulang-pergi, tol, dibagi beberapa orang; pajak STNK dari NJKB × bobot × tarif progresif (preset DKI 2–6% dan batas UU HKPD 1,2% + opsen 66%), SWDKLLJ, STNK/TNKB 5 tahunan (PP 76/2020).
- **Kalkulator Bahan Bangunan** (`/bahan-bangunan/`): keramik per dus, cat per lapis (opsional plafon), bata merah ½ bata atau hebel, plester dan acian; koefisien AHSP (Permen PUPR 8/2023), cadangan dan ukuran sak semen bisa diatur.
- **Dana Darurat & Pensiun** (`/dana-darurat/`): target 3–12× pengeluaran sesuai status dan bulan tercapai; dana pensiun dengan inflasi sebelum dan selama pensiun, setoran bulanan dari rumus Kalkulator Tabungan (`savings.ts`).
- **Kalkulator PPN & Pajak UMKM** (`/pajak-umkm/`): tambah/pisahkan PPN (12% × DPP 11/12 = 11%, barang mewah 12%, atau tarif lain); PPh final 0,5% per bulan (PP 55/2022 jo. PP 20/2026) dengan omzet bebas Rp500 juta untuk orang pribadi, peringatan di atas Rp4,8 miliar, rekap salin/CSV.
- **Nilai Rapor & Rata-rata** (`/nilai-rapor/`): komponen dan bobot bebas, nilai UAS minimal untuk KKM/target, tabel rapor semester 1–5/1–6 untuk SNBP dengan tren.
- **Catatan Keuangan** (`/catatan-keuangan/`): pemasukan/pengeluaran, kategori dan dompet bisa diubah, budget per kategori dengan peringatan, grafik per kategori dan 6 bulan, cari dan filter, ekspor Excel dan cetak/PDF. **Foto nota**: deteksi tepi Scan Dokumen → OCR `ind+eng` → tebakan toko, tanggal, total, dan item, selalu bisa dikoreksi; foto disimpan bersama transaksi. Parser diuji dengan teks struk minimarket dan SPBU; akurasi dengan foto struk asli belum diukur.
- **Catatan Utang Piutang** (`/utang-piutang/`): per orang (dia berutang / saya berutang), pinjam lagi dan cicilan, sisa dan jatuh tempo, templat pesan WA yang sopan, foto bukti, ekspor Excel.
- **Kas RT, Kas Kelas & Arisan** (`/kas/`): iuran per bulan/minggu dengan centang, kas masuk/keluar, saldo, laporan teks/gambar/PDF untuk grup WA, Excel; mode arisan memakai undian adil dari Undian (`draw.ts`) dengan riwayat putaran.
- **Perbaikan OCR**: tesseract.js 7 memberi nama bahasa dari isi datanya saat inisialisasi (`l.data` seharusnya `l.code`), jadi OCR — Foto ke Teks macet di "Menyiapkan mesin OCR…". `ocr/engine.ts` sekarang mengambil skrip worker sekali dan menambalnya sebelum dijalankan; tool OCR dan foto nota kembali jalan.
- Bersama: `src/components/tool/Form.tsx` (field angka, kartu hasil), `src/lib/ledger.ts` + `BackupBar` (cadangan/pulihkan satu file JSON termasuk foto, pengingat cadangan 14 hari, ekspor Excel, cetak).

## 2026-12-04 — Musik: DJ, alat musik, vokal & visual

Tiga belas tool musik baru (batch Hari 45k–45m); total sekarang **179 tools**. Semua suara disintesis sendiri atau dari file/rekaman pengguna, tanpa sampel atau lagu berhak cipta.

- **DJ Mixer** (`/dj-mixer/`): dua deck dengan jam sendiri (posisi tepat sampel), waveform dan grid ketukan (BPM dari worker BPM & Kunci, fase dari sisir onset), tempo ±8/16/50% dengan kunci nada (render ulang WSOLA di latar), SYNC tempo+fase, loop ½–8 ketukan, 4 hot cue, EQ 3 band, filter LP/HP, crossfader equal-power, send echo/flanger/reverb, rekam mix.
- **Beat Maker / Launchpad** (`/beat-maker/`): 16 pad loop/one-shot, loop menyala di awal birama, rekam pola ke 1/16 terdekat, swing, sampel sendiri di IndexedDB, proyek tersimpan.
- **Karaoke** (`/karaoke/`): hapus vokal opsional lewat worker SCNet Penghapus Vokal, ubah nada (PitchShifter Ubah Nada), lirik `.lrc` berjalan atau tandai waktu dengan ketukan, rekam suara dengan kompensasi latensi, campuran offline + reverb ke MP3/WAV.
- **Angklung Online** (`/angklung/`) dan **Gamelan Online** (`/gamelan/`): sintesis modal (`src/lib/modal.ts`); angklung bergetar selama ditahan, mode kelas satu HP satu nada (bisa digoyang), layar dirigen dari not angka; gamelan saron/bonang/gong/kempul/kendang laras slendro & pelog (cent perkiraan, sumber disebut) dengan pemutar balungan.
- **Kalimba Online** (`/kalimba/`): 17 bilah bernot angka, glissando, setel ulang per bilah, lagu latihan domain publik yang dipandu.
- **Biola, Suling & Ukulele** (`/biola/`): papan jari biola dengan penjarian posisi pertama, suling diatonis, ukulele memakai senar Karplus–Strong Gitar.
- **Latihan Vokal** (`/latihan-vokal/`): grafik nada (detektor McLeod Stem Gitar) vs target tangga nada/interval/melodi, skor dalam sen, tes jangkauan suara.
- **Not Angka ⇄ Not Balok** (`/not-angka/`): parser not angka bersama (`src/lib/not-angka.ts`), not balok SVG sendiri dengan angka di atasnya, putar, transpos, cetak/PDF; nama nada → not angka.
- **Visualizer Audio ke Video** (`/audio-visualizer/`): batang/gelombang/lingkaran + cover → MP4 lewat Mediabunny.
- **Loop Station** (`/loop-station/`): 4 track dipotong dari tangkapan mikrofon bertanda waktu sehingga tiap take tepat satu putaran; bebas atau birama dengan hitungan masuk, overdub, undo, mute, ekspor.
- **Soundboard** (`/soundboard/`): tombol dari rekaman/file plus bunyi sintesis bawaan, mode sekali/tahan/loop, pintasan keyboard.
- **Spektrum & Generator Nada** (`/spektrum/`): spektrum log + spektrogram dari mikrofon/file, nada dominan; generator nada, sapuan, white/pink noise, tes kiri/kanan dan fase.
- Bersama: `MixRecorder` (rekam output instrumen ke WAV/MP3 lewat `src/lib/audio-tap.ts`), `src/lib/mic.ts`, `CipherNote`.

## 2026-12-03 — Paket keuangan

- **8 tool keuangan jadi paket** (elemen + API headless): Tabungan (`<savings-calculator>`), Patungan (`<bill-splitter>`), Undian (`<name-draw>`), IPK (`<gpa-calculator>`), Kalkulator Waris (`<inheritance-calculator>`), Token Listrik (`<pln-token-calculator>`), THR & Lembur (`<thr-overtime-calculator>`) dan Pesangon (`<severance-calculator>`). Logikanya sudah di file `.ts` sendiri, jadi tidak ada yang dipindah. Paket jadi 104, plugin WordPress Pro ter-build dengan 96 tool (ZIP di Gumroad belum di-upload ulang).

## 2026-12-02 — Paket developer

- **8 tool developer jadi paket** (elemen + API headless): YAML ↔ JSON, SQL Formatter, Regex (`<regex-tester>`, worker di-inline), Minify (`<code-minifier>`, empat worker di-inline), Timestamp (`<unix-timestamp>`), Kontras Warna (`<contrast-checker>`), Cek NIK (`<nik-checker>`) dan Weton (`<weton-calculator>`). Logika yang masih di komponen dipindah ke file `.ts` di folder tool-nya (`convert.ts`, `format.ts`, `match.ts`, `time.ts`, `contrast.ts`), dipakai situs dan paket bersama. Paket jadi 96, plugin WordPress Pro ter-build dengan 88 tool (ZIP di Gumroad belum di-upload ulang).

## 2026-12-01 — Pilihan: latihan, file, layar penuh

Lima tool baru; total sekarang **166 tools**.

- **Tes Mengetik** (`/tes-mengetik/`): tes 15, 30, atau 60 detik dengan kata umum bahasa Indonesia atau Inggris (daftar kata di satu file data). Hasil kata per menit, akurasi, dan angka mentah; kata yang salah disorot saat mengetik. Riwayat dan rekor per durasi/bahasa tersimpan di perangkat. Waktu dibaca dari `performance.now()`, bukan dihitung per interval, jadi tab yang diperlambat tidak memperpanjang tes.
- **Ganti Nama Banyak File** (`/batch-rename/`): pola nama dengan `{n}` nomor urut (mulai, loncat, jumlah digit), `{name}`, `{date}`/`{time}` dari tanggal file, dan `{photo}` dari tanggal foto EXIF (pembaca EXIF dari Hapus Metadata Foto; tanggal file kalau tidak ada). Pratinjau nama baru, nama kembar diberi " (2)", hasil diunduh sebagai ZIP lewat tool ZIP.
- **Cari Foto Duplikat** (`/duplicate-photos/`): tiap foto dikecilkan ke 9×8 abu-abu lalu di-hash dengan dHash di Web Worker; foto yang selisih bit-nya kecil dikelompokkan (tiga tingkat: persis sama, mirip, agak mirip). Salinan terbaik (piksel terbanyak) disimpan otomatis, pengguna bisa mengubah pilihan, lalu yang disimpan diunduh sebagai ZIP. Tool tidak bisa menghapus file di perangkat.
- **Papan Skor** (`/papan-skor/`): dua sampai enam tim dengan nama dan warna, ketuk kartu untuk +1 dan geser ke bawah untuk −1 (ada tombol ± juga), hitungan set/babak, stopwatch atau hitung mundur 1–45 menit. Layar penuh lewat `Stage` dengan Wake Lock; skor, waktu, dan tim tersimpan di perangkat.
- **Teleprompter** (`/teleprompter/`): naskah bergulir dengan kecepatan, ukuran huruf, dan margin yang bisa diatur, mode cermin, hitung mundur 3-2-1, dan kontrol keyboard (spasi, ↑↓, R) atau ketuk layar untuk jeda. Gulir mengikuti waktu frame sehingga kecepatan sama di layar 60 dan 120 Hz. Layar penuh lewat `Stage` dengan Wake Lock; naskah tersimpan di perangkat.

## 2026-12-01 — toowl tayang di App Store

- **8 tool baru jadi paket** (elemen + API headless): KPR (`<mortgage-calculator>`), CSV ↔ JSON, JSON ↔ XML, Cron (`<cron-explainer>`), Lorem Ipsum, Ubah Huruf (`<text-case>`), Barcode (`<barcode-generator>`) dan Hash (`<hash-generator>`, worker di-inline). Paket jadi 88, plugin WordPress Pro ter-build dengan 80 tool (ZIP di Gumroad masih 72 sampai di-upload ulang). Sisa tool situs diantrekan per batch di `packages/_queue/README.md`, dengan alatnya: `scripts/package-batch.mjs` (kerangka, tipe, check), `readme.py` dan `check-elements.cjs`.
- **Plugin WordPress gratis 1.0.1**: 4 tool populer jadi gratis (kompres gambar, crop dan resize, gambar ke PDF, link WhatsApp), total 14. ZIP gratis 1,0 MB. Di Pro keempatnya juga selalu jalan tanpa lisensi. Halaman jualan ikut diperbarui.
- **Plugin WordPress gratis tayang di WordPress.org** (https://wordpress.org/plugins/toowl/). Halaman jualan `/wordpress/` dirombak: hero dengan dua tombol (Pro di Gumroad, plugin gratis di WordPress.org), demo langsung (embed situs ini di iframe, empat tool), tiga langkah pasang, 72 tool per kelompok, tabel gratis vs Pro, kartu harga, FAQ, dan versi Indonesia yang sama lengkapnya (`#id`). Geist disalin ke `public/wordpress/` supaya halaman statis ini tidak memuat font dari luar.
- **App iOS 1.0 lolos review** dan sudah tayang di App Store. Bundle iOS sekarang punya `en.lproj` dan `id.lproj` (`InfoPlist.strings`), supaya App Store mencantumkan bahasa Inggris dan Indonesia, tidak hanya Indonesia. Perubahan ini ikut di 1.1.

## 2026-11-30 — Video & nada

Dua tool baru; total sekarang **161 tools**.

- **Edit Video Ringan** (`/edit-video/`): putar 90°/180°/270°, crop bagian tengah ke rasio 1:1, 16:9, 9:16, 4:3, atau 4:5, hapus suara, dan gabung beberapa klip berurutan jadi satu MP4. Frame dibaca Mediabunny (`CanvasSink`), digambar ke satu canvas lalu di-encode (`CanvasSource`), jadi klip yang ukuran atau orientasinya beda tetap bisa digabung (tanpa crop, klip diberi pinggiran hitam). Suara tiap klip dialirkan ke satu encoder AAC, dengan jeda senyap bila ada klip tanpa suara supaya tetap sinkron.
- **Ubah Nada Lagu** (`/ubah-nada/`): naik atau turunkan kunci −12 sampai +12 semiton tanpa mengubah tempo, memakai ulang `TimeStretch` dan `Resample` dari Ubah Kecepatan (regangkan waktu sebesar rasio nada, lalu resample dengan rasio yang sama). Pratinjau 20 detik dari bagian tengah lagu sebelum disimpan; kunci asal dan kunci baru ditampilkan bila Deteksi BPM & Kunci Lagu cukup yakin. Hasil MP3, M4A, atau WAV.

## 2026-11-30 — Pasang satu tool sebagai aplikasi, bagikan hasil, 77 halaman landing

- **Pasang satu tool saja**: di halaman tool, tombol "Pasang aplikasi" (dan menu "⋯" di HP) sekarang punya dua pilihan: "Pasang <nama tool> saja" atau "Pasang toowl (semua tool)". Build menulis `manifest.webmanifest` di samping tiap halaman tool (nama tool, `id` sendiri supaya terpasang berdampingan dengan toowl, `start_url` ke tool itu dengan `?app=1`, scope tetap seluruh situs) dan ikon 192/512 dari ikon registry (lime di atas hitam, dirender `sharp`). Memilih satu tool menukar `<link rel="manifest">`; kalau browser tidak menawarkan lagi, halaman dimuat ulang dengan `?app=1` (skrip di `index.html` memasang manifest tool sejak awal) dan muncul tombol "Pasang sekarang". iPhone: judul dan ikon layar utama ikut diganti sebelum langkah "Tambahkan ke Layar Utama". Hanya di web; aplikasi Play/App Store tidak berubah.
- Shortcut ikon aplikasi (tekan lama) diganti dari tool musik ke Kompres PDF, Kompres Foto, Pas Foto, dan Hapus Background.
- **Bagikan**: setelah file tersimpan, catatan di bawah layar menawarkan "Bagikan": file hasilnya langsung ke lembar bagikan perangkat (WhatsApp, email) dengan keterangan "Dibuat dengan <tool> di toowl.my.id", atau link tool kalau perangkat tidak bisa membagikan file. Ajakan traktir tetap sekali per sesi. Tombol "Bagikan" juga ada di kepala halaman tool (laptop) dan di menu "⋯" (HP). File hanya disimpan sebentar di memori (maks. 100 MB) dan tidak dikirim oleh situs.
- **77 halaman landing baru** (`landing()` di registry, tool yang sama dengan pilihan sudah terpasang): JPG/PNG ke PDF, PDF ke JPG/PNG, Pas Foto 2x3/3x4/4x6, ganti background merah/biru, HEIC ke PNG, PNG ke WebP, AVIF ke JPG, SVG ke PNG, VN WhatsApp ke MP3, M4A ke MP3, Potong MP3, Potong Video, Ubah Ukuran Foto, Potong Foto, Hitung Umur, Hitung Selisih Hari, Hitung Hari Kerja, Base64, URL Encode, JWT Decoder, CM ke Inci, KG ke Pon, Celsius ke Fahrenheit, KM ke Mil, dan **Jadwal Sholat untuk 48 kota** (`jadwal-sholat-<kota>`, langsung terbuka di kota itu).

## 2026-11-30 — Tool kompres lengkap: Office, GIF, video ke ukuran target, 13 halaman kompres

- **Kompres Word, PowerPoint & Excel** (`#/compress-office`): gambar di `word/media`, `ppt/media`, `xl/media` (dan `Pictures/` untuk ODT/ODP/ODS) dikecilkan dengan nama dan format yang sama, jadi relasi, content type, dan tata letak tidak berubah; ZIP disusun ulang dengan DEFLATE level 9. Uji: PPTX 11,1 MB → 3,1 MB, DOCX 3,2 MB → 0,6 MB, keduanya tetap terbuka di python-pptx/python-docx.
- **Kompres GIF** (`#/compress-gif`): frame dibaca lewat `ImageDecoder` (sudah tersusun), lalu ditulis ulang dengan gifenc: lebar, 256/128/64/32 warna, dan ambil ½ atau ⅓ frame (durasinya digabung). Transparansi tetap (rgba4444).
- **Kompres Video → Target ukuran**: 10/16/25/50/100 MB atau isi sendiri. `planForSize` menghitung bitrate video dari durasi (audio AAC 64/128 kbps, margin 6%) dan resolusi terbesar yang masih ≥ 0,045 bit/piksel; kalau hasil masih kelewat, satu pass lagi dengan bitrate disesuaikan. Uji: 1080p 30 dtk 45,8 MB → 15,8 MB.
- **Kompres Gambar**: target 50 KB ditambahkan; PNG → PNG di tool ini sekarang dikurangi ke palet 256/128/64 warna dengan UPNG.js (MIT, seperti TinyPNG, transparansi tetap). Opsi `pngPalette` hanya dipakai situs; plugin WordPress dan paket tetap seperti sebelumnya.
- Halaman baru (`variantOf`): **Kompres Foto 50/100/200/500 KB** (JPG, target terpilih, untuk CPNS/PPDB/lamaran), **Kompres JPG**, **Kompres PNG**, **Kompres Video WhatsApp**, **Kompres Video ke 10/16/25 MB**, **Kompres Word**, **Kompres PowerPoint**, **Kompres Excel**.

## 2026-11-30 — PDF/A, EPUB & ODT ke PDF, HTML ke PDF, XML ⇄ JSON

- **PDF ke PDF/A** (`#/pdf-to-pdfa`): PDF/A-2b untuk arsip, e-Court, dan e-tender. Mode otomatis mempertahankan teks bila semua font tertanam dan tidak ada warna CMYK: menambah XMP yang cocok dengan Info, output intent sRGB (profil LittleCMS 588 byte, di-inline), dan file ID; membuang JavaScript/aksi, file lampiran, XFA, Interpolate, transfer function, dan anotasi tanpa appearance. Kalau tidak bisa, halaman dirender jadi JPEG 150 dpi (selalu lolos). Diuji dengan veraPDF 1.28 (profil PDF/A-2B): PDF cetakan Chrome (teks tetap), PDF dengan font tidak tertanam, PDF CMYK, PDF foto, mode gambar — semua PASS.
- **EPUB & ODT ke PDF** (`#/epub-to-pdf`, landing `odt-to-pdf`): EPUB dibaca dari spine OPF (gambar jadi data: URL, CSS/skrip/gambar remote dibuang), ODT dari `content.xml` (judul, paragraf tebal/miring/garis bawah, daftar, tabel, gambar). Halaman lewat penata halaman Markdown ke PDF; bab panjang dipecah per 8 halaman supaya html2canvas tidak melewati batas tinggi canvas. "Cetak / Simpan PDF" untuk teks yang bisa diseleksi.
- **HTML ke PDF**: Markdown ke PDF sekarang punya mode HTML (buka .html atau tempel kode). Gaya inline ikut tanpa `url()`; `<style>`, skrip, formulir, media, dan gambar remote dibuang. Landing `html-to-pdf` dan `txt-to-pdf` (Enter = baris baru aktif).
- **XML ⇄ JSON** (`#/json-xml`, landing `json-to-xml`): atribut jadi `@nama`, teks campuran jadi `#text`, elemen berulang jadi array; angka dan true/false opsional jadi tipe aslinya ("0812" tetap teks).

## 2026-11-30 — Converter file: video, Excel ⇄ CSV ⇄ JSON, dan 17 halaman converter

- **Ubah Format Video** (`#/convert-video`): MP4, MOV, WebM, MKV ⇄ MP4, WebM, MOV, MKV, dengan pilihan resolusi (asli sampai 360p), kualitas, dan hapus suara. Kalau codec sumber cocok dengan wadah baru dan resolusinya tetap, video disalin tanpa encode ulang (MOV/MKV iPhone → MP4 dalam hitungan detik, kualitas sama). MP4/MOV hanya menyalin H.264/HEVC + AAC/MP3; VP9/Opus di-encode ulang ke H.264/AAC supaya bisa diputar di iPhone, WhatsApp, dan TV.
- **Excel ⇄ CSV ⇄ JSON** (`#/convert-excel`): semua sheet ikut (CSV banyak sheet jadi ZIP), pemisah koma/titik koma/tab, pratinjau 8 baris. Angka dari CSV jadi angka, tapi "0812…"/"007" tetap teks. JSON dibaca dari array objek, array baris, atau objek berisi array per sheet. Pakai ulang `readFile`/`buildWorkbook` dari Gabung Excel.
- Halaman converter baru (`variantOf`, output sudah terpilih): **HEIC ke JPG, WebP ke JPG, WebP ke PNG, PNG ke JPG, JPG ke PNG, JPG ke WebP** (Ubah Format Gambar), **Video ke MP3, WAV ke MP3** (Kompres Audio, mulai 128 kbps), **MOV ke MP4, MKV ke MP4, WebM ke MP4, MP4 ke WebM** (Ubah Format Video), **Video ke GIF** (GIF ⇄ MP4), **Excel ke CSV, CSV ke Excel, Excel ke JSON, JSON ke Excel**.

## 2026-11-30 — Kompres PDF ke ukuran target & halaman PDF baru

- **Kompres PDF → Target ukuran**: pilih maksimal 100 KB, 200 KB, 300 KB, 500 KB, 1 MB, 2 MB, atau isi sendiri. Foto di dalam PDF dikecilkan bertahap (pencarian biner dari tajam ke kasar) dan dipilih kualitas tertinggi yang masih muat, jadi teks tetap bisa diseleksi. Kalau belum cukup, halaman bisa dirender jadi gambar JPEG seperti hasil scan (opsional, tercentang default, dan diberi tahu di hasil). `compressToSize` di `src/tools/compress-pdf/compress.ts`, `rasterize.ts`; `compressPdf` sekarang juga menerima `{ maxSide, quality }`.
- Halaman landing baru (`variantOf`): **Kompres PDF ke 100 KB / 200 KB / 300 KB / 500 KB / 1 MB** (`compress-pdf-<n>kb`, target sudah terpilih), **Putar PDF** (`rotate-pdf`), **Hapus Halaman PDF** (`delete-pdf-pages`), dan **Ekstrak Halaman PDF** (`extract-pdf-pages`, dari Pisah PDF).
- **Atur Halaman PDF**: tombol **Putar semua kiri/kanan**.

## 2026-11-29 — Dokumen kantor

Dua tool baru; total sekarang **153 tools**.

- **Kompres Word & PowerPoint** (`/compress-office/`): mengecilkan gambar JPG/PNG di folder `media/` dalam `.docx`, `.pptx`, dan `.xlsx` (JSZip, dimuat saat dipakai). Pilih Ringan/Sedang/Kuat atau atur sendiri kualitas JPEG dan sisi terpanjang maksimum; gambar hanya diganti kalau hasilnya lebih kecil, PNG hanya diperkecil bila melebihi batas, dan semua bagian dokumen lain tidak diubah. Ukuran sebelum/sesudah ditampilkan dengan `SizeResult`.
- **Hapus Metadata PDF & Office** (`/strip-metadata/`): menampilkan penulis, perusahaan, software, tanggal, nomor revisi, properti kustom, dan gambar mini, lalu menghapusnya. PDF lewat pdf-lib (kamus Info dan XMP dibuang, bukan hanya dikosongkan); Office dengan menyunting `docProps/` di ZIP-nya (termasuk `[Content_Types].xml` dan `_rels/.rels`). Komentar dokumen dan track changes tidak dihapus, tetapi ditandai agar pengguna tahu. Pasangan Hapus Metadata Foto.

## 2026-11-29 — toowl Pro di app iOS (1.1)

- **toowl Pro** (pembelian sekali, `toowl.pro`) sekarang dijual di app iOS. Lima tool AI (Upscale Gambar, Transkrip, Noise Remover, Vocal Remover, Gambar ke SVG), tool foto RAW (ARW ke JPG, Gambar ke DNG) dan CAD (DWG ke PDF, PDF ke DWG) bisa dipakai gratis 1x simpan/salin per hari, lalu muncul paywall dengan harga dari App Store dan tombol **Pulihkan Pembelian**. Ikon mahkota di header membuka paywall dari halaman mana pun. Situs web tetap gratis tanpa batas.
- Perbaikan: pengecekan pembelian saat app dibuka selalu gagal diam-diam, karena objek plugin Capacitor dijadikan hasil promise. Sekarang objeknya dibungkus.
- Versi app naik ke 1.1.

## 2026-11-29 — Actor halal jadi pencari UMKM

- **Indonesia Halal Certificate & UMKM Finder** (`apify/halal-certificates/`, nama Actor tetap): filter **skala usaha** (mikro/kecil/menengah/besar, dari kode `JU.1`–`JU.4` registri BPJPH: JU.1 = besar, JU.4 = mikro) dan **provinsi**, plus mode keluaran **satu baris per usaha** (merek, produk, sertifikat, lokasi pabrik/outlet digabung) dengan event baru `business-found`. Field baru `skalaUsaha` (label), `kodeSkalaUsaha`, `kategori`. Tanpa nomor HP/email pemilik.

## 2026-11-28 — Kesehatan

Dua tool baru; total sekarang **151 tools**.

- **Kalkulator Masa Subur & Haid** (`/masa-subur/`): isi hari pertama haid terakhir, atau beberapa tanggal haid untuk menghitung rata-rata dan rentang siklus (selisih di luar 15–60 hari dianggap tanggal yang terlewat), lalu lihat perkiraan ovulasi (14 hari sebelum haid berikutnya), jendela subur (5 hari sebelum sampai sehari sesudah ovulasi, Wilcox dkk. 2000), dan haid berikutnya dalam kalender tiga bulan. Hitungan tanggalnya berbagi `hpl.ts` dengan Hitung HPL. Tanggal tersimpan otomatis di perangkat saja dan bisa dihapus dengan satu tombol. Tertulis jelas bahwa ini perkiraan metode kalender, bukan kontrasepsi dan bukan nasihat medis. Ditandai tool khusus web.
- **Tes Buta Warna** (`/tes-buta-warna/`): 10 pelat titik-titik yang digambar sendiri secara acak di canvas (bukan pelat Ishihara): satu pelat kontrol yang mudah, lima merah-hijau, dan empat biru-kuning; angka 2–9 terbentuk dari titik berwarna di sepanjang garis kebingungan warna dengan kecerahan diacak per titik. Hasil per sumbu (normal / kemungkinan gangguan / belum jelas) plus peringatan bila pelat kontrol salah. Disertai catatan bahwa layar yang belum dikalibrasi memengaruhi hasil dan ini bukan pengganti tes resmi untuk SIM atau kerja. Ditandai tool khusus web.

## 2026-11-28 — Lima Actor Apify baru tayang di Store

- Tayang di Apify Store malam ini: **QR Code Generator**, **PDF to Word & Excel**, **HTML/URL/Markdown to PDF**, **PDF Compressor**, dan **AI Background Remover**. Kartu dan tautannya di halaman `/api/` sekarang aktif. Sisanya menyusul lima per hari (batas publish Apify).

## 2026-11-28 — Actor Apify harga pangan harian

- **Indonesia Food Prices Daily** (`apify/food-prices/`): harga pangan strategis dari PIHPS Bank Indonesia (beras, daging, telur, bawang, cabai, gula, minyak goreng, dll.) per hari, minggu, atau bulan; nasional, per provinsi, atau per kota; pasar tradisional, modern, pedagang besar, atau produsen. Grid situs (satu kolom per tanggal) diubah jadi satu baris per komoditas per hari dengan harga berupa angka. Ditagih per baris harga (`price-record`). Panel Harga Bapanas tidak dipakai karena API-nya butuh API key.

## 2026-11-28 — Actor Apify cek sertifikat halal

- **Indonesia Halal Certificate Checker** (`apify/halal-certificates/`): cari di registri halal resmi BPJPH (`bpjph.halal.go.id/cari/sertifikat`) per nama produk, perusahaan, atau nomor sertifikat, banyak pencarian sekaligus. Per produk: nomor dan tanggal terbit sertifikat, nama produk, merek, pelaku usaha, skala usaha, serta pabrik/outlet dengan alamat dan provinsi. Hasil dibaca dari payload RSC halaman (10 per halaman). Ditagih per produk (`product-found`).

## 2026-11-28 — Actor Apify scraper tender LPSE

- Actor Apify pertama yang bukan tool file: **LPSE Tender Scraper** (`apify/lpse-tenders/`) mengambil daftar tender pemerintah dari SPSE di `spse.inaproc.id/<instansi>/` (semua LPSE lama sudah pindah ke sini): kode, nama paket, instansi, tahapan, HPS dan nilai kontrak sebagai angka rupiah, jenis dan metode pengadaan, plus isi halaman pengumuman bila diminta. Satu instansi, beberapa, atau `*` untuk sekitar 600 instansi dari robots.txt; filter tahun, kata kunci, tahapan, dan batas HPS. Jeda 1 detik per permintaan sesuai `Crawl-delay` situs. Ditagih per tender (`tender-scraped`).

## 2026-11-28 — Actor Apify untuk 4 tool AI baru

- Empat tool AI terbaru sekarang juga ada sebagai **Actor Apify** berbayar di `apify/`, dengan engine dan model yang sama persis dengan versi browsernya: **Speech to Text & Subtitles** (Whisper, 99 bahasa, hasil TXT/SRT/VTT/JSON, $0.02 per menit audio), **AI Vocal Remover & Stem Splitter** (SCNet, vokal + instrumental atau 4 stem, $0.07 per menit), **Text to Speech MP3** (suara neural Joe + eSpeak 100+ bahasa, $0.02 per 1.000 karakter), dan **AI Object Remover** (MI-GAN, lewat mask atau kotak, $0.01 per gambar). Model tidak disalin: Dockerfile mengambilnya dari `src/tools/` saat build dengan cek SHA-256. Twibbon sengaja tidak dibuat Actor, karena pasang bingkai massal sudah tercakup Bulk Image Watermark.

## 2026-11-28 — Transkrip suara ke teks

Satu tool baru; total sekarang **149 tools**.

- **Transkrip Suara ke Teks** (`/transkrip/`): rekaman, voice note WhatsApp (.opus), atau video jadi teks dengan AI Whisper yang jalan di perangkat, tanpa upload dan tanpa batas menit. Pilih bahasa Indonesia, Inggris, atau deteksi otomatis; teks muncul sambil berjalan, tiap kalimat punya cap waktu yang bisa diklik untuk memutar bagian itu dan bisa diedit langsung. Unduh TXT (dengan atau tanpa cap waktu), SRT, atau VTT, atau buka hasilnya di tool Subtitle. Mesin Whisper ditulis sendiri di atas onnxruntime-web yang sudah dipakai situs (`whisper.ts`: log-mel, decoder dengan cache, aturan cap waktu, dekode panjang per 30 detik, lompat jeda hening), dengan model Whisper base 8-bit (78 MB, sha256 sama dengan Xenova/whisper-base) di-host sendiri dan diunduh sekali saat pertama dipakai. Suara diambil lewat `audioMono` baru di `src/lib/media.ts`.

## 2026-11-28 — Penghapus vokal AI

Satu tool baru; total sekarang **148 tools**.

- **Penghapus Vokal AI** (`/vocal-remover/`): pisahkan vokal dari musik dengan model AI SCNet (Tong dkk., ICASSP 2024; kode dan bobot MIT) yang berjalan di browser lewat ONNX Runtime Web (WebGPU bila ada, WebAssembly bila tidak) di Web Worker. Pilih **Vokal + Instrumental** (minus one karaoke dan acapella; instrumental = lagu dikurangi vokal, jadi tidak ada bagian musik yang hilang) atau **4 stem** (vokal, drum, bass, lainnya), kualitas Cepat (tiap sampel didengar di 2 segmen) atau Teliti (4), pratinjau tiap stem, unduh MP3/WAV. Model 24 MB dibundel (bobot float16, dihitung float32), diunduh sekali lalu tersimpan; `build-model.py` mengekspornya dari checkpoint aslinya. STFT/iSTFT ditulis sendiri (`stft.ts`) dan seluruh pipeline dicek terhadap PyTorch (55–72 dB SNR per stem). HP dibatasi 2 menit sekali proses (1 menit untuk 4 stem), laptop 10/6 menit; lagu yang lebih panjang dipilih bagiannya dengan slider. Menggantikan rencana "Penghapus Vokal" kiri − kanan di ROADMAP, yang hasilnya bergantung pada mixing lagu.

## 2026-11-28 — Hapus objek dari foto

Satu tool baru; total sekarang **147 tools**.

- **Hapus Objek dari Foto** (`/remove-object/`): warnai orang lewat, benda, kabel, tulisan, atau coretan dengan kuas, tekan *Hapus yang ditandai*, dan AI mengisinya dengan latar di sekitarnya. Modelnya MI-GAN (MIT, Picsart AI Research), diekspor ke ONNX (26 MB, `build-model.py`) dan dijalankan ONNX Runtime Web di WebGPU atau WebAssembly; diunduh hanya saat tool dipakai, foto tidak pernah diunggah. Tiap area yang diwarnai diisi di jendela konteks 512 px-nya sendiri (area ± 1,8× ukurannya, jendela yang bertumpuk digabung), lalu dibaurkan kembali dengan tepi lembut, sehingga bagian foto lainnya tetap resolusi penuh (sampai 4096 px). Kuas tandai/hapus tanda dengan ukuran yang bisa diatur, urungkan/ulangi (Ctrl/⌘+Z, Ctrl+Y) untuk coretan maupun hasil, tahan tombol untuk membandingkan dengan foto asli, unduh JPG/PNG. Ditulis jelas bahwa tool ini untuk foto sendiri, bukan untuk menghapus watermark karya orang lain.

## 2026-11-28 — Teks ke suara

Satu tool baru; total sekarang **146 tools**.

- **Teks ke Suara** (`/text-to-speech/`): tulis atau tempel teks, pilih bahasa Indonesia atau Inggris dan suaranya, atur kecepatan (dan nada), lalu putar dan unduh sebagai **MP3**, M4A (44,1 kHz stereo, siap dimasukkan ke CapCut/TikTok/Reels) atau WAV. Semua dibuat di perangkat, teks tidak dikirim ke mana pun. Bahasa Indonesia memakai eSpeak NG (GPL-3.0, wasm 18 MB berisi semua bahasa) dengan empat pilihan suara pria/wanita: jelas dan instan, tapi masih terdengar seperti robot. Bahasa Inggris punya suara AI **Joe** (Piper `en_US-joe-medium`, CC0, int8 16,6 MB) lewat ONNX Runtime Web yang sama dengan Perbesar Gambar; eSpeak membuat fonemnya dan tanda baca dikembalikan per klausa supaya jeda dan intonasinya pas. Teks panjang (sampai 20.000 karakter) dipotong per kalimat dengan progres dan tombol batal; satu baris = satu kalimat, baris kosong = jeda lebih panjang. Hasil kedua mesin sudah dicek dengan Whisper: kalimat Inggris terbaca persis, kalimat Indonesia sebagian besar benar.

## 2026-11-28 — Twibbon

Satu tool baru; total sekarang **145 tools**.

- **Twibbon** (`/twibbon/`): buka bingkai PNG transparan dari panitia (bagian transparannya dicari otomatis supaya foto langsung pas), pilih foto, lalu geser, cubit/scroll untuk zoom, dan putar dengan dua jari atau slider. Unduh PNG/JPG di ukuran asli bingkai, atau bagikan langsung lewat `navigator.share` di HP. Tidak ada galeri dan tidak ada upload: bingkai dan foto digabung di browser.
- Lima **template bawaan** yang digambar dengan kode (tanpa file gambar), teksnya bisa diubah: 17 Agustus (HUT ke-berapa dihitung otomatis), Ramadan (tahun Hijriah dari kalender umm al-qura), Hari Guru, Wisuda, dan MPLS.
- Tiap template punya halaman sendiri untuk mesin pencari: `/twibbon-17-agustus/`, `/twibbon-ramadan/`, `/twibbon-hari-guru/`, `/twibbon-wisuda/`, `/twibbon-mpls/` (plus versi `/en/`). Halaman ini memakai field baru `variantOf` di registry: punya judul, deskripsi, FAQ, breadcrumb, dan masuk sitemap, tapi tidak dihitung atau didaftar sebagai tool terpisah. Halaman twibbon dan template saling bertaut di bagian "Tools lain".

## 2026-11-28 — Generator di API

Delapan Actor Apify baru untuk developer (situs tetap gratis, tidak berubah); halaman `/api/` menampilkannya setelah terbit.

- **QR Code Generator** (`apify/qr-generator/`): banyak QR sekaligus dari daftar teks/URL, PNG atau SVG, gaya kotak/bulat/titik, warna, latar transparan, dan logo di tengah (koreksi error otomatis naik ke H, versi minimal 5 supaya tetap terbaca). Semua gaya diuji dengan membaca ulang hasilnya memakai zxing. Hasil bisa dibungkus satu ZIP.
- **Barcode Generator** (`apify/barcode-generator/`): EAN-13/8, UPC-A, ITF-14, Code 128, Code 39 dan lainnya lewat bwip-js (MIT), jenis ditebak dari panjang angka, pesan error yang jelas untuk digit cek salah, PNG/SVG dan ZIP.
- **Favicon Generator** (`apify/favicon-generator/`): satu gambar jadi set lengkap (favicon.ico 16/32/48, PNG, apple-touch, android, maskable, `site.webmanifest`, contoh tag HTML) dalam satu ZIP per gambar, bentuk kotak/bulat/membulat.
- Lima Actor converter bulk lagi: **PDF ke Word & Excel** (engine situs dibundel), **HTML/URL/Markdown ke PDF** (Chrome headless, plus template HTML yang diisi data untuk ratusan invoice/sertifikat sekaligus), **Gambar ke PDF** (gabung atau per gambar), **Watermark Foto Massal** (logo/teks, pola miring, hapus EXIF/GPS), dan **Kunci & Buka Password PDF** (AES-256, password berbeda per file).
- Semua README Actor kini punya contoh cURL, bagian pemakaian dari agen AI lewat MCP, dan tautan ke Actor toowl lainnya (`apify/readme-footer.mjs`). Pemrosesan per item berbagi `apify/_shared/items.js`.

## 2026-11-27 — Kerja & anak

Dua tool baru; total sekarang **144 tools**.

- **Kalkulator Pesangon** (`/pesangon/`): uang pesangon, uang penghargaan masa kerja, dan uang penggantian hak menurut PP 35/2021 untuk tiap alasan PHK (efisiensi, tutup, pailit, merger, pelanggaran, pensiun, sakit, meninggal, resign, mangkir). Isi upah sebulan terakhir, masa kerja, sisa cuti, dan hak lain; layar menunjukkan rumus per baris (tabel Pasal 40 × faktor alasan), pasalnya, dan catatan bahwa perjanjian kerja atau PKB bisa memberi lebih, kontrak PKWT mendapat kompensasi (bukan pesangon), dan ini bukan nasihat hukum. Tabel, faktor, pasal, dan tanggal berlakunya ada di `rules.ts` supaya mudah diperbarui.
- **Cek Stunting & Kurva Tumbuh Anak** (`/kurva-tumbuh/`): dari tanggal lahir, jenis kelamin, berat, panjang/tinggi, dan lingkar kepala, hitung z-score BB/U, TB/U, BB/TB, IMT/U, dan LK/U dengan metode LMS Standar Pertumbuhan Anak WHO 0–5 tahun (dasar Permenkes 2/2020), lengkap dengan kategorinya, persentil, koreksi 0,7 cm berbaring/berdiri, dan peringatan angka yang tidak wajar. Ada grafik kurva (−3, −2, median, +2, +3 SD) dengan titik pengukuran dan riwayat yang hanya tersimpan di perangkat. Tabel LMS WHO (dijarangkan, selisih < 0,01 SD) ada di satu berkas `data.ts`. Ditandai tool khusus web seperti Hitung HPL; tertulis jelas bahwa ini skrining, bukan diagnosis.

## 2026-11-27 — Halaman API untuk developer

- Halaman baru **/api/** ([toowl.my.id/en/api/](https://toowl.my.id/en/api/)): semua API toowl di Apify dalam satu tempat, dengan harga per 1.000 file, link ke tool gratis yang sama, contoh kode cURL/Python/JavaScript dan FAQ (termasuk penjelasan jujur bahwa lewat API file diproses di server Apify). Ditulis juga sebagai halaman statis untuk mesin pencari, masuk sitemap.
- Link **API** di header (laptop), menu ⋯ (ponsel) dan footer; tidak tampil di aplikasi iOS/Play.
- `src/lib/apify.ts` kini menyimpan katalog Actor (judul, deskripsi, harga) yang dipakai halaman ini.

## 2026-11-27 — Apify batch 4: Office ke PDF, PDF ke gambar, gambar ke SVG, PDF toolkit

- Empat **Actor Apify** baru (`apify/`): **Word, Excel & PowerPoint to PDF** (LibreOffice dengan font yang mirip Office, PDF/A, satu halaman per sheet, juga DOC→DOCX, XLSX→CSV per sheet, PPTX↔ODP), **PDF to JPG/PNG/WebP** (36–600 DPI atau ukuran tetap untuk thumbnail, pilih halaman, ZIP per PDF; ditagih per halaman), **Image to SVG** (VTracer, warna atau hitam-putih untuk Cricut/laser) dan **PDF Toolkit** (gabung, pisah, ambil/hapus halaman, putar, buka kunci).
- Skema input semua Actor kini dicek dengan validator resmi Apify sebelum push.

## 2026-11-27 — Apify batch 3: video, audio, kompres gambar, hapus latar, frame video

- Lima **Actor Apify** baru (`apify/`): **Video Compressor & Converter** (MP4/WebM/MOV/MKV/GIF, 1080p–360p, trim, tanpa suara; ditagih per menit video), **Audio Converter** (MP3/M4A/WAV/OGG/Opus/FLAC, normalisasi loudness, potong, fade, buang hening), **Image Compressor** (gaya TinyPNG, target ukuran KB, tidak pernah lebih besar dari aslinya), **AI Background Remover** (model IS-Net, PNG transparan, latar putih untuk marketplace, crop ke objek) dan **Video Frame Extractor** (per N detik, N thumbnail, timestamp, atau tiap ganti adegan). Tiga Actor media memakai ffmpeg di image Debian.
- README Actor lama: link versi browser kini ke alamat yang benar (`toowl.my.id/en/<tool>/`).

## 2026-11-27 — Link API di Apify

- Halaman tool: **"Pasang tool ini di situsmu"** dan **"Butuh ribuan file? Pakai API-nya"** kini tampil langsung di bawah tool, tidak lagi tersembunyi di "Tentang tool ini". Baris pertama membuka kartu kode embed dan lisensinya.
- Halaman tool yang punya Actor Apify (Kompres PDF, Ubah Format & Kompres Gambar, Baca QR, Perbesar Gambar, OCR, PDF ke Markdown) bisa menampilkan kartu **"Butuh ribuan file sekaligus? Pakai API-nya"**, plus link **API · Apify** di footer. Muncul begitu Actor-nya terbit di Apify Store (`src/lib/apify.ts`). Link memakai token afiliasi Apify toowl dan hanya berupa link biasa; situs tidak menghubungi Apify.
- Lima Actor sudah terbit di Apify Store dan linknya aktif: Ubah Format & Kompres Gambar, Baca QR, Perbesar Gambar, OCR, PDF ke Markdown. Kompres PDF menyusul (Apify membatasi 5 publikasi per hari). Tiap Actor kini punya output schema, syarat terbit di Store.

## 2026-11-27 — Apify: Upscale AI, OCR, PDF ke Markdown

- Tiga **Actor Apify** baru (`apify/`), bayar per pemakaian: **AI Image Upscaler** (Real-ESRGAN 2×/4×, model yang sama dengan Perbesar Gambar), **OCR** gambar dan PDF hasil scan (8 bahasa, halaman PDF yang sudah ada teksnya dibaca langsung), dan **PDF ke Markdown** untuk LLM/RAG (engine situs yang sama, dibundel).
- PDF ke Markdown: daftar berpoin yang penandanya berjarak dari teks tidak lagi terbaca sebagai tabel atau judul.

## 2026-11-27 — Ekstensi Chrome (freemium)

- **toowl untuk Chrome** (`packages/_chrome/`): 16 tool di side panel browser, semua jalan di komputer pengguna. Gratis: Kompres Gambar, Ubah Format Gambar, Buat QR Code, Baca QR & Barcode. **Pro**: Hapus Latar (AI), Crop & Resize, Hapus Metadata, Kompres/Gabung/Pisah PDF, Gambar ke PDF, PDF ke Gambar, Tanda Tangan, Watermark, Kunci dan Buka Kunci PDF. Pengguna gratis bisa mencoba tool Pro 2 kali simpan per hari.
- Menu **klik kanan**: QR code untuk halaman, link, atau teks terpilih; dan di gambar: kompres, ubah format, hapus latar, atau baca QR-nya. Gambar dari situs yang menolak diambil meminta izin untuk situs itu saja.
- toowl Pro dibuka dengan kunci **Gumroad** atau **Lemon Squeezy** (kunci All-Access yang sudah ada ikut berlaku), dicek seminggu sekali. ZIP 14 MB, plus screenshot 1280×800 (EN/ID), promo tile, dan teks listing Chrome Web Store.
- Hapus Latar: teks di samping tombol AI tidak lagi terjepit di layar sempit.

## 2026-11-27 — IndexNow

- Setiap deploy sekarang mengirim semua halaman di `sitemap.xml` ke **IndexNow** (Bing, Yandex, dan lainnya) lewat `scripts/indexnow.mjs`, jadi tool baru cepat masuk mesin pencari. Kuncinya ada di `public/<kunci>.txt`. Google tidak memakai IndexNow; Google membaca sitemap dari Search Console.

## 2026-11-27 — SEO halaman tools populer & Simulasi KPR

- **Simulasi KPR** (`/kpr/`, Inggris: Mortgage Calculator): harga rumah, DP, tenor, bunga fix beberapa tahun lalu floating. Hasilnya pokok pinjaman, angsuran sebelum dan sesudah floating, total bunga, tabel per tahun (CSV per bulan), dan cek kemampuan bayar: angsuran dibanding batas umum bank 30% penghasilan serta harga rumah yang terjangkau. Halaman Inggris tanpa simbol rupiah, untuk pengunjung luar negeri.
- **Judul halaman untuk Google** di tools yang paling banyak dicari (pas foto, hapus background, kompres PDF/foto/video, PDF ke Word, QR, gabung PDF, Word/JPG ke PDF, jadwal sholat, cicilan, gaji bersih): memakai kata yang diketik orang, misalnya "Kompres Foto Online ke 100KB, 200KB, 500KB". Teksnya di `src/lib/seo-content.ts`.
- **Tanya jawab baru** di tools tersebut (ID dan EN), tampil di bawah tool dan sebagai FAQPage JSON-LD.
- Tiap halaman tool sekarang punya **BreadcrumbList** JSON-LD dan daftar **Tools populer** (tautan internal ke halaman yang paling sering dibuka); beranda punya data **Organization**.

## 2026-11-27 — Actor Apify (PDF, gambar, QR)

- Tiga engine toowl sekarang dibungkus jadi **Actor Apify** di `apify/`, siap dijual di Apify Store dengan harga per file (pay-per-event): **PDF Compressor** (metode yang sama dengan Kompres PDF, teks tetap bisa dipilih; PDF contoh 3,4 MB jadi 190 KB di level medium), **Image Converter & Resizer** (HEIC, AVIF, WebP, PNG, JPG, TIFF, GIF, SVG, plus resize dan hapus metadata), dan **QR & Barcode Reader** (QR, Data Matrix, EAN, UPC, Code 128 dan lainnya, banyak kode per gambar). Input berupa daftar URL, hasilnya link download per file; file yang gagal tidak ditagih. Panduan publish, saran harga dan cek lisensi ada di `apify/README.md`.

## 2026-11-27 — Plugin WordPress gratis siap submit, jalur ke Pro

- Plugin **toowl** gratis (10 tool) disiapkan untuk WordPress.org **tanpa image optimizer**: optimizer sudah ditolak WordPress.org, jadi plugin baru tidak boleh terlihat membawanya lagi. Optimizer sekarang salah satu isi **toowl Pro**. ZIP gratis turun dari 1,4 MB ke 0,6 MB.
- Halaman baru **toowl untuk WordPress** (`/wordpress/`): gratis vs Pro, harga semua lisensi, tombol beli ke Gumroad, dan FAQ, dalam bahasa Inggris dan Indonesia. Plugin gratis dan Pro menautkan ke sini.
- Plugin gratis menunjukkan Pro dengan cara yang diizinkan WordPress.org: satu bagian "More tools: toowl Pro" di halaman pengaturannya sendiri dan satu tautan di baris plugin, tanpa notice dan tanpa fitur terkunci.
- **toowl Pro sekarang memberi tahu kalau ada versi baru** di halaman Plugins, lengkap dengan changelog, dan menunjukkan bahwa ZIP-nya ada di library Gumroad. Datanya dari `/wordpress/toowl-pro.json`. Kebijakan privasi menyebut pengecekan ini.

## 2026-11-26 — Foto produk & barcode

Dua tool baru; total sekarang **142 tools**.

- **Watermark Foto Massal** (`/watermark-foto/`): logo (PNG transparan) atau teks toko dipasang di banyak foto produk sekaligus. Pilih salah satu dari sembilan posisi atau pola berulang yang memenuhi foto (jarak dan sudut bisa diatur), ukuran relatif terhadap lebar foto, dan opasitas. Pratinjau satu foto langsung berubah saat pengaturan digeser, lalu semua foto diproses satu per satu di Web Worker (OffscreenCanvas) dan diunduh sebagai ZIP. Foto dibaca dengan `decodeImage`-nya (rotasi EXIF diterapkan), bisa diperkecil ke 2048/1200/800 px, dan metadata (GPS, kamera) tidak ikut ke hasil.
- **Generator Barcode** (`/barcode/`): EAN-13, EAN-8, UPC-A, Code 128 (set B, otomatis set C untuk deretan angka), dan Code 39, ditulis sendiri tanpa library. Digit cek EAN/UPC dihitung otomatis atau divalidasi bila diisi, dengan pesan jelas untuk panjang atau karakter yang salah. Atur lebar modul, tinggi batang, dan teks di bawahnya; unduh PNG atau SVG. Tulis satu nomor per baris untuk membuat **lembar label A4** (2×5, 3×8, atau 4×10, dengan jumlah salinan per baris) sebagai PDF vektor lewat pdf-lib. Semua pola sudah diuji dengan membaca ulang hasilnya memakai pembaca zxing.

## 2026-11-26 — Template website gereja

- **Template website gereja** (`packages/_templates/church/`, untuk Codester): beranda dengan ibadah berikutnya dan hitung mundur, jadwal ibadah mingguan sebagai deretan lengkung gotik (yang berikutnya menyala), khotbah terbaru plus daftar khotbah sebelumnya, link siaran langsung, pengumuman, acara (sekali atau mingguan), pelayanan, bagian "rencanakan kunjungan" dengan tanya-jawab, persembahan (link online, rekening dengan tombol salin, QR) dan kontak. Ada **kalender bulanan** siap cetak (jadi daftar di HP) dan **layar TV lobi**: jam besar, ibadah berikutnya, slide ayat, acara mendatang, teks berjalan, hitung mundur besar "ibadah dimulai dalam" sebelum ibadah, dan layar "selamat datang" selama ibadah. Dua desain (bold: biru navy dan oranye vermilion; calm: terang dan editorial), bahasa Inggris atau Indonesia, satu file `config.js`, tanpa server. Demo: `/templates/church/`.
- Font template (Archivo, Newsreader, Amiri) sekarang di folder bersama `packages/_templates/fonts/`, dan tiap template memilih font yang dipakainya. Template tanpa kit toowl juga bisa dibangun.

## 2026-11-26 — Template website masjid

- **Template website masjid** (`packages/_templates/masjid/`, dijual di Codester): beranda dengan sholat berikutnya dan hitung mundur, jadwal hari ini plus iqamah, pengumuman, kajian, jadwal khatib Jumat, program, rekening infaq dengan tombol salin dan QR, kontak, serta arah kiblat, kalender Hijriah, zakat dan tasbih. Ada **jadwal sebulan** siap cetak A4 dan **layar TV masjid** (jam besar, slide, teks berjalan, layar adzan, hitung mundur iqamah, dan layar "sholat sedang berlangsung"). Semua diatur dari satu file `config.js`, bahasa Inggris atau Indonesia, tanpa server. Demo: `/templates/masjid/`.
- Template masjid punya **dua desain** yang dipilih lewat `design` di `config.js`: **bold** (hijau zamrud gelap, aksen kuning saffron, huruf kapital besar, dan deretan lengkung mihrab untuk jadwal hari ini, sholat berikutnya menyala) dan **calm** (terang, gaya editorial dengan judul serif dan garis halus). Keduanya mencakup beranda, jadwal sebulan dan layar TV. Demo punya tombol Calm / Bold di pojok.
- Isi contoh template sekarang untuk pasar internasional: masjid di London, zona waktu pakai nama (`Europe/London`, ikut daylight saving), nama sholat di config dalam bahasa Inggris (`fajr`, `dhuhr`, …). Arah kiblat dan kalkulator zakat dibuat ulang di template: kiblat dihitung dari posisi masjid atau pengunjung, zakat memakai mata uang dari config. Nama sholat tampil juga dalam huruf Arab, dan setelah Isya jadwal otomatis pindah ke besok.
- **Jadwal Sholat** sekarang punya pilihan metode hitung di API-nya (`METHODS`): Kemenag RI (default, hasil tidak berubah), JAKIM, MUIS, Muslim World League, ISNA, Mesir, Karachi dan Umm al-Qura, plus Asar Hanafi.

## 2026-11-26 — Plugin WordPress siap rilis (1.0.0)

- **toowl Pro** sekarang berisi **72 tool** (semua yang punya paket), dan semuanya sudah dicek tampil di WordPress. **toowl** gratis berisi 10 tool ringan: QR Generator, Jadwal Sholat, Hijriah, Arah Kiblat, Hitung Kata, Password Generator, Konversi Satuan, Persen, Terbilang, dan Color Picker. Ukuran ZIP: Image Optimizer 0,7 MB, toowl 1,4 MB, Pro 16,2 MB.
- Bahan listing WordPress.org: banner 1544×500 dan 772×250, serta ikon 256 dan 128 untuk toowl dan toowl Image Optimizer, dibuat dari `packages/_wordpress/wporg/art.html`. Ada juga 3 screenshot asli untuk toowl. readme.txt mengikuti format WordPress.org (Contributors, Donate link Trakteer, tag per edisi, dan bagian Screenshots).

## 2026-11-26 — Image optimizer di WordPress

- Plugin WordPress sekarang punya **image optimizer**: gambar yang di-upload lewat block editor, Media Library, atau jendela media dikecilkan **di browser penulis sebelum dikirim**. Ukurannya diperkecil (default sisi terpanjang 1920 px), di-encode ulang (kualitas 82), dan data GPS/kamera dibuang. Bisa juga disimpan sebagai WebP, dan foto HEIC dari iPhone jadi JPEG. Server cuma menerima file kecil, tanpa API pihak ketiga. Foto 5,9 MB jadi sekitar 300 KB.
- Tombol **Compress with toowl** di toolbar block Image untuk gambar yang sudah ada di artikel. Salinan kecilnya menggantikan gambar di artikel (alt dan caption ikut), dan yang asli tetap ada di Media Library.
- Selain jadi bagian `toowl` dan `toowl-pro`, optimizer ini juga dibangun sebagai plugin sendiri, **toowl Image Optimizer**, untuk WordPress.org. Kalau beberapa edisi aktif bersamaan, hanya yang paling lengkap yang jalan.

## 2026-11-26 — Plugin WordPress (prototipe)

- **Plugin WordPress** (`packages/_wordpress/`): tool toowl sebagai block Gutenberg (tiap tool punya block sendiri di inserter, kategori "toowl") dan shortcode `[toowl tool="compress-pdf"]`, dengan pilihan tema dan bahasa. Semua JS dan WebAssembly ikut di dalam plugin, tanpa CDN. Prototipe berisi 5 tool: Compress PDF, Merge PDF, Compress Images (Pro), QR Generator dan Jadwal Sholat (gratis).
- Dua ZIP dari satu sumber: `toowl` untuk WordPress.org (hanya tool gratis, tanpa kode lisensi, karena WordPress.org melarang fitur terkunci) dan `toowl-pro` yang dibuka dengan kunci Gumroad yang sama dengan lisensi embed (satu tool, paket tema, atau semua tool). Kunci dicek dari server WordPress, lalu seminggu sekali.
- Kode plugin berlisensi GPL-2.0-or-later (syarat WordPress.org). Link "Made with toowl" hanya muncul kalau pemilik situs menyalakannya.

## 2026-11-25 — Developer kit untuk pembeli luar negeri

- **Developer kit** (`packages/_kits/`): `node packages/_kits/build.mjs <kit|all>` membangun ZIP siap jual berisi web component (build aplikasi Vite, wasm dan model AI sebagai file terpisah), API headless, tipe TypeScript, contoh HTML/React, README berbahasa Inggris, lisensi komersial dan semua notice pihak ketiga. Ada 7 kit tema (PDF, Office, Gambar, Video & Audio, Musik, Utilitas Developer, Islami), kit lengkap 72 tool, dan 20 komponen satuan.
- Dijual di Gumroad dengan dua lisensi: Indie (1 developer) dan Team (sampai 10 developer). Halaman **Untuk website** punya bagian baru "Untuk developer" yang menautkan semua kit.
- Paket npm: atribut `theme` sekarang bisa di-set sebagai properti (React 19 memberi prop ke custom element sebagai properti). `remove-background` sekarang menjelaskan AI on-device (U²-Net-P, ONNX Runtime) dengan benar.

## 2026-11-25 — Halaman untuk pemilik website

- Halaman baru **Untuk website** (`/embed/`, `/en/embed/`), ditaut dari header, menu ⋯ di HP, footer, dan kartu "Pasang di situsmu": contoh embed langsung (Kalkulator Cicilan), perbandingan embed gratis vs berlisensi, alasan memakai lisensi, semua harga paket Gumroad, cara pasang, dan FAQ (juga sebagai FAQPage JSON-LD). Halaman statisnya ikut ditulis `seo.mjs` dan masuk sitemap. Tidak tampil di aplikasi iOS dan Play.

## 2026-11-25 — Lisensi per tool, paket, dan agensi

- Lisensi embed sekarang ada beberapa pilihan di Gumroad, dan kartu "Pasang di situsmu" (tab Iframe) menampilkan pilihan yang mencakup tool yang sedang dibuka beserta harganya: **Tool ini saja** ($19, 20 tool unggulan, dipilih saat checkout), paket per tema (**Islami** $29, **Musik** $29, **Developer** $39, **PDF** $49, **Bisnis & Keuangan** $49, **Kreator & Media** $49), **Semua tool** ($99), dan **Agensi** ($29/bulan, situs tanpa batas). Ada juga tautan untuk memesan **custom tool**.
- Kunci dicek ke semua produk sekaligus; kunci paket atau satu tool hanya berlaku di tool yang tercakup, dan pesan errornya menyebut paket kuncinya.

## 2026-11-25 — Lisensi embed dijual di Gumroad

- Tombol **Beli lisensi** dan kolom kunci di kartu "Pasang di situsmu" (tab Iframe) kini aktif: lisensi "toowl Embed License (no branding)" dijual di Gumroad (`chalidade.gumroad.com/l/toowl-embed`). Kunci Gumroad yang valid menghilangkan tulisan toowl di embed dan membuka warna aksen sendiri. Lemon Squeezy belum diisi.

## 2026-11-25 — Jualan online

Dua tool baru; total sekarang **139 tools**.

- **Kalkulator Harga Jual & HPP** (`/harga-jual/`): biaya bahan, kemasan, tenaga, dan lain-lain untuk satu kali produksi dibagi jumlah unit jadi HPP per unit. Harga jual dihitung dari target **markup** (laba ÷ HPP) atau **margin** (laba ÷ harga jual), dengan penjelasan beda keduanya, atau dari harga yang kamu pasang sendiri. Potongan admin marketplace, biaya layanan, pajak, dan diskon pembeli diisi sendiri sebagai persen atau rupiah (tarif tidak ditanam di kode karena sering berubah). Hasil: harga pasang, harga yang dibayar pembeli, laba per unit, margin, markup, dan titik impas (biaya tetap ÷ laba per unit). Pembulatan harga ke atas (100/500/1.000) dan peringatan bila potongan memakan seluruh harga. Isian terakhir tersimpan di perangkat.
- **Label Pengiriman** (`/label-pengiriman/`): data pengirim diisi sekali (tersimpan di perangkat), penerima diketik atau ditempel dari Excel/CSV (nama, telepon, alamat, no. resi, isi paket; baris judul dilewati) atau dibuka dari file. Tata letak: satu label per halaman A6, stiker resi 100 × 150 mm, atau A4 dengan 6, 8, 10, atau 24 label per lembar. PDF dibuat dengan pdf-lib; ukuran huruf mengecil otomatis bila alamat panjang. Data penerima tidak disimpan.

## 2026-11-24 — Konten sosial media

Dua tool baru; total sekarang **137 tools**.

- **Foto ke Video** (`/foto-ke-video/`): beberapa foto (maks 30) plus musik opsional jadi MP4 untuk status WA, Reels, atau TikTok. Urutkan dengan seret, atur lama tiap foto, transisi pudar, zoom pelan, dan rasio 9:16/1:1/16:9, dengan pratinjau yang bisa diputar. Frame digambar di canvas lalu di-encode lewat Mediabunny; lagu dipotong pas dengan panjang video (atau diulang), dipudarkan di awal dan akhir, dan memakai encoder AAC bawaan bila browser tidak punya. Tanpa dependensi baru.
- **Potong Foto untuk Grid & Carousel** (`/grid-instagram/`): satu foto jadi 3, 6, atau 9 kotak untuk feed Instagram, atau 2–10 slide carousel yang nyambung, dengan rasio 1:1, 4:5, atau 3:4 dan geser area potong. Pratinjau memberi nomor urutan unggah (grid diunggah dari kotak terakhir, carousel dari kiri). Unduh satu per satu atau ZIP (JSZip yang sudah ada, dimuat saat dibutuhkan).

## 2026-11-23 — AI di perangkat: suara & subtitle

Satu tool baru; total sekarang **135 tools**.

- **Subtitle SRT ⇄ VTT** (`/subtitle/`): buka SRT atau VTT, geser semua waktu maju/mundur (detik, atau `0:01:30`; baris yang berakhir sebelum 0 dibuang), regangkan untuk beda frame rate (23,976/24/25/29,97/30), gabung dua file (file kedua mulai tepat setelah yang pertama, bisa diubah), lalu simpan sebagai SRT atau VTT. Pratinjau memutar video milik pengguna dengan subtitle hasil edit lewat `<track>`; video tidak diunggah. Tanpa dependensi baru.
- **Transkrip Suara ke Teks** ditunda: model Whisper tidak bisa diunduh dan diuji di lingkungan otomatis (huggingface.co diblokir), jadi perbandingan ukuran dan akurasi bahasa Indonesia (tiny vs base) belum bisa dilakukan. Catatannya ada di ROADMAP.md.

## 2026-11-22 — Arsip & PDF

Dua tool baru; total sekarang **134 tools**.

- **ZIP: Buat & Buka** (`/zip/`): buat ZIP dari banyak file atau satu folder (nama, pemampatan tanpa/biasa/maksimal, nama ganda diberi " (2)"), atau buka ZIP dan ambil isinya satu per satu. Jalur entri dibersihkan dari `..` dan garis miring depan. Memakai JSZip yang sudah ada, dimuat hanya saat tool dibuka. RAR/7z belum ada.
- **Ekstrak Gambar dari PDF** (`/pdf-extract-images/`): mengambil semua gambar tertanam, termasuk yang ada di dalam Form XObject, dengan nomor halamannya. JPEG (DCT) disalin apa adanya tanpa kompres ulang; gambar lain (Flate/LZW, gray/RGB/CMYK/ICC/Indexed, 1-16 bit, prediktor PNG, soft mask jadi transparansi) dibaca sendiri lewat pdf-lib dan disimpan sebagai PNG. JPEG 2000, JBIG2, CCITT, topeng stensil, dan ruang warna khusus dilewati dan dihitung. Unduh satuan atau semuanya sebagai ZIP.

## 2026-11-21 — PDF: formulir & cetak

Dua tool baru; total sekarang **132 tools**.

- **Isi Formulir PDF** (`/fill-pdf/`): mengenali kolom AcroForm (teks, centang, pilihan, daftar, tombol radio), menampilkannya sebagai formulir di samping pratinjau halaman, lalu menyimpan PDF yang terisi. Opsi **ratakan** menjadikan isian bagian halaman sehingga tidak bisa diubah lagi. Formulir XFA dikatakan tidak didukung (formulir hibrida diisi lewat AcroForm-nya), dan PDF tanpa kolom diarahkan ke Edit PDF. Huruf yang tidak bisa digambar font Helvetica bawaan dilaporkan per kolom, tidak membuat simpan gagal.
- **Cetak Hemat Kertas** (`/pdf-n-up/`): 2, 4, atau 8 halaman per lembar, atau susunan **buku** (halaman dibulatkan ke kelipatan 4; cetak bolak-balik, balik di sisi pendek, lalu lipat dua), di kertas A4, F4 (215 × 330 mm), atau Letter. Halaman disematkan dengan `embedPage`, jadi teks tetap tajam; halaman yang diputar atau ber-crop box ikut benar. Pratinjau menunjukkan nomor halaman di tiap kotak.

## 2026-11-21 — Kompres Video untuk file besar, pilihan frame rate, dan Kalkulator Waris

- **Video besar tidak gagal lagi.** Hasil kompres sebelumnya ditampung utuh di memori browser; untuk video panjang (mis. MOV 6 GB berdurasi 53 menit, hasil ~2,4 GB) memori tab habis dan muncul "Gagal mengompres video". Sekarang hasil yang diperkirakan di atas ~700 MB ditulis langsung ke disk (origin private file system) sedikit demi sedikit, lalu diunduh dari sana. File lama di penyimpanan itu dihapus setiap kali kompres baru dimulai.
- Pesan galat lebih jelas: ruang penyimpanan tidak cukup, browser yang tidak bisa menulis ke disk (mis. jendela privat; tombol Kompres dinonaktifkan dengan saran), atau memori habis, masing-masing dengan saran resolusi/frame rate lebih rendah.
- **Pengaturan frame rate**: Asli, 30, 24, atau 15 fps (hanya yang lebih rendah dari sumber). Bitrate dan perkiraan ukuran ikut turun. Kualitas Kuat tidak lagi diam-diam membatasi ke 30 fps; pilih sendiri lewat pengaturan ini.
- Paket `@chalidade/compress-video` mendapat opsi `fps` (opsional) dan penulisan ke disk yang sama.
- **Kalkulator Waris** (`/kalkulator-waris/`) baru, total sekarang **127 tools**: pembagian warisan menurut faraid (pendapat jumhur/Syafi'i). Harta dikurangi biaya jenazah, utang, dan wasiat (dibatasi 1/3), lalu dibagi ke suami/istri, anak dan cucu dari anak laki-laki, orang tua dan kakek-nenek, saudara kandung/seayah/seibu, sampai keponakan, paman, dan sepupu. Menangani hajb (siapa terhalang oleh siapa), ashabah bil ghair dan ma'al ghair, 'aul, radd, Umariyyatain, dan musytarakah, dengan pecahan pasti, asal masalah/tashih, dan rupiah per orang. Kakek dihitung menghalangi saudara; ahli waris pengganti KHI belum dihitung (disebutkan di halaman).

## 2026-11-20 — Lisensi embed tanpa branding

Dasar untuk menjual lisensi lewat **Lemon Squeezy** dan **Gumroad**; masih tersembunyi sampai produk di toko dibuat dan id-nya diisi di `src/lib/license.ts`.

- Embed iframe gratis tetap seperti sekarang, dengan satu baris kecil "toowl" di bawah tool. Dengan kunci lisensi (`#/<tool>?embed&key=…`) baris itu hilang, dan warna aksen bisa diganti (`&accent=7c3aed`); tulisan di atas warna itu otomatis hitam atau putih supaya tetap terbaca.
- Kartu **Pasang di situsmu** (tab Iframe) mendapat bagian "Tanpa tulisan toowl": tombol **Beli lisensi** dan kolom kunci. Kunci yang valid langsung masuk ke kode iframe, lengkap dengan pemilih warna.
- Kunci dicek di browser ke endpoint lisensi publik toko (format kunci menentukan tokonya: UUID untuk Lemon Squeezy, empat kelompok 8 karakter untuk Gumroad), tanpa server dan tanpa API key rahasia. Hasilnya disimpan seminggu di perangkat. Kunci yang di-refund, dinonaktifkan, kedaluwarsa, atau dari toko lain ditolak.
- Kebijakan privasi menjelaskan pengecekan kunci ini.

## 2026-11-20 — AI di perangkat: latar foto

Hapus Latar Gambar (`#/remove-background`) kini punya mode sekali ketuk; jumlah tool tetap.

- **Hapus latar otomatis (AI)**: tombol baru memakai model segmentasi U²-Net-P (Apache-2.0, 4,6 MB) lewat ONNX Runtime Web — WebGPU bila ada, WebAssembly sebagai cadangan. Model dan mesinnya di-host sendiri dan baru diunduh saat tombol ditekan (ukurannya, ±12 MB, ditulis di halaman). Hasilnya jadi mask yang bisa langsung dirapikan dengan tongkat, lasso, kuas, kikis, dan haluskan; Urungkan mengembalikan mask sebelumnya.
- **Blur latar**: pilihan latar baru selain transparan/putih/merah/biru/warna lain, dengan penggeser kekuatan blur; berlaku juga di unduhan PNG/JPG.

## 2026-11-20 — Sebelas tool developer

Seluruh batch developer dari roadmap (Hari 52 sampai 55) dirilis sekaligus; total sekarang **126 tools**.

- **CSV ⇄ JSON** (`/csv-json/`): pemisah koma, titik koma (ekspor Excel berbahasa Indonesia), atau tab dikenali otomatis; sel berkutip dan baris baru di dalam sel ditangani; baris pertama jadi kunci; pratinjau tabel; unduh CSV dengan penanda UTF-8 supaya Excel membaca huruf beraksen dengan benar. `parseCsv` pindah dari Excel ke PDF ke `src/lib/csv.ts` dan dipakai bersama.
- **YAML ⇄ JSON** (`/yaml-json/`): dua arah dengan pesan galat berisi baris dan kolom, beberapa dokumen (`---`) jadi satu array. Pakai `yaml` (ISC), dimuat saat tool dibuka.
- **SQL Formatter** (`/sql-formatter/`): rapikan atau padatkan query untuk MySQL, PostgreSQL, SQLite, SQL Server, dan BigQuery, dengan pilihan huruf kata kunci dan indentasi. Pakai `sql-formatter` (MIT). Query tidak pernah dijalankan.
- **Generator Hash** (`/hash/`): MD5, SHA-1, SHA-256, SHA-384, dan SHA-512 untuk teks atau file, plus kotak pencocok checksum. File dihitung per potongan 4 MB di Web Worker dengan `hash-wasm` (MIT), jadi file berukuran GB tidak dimuat sekaligus.
- **Regex Tester** (`/regex/`): kecocokan disorot langsung, tabel grup tangkapan (termasuk grup bernama), mode ganti, contekan, dan contoh siap pakai (email, nomor HP Indonesia, tanggal, rupiah, URL). Pencocokan jalan di Web Worker yang dihentikan setelah 1,5 detik, jadi pola yang macet tidak membekukan tab.
- **Minify HTML/CSS/JS** (`/minify/`): Terser (BSD-2) untuk JavaScript, CSSO (MIT) untuk CSS, dan peringkas HTML sendiri yang juga mengecilkan `<script>` dan `<style>` di dalamnya. Ukuran sebelum, sesudah, dan setelah gzip; mode rapikan memakai js-beautify (MIT). Tiap bahasa punya worker sendiri, jadi hanya library yang dipakai yang diunduh.
- **Unix Timestamp** (`/timestamp/`): epoch detik, milidetik, mikrodetik, atau nanodetik dikenali dari panjang angkanya, ditampilkan di WIB, WITA, WIT, UTC, dan zona perangkat; tanggal ke epoch; jam "sekarang" yang berjalan dan selisih relatif.
- **Penjelas Cron** (`/cron/`): parser dan kalimat penjelas ditulis sendiri supaya dwibahasa; 5 dan 6 kolom (dengan detik), nama bulan/hari, dan `@daily` dan sejenisnya; 5 jadwal berikutnya di zona perangkat dan UTC; pembuat ekspresi dari pilihan; kolom yang salah ditandai.
- **Cek Kontras Warna** (`/kontras-warna/`): rasio WCAG 2.2 dengan status AA/AAA untuk teks biasa dan besar, pratinjau, saran warna teks terdekat yang lolos, dan pipet layar bila browser mendukung. Konversi warna memakai ulang Color Picker.
- **Lorem Ipsum** (`/lorem-ipsum/`): paragraf, kalimat, atau kata; teks klasik atau bahasa Indonesia; opsi `<p>`.
- **Mockup Screenshot** (`/mockup/`): bingkai browser, HP, atau laptop yang digambar sendiri di canvas tanpa aset merek, latar warna, gradasi, gambar sendiri, atau transparan, bayangan, jarak tepi, dan rasio; unduh PNG pada ukuran asli tangkapan layar.

## 2026-11-20 — ARW ke JPG dan Gambar ke DNG

Dua tool foto RAW baru; total sekarang **115 tools**.

- **ARW ke JPG** (`/arw-to-jpg/`): foto RAW Sony (ARW) — juga CR2/CR3 Canon, NEF Nikon, RAF Fujifilm, ORF, RW2, PEF, dan DNG — diproses dari data sensornya jadi JPG atau PNG ukuran penuh, dengan white balance dari kamera. Bisa banyak sekaligus, ada pilihan ukuran setengah yang lebih cepat. Mesinnya LibRaw yang dikompilasi jadi wasm (`libraw-wasm`, di-host sendiri). Browser yang belum bisa menjalankannya di halaman ini memakai JPG pratinjau bawaan kamera.
- **Gambar ke DNG** (`/image-to-dng/`): JPG, PNG, atau HEIC jadi DNG, format RAW terbuka Adobe, yang bisa diedit di Lightroom, Photoshop, dan Snapseed. Gambarnya disimpan sebagai data linear 16-bit dengan kompresi lossless, warna sRGB, dan white balance "As Shot", jadi tampilan awalnya sama dengan aslinya. Penulis DNG dan encoder lossless JPEG-nya ditulis sendiri.
- Orang yang mencari "JPG ke ARW" diarahkan ke tool DNG. Halamannya menjelaskan kenapa ARW tidak bisa dibuat dari JPG, dan tool dengan bagian **Tanya jawab** sekarang ikut menampilkannya di halaman statis dan data terstruktur (FAQPage) untuk mesin pencari.

## 2026-11-19 — Dokumen

Dua tool baru; total sekarang **130 tools**.

- **Gabung & Pisah Excel/CSV** (`#/merge-excel`): gabung banyak file `.xlsx`/`.csv` (atau sheet tertentu dari tiap file) jadi satu — kolom dicocokkan dari judulnya tanpa peduli huruf besar/kecil dan spasi ganda, atau dari urutan; kolom yang tidak ada di sebuah file dibiarkan kosong, dan bisa ditambah kolom "Sumber" berisi nama file/sheet asal. Hasilnya satu sheet atau satu sheet per sumber. Mode pisah memecah satu sheet menurut nilai sebuah kolom jadi sheet-sheet dalam satu file, atau ZIP berisi `.xlsx`/`.csv` per nilai. Rumus dibaca hasilnya, nama sheet/file dibersihkan dan dibuat unik. ExcelJS dan JSZip dimuat hanya saat tool dibuka.
- **Markdown & Teks ke PDF / Word** (`#/markdown-to-pdf`): tulis, tempel, atau buka `.md`/`.txt`, lihat pratinjau halaman (A4/Letter, margin, huruf sans/serif), lalu unduh PDF lewat mesin halaman Word ke PDF (tiap halaman berupa gambar; "Cetak / Simpan PDF" menghasilkan teks yang bisa diseleksi) atau DOCX dengan judul, daftar bersarang/bernomor, checklist, kutipan, kode, tabel, dan tautan asli. HTML disaring DOMPurify dan gambar dari internet tidak pernah dimuat, jadi tidak ada koneksi keluar.

## 2026-11-19 — Tool medis hanya di web

- Di aplikasi Android, tool CPR, P3K, Kartu Medis, dan HPL Kehamilan disembunyikan (flag `webOnly` di registry, deteksi app lewat `src/lib/platform.ts`). Play Store mewajibkan akun organisasi untuk fitur medis. Di toowl.my.id semuanya tetap ada.

## 2026-11-19 — Statistik kunjungan tanpa cookie

- toowl.my.id (dan aplikasi Android) sekarang menghitung kunjungan dengan **Cloudflare Web Analytics** (`src/lib/analytics.ts`): tanpa cookie, tanpa ID pengunjung, IP tidak disimpan. Yang terkirim hanya alamat halaman, referrer, jenis browser/perangkat, negara, dan waktu muat; isi file dan teks yang diketik tidak pernah.
- Tidak jalan di mode dev, di embed (`#/<tool>?embed`), dan di build iOS.
- **Kebijakan Privasi** diperbarui dengan bagian "Statistik kunjungan".

## 2026-11-19 — Persiapan aplikasi iOS (App Store)

- toowl disiapkan jadi aplikasi iOS dengan **Capacitor**: seluruh situs dibundel di dalam app, jadi semua tool jalan offline. Proyek Xcode ada di `ios/`, build dengan `npm run build:ios`, panduan build, signing, dan submit di [docs/IOS.md](docs/IOS.md).
- Di app, file dari app **Files** atau app lain bisa dibuka lewat **Bagikan → toowl** dan langsung masuk ke tool yang cocok (PDF, Word, Excel, PowerPoint, gambar, audio, video). Hasil disimpan lewat share sheet (Simpan ke File, AirDrop, WhatsApp).
- Kerangka **In-App Purchase** (StoreKit 2, tanpa server dan tanpa SDK pihak ketiga) untuk freemium nanti; belum ada tool yang dikunci.
- Di dalam app, tombol "Pasang aplikasi" dan link Traktir kopi disembunyikan, dan **Rekam Layar** tidak tampil karena iOS tidak mengizinkannya di app. Situs web tidak berubah.

## 2026-11-19 — Persiapan aplikasi Android (Play Store)

- toowl disiapkan jadi aplikasi Android lewat **Trusted Web Activity**: konfigurasi Bubblewrap di `android/twa-manifest.json` (package `id.my.toowl`) dan panduan build, tanda tangan, dan upload ke Play Console di `android/README.md`.
- `/.well-known/assetlinks.json` ikut ter-deploy (fingerprint diisi setelah keystore dan Play App Signing siap), supaya aplikasinya tampil tanpa address bar.
- Manifest PWA: ikon **monochrome** baru untuk ikon bertema Android 13+, dan shortcut Piano/Gitar/Drum/Tuner sekarang memakai alamat halaman (`/piano/`), bukan `#/piano`.
- Halaman **Kebijakan Privasi** baru di `/privacy/` (Indonesia dan English), ditautkan dari footer. Play Store mewajibkannya.

## 2026-11-19 — Nominal Kwitansi rapi di PDF

- **Kwitansi** (`/kwitansi/`): di PDF, nominal sekarang duduk di tengah kotaknya. Sebelumnya teksnya naik menimpa garis atas kotak (laporan pengguna).
- Kotak nominal ikut melebar untuk nominal panjang, dan ukuran hurufnya baru mengecil kalau kotaknya sudah selebar halaman.

## 2026-11-19 — Lisensi jadi AGPL-3.0

- Lisensi repo dan semua paket di `packages/` berganti dari MIT ke **AGPL-3.0-only**. Kode tetap terbuka dan boleh dipakai siapa saja, tapi yang mendistribusikan atau menjalankan versi modifikasinya untuk orang lain wajib membuka kodenya juga. Lisensi komersial tersedia bagi yang ingin memakai kode toowl di produk tertutup.
- Kode sampai commit 43c1e4a tetap berlaku MIT.
- Teks "open source (MIT)" di halaman tool dan kartu **Pasang di situsmu** ikut diganti.

## 2026-11-19 — README dan video pengenalan baru

- README (English dan Indonesia) diperbarui ke kondisi sekarang: 113 tools, alamat `/<tool>/` dan `/en/<tool>/` di toowl.my.id, beranda satu kotak pencarian, dan desain baru. Tiga tool yang belum tercatat ditambahkan: **Gambar ke SVG**, **Peredam Noise**, dan **Tambah Musik ke Video**.
- Video pengenalan 30 detik (ID dan EN, GIF dan MP4) direkam dari situsnya sendiri dan menggantikan animasi launch lama; screenshot laptop dan HP ikut diperbarui.
- `docs/ARCHITECTURE.md` tidak lagi menyebut sub-path `/tools/` dan menjelaskan beranda yang baru.

## 2026-11-19 — Gambar Word yang hilang

- **Word ke PDF** (`/doc-to-pdf/`) dan **Baca Word** (`/word-reader/`) sekarang menampilkan gambar yang sebelumnya hilang atau lari ke halaman lain:
  - gambar "di belakang teks" / "di depan teks" ditaruh di posisinya di halaman, termasuk latar halaman dari hasil **PDF ke Word**, dan kotak teks yang posisinya tetap (frame) tidak lagi ikut mengalir;
  - pemisah section "halaman berikutnya" benar-benar memulai halaman baru, jadi isi tiap halaman tidak menumpuk lalu terpotong;
  - gambar dalam grup, kanvas gambar, dan bentuk berisi gambar ikut tampil;
  - gambar EMF/WMF (logo, grafik tempelan dari Excel, clip art) diputar ulang jadi SVG di browser dengan rtf.js (MIT);
  - di dokumen panjang tanpa jeda halaman, header dan footer (beserta gambarnya) diulang di setiap halaman PDF.

Semuanya tetap diproses di browser; file tidak dikirim ke mana pun.

## 2026-11-19 — Gambar ke SVG

Satu tool baru dari roadmap, dikerjakan lebih awal atas permintaan; total sekarang **113 tools**.

- **Gambar ke SVG** (`/image-to-svg/`): jiplak logo, ikon, stiker, tanda tangan, atau ilustrasi dari PNG/JPG/WebP jadi vektor SVG yang tajam di ukuran berapa pun. Mode **Warna** (detail warna dan gabung warna mirip bisa diatur) dan **Hitam-putih** (ambang gelap, warna hasil bisa dipilih, bisa menjiplak bagian terang), bentuk garis kurva, garis lurus, atau piksel, plus bersihkan bintik dan sudut tajam. Pratinjau asli dan SVG berdampingan diperbarui otomatis setiap pengaturan berubah; hasilnya diunduh sebagai SVG atau kodenya disalin. Mesinnya VTracer (MIT) yang dikompilasi jadi wasm (137 KB, di-host sendiri) dan jalan di Web Worker, jadi halaman tidak macet. Gambar di atas 2000 px diperkecil dulu, dan muncul peringatan kalau hasilnya terlalu banyak bentuk (biasanya karena gambarnya foto).

## 2026-11-19 — Buka dokumen

Kategori baru **Buka Dokumen** dengan empat tool; total sekarang **112 tools**. Tiap tool juga bisa membuka tiga format lainnya, jadi tidak perlu mencari halaman yang pas.

- **Baca PDF** (`/pdf-reader/`): halaman digambar pdf.js, dengan lapisan teks di atasnya, jadi teks bisa diseleksi, disalin, dan dicari dengan Ctrl+F. Link ke situs web dan link di dalam dokumen (mis. daftar isi) bisa diklik. PDF berpassword bisa dibuka setelah password dimasukkan. Ada zoom, lompat ke halaman, dan layar penuh. Hanya halaman di sekitar layar yang digambar, jadi PDF ratusan halaman tetap ringan.
- **Baca Word** (`/word-reader/`): dokumen .docx tampil per halaman seperti di Word (ukuran kertas, margin, header/footer, tabel, gambar), dengan zoom, lompat halaman, dan layar penuh.
- **Baca Excel** (`/excel-reader/`): .xlsx atau .csv tampil seperti spreadsheet, lengkap dengan huruf kolom, nomor baris yang menempel saat digulir, dan tab sheet di bawah. Angka dan tanggal diformat seperti di Excel, warna, border, dan sel gabungan ikut. Baris dimuat bertahap, jadi sheet ribuan baris tetap cepat dibuka.
- **Baca PowerPoint** (`/ppt-reader/`): slide .pptx tampil sesuai tata letaknya, dan tombol **Presentasi** memutar slide satu per satu di layar penuh (panah, spasi, atau ketuk untuk pindah).
- **Bullet Word yang hilang**: bullet dari font Symbol/Wingdings (mis. `•` bawaan Word) tidak muncul di HP dan Linux karena font itu tidak ada. Sekarang diganti karakter biasa, di Baca Word maupun Word ke PDF.

Format lama (.doc, .xls, .ppt) belum bisa dibuka. Semuanya diproses di browser; file tidak dikirim ke mana pun.

## 2026-11-19 — PDF ke Word yang sama persis

- **PDF ke Word** (`/pdf-to-word/`) sekarang punya pilihan hasil **"Sama persis seperti PDF"** (bawaan). Sebelumnya hanya teks yang diambil lalu disusun ulang jadi paragraf, jadi gambar, garis tabel, warna, kolom, dan posisi hilang dan hasil Word terlihat beda dari PDF-nya. Sekarang tiap halaman Word dibuat seukuran halaman PDF: gambar, logo, garis dan warna tabel, serta latar digambar di belakang persis seperti aslinya, lalu teksnya ditaruh di atas pada posisi aslinya dengan font, ukuran, tebal/miring, warna, dan rata kanan-kiri yang sama, dan tetap bisa diedit. Teks miring/diputar dan lapisan OCR tak terlihat tetap jadi bagian gambar supaya tidak muncul dua kali. Ada pratinjau halaman sebelum diunduh. Cara lama masih ada sebagai **"Teks mengalir (mudah diedit)"** untuk yang ingin menulis ulang banyak teks.

Semuanya tetap diproses di browser; tidak ada file yang dikirim.

## 2026-11-19 — CAD & upscale

Tiga tool baru; total sekarang **108 tools**.

- **DWG ke PDF** (`/dwg-to-pdf/`): buka gambar AutoCAD (.dwg R14–2018 atau .dxf) dan simpan sebagai PDF vektor, jadi garis dan teks tetap tajam saat diperbesar. File dibaca dengan LibreDWG versi WebAssembly (±8 MB, dimuat saat tool dipakai) lalu digambar ulang: blok, dimensi, hatch berpola, tipe garis putus-putus, ketebalan garis, dan warna ByLayer/ByBlock. Pilih kertas A4–A0, arah, pas kertas atau skala 1:20–1:1000, warna asli atau hitam semua, dan matikan layer yang tidak perlu. Objek nyasar yang jauh dari gambar utama tidak lagi membuat gambar mengecil jadi titik.
- **PDF ke DWG** (`/pdf-to-dwg/`): ambil garis, kurva, lingkaran, dan teks vektor dari PDF (mis. denah hasil ekspor CAD) jadi file .dxf yang dibuka AutoCAD, BricsCAD, atau LibreCAD, lalu Save As .dwg. Skala gambar di PDF (1:1–1:1000) dan satuan hasil (mm/cm/m) bisa diatur supaya ukurannya kembali ke ukuran sebenarnya; beberapa halaman diletakkan berjajar. Hasilnya DXF, bukan DWG langsung, karena belum ada penulis DWG yang andal di browser dan file tidak boleh dikirim ke server.
- **Upscale Gambar** (`/upscale-image/`): perbesar foto 2× atau 4× dengan model Real-ESRGAN di perangkat sendiri (WebGPU bila ada, WebAssembly bila tidak). Gambar diproses per petak tanpa sambungan terlihat, transparansi PNG ikut, ada progres, tombol batal, dan penggeser sebelum/sesudah. Model (4,8 MB) dan mesinnya diunduh sekali dari situs ini.

## 2026-11-18 — Darurat: dokumen

Satu tool baru; total sekarang **128 tools**.

- **Brankas Dokumen** (`#/brankas`): simpan foto/PDF KTP, KK, BPJS, polis di IndexedDB browser ini, dienkripsi per file dengan AES-256-GCM (kunci dari PBKDF2-SHA-256 600.000 iterasi, salt acak, IV baru tiap file; nama file ikut terenkripsi). Password tidak pernah disimpan, dan sebelum brankas dibuat pengguna harus mencentang bahwa password yang lupa berarti data tidak bisa dibuka. Terkunci otomatis saat tab disembunyikan. Bisa melihat gambar/PDF di tempat, mengunduh, menghapus, serta mengekspor/memulihkan brankas terenkripsi sebagai satu file `.twlvault` untuk cadangan di perangkat lain.

Semuanya diproses di browser; tidak ada data yang dikirim.

## 2026-11-17 — Tampilan baru

Desain diganti total: gelap pekat, satu aksen hijau neon, logo baru, dan cara pakai yang dibuat untuk HP lebih dulu. Tidak ada tool yang berubah cara kerjanya.

- **Logo baru**: burung hantu dan tulisan "toowl" di header diganti monogram toowl. Favicon, ikon aplikasi (PWA), dan gambar pratinjau link ikut diganti.
- **Warna**: latar hampir hitam dengan aksen hijau neon, dipakai hanya untuk hal yang bisa diklik atau sedang dipilih; label kecil memakai huruf mono. Tema terang tetap ada (aksen teksnya hijau tua supaya terbaca). Glow, grid, dan gradasi biru→ungu dihapus.
- **Beranda di HP**: kotak cari sekarang menempel di bawah layar, dekat jempol, dan ikut naik di atas keyboard. Di atasnya ada tool yang terakhir dipakai (disimpan di browser ini saja), yang populer, dan daftar kategori. Saat mengetik, hasil bisa disaring per kategori.
- **Beranda di laptop**: kotak cari jadi command palette di tengah. `/` atau `Ctrl/⌘ + K` fokus ke kotak cari, panah atas/bawah memilih, Enter membuka.
- **Halaman tool di HP**: header diganti bar ringkas (kembali, nama tool, menu "⋯" untuk semua tools, bahasa, dan tema), jadi tool langsung terlihat tanpa menggulir. Di laptop ada jejak "Semua tools › Kategori" yang membuka daftar kategori itu (`/all/?c=<kategori>`). Area tarik-file sekarang punya tombol "Pilih file".
- **Semua tools** (`/all/`): kartu jadi ringkas, jadi satu layar HP memuat jauh lebih banyak tool. Kategori jadi satu baris yang bisa digeser dan tetap menempel di atas saat menggulir.
- **Motion**: halaman muncul dengan gerakan halus, garis header baru terlihat saat menggulir, dan ganti tema terang/gelap kini memudar. Semuanya CSS, pendek, dan mati otomatis kalau perangkat meminta gerakan dikurangi.
- **Lebih cepat**: font Geist sekarang disajikan dari situs ini sendiri (dua file, 52 KB) dan dimuat lebih awal, bukan dari Google Fonts — dua koneksi ke pihak ketiga hilang, dan janji "tanpa pihak ketiga" jadi utuh.

## 2026-11-17 — Privasi file

Dua tool baru; total sekarang **105 tools**.

- **Redaksi PDF** (`#/redact-pdf`): seret di atas pratinjau halaman untuk menandai area (bisa banyak per halaman, ada urungkan). Halaman yang ditandai dirender ulang dengan pdf.js, areanya dihitamkan, lalu menggantikan halaman asli lewat pdf-lib — jadi teks aslinya benar-benar hilang dari file, bukan cuma tertutup kotak. Halaman lain tetap utuh. Tertulis jelas bahwa teks di halaman yang diredaksi tidak bisa disalin lagi; pilihan 100/150/200 dpi, progres, dan tombol batal.
- **Enkripsi & Dekripsi File** (`#/encrypt-file`): kunci file apa saja dengan password lewat WebCrypto — AES-256-GCM, kunci dari PBKDF2-SHA-256 (600.000 iterasi, salt acak), header ikut diautentikasi. Nama file asli disimpan di dalam file `.enc` dan dipulihkan saat dibuka; file `.enc` dikenali otomatis. Password salah atau file diubah ditolak dengan pesan jelas, dan tertulis bahwa password yang lupa tidak bisa dipulihkan.

Semuanya diproses di browser; tidak ada data yang dikirim.

## 2026-11-16 — Tanda tangan & cetak

Dua tool baru; total sekarang **103 tools**.

- **Tanda Tangan ke PNG** (`#/signature-png`): gambar tanda tangan di layar (memakai ulang kanvas Tanda Tangan PDF) atau unggah foto dari kertas. Latar dibuang lewat ambang kecerahan dengan tepi lembut, bintik kecil dibersihkan, warna tinta bisa diganti (asli/hitam/biru), lalu hasilnya dipotong rapat jadi PNG transparan. Pratinjau di atas pola kotak-kotak.
- **PDF Hemat Tinta** (`#/pdf-grayscale`): ubah PDF jadi abu-abu atau hitam-putih (ambang bisa diatur) sebelum dicetak, dengan opsi latar terang jadi putih dan pilihan 100/150/200 dpi. Tiap halaman dirender ulang dengan pdf.js lalu dirakit kembali dengan pdf-lib, jadi teksnya menjadi gambar dan tidak bisa dipilih lagi — hal ini tertulis di layar. Ada progres, tombol batal, dan perbandingan ukuran sebelum/sesudah.

Semuanya diproses di browser; tidak ada data yang dikirim.

## 2026-11-15 — Kalender & data

Dua tool baru di kategori Produktivitas; total sekarang **101 tools**.

- **Hitung Weton** (`#/weton`): tanggal → hari pasaran Jawa (Legi, Pahing, Pon, Wage, Kliwon), neptu hari + pasaran, wuku, dan tanggal Jawa (dari kalender Hijriah, tahun Jawa = Hijriah + 512); juga kebalikannya, mencari tanggal dengan weton tertentu (tiap 35 hari). Hitungan kalender murni yang diuji dengan tanggal yang dikenal (17 Agustus 1945 Jumat Legi, Galungan 28 Februari 2024 Rabu Kliwon wuku Dungulan, 1 Sura 1958 = 7 Juli 2024); tanpa ramalan/primbon.
- **Cek NIK** (`#/cek-nik`): membaca susunan 16 digit NIK — provinsi, kabupaten/kota, kecamatan (tabel wilayah Kepmendagri 2025 dibundel dan dimuat terpisah saat tool dibuka), tanggal lahir (tanggal + 40 untuk perempuan, abad ditampilkan bila ambigu), dan nomor urut. Tertulis jelas bahwa ini hanya membaca format, bukan memastikan NIK terdaftar di Dukcapil, dan NIK tidak pernah disimpan atau dikirim.

Semuanya diproses di browser; tidak ada data yang dikirim.

## 2026-11-14 — Darurat: P3K & aman

Dua tool baru di kategori Darurat; total sekarang **99 tools**.

- **Panduan P3K** (`#/p3k`): kartu langkah bergambar (SVG) untuk tersedak (Heimlich, termasuk bayi), luka bakar, pendarahan, pingsan, kejang, gigitan ular, dan patah tulang, lengkap dengan daftar "jangan". Tombol telepon 112/119 selalu terlihat, tertaut ke Panduan CPR, dan teks mengikuti pedoman PMI/WHO (sumber dan tanggal pemeriksaan ada di satu file data) serta menegaskan bahwa ini bukan pengganti pelatihan.
- **Panggilan Palsu** (`#/panggilan-palsu`): layar telepon masuk tiruan dengan nama penelepon dan label yang bisa diatur, nada dering dari Web Audio dan getar, dipicu langsung atau dengan timer (10 detik sampai 5 menit). Layar penuh + Wake Lock; tombol angkat menampilkan durasi panggilan berjalan.

Semuanya diproses di browser; tidak ada data yang dikirim.

## 2026-11-13 — Darurat: medis

Dua tool baru di kategori Darurat; total sekarang **97 tools**.

- **Kartu Medis / ICE** (`#/kartu-medis`): golongan darah, alergi, obat rutin, kondisi medis, dan kontak darurat disimpan di perangkat saja. Bisa diekspor jadi wallpaper layar kunci PNG (empat ukuran layar HP) dengan kartu diletakkan di bawah area jam dan notifikasi, supaya penolong bisa membaca tanpa membuka kunci HP.
- **Panduan CPR** (`#/cpr`): ketukan 100–120 per menit dengan klik metronom dan getar, hitungan 30 tekanan : 2 napas (atau tekan saja), langkah singkat bergambar SVG, tombol telepon 112 di paling atas, dan Wake Lock agar layar tetap menyala. Teks mengikuti pedoman AHA/PMI dan menegaskan bahwa ini bukan pengganti pelatihan.

Semuanya diproses di browser; tidak ada data yang dikirim.

## 2026-11-12 — Kuliah & tabungan

Dua tool baru di kategori Produktivitas; total sekarang **95 tools**.

- **Hitung IPK** (`#/ipk`): IPS per semester dan IPK dari SKS × nilai huruf, dengan dua skala (A/AB/B/BC atau A/A-/B+). Simulasi "butuh rata-rata nilai berapa di sisa SKS supaya IPK jadi X" (memberi tahu bila sudah aman atau mustahil), plus mode nilai rapor (rata-rata berbobot). Data tersimpan di perangkat.
- **Kalkulator Tabungan & Investasi** (`#/tabungan`): bunga majemuk deposito (frekuensi bunga bulanan/3 bulan/6 bulan/tahunan, pajak bunga 20% bisa dinyalakan), nabung rutin per bulan, dan target dana ("berapa per bulan supaya mencapai Rp100 juta"). Hasil berupa grafik pertumbuhan SVG buatan sendiri dan tabel per tahun, ditandai sebagai perkiraan.

Semuanya diproses di browser; tidak ada data yang dikirim.

## 2026-11-11 — Tambah Musik ke Video

Satu tool baru di kategori Media; total sekarang **93 tools**.

- **Tambah Musik ke Video** (`#/add-music`): beri musik latar (MP3, M4A, WAV, OGG, FLAC) pada video. Volume musik dan suara asli diatur terpisah (suara asli bisa dibisukan), musik bisa dimulai dari detik tertentu, diulang bila lebih pendek dari video, diberi fade in/out, dan dikecilkan otomatis saat video bersuara (orang bicara). Video tanpa suara juga bisa. Gambar disalin tanpa di-encode ulang; hasilnya MP4.

## 2026-11-11 — Peredam Noise

Satu tool baru di kategori Media; total sekarang **92 tools**. Diambil lebih awal dari rencana Hari 42.

- **Peredam Noise** (`#/denoise`): bersihkan bising, desis, dengung, kipas, dan AC dari suara orang bicara di video maupun audio, dengan dua mesin AI yang di-host sendiri dan dimuat hanya saat dipakai: **Jernih** (DeepFilterNet 3, bawaan) yang suaranya bersih dan tidak mendem, dengan model ±13 MB yang diunduh sekali lalu tersimpan; dan **Cepat** (RNNoise, ~110 KB) untuk perangkat lemah. Kekuatan bisa dipilih (Ringan, Sedang, Penuh), lalu hasilnya dibandingkan dengan aslinya sebelum diunduh. Gambar video disalin tanpa di-encode ulang dan suaranya tetap pas dengan bibir; audio disimpan sebagai MP3, M4A, atau WAV. Pada mesin Cepat, suara di atas 6 kHz diambil dari aslinya dan hanya diredam di jeda antar ucapan, karena RNNoise sendiri membuat suara terdengar mendem.

## 2026-11-11 — Bareng teman

Dua tool baru di kategori Produktivitas; total sekarang **91 tools**.

- **Patungan & Split Bill** (`#/patungan`): bagi tagihan makan bareng per item (tiap item bisa dimakan satu orang, beberapa, atau semua) atau dibagi rata. Service dihitung dari subtotal, pajak dari subtotal + service, lalu dibagi sesuai porsi tiap orang. Sisa rupiah dibagikan dengan metode sisa terbesar sehingga jumlah semua bagian selalu pas dengan tagihan; pembulatan ke atas 100/500/1.000 menampilkan kelebihannya. Rangkuman bisa disalin atau dikirim lewat Bagikan/WhatsApp.
- **Undian & Arisan** (`#/undian`): acak nama dengan `crypto.getRandomValues` (tanpa bias modulo) dan animasi singkat (dilewati bila perangkat meminta gerak dikurangi). Mode arisan mengecualikan pemenang putaran ini sampai semua dapat giliran, lalu putaran baru dimulai. Daftar nama dan riwayat tersimpan di perangkat; hasil bisa disalin atau dibagikan.

Semuanya diproses di browser; tidak ada data yang dikirim.

## 2026-11-10 — Privasi foto

Dua tool baru di kategori Media; total sekarang **89 tools**.

- **Watermark KTP & Dokumen Identitas** (`#/watermark-ktp`): teks melintang berulang di foto KTP/SIM/paspor, bawaannya "Hanya untuk verifikasi <keperluan> · <tanggal hari ini>". Ukuran, sudut, transparansi, kerapatan, dan warna (abu/hitam/putih/merah) bisa diatur dengan pratinjau langsung. Foto digambar ulang di canvas sehingga EXIF (GPS, kamera) hilang; unduh JPG atau PNG.
- **Sensor Foto** (`#/sensor-foto`): tutup bagian foto (NIK, wajah, plat nomor, alamat) dengan kotak atau kuas. Modelnya blok hitam (bawaan), piksel besar, atau blur; piksel dan blur memakai kode sendiri (rata-rata blok dan box blur tiga lintasan), tanpa `ctx.filter` yang tidak ada di Safari. Ada peringatan bahwa blur tipis pada teks kecil bisa ditebak. Hasil digambar ulang pada resolusi asli tanpa EXIF, jadi bagian yang ditutup benar-benar hilang. Bisa diurungkan.

Semuanya diproses di browser; tidak ada file yang dikirim.

## 2026-11-09 — WhatsApp & foto

Dua tool baru di kategori Media; total sekarang **87 tools**.

- **Potong Video untuk Status WhatsApp** (`#/status-wa`): pecah video panjang jadi bagian sama panjang dengan durasi maksimal 15, 30 (bawaan), atau 60 detik, karena batas Status WhatsApp pernah berubah. Tiap bagian di-encode ulang (maks. 720p, H.264/AAC bila tersedia) dengan bitrate yang dihitung supaya di bawah 16 MB, memakai `convertMedia` dengan `trim`. Bagian diputar ulang di halaman, diunduh satuan atau semuanya sebagai ZIP.
- **Kolase Foto** (`#/kolase`): 2–9 foto dalam tata letak grid, strip tegak, strip datar, atau satu besar; urutan bisa digeser, jarak dan sudut membulat diatur, latar putih/abu/hitam, rasio 1:1, 4:5, atau 9:16 (lebar 1080 px). Foto dipotong tengah tanpa gepeng, EXIF diterapkan; unduh JPG atau PNG.

Semuanya diproses di browser; tidak ada file yang dikirim.

## 2026-11-08 — Darurat

Kategori baru **Darurat** dengan dua tool; total sekarang **85 tools**.

- **SOS & Senter** (`#/sos`): satu tombol besar yang menyalakan senter HP berkedip pola morse SOS (Chrome Android, lewat `applyConstraints({ torch })`), layar putih penuh yang berkedip, dan sirene Web Audio. Mode senter biasa nyala terus. Wake Lock menjaga layar tetap menyala. iPhone tidak mengizinkan senter dari browser, jadi di sana hanya layar yang berkedip. Jalan offline.
- **Info Darurat** (`#/darurat`): nomor darurat Indonesia (112, 110, 113, 118, 119, 115, 117, 123) sebagai tombol telepon; daftar dan tanggal pengecekannya ada di satu berkas data. "Bagikan lokasiku" mengubah koordinat GPS menjadi teks siap kirim dengan link peta dan akurasinya, lewat Web Share atau WhatsApp.

Tidak ada data yang dikirim ke server; lokasi hanya dibaca saat tombol ditekan.

## 2026-11-07 — Kesehatan

Dua tool baru di kategori Produktivitas; total sekarang **83 tools**.

- **Hitung HPL Kehamilan** (`#/hpl`): HPL dari HPHT dengan rumus Naegele (panjang siklus 21–45 hari bisa diatur) atau dari tanggal dan usia kehamilan saat USG. Menampilkan usia kehamilan dalam minggu + hari per tanggal yang dipilih, trimester, hari tersisa, dan tonggak penting (K1, USG anatomi, skrining diabetes, cukup bulan). Ditegaskan bahwa ini perkiraan dan bidan/dokter yang menentukan.
- **BMI & Berat Ideal** (`#/bmi`): BMI dengan kategori Asia-Pasifik (WHO 2000), Kemenkes RI, atau WHO global; rentang berat ideal untuk tinggi badan; dan kebutuhan kalori harian (Mifflin-St Jeor × tingkat aktivitas). Ambang kategori ada di satu berkas data. Ditegaskan bahwa ini skrining, bukan diagnosis.

Semua hitungan berjalan di browser; tidak ada data yang dikirim.

## 2026-11-06 — Cek perangkat

Satu tool baru di kategori Produktivitas; total sekarang **81 tools**.

- **Cek HP/Laptop Bekas** (`#/cek-perangkat`): daftar tes yang dicentang satu per satu — layar penuh warna hitam/putih/merah/hijau/biru untuk dead pixel, sentuh (seret jari sampai semua kotak hijau), speaker kiri/tengah/kanan, mikrofon (rekam 4 detik + putar ulang dengan indikator level), kamera depan/belakang, getar, sensor gerak/orientasi (izin di iOS), dan keyboard (tombol yang ditekan menyala). Info yang terbaca browser (resolusi, inti CPU, baterai bila ada) ditampilkan, dan ringkasan lulus/gagal bisa disalin. Tidak ada rekaman atau gambar yang disimpan atau dikirim; kamera dan mikrofon dilepas saat selesai atau tool ditutup. Berguna juga untuk tes kamera dan mic sebelum rapat online.

## 2026-11-05 — Edit PDF

Satu tool baru di kategori PDF; total sekarang **80 tools**.

- **Edit PDF** (`#/edit-pdf`): tambah teks (font Sans/Serif/Mono, tebal, ukuran, warna), gambar, kotak (garis tepi atau isi penuh), garis, centang, dan coretan bebas di halaman mana saja — untuk formulir yang bukan AcroForm. Semua tambahan bisa dipilih, digeser, diubah ukuran, dan dihapus (tombol Delete). Pratinjau memakai satuan poin halaman yang sama dengan hasilnya, dan `uprightPage` memastikan halaman yang diputar atau punya crop box tetap benar. Teks memakai font PDF bawaan (huruf Latin); karakter lain diganti "?" dengan peringatan. Kotak isi penuh hanya menutup tampilan, bukan menyensor data.

## 2026-11-04 — Listrik & gaji

Dua tools baru di kategori Produktivitas; total sekarang **79 tools**.

- **Kalkulator Token Listrik** (`#/token-listrik`): nominal pembelian token PLN menjadi perkiraan kWh menurut golongan tarif (R-1 450 VA sampai R-3 6.600 VA ke atas), setelah PPJ (bisa diatur karena beda tiap daerah), biaya admin, dan PPN bila berlaku. Isi pemakaian harian untuk melihat token cukup berapa hari. Tarif dan tanggal berlakunya ada di satu berkas; hasil ditandai perkiraan.
- **Kalkulator THR & Lembur** (`#/thr-lembur`): THR penuh (masa kerja 12 bulan atau lebih) atau prorata (bulan/12 × upah), dan upah lembur menurut PP 35/2021 — upah sejam = 1/173 upah sebulan, pengali hari kerja vs hari libur, 5 atau 6 hari kerja, termasuk hari kerja pendek — dengan rincian per jam dan beberapa baris hari sekaligus. Aturan dan sumbernya ada di satu berkas.

## 2026-11-03 — CV

Satu tool baru di kategori Produktivitas; total sekarang **77 tools**.

- **Pembuat CV** (`#/cv`): CV satu halaman yang ramah ATS — teks asli (bukan gambar), satu kolom, dan heading standar (Ringkasan, Pengalaman Kerja, Pendidikan, Keahlian, dst.). Bagian bisa diurutkan, ada tiga tata letak (Klasik, Modern, Ringkas), dan bahasa heading bisa Indonesia atau Inggris. Unduh PDF (pdf-lib) atau Word (`docx`). Data tersimpan hanya di perangkat dan bisa disimpan/dibuka lagi sebagai JSON; ada tombol contoh isian Indonesia dan Inggris.

## 2026-11-02 — Scan & OCR

Dua tool baru di kategori Gambar & Media; total sekarang **76 tools**.

- **Scan Dokumen** (`#/scan`): foto kertas dari kamera atau galeri, lalu empat sudutnya dicari otomatis sebagai tebakan awal dan bisa ditarik sendiri. Perspektif diluruskan dengan homografi di canvas (tanpa OpenCV), dengan tiga tampilan: hitam-putih tajam, abu-abu (pencahayaan diratakan), atau warna. Bisa memutar foto, menambah halaman, lalu mengunduh satu PDF (atau satu halaman sebagai JPG).
- **OCR — Foto ke Teks** (`#/ocr`): Tesseract (wasm) untuk bahasa Indonesia, Inggris, atau keduanya, dari banyak foto sekaligus. Worker, core wasm, dan data bahasa dibundel bersama situs (bukan dari CDN) dan baru diunduh saat tombol Baca teks ditekan. Hasilnya bisa diedit, disalin, atau diunduh sebagai TXT.

## 2026-11-01 — Formulir & teks

Satu tool baru dan satu peningkatan; total sekarang **74 tools**.

- **Kompres Gambar** kini punya **batas ukuran file** (100 KB, 200 KB, 500 KB, 1 MB, atau angka sendiri) untuk unggahan formulir seperti CPNS atau SNBT. Tool mencari kualitas tertinggi yang masih muat dan, bila perlu, mengecilkan dimensi bertahap; PNG otomatis dikonversi ke WebP/JPG karena PNG tidak punya kualitas. Bila tetap tidak muat, file ditandai "belum muat di batas ukuran".
- **Ubah Huruf** (`#/ubah-huruf`): HURUF BESAR, huruf kecil, Judul Tiap Kata, kalimat biasa, hapus spasi ganda, hapus baris kosong, dan satukan baris. Sekali ketuk lalu salin, ada tombol urungkan. Ditautkan dari Penghitung Kata.

## 2026-10-31 — Surat

Satu tool baru di kategori Produktivitas; total sekarang **73 tools**.

- **Generator Surat** (`#/surat`): lima jenis surat — lamaran kerja, izin tidak masuk, kuasa, pernyataan, dan pengunduran diri. Isi formulir, lihat pratinjau langsung, lalu unduh PDF (pdf-lib) atau Word (`docx`). Template ada di satu file data (`templates.ts`), dan isian terakhir hanya tersimpan di perangkat.

## 2026-10-31 — Nama baru: toowl

Situs kini bernama **toowl**: logonya teks "toowl", sementara maskot burung hantu menjadi favicon dan ikon aplikasi. Di halaman tool, tautan "Semua tools" menjadi "Kembali" ke beranda, badge "File tidak di-upload" ada di sebelah judul, dan ikon tool rata atas. Di ponsel, tool tampil lebih dulu; judul dan deskripsinya menyusul di atas "Pasang di situsmu".

## 2026-10-31 — Audit keamanan & paket npm untuk semua tools

Audit keamanan ke-72 tools. Tidak ada tool yang mengirim data ke mana pun; perbaikan yang juga berlaku di situs:

- **Word ke PDF** (tinggi): file .docx yang sengaja dibuat bisa menjalankan script lewat tombol "Print / Simpan PDF", dan memancing browser memuat URL asing saat file dibuka. Dokumen kini dibersihkan sebelum tampil, dan salinan cetaknya di-sandbox.
- **Hapus Metadata Foto**: salinan JPEG yang tertanam (pratinjau dari ponsel), Extended XMP, dan data setelah akhir file ikut terhapus. Sebelumnya GPS dan nama kamera bisa tersisa di sana. WebP kini juga didukung.
- **Kompres Gambar**: bila hasil kompresi tidak lebih kecil, file asli dikembalikan dengan metadata (termasuk GPS) dihapus, sesuai janji di layar.
- **PowerPoint ke PDF**, **PDF ke PowerPoint**: file tidak bisa lagi memuat gambar dari server luar atau menyisipkan XML lewat nama font.
- **Excel ke PDF**, **PDF ke Gambar**, **GIF ↔ MP4**, **Kalkulator Cicilan**: file atau input ekstrem (merge cell raksasa, halaman/GIF berukuran raksasa, tenor 1e9 tahun) ditolak, tidak lagi membekukan tab.
- **Kalkulator Cicilan**, **Zakat**, **Gaji Bersih**: angka seperti "12.5" kini dibaca 12,5, bukan 125.
- **Catatan**: form di pratinjau Markdown diblokir; backup atau papan Whiteboard yang rusak tidak lagi merusak aplikasi secara permanen.
- Kamera dan mikrofon (Pembaca QR, QRIS, Tuner, Rekam Suara, Rekam Latihan) selalu dilepas saat tool ditutup, termasuk ketika prompt izin masih terbuka.

**Paket npm.** Semua 72 tools kini punya paket di `packages/` (README berbahasa Inggris, custom element + API tanpa UI, belum terbit). Tool yang menyimpan data punya atribut `persist="false"`. Shortcut keyboard dan listener paste tidak lagi bocor ke halaman pemasang.

## 2026-10-30 — Harian: chat & belanja

Tiga tools baru di kategori Produktivitas; total sekarang **72 tools**.

- **Link WhatsApp** (`#/link-wa`): nomor (08…, +62…, spasi dan strip dibersihkan ke format `62…`) dan pesan opsional menjadi tombol "Chat sekarang" tanpa simpan kontak, link `wa.me` siap salin, dan QR (PNG/SVG) lewat generator QR yang sama. Nomor terakhir hanya disimpan di perangkat bila kotak "Ingat" dicentang.
- **Kalkulator Persen & Diskon** (`#/persen`): X% dari Y, Y itu berapa persen dari Z, naik/turun berapa persen, dan diskon bertingkat dengan tabel tiap langkah serta jumlah yang dihemat (50% + 20% = 60%, bukan 70%). Angka dengan titik/koma (1.500,5 atau 1,500.5) dikenali dari polanya.
- **Mana Lebih Murah** (`#/mana-lebih-murah`): beberapa kemasan (harga × isi, satuan g/kg/ml/L/pcs) diubah ke harga per satuan yang sama; yang termurah ditandai dan selisih kemasan lain ditampilkan dalam persen. Berat dan volume tidak dicampur.

**Paket npm, batch 1.** Lima tool lagi dikemas sebagai paket npm dengan README berbahasa Inggris (belum terbit): `@chalidade/password-generator`, `@chalidade/terbilang`, `@chalidade/text-diff`, `@chalidade/uuid`, dan `@chalidade/word-counter`. Masing-masing berisi custom element (`<uuid-generator>` dan seterusnya) plus API tanpa UI. Kode elemen bersama dipindah ke `packages/_shared/`, dan `scripts/new-package.mjs` membuat kerangka paket baru. `@chalidade/screen-recorder` 0.1.1 sudah terbit dengan README berbahasa Inggris, jadi tab pemasangan npm-nya kini tampil di halaman tool. Perbaikan kecil: label versi UUID kini ikut bahasa Inggris, dan batas SMS di Penghitung Kata cukup bernama "SMS".

## 2026-10-29 — Keuangan

Dua tools baru di kategori Produktivitas; total sekarang **69 tools**.

- **Kalkulator Cicilan** (`#/cicilan`): cicilan pinjaman dengan bunga flat atau anuitas (efektif), tenor dalam bulan atau tahun. Menampilkan angsuran per bulan, total bunga, total dibayar, tabel angsuran lengkap (pokok, bunga, sisa), dan ekspor CSV.
- **Kalkulator Gaji Bersih** (`#/gaji-bersih`): perkiraan gaji bersih dari gaji bruto: PPh 21 (tarif Pasal 17 atas penghasilan setahun, biaya jabatan, PTKP menurut status dan tanggungan, dirata-rata per bulan) serta potongan BPJS Kesehatan, JHT, dan JP. Semua tarif dan batas upah ada di satu berkas (`rates.ts`) bertanggal berlaku, dan hasil diberi catatan bahwa ini perkiraan, bukan nasihat pajak.

## 2026-10-28 — Usaha kecil

Dua tools baru di kategori Produktivitas; total sekarang **67 tools**.

- **QRIS Nominal** (`#/qris`): baca QRIS statis toko dari gambar, screenshot yang ditempel, atau kamera (pembaca QR yang sama dengan tool QR), isi nominal, lalu unduh QR baru sebagai PNG/SVG. Tag 54 disisipkan pada urutan yang benar, penanda tag 01 diubah ke dinamis, dan CRC-16 dihitung ulang; CRC asli diperiksa dan pengguna diberi peringatan bila tidak cocok. Tidak ada yang dikirim ke mana pun.
- **Kwitansi & Invoice** (`#/kwitansi`): isian penerima, item (jumlah × harga), diskon, dan pajak menjadi PDF A4 lewat pdf-lib. Nominal terbilang ditulis otomatis dari mesin Terbilang. Data terakhir tersimpan di browser untuk dipakai lagi; "Dokumen baru" menyimpan data pengirim saja.

## 2026-10-27 — Zakat, tasbih, terbilang

Tiga tools baru di kategori Produktivitas; total sekarang **65 tools**.

- **Kalkulator Zakat** (`#/zakat`): zakat penghasilan (nisab seperduabelas per bulan), harta/mal, emas/perak (hasil dalam gram dan rupiah), dan fitrah (2,5 kg beras per jiwa). Nisab dihitung dari harga emas yang diisi pengguna, tanpa mengambil dari internet, dengan rumus tiap langkah ditampilkan.
- **Tasbih Digital** (`#/tasbih`): penghitung besar dengan target 33/99/bebas/sendiri, getar saat target tercapai, pintasan Spasi/Enter (tambah) dan Backspace (batal satu), serta total dan riwayat putaran yang tersimpan di perangkat.
- **Terbilang** (`#/terbilang`): angka ke teks Indonesia dan Inggris sampai 18 digit, termasuk desimal, akhiran rupiah dan sen, serta pilihan huruf untuk kwitansi dan cek. Titik/koma dikenali sebagai pemisah ribuan atau desimal dari polanya.

## 2026-10-26 — Ibadah

Tiga tools baru di kategori Produktivitas; total sekarang **62 tools**.

- **Jadwal Sholat** (`#/jadwal-sholat`): waktu Imsak, Subuh, Terbit, Dhuha,
  Zuhur, Asar, Maghrib, dan Isya untuk 48 kota (bundel JSON) atau lokasi GPS,
  tampilan harian dengan penanda sholat berikutnya dan tabel sebulan yang bisa
  dicetak. Dihitung di perangkat dari posisi matahari dengan sudut Kemenag
  (Subuh 20°, Isya 18°, Asar bayangan 1×, ihtiyat 2 menit), tanpa API.
- **Arah Kiblat** (`#/arah-kiblat`): sudut kiblat dan jarak ke Ka'bah dari
  lokasi, plus kompas HP langsung lewat `DeviceOrientationEvent` (izin sensor
  di iOS) dengan petunjuk putar kiri/kanan dan peringatan kalibrasi.
- **Konversi Hijriah ⇄ Masehi** (`#/hijriah`): dua arah lewat kalender
  `islamic-umalqura` bawaan `Intl`, plus daftar hari besar Islam per tahun.
  Diberi catatan bahwa tanggal resmi Kemenag (rukyat) bisa selisih sehari.

## 2026-10-25 — Tuner lanjutan

Tidak ada tool baru; Tuner Gitar (`#/guitar-tuner`) mendapat dua tambahan, total tetap **59 tools**.

- **Biola, viola, dan cello**: tuning biola (G D A E), viola (C G D A), dan cello (C G D A). Untuk nada rendah cello (sampai C2) jendela analisis diperlebar otomatis supaya deteksi tetap stabil.
- **Nada acuan (drone)**: nada senar atau nada bebas C2–C6 yang terus berbunyi sampai dimatikan, untuk menyetem dengan telinga atau latihan intonasi. Ikut menyesuaikan pengaturan A4.

## 2026-10-24 — Musik lanjutan

Dua tools baru di kategori Musik; total sekarang **59 tools**.

- **Progresi Chord** (`#/chord-progression`): pilih pola (pop I–V–vi–IV, tahun
  50-an, syahdu, canon, ii–V–I, blues 12 birama, serta empat pola minor) dan
  kunci, lalu dengarkan dengan suara gitar atau piano pada tempo yang bisa
  diatur, 1 atau 2 birama per chord. Kunci bisa digeser per setengah nada,
  chord bisa disalin sebagai teks, dan tombol "Buka di Gitar Online" mengisi
  nampan chord Gitar lewat `?chords=C,G,Am,F`.
- **Perekam Latihan** (`#/practice-recorder`): rekam permainan dari mikrofon
  sambil metronom berbunyi, dengan hitung masuk satu birama. Klik hanya keluar
  lewat speaker sehingga tidak ikut terekam; saat putar ulang, klik dipasang
  kembali di atas rekaman (bisa digeser ±200 ms untuk latensi). Simpan sebagai
  WAV, MP3, atau M4A. Klik metronom dipindah ke `metronome/click.ts` agar
  dipakai bersama.

## 2026-10-23 — Developer

Tiga tools baru di kategori Developer; total sekarang **57 tools**.

- **Encode / Decode** (`#/encode-decode`): Base64 teks (UTF-8, opsi URL-safe),
  URL encode (komponen atau seluruh URL), HTML entities, dan baca token JWT:
  header, payload, waktu `iat`/`nbf`/`exp` beserta status kedaluwarsa. Tanda
  tangan tidak diverifikasi, dan token tidak dikirim ke mana pun.
- **Generator UUID** (`#/uuid`): UUID v4 (acak) dan v7 (urut waktu), 1–1000
  sekaligus, huruf besar, tanpa tanda hubung, atau dengan kurung kurawal. Semua
  lewat `crypto.getRandomValues`.
- **Bandingkan Teks** (`#/text-diff`): diff per baris dengan sorotan per kata
  pada baris yang berubah, tampilan gabung atau berdampingan, opsi abaikan huruf
  besar/kecil dan spasi, serta tombol tukar kedua teks.

## 2026-10-22 — Hitung sehari-hari

Dua tools baru di kategori Produktivitas; total sekarang **54 tools**.

- **Konversi Satuan** (`#/unit-converter`): panjang, berat (termasuk ons dan
  kuintal), luas (are, hektare, tumbak), volume, suhu (Celsius, Fahrenheit,
  Kelvin, Reamur), kecepatan, dan data (KB/MB desimal dan KiB/MiB biner). Bisa
  mengetik koma desimal, ada tombol tukar, dan tabel hasil ke semua satuan
  sekaligus.
- **Kalkulator Tanggal** (`#/date-calculator`): umur tepat (tahun, bulan, hari)
  dengan hitung mundur ulang tahun, selisih dua tanggal, jumlah hari kerja
  dengan libur nasional dan cuti bersama Indonesia 2025–2026 (dibundel sebagai
  JSON, tanpa API luar), serta tambah/kurang hari, minggu, bulan, tahun, atau
  hari kerja.

## 2026-10-21 — Teks & keamanan

Dua tools baru di kategori Produktivitas; total sekarang **52 tools**.

- **Pembuat Password** (`#/password-generator`): password acak 4–64 karakter
  (huruf kecil/besar, angka, simbol, hindari karakter yang mirip) atau passphrase
  3–10 kata Indonesia/Inggris. Memakai `crypto.getRandomValues` tanpa bias, ada
  bar kekuatan dengan bit entropi dan estimasi waktu menebak, plus mode cek
  password yang kamu ketik (tidak dikirim atau disimpan).
- **Penghitung Kata** (`#/word-counter`): kata, karakter (dengan/tanpa spasi),
  kalimat, paragraf, baris, waktu baca dan bicara, serta batas karakter X,
  Instagram, TikTok, WhatsApp status, LinkedIn, SMS, judul SEO, dan meta
  description.

## 2026-10-20 — PDF

Dua tools baru di kategori Edit & Amankan PDF; total sekarang **50 tools**.

- **Atur Halaman PDF** (`#/organize-pdf`): thumbnail semua halaman yang bisa
  diseret untuk mengubah urutan, lalu putar kiri/kanan, duplikat, atau hapus
  per halaman, dan simpan sebagai PDF baru. Ada tombol “Kembalikan” untuk
  mengulang dari awal. Pratinjau lewat pdf.js, penyusunan lewat pdf-lib.
- **Nomor Halaman PDF** (`#/page-numbers`): nomor di enam posisi (atas/bawah ×
  kiri/tengah/kanan), format `1`, `1 / 10`, `Halaman 1`, atau `- 1 -`, ukuran
  huruf, halaman awal (sampul bisa dilewati), dan nomor pertama. Halaman yang
  diputar ikut benar, dan pratinjau memakai perhitungan posisi yang sama.

**Bisa ditemukan di Google**
- Setiap tool sekarang punya alamat sendiri: `chalidade.github.io/tools/<tool>/`
  (Indonesia) dan `chalidade.github.io/tools/en/<tool>/` (English), masing-masing
  dengan judul, deskripsi, dan teks yang bisa dibaca mesin pencari. Klik hasil
  Google langsung membuka tool-nya.
- Bahasa halaman mengikuti alamatnya; tombol ID/EN pindah ke alamat bahasa
  lain dan tetap diingat.
- `sitemap.xml` untuk semua 102 halaman, dan bagian “Kenapa aman dipakai” plus
  tautan ke tool sejenis di bawah setiap tool.
- Tautan lama `#/<tool>` tetap jalan (dialihkan ke alamat baru), begitu juga
  embed `#/<tool>?embed` di situs lain.
- Kata kunci pencarian: “vn”, “voice note”, “whatsapp”, dan “video” kini
  menemukan Kompres Audio (yang memang bisa mengubah voice note dan video ke MP3).

## 2026-10-19 — Foto & gambar

Tiga tools baru di kategori Media; total sekarang **48 tools**.

- **Ubah Format Gambar** (`#/convert-image`): HEIC (foto iPhone), WebP, AVIF,
  PNG, JPG, GIF, BMP, dan SVG ke JPG, PNG, atau WebP, banyak file sekaligus
  (diunduh sebagai ZIP). HEIC didekode libheif (wasm) yang dibundel dan
  di-host sendiri, hanya dimuat saat ada file HEIC. Transparansi diratakan ke
  putih untuk JPG.
- **Pas Foto** (`#/pas-foto`): potong ke 2×3, 3×4, atau 4×6 dengan geser dan
  zoom, ganti latar merah/biru/putih (dikenali dari warna tepi atas foto lewat
  mesin `remove-background`, toleransi bisa diatur), lalu susun di kertas 4R
  atau A4 pada 300 dpi dengan garis potong. Simpan sebagai JPG, PNG, atau PDF.
- **Hapus Metadata Foto** (`#/strip-exif`): menampilkan EXIF (kamera, lensa,
  tanggal, bukaan, ISO, lokasi GPS dengan peta teks), lalu menyimpan ulang tanpa
  metadata. JPG dan PNG dibersihkan tanpa mengubah gambarnya; WebP dan foto
  yang miring lewat tanda orientasi disimpan ulang.

## 2026-10-18 — Beranda ringan & kategori Musik

**Beranda**
- Kota RPG yang bisa dijelajahi dihapus; beranda kini cuma judul singkat,
  pencarian, kategori, dan kartu tools.
- Library animasi `motion` dilepas. JS utama 518 kB → 278 kB, CSS 95 kB → 65 kB.

**Kategori baru: Musik** (7 tools, semuanya pakai Web Audio bawaan browser, tanpa library tambahan)
- **Tuner Gitar** (`#/guitar-tuner`): stem lewat mikrofon untuk gitar (Standar,
  Drop D, turun ½ nada, DADGAD, Open G), bass 4 senar, dan ukulele, plus mode kromatik.
  Senar dideteksi otomatis, ada nada acuan, dan A4 bisa diatur.
- **Metronom** (`#/metronome`): 30–300 BPM dengan aksen, ketukan per birama,
  pembagian ketukan, ketuk tempo, dan pintasan keyboard.
- **Kamus Chord & Transpose** (`#/chords`): diagram gitar dan ukulele untuk
  12 kunci × 16 jenis chord yang bisa dibunyikan, plus transpose chord lagu
  dengan saran capo.
- **Deteksi BPM & Kunci Lagu** (`#/bpm-key`): tempo, kunci, kode Camelot, dan
  chord yang cocok dari file lagu. Hasilnya bisa dibuka langsung di Metronom.
- **Piano Online** (`#/piano`): suara disintesis di browser tanpa file sampel.
  Bisa dimainkan dengan mouse, multi-jari, keyboard komputer, atau keyboard MIDI,
  plus sustain dan nama chord yang sedang ditekan.
- **Gitar Online** (`#/guitar`): genjreng chord dengan usapan jari, petik bebas
  di fretboard, capo, suara akustik/listrik/distorsi, dan iringan otomatis dengan
  6 pola genjrengan.
- **Piano Online** diperluas: 88 tuts penuh dengan peta mini dan pilihan
  lebar tampilan, 6 pilihan suara (grand, elektrik, organ, harpsichord, string,
  kotak musik), dan mode **Latihan** dengan 7 lagu domain publik, tangga nada,
  serta impor file MIDI. Tuts berikutnya menyala dan menunggu ditekan, ada demo,
  dan ada skor.
- **Drum Online** (`#/drums`): 9 pad drum yang bisa dipukul dengan jari,
  keyboard, atau drum elektrik (MIDI). Ada juga sequencer 16 langkah dengan
  aksen, swing, dan 9 pola siap pakai (rock, pop, disco, funk, hip-hop, shuffle,
  bossa nova, reggae, dangdut).

**Aplikasi & layar penuh**
- Situs bisa **dipasang sebagai aplikasi** di HP dan komputer lewat tombol
  "Pasang aplikasi" di header (di iPhone: Bagikan → Tambahkan ke Layar Utama).
  Aplikasinya terbuka tanpa bilah browser, dan tool yang pernah dibuka tetap
  jalan saat offline.
- **Layar penuh** untuk Piano, Gitar, dan Drum. Di HP layar diputar ke posisi
  mendatar, dan instrumen mengisi seluruh layar (piano: 2 oktaf dengan tuts
  besar di HP).
- Tool yang gagal dimuat (offline, atau tab lama setelah update) sekarang
  menampilkan pesan dan tombol muat ulang, bukan halaman kosong.

**Perbaikan**
- Tuner Gitar: nada sangat tinggi (di atas ~1 kHz, mode kromatik) kadang terbaca
  satu kuint lebih rendah. Penyebabnya sinyal di-downsample terlalu jauh sebelum
  dianalisis.

Total tools: 38 → 45.
