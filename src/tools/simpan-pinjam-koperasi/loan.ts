// Cooperative loan schedules. Rates are per month, as cooperatives quote them.

export type Method = 'flat' | 'anuitas' | 'menurun'
export interface Row {
  n: number
  principal: number
  interest: number
  payment: number
  balance: number
}

/** Instalments rounded to whole rupiah; the last one absorbs the rounding. */
export function schedule(amount: number, ratePct: number, months: number, method: Method): Row[] {
  const r = ratePct / 100
  const n = Math.max(1, Math.round(months))
  const rows: Row[] = []
  let bal = amount
  const annuity = r > 0 ? (amount * r) / (1 - (1 + r) ** -n) : amount / n
  for (let i = 1; i <= n; i++) {
    let interest: number
    let principal: number
    if (method === 'flat') {
      interest = amount * r
      principal = amount / n
    } else if (method === 'anuitas') {
      interest = bal * r
      principal = annuity - interest
    } else {
      interest = bal * r
      principal = amount / n
    }
    interest = Math.round(interest)
    principal = i === n ? bal : Math.round(principal)
    bal = Math.max(0, bal - principal)
    rows.push({ n: i, principal, interest, payment: principal + interest, balance: bal })
  }
  return rows
}

export function addMonths(iso: string, k: number) {
  const d = new Date(`${iso}T12:00:00`)
  const day = d.getDate()
  d.setMonth(d.getMonth() + k)
  if (d.getDate() < day) d.setDate(0)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
