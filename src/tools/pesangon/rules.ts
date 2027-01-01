/** UU 27/2026 (Pasal 231–250) — kept in one file so it is easy to update when the rules change. */
export const RULES_AS_OF = '2026-12-25'
export const RULES_SOURCE = 'UU 27/2026'

/** Pasal 232 ayat (2): uang pesangon, in months of wage by whole years of service. [minYears, months] */
export const PESANGON_TABLE: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9],
]
/** Pasal 232 ayat (3): uang penghargaan masa kerja. Below 3 years there is none. */
export const UPMK_TABLE: [number, number][] = [
  [3, 2], [6, 3], [9, 4], [12, 5], [15, 6], [18, 7], [21, 8], [24, 10],
]
/** Leave not yet taken is paid at wage / this divisor per day (common practice; the law sets no divisor). */
export const LEAVE_DIVISOR = 25

export interface Reason {
  id: string
  label: [string, string]
  pasal: string
  /** × the pesangon table value */
  pesangon: number
  /** × the UPMK table value */
  upmk: number
  /** Uang pisah, in months of wage: the legal minimum when the company sets none */
  pisah?: number
  note?: [string, string]
}

/** Termination before this date still follows PP 35/2021, whose multipliers differ. */
export const RULES_SINCE = '2026-10-28'

const PISAH: [string, string] = [
  'Uang pisah minimal 1 bulan upah bila tidak diatur di perjanjian kerja, peraturan perusahaan, atau PKB (Pasal 233); aturan perusahaan yang lebih baik yang berlaku.',
  'Separation pay ("uang pisah") is at least 1 month of wage when the contract, company rules or CBA set none (Article 233); better company terms apply.',
]

export const REASONS: Reason[] = [
  { id: 'tutup-rugi', label: ['Perusahaan tutup karena rugi 2 tahun berturut-turut', 'Company closes after 2 straight years of losses'], pasal: 'Pasal 237', pesangon: 1, upmk: 1 },
  { id: 'tutup-pemilik', label: ['Perusahaan tutup permanen atas keputusan pemilik', 'Company closes for good by the owner’s decision'], pasal: 'Pasal 238', pesangon: 1, upmk: 1.5 },
  { id: 'kahar', label: ['Keadaan memaksa (kahar)', 'Force majeure'], pasal: 'Pasal 239', pesangon: 1, upmk: 1 },
  { id: 'pailit', label: ['Perusahaan dalam PKPU atau pailit', 'Company in debt suspension (PKPU) or bankrupt'], pasal: 'Pasal 240', pesangon: 1, upmk: 1 },
  { id: 'merger-pekerja', label: ['Merger / pengambilalihan / pemisahan, pekerja tidak bersedia lanjut', 'Merger / takeover / split, employee declines to continue'], pasal: 'Pasal 236 ayat (1)', pesangon: 1, upmk: 1 },
  { id: 'merger-pengusaha', label: ['Merger / pengambilalihan / pemisahan, pengusaha tidak bersedia menerima', 'Merger / takeover / split, employer declines to take the employee'], pasal: 'Pasal 236 ayat (2)', pesangon: 2, upmk: 1 },
  { id: 'kesalahan-pengusaha', label: ['Pekerja minta PHK karena perbuatan pengusaha (mis. upah telat 3 bulan, penganiayaan)', 'Employee asks to leave over the employer’s conduct (e.g. wages 3 months late, abuse)'], pasal: 'Pasal 241 ayat (1)', pesangon: 2, upmk: 1 },
  { id: 'pelanggaran', label: ['Pelanggaran perjanjian kerja / peraturan (setelah SP 3)', 'Breach of contract / rules (after third warning)'], pasal: 'Pasal 244', pesangon: 1, upmk: 1 },
  { id: 'pensiun', label: ['Pensiun', 'Retirement'], pasal: 'Pasal 247', pesangon: 2, upmk: 1 },
  { id: 'sakit', label: ['Sakit berkepanjangan / cacat akibat kecelakaan kerja (lebih dari 12 bulan)', 'Long illness / disability from a work accident (over 12 months)'], pasal: 'Pasal 246', pesangon: 2, upmk: 2 },
  { id: 'meninggal', label: ['Pekerja meninggal dunia (untuk ahli waris)', 'Employee dies (paid to heirs)'], pasal: 'Pasal 249', pesangon: 2, upmk: 1 },
  { id: 'ditahan', label: ['Ditahan pihak berwajib 6 bulan, tanpa kerugian perusahaan', 'Detained by the authorities for 6 months, no loss to the company'], pasal: 'Pasal 245 ayat (4)', pesangon: 0, upmk: 1 },
  { id: 'ditahan-rugi', label: ['Ditahan pihak berwajib 6 bulan, menimbulkan kerugian perusahaan', 'Detained by the authorities for 6 months, causing a loss to the company'], pasal: 'Pasal 245 ayat (3)', pesangon: 0, upmk: 0, pisah: 1, note: PISAH },
  { id: 'resign', label: ['Mengundurkan diri atas kemauan sendiri', 'Resignation'], pasal: 'Pasal 242', pesangon: 0, upmk: 0, pisah: 1, note: PISAH },
  { id: 'mangkir', label: ['Mangkir 5 hari kerja atau lebih (dianggap mengundurkan diri)', 'Absent 5+ working days (treated as resignation)'], pasal: 'Pasal 243', pesangon: 0, upmk: 0, pisah: 1, note: PISAH },
]
