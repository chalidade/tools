/**
 * Back to the start of a tool after a long page of questions is replaced by a
 * short one. On this site that is the top of the page; a packaged tool sits
 * somewhere in another site's page, so there it is the top of its element.
 */
export function scrollToToolTop(from: Element) {
  const root = from.getRootNode()
  if (root instanceof ShadowRoot) root.host.scrollIntoView({ block: 'start' })
  else scrollTo({ top: 0 })
}
