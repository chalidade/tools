/** A tool page's panels: the tool itself, its embed code, its paid API. */
export type ToolMode = 'use' | 'web' | 'api'

/**
 * The phone's "⋯" menu (Header) opens a tool page's site-owner panels with
 * this, so the tool itself stays the only thing a visitor sees under the app
 * bar. ToolView listens.
 */
export const openToolMode = (mode: Exclude<ToolMode, 'use'>) => window.dispatchEvent(new CustomEvent('tools:mode', { detail: mode }))
