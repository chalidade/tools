/**
 * Start of Ramadan as announced or predicted for Indonesia. The government's
 * date is set at the sidang isbat the evening before, so until then it is the
 * MABIMS prediction (BRIN); Muhammadiyah publishes its calendar in advance.
 * Idul Fitri 1448 H is 10 March 2027 in the SKB 3 Menteri (government) and
 * 9 March 2027 for Muhammadiyah, hence 30 and 29 days.
 * Checked 2026-12-05.
 */
export interface RamadanYear {
  hijri: number
  /** 1 Ramadan, YYYY-MM-DD. */
  start: string
  days: { pemerintah: number; muhammadiyah: number }
}

export const RAMADAN: RamadanYear[] = [{ hijri: 1448, start: '2027-02-08', days: { pemerintah: 30, muhammadiyah: 29 } }]

export type Version = keyof RamadanYear['days']

/** The Ramadan that is running now or comes next (the last one on record otherwise). */
export function currentRamadan(todayISO: string): RamadanYear {
  for (const r of RAMADAN) {
    const end = addDaysISO(r.start, r.days.pemerintah)
    if (todayISO < end) return r
  }
  return RAMADAN[RAMADAN.length - 1]
}

export function addDaysISO(iso: string, n: number): string {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10)
}
