// S-curve planning: each work item has a value, a start week and a duration;
// its weight (value ÷ total) is spread evenly over its weeks. Summed per week
// and accumulated, that is the planned S-curve.

export interface Task {
  value: number
  start: number // 1-based week
  weeks: number
}

export function plan(tasks: Task[]) {
  const total = tasks.reduce((a, t) => a + Math.max(0, t.value), 0)
  const span = Math.max(0, ...tasks.map((t) => (t.value > 0 && t.weeks > 0 ? t.start + t.weeks - 1 : 0)))
  const weekly = Array.from({ length: span }, () => 0)
  const cells = tasks.map((t) => {
    const row = Array.from({ length: span }, () => 0)
    if (!(total > 0) || !(t.value > 0) || !(t.weeks > 0) || t.start < 1) return row
    const per = (t.value / total) * 100 / t.weeks
    for (let w = t.start; w < t.start + t.weeks; w++) {
      row[w - 1] = per
      weekly[w - 1] += per
    }
    return row
  })
  let run = 0
  const cumulative = weekly.map((v) => (run += v))
  return { total, span, weekly, cumulative, cells, weights: tasks.map((t) => (total > 0 ? (Math.max(0, t.value) / total) * 100 : 0)) }
}
