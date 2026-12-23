// Fake Indonesian test data. Everything is random and made up: NIKs follow the
// 16-digit layout with real region codes but always end in sequence 0000,
// which is never issued, so a generated NIK can't belong to anyone; phone
// numbers use real prefixes with random digits; e-mail goes to example.com.
// A seed makes the same table come out again.

import type { Wilayah } from '@/tools/cek-nik/nik'

export const FIELDS = ['id', 'uuid', 'nama', 'jenis_kelamin', 'nik', 'tanggal_lahir', 'umur', 'email', 'no_hp', 'alamat', 'kecamatan', 'kota', 'provinsi', 'kode_pos', 'pekerjaan', 'perusahaan', 'gaji', 'tanggal_daftar', 'aktif'] as const
export type FieldKey = (typeof FIELDS)[number]
export type Row = Partial<Record<FieldKey, string | number | boolean>>

const MALE = ['Budi', 'Agus', 'Andi', 'Rizky', 'Dimas', 'Fajar', 'Hendra', 'Joko', 'Bayu', 'Arif', 'Yusuf', 'Rudi', 'Eko', 'Taufik', 'Ilham', 'Gilang', 'Bagus', 'Wahyu', 'Rangga', 'Aditya', 'Fikri', 'Hasan', 'Imam', 'Kevin', 'Made', 'Putu', 'Teguh', 'Yoga', 'Reza', 'Dedi', 'Iwan', 'Galih', 'Surya', 'Ahmad', 'Muhammad', 'Rahmat', 'Doni', 'Hadi', 'Bima', 'Satria']
const FEMALE = ['Siti', 'Dewi', 'Rina', 'Putri', 'Ayu', 'Indah', 'Sri', 'Wulan', 'Nur', 'Fitri', 'Lestari', 'Rahma', 'Anisa', 'Mega', 'Nadia', 'Dian', 'Ratna', 'Sari', 'Yuni', 'Intan', 'Citra', 'Maya', 'Novi', 'Kartika', 'Laras', 'Tari', 'Ika', 'Eka', 'Ketut', 'Nyoman', 'Aulia', 'Salsa', 'Zahra', 'Amelia', 'Bella', 'Clara', 'Diah', 'Fara', 'Gita', 'Hana']
const LAST = ['Pratama', 'Saputra', 'Wijaya', 'Kusuma', 'Santoso', 'Hidayat', 'Nugroho', 'Setiawan', 'Lestari', 'Rahayu', 'Siregar', 'Nasution', 'Simanjuntak', 'Harahap', 'Gunawan', 'Permana', 'Susanto', 'Wibowo', 'Utami', 'Purnama', 'Firmansyah', 'Ramadhan', 'Hakim', 'Halim', 'Tanjung', 'Lubis', 'Situmorang', 'Sinaga', 'Pangestu', 'Maulana', 'Kurniawan', 'Hartono', 'Suryadi', 'Wahyudi', 'Anggraini', 'Putra', 'Hermawan', 'Prasetyo', 'Mahendra', 'Yulianti']
const STREETS = ['Merdeka', 'Sudirman', 'Diponegoro', 'Gatot Subroto', 'Ahmad Yani', 'Pahlawan', 'Melati', 'Mawar', 'Kenanga', 'Flamboyan', 'Cendana', 'Veteran', 'Pemuda', 'Kartini', 'Gajah Mada', 'Hayam Wuruk', 'Imam Bonjol', 'Teuku Umar', 'Raya Bogor', 'Siliwangi', 'Asia Afrika', 'Pattimura', 'Cempaka', 'Anggrek', 'Dahlia', 'Nusantara', 'Kebon Jeruk', 'Sukajadi', 'Sudimara', 'Mangga Dua']
const JOBS = ['Staf Administrasi', 'Akuntan', 'Programmer', 'Desainer Grafis', 'Guru', 'Perawat', 'Wiraswasta', 'Sales', 'Customer Service', 'Analis Data', 'Manajer Proyek', 'Teknisi', 'Apoteker', 'Dosen', 'Karyawan Swasta', 'PNS', 'Petani', 'Pedagang', 'Mahasiswa', 'Konsultan']
const CO_A = ['Maju', 'Sinar', 'Karya', 'Mitra', 'Cahaya', 'Sentosa', 'Abadi', 'Mandiri', 'Bumi', 'Nusa', 'Tunas', 'Jaya', 'Prima', 'Global', 'Sejahtera']
const CO_B = ['Teknologi', 'Niaga', 'Utama', 'Persada', 'Logistik', 'Digital', 'Sentral', 'Makmur', 'Solusi', 'Kreasi', 'Pangan', 'Konstruksi', 'Medika', 'Retail', 'Media']
const PREFIX = ['0811', '0812', '0813', '0821', '0822', '0852', '0853', '0857', '0858', '0856', '0877', '0878', '0817', '0818', '0819', '0838', '0895', '0896', '0881', '0882']

/** mulberry32: small, fast, seedable. */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const pad = (n: number, w = 2) => String(n).padStart(w, '0')

export interface Options {
  count: number
  seed: number
  minAge: number
  maxAge: number
  fields: FieldKey[]
}

export function generate(o: Options, w: Wilayah | null, now = new Date()): Row[] {
  const r = rng(o.seed)
  const int = (a: number, b: number) => a + Math.floor(r() * (b - a + 1))
  const pick = <T>(xs: T[]) => xs[Math.floor(r() * xs.length)]
  const districts = w ? [...w.keys()].filter((k) => k.length === 6) : []
  const hex = (n: number) => Array.from({ length: n }, () => int(0, 15).toString(16)).join('')
  const out: Row[] = []
  const usedEmail = new Set<string>()
  for (let i = 0; i < o.count; i++) {
    const female = r() < 0.5
    const first = pick(female ? FEMALE : MALE)
    const last = pick(LAST)
    const age = int(o.minAge, Math.max(o.minAge, o.maxAge))
    const by = now.getFullYear() - age
    const bm = int(1, 12)
    const bd = int(1, new Date(Date.UTC(by, bm, 0)).getUTCDate())
    const dist = districts.length ? pick(districts) : '317101'
    const nik = `${dist}${pad(female ? bd + 40 : bd)}${pad(bm)}${pad(by % 100)}0000`
    let email = `${first}.${last}`.toLowerCase()
    if (usedEmail.has(email)) email += int(1, 999)
    usedEmail.add(email)
    const reg = new Date(now.getTime() - int(0, 3 * 365) * 86_400_000)
    const full: Row = {
      id: i + 1,
      uuid: `${hex(8)}-${hex(4)}-4${hex(3)}-${'89ab'[int(0, 3)]}${hex(3)}-${hex(12)}`,
      nama: `${first} ${last}`,
      jenis_kelamin: female ? 'P' : 'L',
      nik,
      tanggal_lahir: `${by}-${pad(bm)}-${pad(bd)}`,
      umur: now.getMonth() + 1 < bm || (now.getMonth() + 1 === bm && now.getDate() < bd) ? age - 1 : age,
      email: `${email}@example.com`,
      no_hp: `${pick(PREFIX)}${Array.from({ length: int(7, 8) }, () => int(0, 9)).join('')}`,
      alamat: `Jl. ${pick(STREETS)} No. ${int(1, 250)}, RT ${pad(int(1, 15), 3)}/RW ${pad(int(1, 12), 3)}`,
      kecamatan: w?.get(dist) ?? 'Gambir',
      kota: w?.get(dist.slice(0, 4)) ?? 'Kota Administrasi Jakarta Pusat',
      provinsi: w?.get(dist.slice(0, 2)) ?? 'DKI Jakarta',
      kode_pos: String(int(10110, 99999)),
      pekerjaan: pick(JOBS),
      perusahaan: `PT ${pick(CO_A)} ${pick(CO_B)}`,
      gaji: int(30, 250) * 100_000,
      tanggal_daftar: reg.toISOString().slice(0, 10),
      aktif: r() < 0.8,
    }
    out.push(Object.fromEntries(o.fields.map((f) => [f, full[f]])))
  }
  return out
}

const csvCell = (v: unknown) => {
  const s = String(v ?? '')
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
export const toCsv = (rows: Row[], fields: FieldKey[]) => [fields.join(','), ...rows.map((r) => fields.map((f) => csvCell(r[f])).join(','))].join('\n')
export const toJson = (rows: Row[]) => JSON.stringify(rows, null, 2)
export function toSql(rows: Row[], fields: FieldKey[], table: string) {
  const name = table.replace(/[^\w]/g, '') || 'users'
  const val = (v: unknown) => (typeof v === 'number' ? String(v) : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : `'${String(v ?? '').replace(/'/g, "''")}'`)
  return rows.map((r) => `INSERT INTO ${name} (${fields.join(', ')}) VALUES (${fields.map((f) => val(r[f])).join(', ')});`).join('\n')
}
