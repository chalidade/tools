// Flood fill over a barrier mask (1 = line). Pure functions, no DOM.

/** Fills the connected non-barrier region around (x, y) in `out` (RGBA). Returns the pixels changed. */
export function floodRegion(barrier: Uint8Array, w: number, h: number, x: number, y: number, out: Uint8ClampedArray, rgb: [number, number, number]): number {
  x = Math.floor(x)
  y = Math.floor(y)
  if (x < 0 || y < 0 || x >= w || y >= h || barrier[y * w + x]) return 0
  const seen = new Uint8Array(w * h)
  const stack: number[] = [x, y]
  let n = 0
  while (stack.length) {
    const cy = stack.pop()!
    let cx = stack.pop()!
    while (cx > 0 && !barrier[cy * w + cx - 1] && !seen[cy * w + cx - 1]) cx--
    let up = false
    let down = false
    while (cx < w && !barrier[cy * w + cx] && !seen[cy * w + cx]) {
      const i = cy * w + cx
      seen[i] = 1
      out[i * 4] = rgb[0]
      out[i * 4 + 1] = rgb[1]
      out[i * 4 + 2] = rgb[2]
      out[i * 4 + 3] = 255
      n++
      if (cy > 0) {
        const o = (cy - 1) * w + cx
        const free = !barrier[o] && !seen[o]
        if (free && !up) stack.push(cx, cy - 1)
        up = free
      }
      if (cy < h - 1) {
        const o = (cy + 1) * w + cx
        const free = !barrier[o] && !seen[o]
        if (free && !down) stack.push(cx, cy + 1)
        down = free
      }
      cx++
    }
  }
  return n
}

/** Edge lines from grayscale pixels (Sobel); returns a mask, 1 = line. */
export function edgeMask(rgba: Uint8ClampedArray, w: number, h: number, threshold = 90): Uint8Array {
  const g = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) g[i] = rgba[i * 4] * 0.299 + rgba[i * 4 + 1] * 0.587 + rgba[i * 4 + 2] * 0.114
  const raw = new Uint8Array(w * h)
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x
      const gx = g[i - w + 1] + 2 * g[i + 1] + g[i + w + 1] - g[i - w - 1] - 2 * g[i - 1] - g[i + w - 1]
      const gy = g[i + w - 1] + 2 * g[i + w] + g[i + w + 1] - g[i - w - 1] - 2 * g[i - w] - g[i - w + 1]
      if (Math.hypot(gx, gy) > threshold) raw[i] = 1
    }
  }
  // Thicken by one pixel so regions stay closed.
  const out = new Uint8Array(w * h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      if (raw[i] || (x > 0 && raw[i - 1]) || (y > 0 && raw[i - w])) out[i] = 1
    }
  }
  return out
}
