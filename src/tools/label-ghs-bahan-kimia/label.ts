import { escapeHtml } from '@/lib/ledger'
import { H, P, pictoSvg, type Picto } from './ghs'

/** One GHS label as HTML for printHtml; `scale` sizes it for 1–8 labels a page. */
export function labelHtml(s: { name: string; ident: string; h: string[]; p: string[]; pictos: Picto[]; signal: string; supplier: string; phone: string }, scale = 1) {
  const e = escapeHtml
  const hText = s.h.map((c) => { const r = H.find((x) => x[0] === c); return r ? `<b>${c}</b> ${e(r[1])}` : e(c) }).join('<br>')
  const pText = s.p.map((c) => { const r = P.find((x) => x[0] === c); return r ? `<b>${c}</b> ${e(r[1])}` : e(c) }).join('<br>')
  const sz = Math.round(70 * scale)
  return `<div style="border:2px solid #000;padding:${8 * scale}px;height:100%;box-sizing:border-box;font-size:${10 * scale}px;line-height:1.3;overflow:hidden;color:#000">
    <div style="font-size:${18 * scale}px;font-weight:800">${e(s.name || 'Nama bahan')}</div>${s.ident ? `<div style="color:#333">${e(s.ident)}</div>` : ''}
    <div style="display:flex;gap:${10 * scale}px;margin-top:${6 * scale}px;align-items:flex-start">
      <div style="display:flex;flex-wrap:wrap;gap:${2 * scale}px;width:${sz * 2 + 4}px;flex-shrink:0">${s.pictos.map((p) => pictoSvg(p, sz)).join('')}</div>
      <div>${s.signal ? `<div style="font-size:${20 * scale}px;font-weight:900;letter-spacing:1px;margin-bottom:${4 * scale}px">${e(s.signal.toUpperCase())}</div>` : ''}<div>${hText}</div></div>
    </div>
    <div style="margin-top:${6 * scale}px">${pText}</div>
    <div style="margin-top:${6 * scale}px;border-top:1px solid #000;padding-top:${4 * scale}px">${e(s.supplier)}${s.phone ? ` · Darurat: <b>${e(s.phone)}</b>` : ''}</div>
  </div>`
}
