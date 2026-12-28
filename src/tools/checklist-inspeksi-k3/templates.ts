import { tr } from '@/lib/i18n'

// Starting checklists. Items follow common Indonesian inspection forms:
// APAR per Permenakertrans PER.04/MEN/1980, scaffolding per Permenaker
// 9/2016 (work at height), first-aid boxes per Permenakertrans PER.15/MEN/VIII/2008.

export const TEMPLATES = () => ({
  apd: {
    name: tr('APD pekerja', 'Worker PPE'),
    items: [tr('Helm keselamatan dipakai dan tidak retak', 'Hard hat worn and not cracked'), tr('Sepatu keselamatan', 'Safety shoes'), tr('Rompi reflektif', 'High-visibility vest'), tr('Kacamata pelindung saat menggerinda/memotong', 'Eye protection when grinding/cutting'), tr('Sarung tangan sesuai pekerjaan', 'Gloves suitable for the task'), tr('Pelindung telinga di area bising (> 85 dB)', 'Hearing protection in noisy areas (> 85 dB)'), tr('Masker/respirator di area debu atau bahan kimia', 'Mask/respirator for dust or chemicals'), tr('Full body harness saat bekerja di ketinggian > 1,8 m', 'Full body harness above 1.8 m')],
  },
  apar: {
    name: tr('APAR', 'Fire extinguishers'),
    items: [tr('Tekanan di jarum hijau', 'Gauge in the green'), tr('Segel dan pin pengaman utuh', 'Seal and safety pin intact'), tr('Selang dan nozzle tidak retak/tersumbat', 'Hose and nozzle not cracked/blocked'), tr('Tabung tidak berkarat atau penyok', 'Cylinder not rusted or dented'), tr('Label & tanggal isi ulang masih berlaku', 'Label and refill date still valid'), tr('Tanda APAR terlihat, tidak terhalang', 'Sign visible, not obstructed'), tr('Puncak tabung maks. 1,2 m dari lantai', 'Top no higher than 1.2 m from the floor'), tr('Jarak antar APAR ≤ 15 m', 'No more than 15 m between extinguishers')],
  },
  scaffold: {
    name: tr('Perancah (scaffolding)', 'Scaffolding'),
    items: [tr('Base plate/jack di landasan kuat dan rata', 'Base plates on firm, level ground'), tr('Cross brace terpasang lengkap', 'Cross braces all fitted'), tr('Papan kerja penuh, terikat, tanpa celah', 'Platform fully boarded and secured'), tr('Pagar pengaman (guardrail) & toe board', 'Guardrails and toe boards'), tr('Tangga akses aman', 'Safe access ladder'), tr('Diikat ke bangunan bila tinggi > 4× lebar dasar', 'Tied in when taller than 4× base width'), tr('Tag inspeksi (hijau/merah) terpasang', 'Inspection tag (green/red) in place'), tr('Tidak ada kabel listrik terbuka di dekatnya', 'No exposed power lines nearby')],
  },
  p3k: {
    name: tr('Kotak P3K', 'First-aid box'),
    items: [tr('Kotak mudah dijangkau dan bertanda', 'Box easy to reach and marked'), tr('Kasa steril dan perban cukup', 'Enough sterile gauze and bandages'), tr('Plester dan kapas', 'Plasters and cotton'), tr('Antiseptik / povidone iodine', 'Antiseptic / povidone iodine'), tr('Gunting, pinset, sarung tangan sekali pakai', 'Scissors, tweezers, disposable gloves'), tr('Tidak ada isi kedaluwarsa', 'Nothing expired'), tr('Daftar isi dan petugas P3K tertempel', 'Contents list and first-aider posted')],
  },
  listrik: {
    name: tr('Instalasi listrik', 'Electrical'),
    items: [tr('Panel tertutup dan berlabel', 'Panels closed and labelled'), tr('Tidak ada kabel terkelupas', 'No damaged insulation'), tr('Stop kontak tidak bertumpuk (overload)', 'No overloaded sockets'), tr('ELCB/RCD berfungsi (tombol test)', 'RCD trips on test'), tr('Grounding terpasang', 'Earthing connected'), tr('Area panel bebas barang (≥ 1 m)', 'Panel area kept clear (≥ 1 m)')],
  },
  housekeeping: {
    name: tr('Housekeeping / 5R', 'Housekeeping / 5S'),
    items: [tr('Jalur jalan dan evakuasi bebas hambatan', 'Walkways and exits clear'), tr('Lantai kering, tidak licin', 'Floors dry, not slippery'), tr('Material tersusun rapi dan stabil', 'Materials stacked neatly and stable'), tr('Sampah dipilah dan dibuang', 'Waste sorted and removed'), tr('Bahan kimia berlabel dan ada MSDS', 'Chemicals labelled with SDS'), tr('Penerangan cukup', 'Lighting adequate')],
  },
})

export type TemplateKey = keyof ReturnType<typeof TEMPLATES>
