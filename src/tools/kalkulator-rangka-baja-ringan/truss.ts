// Light-steel roof truss take-off for gable and lean-to roofs: each truss is
// drawn as a Howe-type truss with panel points at most `panel` m apart, so
// verticals rise to the top chord and one diagonal crosses each panel.
// Lengths in metres.

export function trussMembers(span: number, pitchDeg: number, overhang: number, panel: number, lean: boolean) {
  const tan = Math.tan((pitchDeg * Math.PI) / 180)
  const cos = Math.cos((pitchDeg * Math.PI) / 180)
  const half = lean ? span : span / 2
  let p = Math.max(1, Math.ceil(half / Math.max(0.3, panel)))
  if (!lean) p *= 2
  const a = span / p
  const height = (x: number) => tan * (lean ? x : Math.min(x, span - x))
  let verticals = 0
  let diagonals = 0
  let webs = 0
  for (let i = 1; i < p; i++) {
    verticals += height(i * a)
    webs++
  }
  if (lean) {
    verticals += height(span)
    webs++
  }
  for (let i = 0; i < p; i++) {
    const h = Math.max(height(i * a), height((i + 1) * a))
    if (h > 0.05) {
      diagonals += Math.sqrt(a * a + h * h)
      webs++
    }
  }
  const top = (lean ? (span + 2 * overhang) : 2 * (half + overhang)) / cos
  const bottom = span
  return { top, bottom, verticals, diagonals, webs, panels: p, total: top + bottom + verticals + diagonals, rise: tan * half }
}
