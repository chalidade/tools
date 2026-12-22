export interface Project {
  id: string
  createdAt: number
  name: string
  html: string
  css: string
  js: string
}

export const STARTER = {
  html: '<h1>Halo!</h1>\n<p>Edit HTML, CSS dan JS di sini.</p>\n<button id="btn">Klik saya</button>',
  css: 'body {\n  font-family: system-ui, sans-serif;\n  padding: 2rem;\n}\nbutton {\n  padding: .5rem 1rem;\n}',
  js: "document.getElementById('btn').addEventListener('click', () => {\n  console.log('Diklik pada', new Date().toLocaleTimeString())\n})",
}

/** The same example in English (the element opens in the visitor's language). */
export const STARTER_EN = {
  html: '<h1>Hello!</h1>\n<p>Edit the HTML, CSS and JS here.</p>\n<button id="btn">Click me</button>',
  css: STARTER.css,
  js: "document.getElementById('btn').addEventListener('click', () => {\n  console.log('Clicked at', new Date().toLocaleTimeString())\n})",
}

/** The example for a language: English for 'en', Indonesian otherwise. */
export const starterFor = (lang: string) => (lang === 'en' ? STARTER_EN : STARTER)

/** Hooks console and errors inside the preview and reports them to the parent page. */
const HOOK = `<script>(function(){var T=window.__T;function s(a){return Array.prototype.map.call(a,function(x){if(typeof x==='string')return x;try{return JSON.stringify(x,null,1)}catch(e){return String(x)}}).join(' ')}
['log','info','warn','error'].forEach(function(k){var o=console[k];console[k]=function(){try{parent.postMessage({t:T,k:k,m:s(arguments)},'*')}catch(e){}o.apply(console,arguments)}});
window.addEventListener('error',function(e){parent.postMessage({t:T,k:'error',m:e.message+(e.lineno?' (baris '+e.lineno+')':'')},'*')});
window.addEventListener('unhandledrejection',function(e){parent.postMessage({t:T,k:'error',m:String(e.reason)},'*')})})()</script>`

const safeScript = (js: string) => js.replace(/<\/script/gi, '<\\/script')
const safeStyle = (css: string) => css.replace(/<\/style/gi, '<\\/style')

/** The preview page: the hook first, then the visitor's code. */
export function previewDoc(p: Pick<Project, 'html' | 'css' | 'js'>, token: string): string {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><script>window.__T=${JSON.stringify(token)}</script>${HOOK}<style>${safeStyle(p.css)}</style></head><body>${p.html}<script>${safeScript(p.js)}</script></body></html>`
}

/** A standalone file for download (no hook). */
export function singleHtml(p: Pick<Project, 'html' | 'css' | 'js' | 'name'>): string {
  const title = p.name.replace(/[<>&]/g, '')
  return `<!doctype html>\n<html lang="id">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>${title}</title>\n<style>\n${safeStyle(p.css)}\n</style>\n</head>\n<body>\n${p.html}\n<script>\n${safeScript(p.js)}\n</script>\n</body>\n</html>\n`
}

export function zipIndex(p: Pick<Project, 'name'>): string {
  const title = p.name.replace(/[<>&]/g, '')
  return `<!doctype html>\n<html lang="id">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>${title}</title>\n<link rel="stylesheet" href="style.css">\n</head>\n<body>\n__BODY__\n<script src="script.js"></script>\n</body>\n</html>\n`
}
