// Bedside scores, as published:
//  GCS (Teasdale & Jennett 1974), qSOFA (Seymour et al., JAMA 2016),
//  CURB-65 (Lim et al., Thorax 2003), Wells for PE (Wells et al. 2000/2001),
//  CHA₂DS₂-VASc (Lip et al., Chest 2010), NEWS2 (Royal College of Physicians 2017).

type L = [string, string]
export interface Choice {
  id: string
  q: L
  opts: { pts: number; label: L }[]
}
export interface Score {
  id: string
  name: string
  what: L
  items: Choice[]
  band: (s: number) => { label: L; level: 0 | 1 | 2 }
  source: string
}

const yes = (id: string, q: L, pts = 1): Choice => ({ id, q, opts: [{ pts: 0, label: ['Tidak', 'No'] }, { pts, label: ['Ya', 'Yes'] }] })

export const SCORES: Score[] = [
  {
    id: 'gcs',
    name: 'GCS',
    what: ['Tingkat kesadaran (Glasgow Coma Scale)', 'Level of consciousness (Glasgow Coma Scale)'],
    items: [
      { id: 'e', q: ['Mata (E)', 'Eye (E)'], opts: [[4, 'Spontan', 'Spontaneous'], [3, 'Terhadap suara', 'To sound'], [2, 'Terhadap nyeri', 'To pain'], [1, 'Tidak ada', 'None']].map(([p, a, b]) => ({ pts: p as number, label: [a as string, b as string] })) },
      { id: 'v', q: ['Verbal (V)', 'Verbal (V)'], opts: [[5, 'Orientasi baik', 'Oriented'], [4, 'Bingung', 'Confused'], [3, 'Kata-kata tidak tepat', 'Inappropriate words'], [2, 'Suara tidak jelas', 'Incomprehensible sounds'], [1, 'Tidak ada', 'None']].map(([p, a, b]) => ({ pts: p as number, label: [a as string, b as string] })) },
      { id: 'm', q: ['Motorik (M)', 'Motor (M)'], opts: [[6, 'Mengikuti perintah', 'Obeys commands'], [5, 'Melokalisasi nyeri', 'Localises pain'], [4, 'Menarik (fleksi normal)', 'Withdraws (normal flexion)'], [3, 'Fleksi abnormal (dekortikasi)', 'Abnormal flexion (decorticate)'], [2, 'Ekstensi (deserebrasi)', 'Extension (decerebrate)'], [1, 'Tidak ada', 'None']].map(([p, a, b]) => ({ pts: p as number, label: [a as string, b as string] })) },
    ],
    band: (s) => (s >= 13 ? { label: ['Cedera otak ringan (13–15)', 'Mild (13–15)'], level: 0 } : s >= 9 ? { label: ['Sedang (9–12)', 'Moderate (9–12)'], level: 1 } : { label: ['Berat (≤ 8), pertimbangkan proteksi jalan napas', 'Severe (≤ 8), consider airway protection'], level: 2 }),
    source: 'Teasdale G, Jennett B. Lancet 1974;2:81–84.',
  },
  {
    id: 'qsofa',
    name: 'qSOFA',
    what: ['Skrining sepsis di luar ICU', 'Sepsis screening outside the ICU'],
    items: [yes('rr', ['Laju napas ≥ 22 ×/menit', 'Respiratory rate ≥ 22/min']), yes('ams', ['Perubahan status mental (GCS < 15)', 'Altered mentation (GCS < 15)']), yes('sbp', ['Tekanan darah sistolik ≤ 100 mmHg', 'Systolic BP ≤ 100 mmHg'])],
    band: (s) => (s >= 2 ? { label: ['≥ 2: risiko luaran buruk tinggi, evaluasi sepsis/disfungsi organ', '≥ 2: high risk of poor outcome, assess for sepsis/organ dysfunction'], level: 2 } : { label: ['< 2: risiko lebih rendah, tetap pantau', '< 2: lower risk, keep monitoring'], level: 0 }),
    source: 'Seymour CW et al. JAMA 2016;315(8):762–774 (Sepsis-3).',
  },
  {
    id: 'curb65',
    name: 'CURB-65',
    what: ['Keparahan pneumonia komunitas', 'Community-acquired pneumonia severity'],
    items: [
      yes('c', ['Confusion: bingung / disorientasi baru', 'Confusion (new)']),
      yes('u', ['Urea > 7 mmol/L (BUN > 19 mg/dL)', 'Urea > 7 mmol/L (BUN > 19 mg/dL)']),
      yes('r', ['Laju napas ≥ 30 ×/menit', 'Respiratory rate ≥ 30/min']),
      yes('b', ['TD sistolik < 90 atau diastolik ≤ 60 mmHg', 'SBP < 90 or DBP ≤ 60 mmHg']),
      yes('a', ['Usia ≥ 65 tahun', 'Age ≥ 65']),
    ],
    band: (s) => (s <= 1 ? { label: ['0–1: risiko rendah (mortalitas ±1,5%), umumnya rawat jalan', '0–1: low risk (≈1.5% mortality), usually outpatient'], level: 0 } : s === 2 ? { label: ['2: risiko sedang (±9%), pertimbangkan rawat inap', '2: moderate (≈9%), consider admission'], level: 1 } : { label: ['3–5: berat (±22%), rawat inap, pertimbangkan ICU bila 4–5', '3–5: severe (≈22%), admit, consider ICU if 4–5'], level: 2 }),
    source: 'Lim WS et al. Thorax 2003;58:377–382.',
  },
  {
    id: 'wells',
    name: 'Wells (PE)',
    what: ['Probabilitas klinis emboli paru', 'Clinical probability of pulmonary embolism'],
    items: [
      yes('dvt', ['Tanda & gejala klinis DVT', 'Clinical signs of DVT'], 3),
      yes('alt', ['Diagnosis lain kurang mungkin dibanding PE', 'PE is the most likely diagnosis'], 3),
      yes('hr', ['Nadi > 100 ×/menit', 'Heart rate > 100'], 1.5),
      yes('imm', ['Imobilisasi ≥ 3 hari atau operasi dalam 4 minggu', 'Immobilisation ≥ 3 days or surgery in past 4 weeks'], 1.5),
      yes('prev', ['Riwayat DVT/PE', 'Previous DVT/PE'], 1.5),
      yes('hem', ['Hemoptisis', 'Haemoptysis'], 1),
      yes('ca', ['Keganasan (aktif / terapi 6 bulan terakhir)', 'Malignancy (active or treated within 6 months)'], 1),
    ],
    band: (s) => (s > 6 ? { label: ['> 6: probabilitas tinggi · > 4: PE likely', '> 6: high probability · > 4: PE likely'], level: 2 } : s >= 2 ? { label: [s > 4 ? '2–6: sedang · > 4: PE likely' : '2–6: sedang · ≤ 4: PE unlikely (pertimbangkan D-dimer)', s > 4 ? '2–6: moderate · > 4: PE likely' : '2–6: moderate · ≤ 4: PE unlikely (consider D-dimer)'], level: 1 } : { label: ['< 2: probabilitas rendah · PE unlikely', '< 2: low probability · PE unlikely'], level: 0 }),
    source: 'Wells PS et al. Thromb Haemost 2000;83:416–420; Ann Intern Med 2001;135:98–107.',
  },
  {
    id: 'chads',
    name: 'CHA₂DS₂-VASc',
    what: ['Risiko stroke pada fibrilasi atrium', 'Stroke risk in atrial fibrillation'],
    items: [
      yes('c', ['Gagal jantung / disfungsi LV', 'Congestive heart failure / LV dysfunction']),
      yes('h', ['Hipertensi', 'Hypertension']),
      { id: 'a', q: ['Usia', 'Age'], opts: [{ pts: 0, label: ['< 65', '< 65'] }, { pts: 1, label: ['65–74', '65–74'] }, { pts: 2, label: ['≥ 75', '≥ 75'] }] },
      yes('d', ['Diabetes melitus', 'Diabetes mellitus']),
      yes('s', ['Riwayat stroke / TIA / tromboemboli', 'Prior stroke / TIA / thromboembolism'], 2),
      yes('v', ['Penyakit vaskular (MI, PAD, plak aorta)', 'Vascular disease (MI, PAD, aortic plaque)']),
      { id: 'sex', q: ['Jenis kelamin', 'Sex'], opts: [{ pts: 0, label: ['Laki-laki', 'Male'] }, { pts: 1, label: ['Perempuan', 'Female'] }] },
    ],
    band: (s) => (s === 0 ? { label: ['0 (pria) / 1 (wanita): risiko rendah', '0 (men) / 1 (women): low risk'], level: 0 } : s === 1 ? { label: ['1: pertimbangkan antikoagulan (pria); wanita dengan skor 1 = risiko rendah', '1: consider anticoagulation (men); women scoring 1 = low risk'], level: 1 } : { label: ['≥ 2 (pria) / ≥ 3 (wanita): antikoagulan oral dianjurkan', '≥ 2 (men) / ≥ 3 (women): oral anticoagulation recommended'], level: 2 }),
    source: 'Lip GYH et al. Chest 2010;137:263–272; ESC AF guidelines.',
  },
]

// ------------------------------------------------------------ NEWS2

export interface Vitals {
  rr: number
  spo2: number
  scale2: boolean
  oxygen: boolean
  sbp: number
  hr: number
  cvpu: boolean // new confusion, voice, pain, unresponsive
  temp: number
}

export function news2(v: Vitals) {
  const parts: Record<string, number> = {}
  parts.rr = v.rr <= 8 ? 3 : v.rr <= 11 ? 1 : v.rr <= 20 ? 0 : v.rr <= 24 ? 2 : 3
  if (!v.scale2) parts.spo2 = v.spo2 <= 91 ? 3 : v.spo2 <= 93 ? 2 : v.spo2 <= 95 ? 1 : 0
  else if (v.spo2 <= 83) parts.spo2 = 3
  else if (v.spo2 <= 85) parts.spo2 = 2
  else if (v.spo2 <= 87) parts.spo2 = 1
  else if (v.spo2 <= 92 || !v.oxygen) parts.spo2 = 0
  else parts.spo2 = v.spo2 <= 94 ? 1 : v.spo2 <= 96 ? 2 : 3
  parts.o2 = v.oxygen ? 2 : 0
  parts.sbp = v.sbp <= 90 ? 3 : v.sbp <= 100 ? 2 : v.sbp <= 110 ? 1 : v.sbp <= 219 ? 0 : 3
  parts.hr = v.hr <= 40 ? 3 : v.hr <= 50 ? 1 : v.hr <= 90 ? 0 : v.hr <= 110 ? 1 : v.hr <= 130 ? 2 : 3
  parts.cvpu = v.cvpu ? 3 : 0
  parts.temp = v.temp <= 35 ? 3 : v.temp <= 36 ? 1 : v.temp <= 38 ? 0 : v.temp <= 39 ? 1 : 2
  const total = Object.values(parts).reduce((a, b) => a + b, 0)
  const red = Object.values(parts).some((p) => p === 3)
  const risk: { label: [string, string]; level: 0 | 1 | 2 } =
    total >= 7
      ? { label: ['Tinggi (≥ 7): respons darurat, tim emergensi/kritis', 'High (≥ 7): emergency response, critical care team'], level: 2 }
      : total >= 5
        ? { label: ['Sedang (5–6): respons segera oleh klinisi', 'Medium (5–6): urgent response by a clinician'], level: 2 }
        : red
          ? { label: ['Rendah-sedang (ada parameter bernilai 3): evaluasi segera oleh klinisi', 'Low-medium (a single parameter scores 3): urgent ward-based review'], level: 1 }
          : total >= 1
            ? { label: ['Rendah (1–4): pemantauan minimal tiap 4–6 jam, nilai oleh perawat', 'Low (1–4): monitor at least every 4–6 h, nurse assessment'], level: 0 }
            : { label: ['0: pemantauan minimal tiap 12 jam', '0: monitor at least every 12 h'], level: 0 }
  return { parts, total, risk }
}
