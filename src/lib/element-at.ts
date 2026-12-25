/**
 * The innermost element under a point. `document.elementFromPoint` stops at
 * the host of a shadow root, and that is where a packaged tool lives.
 */
export function elementAt(x: number, y: number): Element | null {
  let el = document.elementFromPoint(x, y)
  while (el?.shadowRoot) {
    const inner = el.shadowRoot.elementFromPoint(x, y)
    if (!inner || inner === el) break
    el = inner
  }
  return el
}
