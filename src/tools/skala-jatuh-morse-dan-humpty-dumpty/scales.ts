// Morse Fall Scale (Morse 1989) for adults and the Humpty Dumpty Falls Scale
// (Hill-Rodriguez et al. 2009) for children; options and points as published.

export interface Item {
  id: string
  q: [string, string]
  opts: { pts: number; label: [string, string] }[]
}

export const MORSE: Item[] = [
  { id: 'hist', q: ['Riwayat jatuh (3 bulan terakhir / saat ini)', 'History of falling (recent or this admission)'], opts: [{ pts: 0, label: ['Tidak', 'No'] }, { pts: 25, label: ['Ya', 'Yes'] }] },
  { id: 'dx2', q: ['Diagnosis sekunder (lebih dari satu diagnosis)', 'Secondary diagnosis'], opts: [{ pts: 0, label: ['Tidak', 'No'] }, { pts: 15, label: ['Ya', 'Yes'] }] },
  {
    id: 'aid',
    q: ['Alat bantu jalan', 'Ambulatory aid'],
    opts: [
      { pts: 0, label: ['Tidak ada / tirah baring / dibantu perawat', 'None / bed rest / nurse assist'] },
      { pts: 15, label: ['Kruk / tongkat / walker', 'Crutches / cane / walker'] },
      { pts: 30, label: ['Berpegangan pada perabot', 'Holds on to furniture'] },
    ],
  },
  { id: 'iv', q: ['Terpasang infus / heparin lock', 'IV therapy / heparin lock'], opts: [{ pts: 0, label: ['Tidak', 'No'] }, { pts: 20, label: ['Ya', 'Yes'] }] },
  {
    id: 'gait',
    q: ['Cara berjalan / berpindah', 'Gait'],
    opts: [
      { pts: 0, label: ['Normal / tirah baring / tidak bergerak', 'Normal / bed rest / immobile'] },
      { pts: 10, label: ['Lemah', 'Weak'] },
      { pts: 20, label: ['Terganggu', 'Impaired'] },
    ],
  },
  {
    id: 'mental',
    q: ['Status mental', 'Mental status'],
    opts: [
      { pts: 0, label: ['Sadar akan kemampuan diri', 'Oriented to own ability'] },
      { pts: 15, label: ['Lupa / melebihkan kemampuan', 'Overestimates / forgets limitations'] },
    ],
  },
]

export const HUMPTY: Item[] = [
  { id: 'age', q: ['Usia', 'Age'], opts: [{ pts: 4, label: ['< 3 tahun', '< 3 years'] }, { pts: 3, label: ['3–7 tahun', '3–7 years'] }, { pts: 2, label: ['7–13 tahun', '7–13 years'] }, { pts: 1, label: ['≥ 13 tahun', '≥ 13 years'] }] },
  { id: 'sex', q: ['Jenis kelamin', 'Gender'], opts: [{ pts: 2, label: ['Laki-laki', 'Male'] }, { pts: 1, label: ['Perempuan', 'Female'] }] },
  {
    id: 'dx',
    q: ['Diagnosis', 'Diagnosis'],
    opts: [
      { pts: 4, label: ['Kelainan neurologis', 'Neurological diagnosis'] },
      { pts: 3, label: ['Gangguan oksigenasi (napas, dehidrasi, anemia, anoreksia, sinkop/pusing)', 'Altered oxygenation (respiratory, dehydration, anaemia, anorexia, syncope/dizziness)'] },
      { pts: 2, label: ['Gangguan perilaku / psikiatri', 'Psych / behavioural disorders'] },
      { pts: 1, label: ['Diagnosis lain', 'Other diagnosis'] },
    ],
  },
  {
    id: 'cog',
    q: ['Gangguan kognitif', 'Cognitive impairment'],
    opts: [
      { pts: 3, label: ['Tidak sadar akan keterbatasan', 'Not aware of limitations'] },
      { pts: 2, label: ['Lupa akan keterbatasan', 'Forgets limitations'] },
      { pts: 1, label: ['Orientasi baik terhadap kemampuan', 'Oriented to own ability'] },
    ],
  },
  {
    id: 'env',
    q: ['Faktor lingkungan', 'Environmental factors'],
    opts: [
      { pts: 4, label: ['Riwayat jatuh / bayi-balita ditempatkan di tempat tidur dewasa', 'History of falls / infant-toddler placed in a bed'] },
      { pts: 3, label: ['Memakai alat bantu / bayi-balita di boks / perabot, pencahayaan', 'Uses assistive devices / infant-toddler in crib / furniture, lighting'] },
      { pts: 2, label: ['Pasien di tempat tidur', 'Patient placed in bed'] },
      { pts: 1, label: ['Area rawat jalan', 'Outpatient area'] },
    ],
  },
  {
    id: 'sed',
    q: ['Respons terhadap operasi / sedasi / anestesi', 'Response to surgery / sedation / anaesthesia'],
    opts: [
      { pts: 3, label: ['Dalam 24 jam', 'Within 24 hours'] },
      { pts: 2, label: ['Dalam 48 jam', 'Within 48 hours'] },
      { pts: 1, label: ['> 48 jam / tidak ada', '> 48 hours / none'] },
    ],
  },
  {
    id: 'med',
    q: ['Penggunaan obat', 'Medication usage'],
    opts: [
      { pts: 3, label: ['Beberapa: sedatif, hipnotik, barbiturat, fenotiazin, antidepresan, laksatif/diuretik, narkotik', 'Multiple: sedatives, hypnotics, barbiturates, phenothiazines, antidepressants, laxatives/diuretics, narcotics'] },
      { pts: 2, label: ['Salah satu obat di atas', 'One of the above'] },
      { pts: 1, label: ['Obat lain / tidak ada', 'Other / none'] },
    ],
  },
]

export function morseRisk(score: number): { level: 'none' | 'low' | 'high'; label: [string, string] } {
  if (score >= 45) return { level: 'high', label: ['Risiko tinggi', 'High risk'] }
  if (score >= 25) return { level: 'low', label: ['Risiko rendah', 'Low risk'] }
  return { level: 'none', label: ['Tidak berisiko', 'No risk'] }
}
export function humptyRisk(score: number): { level: 'low' | 'high'; label: [string, string] } {
  return score >= 12 ? { level: 'high', label: ['Risiko tinggi', 'High risk'] } : { level: 'low', label: ['Risiko rendah', 'Low risk'] }
}

export const ACTIONS: Record<string, [string, string][]> = {
  none: [['Perawatan dasar: orientasi ruangan, bel dalam jangkauan, rem tempat tidur terkunci, lantai kering.', 'Basic care: orient to the room, call bell in reach, bed brakes on, dry floor.']],
  low: [
    ['Pencegahan jatuh standar: tempat tidur posisi rendah, pagar terpasang, alas kaki antislip, pencahayaan cukup.', 'Standard fall prevention: low bed, side rails up, non-slip footwear, good lighting.'],
    ['Edukasi pasien dan keluarga; kaji ulang tiap shift atau bila kondisi berubah.', 'Educate patient and family; reassess every shift or when the condition changes.'],
  ],
  high: [
    ['Pasang penanda risiko jatuh (gelang/stiker kuning) di pasien, tempat tidur dan rekam medis.', 'Apply a fall-risk marker (yellow band/sticker) on the patient, bed and chart.'],
    ['Tempatkan dekat nurse station, dampingi saat ke kamar mandi atau berpindah, cek berkala.', 'Place near the nurses’ station, assist to toilet and transfers, round regularly.'],
    ['Tinjau obat yang menambah risiko bersama dokter/apoteker; kaji ulang tiap shift.', 'Review risk-raising medicines with doctor/pharmacist; reassess every shift.'],
  ],
}
