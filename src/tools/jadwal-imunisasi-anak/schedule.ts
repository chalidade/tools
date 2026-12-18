// Indonesia's national routine immunisation programme (Kemenkes: Permenkes
// 12/2017 plus the PCV, rotavirus, IPV-2 and HPV additions rolled out
// 2022–2024). Age in days from birth for the recommended date.

export interface Dose {
  vaccine: string
  ageDays: number
  age: [string, string]
  note?: [string, string]
}

const M = 30.4375
export const KEMENKES: Dose[] = [
  { vaccine: 'Hepatitis B (HB0)', ageDays: 0, age: ['< 24 jam', '< 24 hours'] },
  { vaccine: 'BCG', ageDays: Math.round(1 * M), age: ['1 bulan', '1 month'], note: ['Paling lambat sebelum 1 tahun', 'At the latest before 1 year'] },
  { vaccine: 'Polio tetes (OPV) 1', ageDays: Math.round(1 * M), age: ['1 bulan', '1 month'] },
  { vaccine: 'DPT-HB-Hib 1', ageDays: Math.round(2 * M), age: ['2 bulan', '2 months'] },
  { vaccine: 'Polio tetes (OPV) 2', ageDays: Math.round(2 * M), age: ['2 bulan', '2 months'] },
  { vaccine: 'PCV 1', ageDays: Math.round(2 * M), age: ['2 bulan', '2 months'] },
  { vaccine: 'Rotavirus 1', ageDays: Math.round(2 * M), age: ['2 bulan', '2 months'] },
  { vaccine: 'DPT-HB-Hib 2', ageDays: Math.round(3 * M), age: ['3 bulan', '3 months'] },
  { vaccine: 'Polio tetes (OPV) 3', ageDays: Math.round(3 * M), age: ['3 bulan', '3 months'] },
  { vaccine: 'PCV 2', ageDays: Math.round(3 * M), age: ['3 bulan', '3 months'] },
  { vaccine: 'Rotavirus 2', ageDays: Math.round(3 * M), age: ['3 bulan', '3 months'] },
  { vaccine: 'DPT-HB-Hib 3', ageDays: Math.round(4 * M), age: ['4 bulan', '4 months'] },
  { vaccine: 'Polio tetes (OPV) 4', ageDays: Math.round(4 * M), age: ['4 bulan', '4 months'] },
  { vaccine: 'Polio suntik (IPV) 1', ageDays: Math.round(4 * M), age: ['4 bulan', '4 months'] },
  { vaccine: 'Rotavirus 3', ageDays: Math.round(4 * M), age: ['4 bulan', '4 months'] },
  { vaccine: 'Campak-Rubela (MR) 1', ageDays: Math.round(9 * M), age: ['9 bulan', '9 months'] },
  { vaccine: 'Polio suntik (IPV) 2', ageDays: Math.round(9 * M), age: ['9 bulan', '9 months'] },
  { vaccine: 'Japanese Encephalitis (JE)', ageDays: Math.round(10 * M), age: ['10 bulan', '10 months'], note: ['Di daerah endemis', 'In endemic areas'] },
  { vaccine: 'PCV 3 (lanjutan)', ageDays: Math.round(12 * M), age: ['12 bulan', '12 months'] },
  { vaccine: 'DPT-HB-Hib lanjutan', ageDays: Math.round(18 * M), age: ['18 bulan', '18 months'] },
  { vaccine: 'Campak-Rubela (MR) lanjutan', ageDays: Math.round(18 * M), age: ['18 bulan', '18 months'] },
  { vaccine: 'DT (BIAS)', ageDays: Math.round(7 * 365.25), age: ['Kelas 1 SD', 'Grade 1'], note: ['Bulan Imunisasi Anak Sekolah, ±7 tahun', 'School programme, ≈7 years'] },
  { vaccine: 'Campak-Rubela (MR) (BIAS)', ageDays: Math.round(7 * 365.25), age: ['Kelas 1 SD', 'Grade 1'] },
  { vaccine: 'Td (BIAS)', ageDays: Math.round(8 * 365.25), age: ['Kelas 2 SD', 'Grade 2'] },
  { vaccine: 'Td (BIAS)', ageDays: Math.round(11 * 365.25), age: ['Kelas 5 SD', 'Grade 5'] },
  { vaccine: 'HPV 1 (anak perempuan)', ageDays: Math.round(11 * 365.25), age: ['Kelas 5 SD', 'Grade 5'] },
  { vaccine: 'HPV 2 (anak perempuan)', ageDays: Math.round(12 * 365.25), age: ['Kelas 6 SD', 'Grade 6'] },
]
