// Heading/body font pairs from the Google Fonts library (all under the SIL
// Open Font License), with the reason they work. The site never loads fonts
// from Google: the preview uses a font installed on this device when there is
// one, a similar system font otherwise, or a font file the visitor drops in.

export type Kind = 'serif' | 'sans' | 'slab' | 'display' | 'mono' | 'script'
export interface Font {
  family: string
  kind: Kind
}
export interface Pair {
  heading: Font
  body: Font
  mood: [string, string]
  why: [string, string]
}

const F = (family: string, kind: Kind): Font => ({ family, kind })

export const PAIRS: Pair[] = [
  { heading: F('Playfair Display', 'serif'), body: F('Source Sans 3', 'sans'), mood: ['Elegan', 'Elegant'], why: ['Serif kontras tinggi untuk judul, sans tenang untuk paragraf.', 'A high-contrast serif for titles, a calm sans for text.'] },
  { heading: F('Montserrat', 'sans'), body: F('Merriweather', 'serif'), mood: ['Modern editorial', 'Modern editorial'], why: ['Judul geometris tegas, isi serif yang nyaman dibaca di layar.', 'A firm geometric title over a screen-friendly serif.'] },
  { heading: F('Poppins', 'sans'), body: F('Inter', 'sans'), mood: ['Startup, aplikasi', 'Startup, app'], why: ['Dua sans: judul bulat ramah, isi netral dan rapat.', 'Two sans: a round friendly title, neutral compact text.'] },
  { heading: F('Lora', 'serif'), body: F('Roboto', 'sans'), mood: ['Blog, majalah', 'Blog, magazine'], why: ['Serif hangat bertemu sans yang sangat terbaca.', 'A warm serif with a very legible sans.'] },
  { heading: F('Oswald', 'sans'), body: F('Open Sans', 'sans'), mood: ['Berita, olahraga', 'News, sports'], why: ['Judul sempit dan padat menghemat ruang; isi lebar dan jelas.', 'A tall condensed title saves space; open, clear text.'] },
  { heading: F('Bebas Neue', 'display'), body: F('Lato', 'sans'), mood: ['Poster, promo', 'Poster, promo'], why: ['Kapital tinggi untuk dampak, Lato yang lembut untuk detail.', 'Tall capitals for impact, soft Lato for details.'] },
  { heading: F('Raleway', 'sans'), body: F('Libre Baskerville', 'serif'), mood: ['Butik, fashion', 'Boutique, fashion'], why: ['Sans tipis yang anggun dengan serif klasik.', 'A graceful thin sans with a classic serif.'] },
  { heading: F('DM Serif Display', 'serif'), body: F('DM Sans', 'sans'), mood: ['Brand rapi', 'Clean brand'], why: ['Satu keluarga desain, serif dan sans yang serasi.', 'One design family, matching serif and sans.'] },
  { heading: F('Roboto Slab', 'slab'), body: F('Roboto', 'sans'), mood: ['Teknis, dokumentasi', 'Technical, docs'], why: ['Slab sebagai aksen pada kerangka Roboto yang sama.', 'A slab accent on the same Roboto skeleton.'] },
  { heading: F('Space Grotesk', 'sans'), body: F('IBM Plex Sans', 'sans'), mood: ['Teknologi', 'Tech'], why: ['Grotesk berkarakter untuk judul, Plex yang lugas untuk isi.', 'A quirky grotesque title, plain Plex text.'] },
  { heading: F('Cormorant Garamond', 'serif'), body: F('Proza Libre', 'sans'), mood: ['Undangan, kuliner', 'Invitation, food'], why: ['Garamond ramping yang mewah dengan sans humanis.', 'A slim luxurious Garamond with a humanist sans.'] },
  { heading: F('Archivo Black', 'sans'), body: F('Archivo', 'sans'), mood: ['Tegas, kampanye', 'Bold, campaign'], why: ['Bobot hitam untuk judul, versi biasa untuk isi.', 'The black weight for titles, the regular for text.'] },
  { heading: F('Nunito', 'sans'), body: F('Nunito Sans', 'sans'), mood: ['Anak, pendidikan', 'Kids, education'], why: ['Ujung membulat terasa ramah dan mudah dibaca.', 'Rounded ends feel friendly and easy to read.'] },
  { heading: F('Abril Fatface', 'display'), body: F('Poppins', 'sans'), mood: ['Majalah gaya hidup', 'Lifestyle magazine'], why: ['Display tebal berkontras tinggi, isi geometris bersih.', 'A heavy high-contrast display, clean geometric text.'] },
  { heading: F('Josefin Sans', 'sans'), body: F('Crimson Text', 'serif'), mood: ['Vintage modern', 'Modern vintage'], why: ['Geometris ala 1920-an dengan serif buku.', 'A 1920s geometric with a book serif.'] },
  { heading: F('Work Sans', 'sans'), body: F('Work Sans', 'sans'), mood: ['Minimalis', 'Minimal'], why: ['Satu keluarga, beda bobot: aman dan konsisten.', 'One family, different weights: safe and consistent.'] },
  { heading: F('Pacifico', 'script'), body: F('Quicksand', 'sans'), mood: ['Kafe, santai', 'Café, casual'], why: ['Huruf sambung untuk logo/judul pendek, sans bulat untuk menu.', 'A script for logos or short titles, a round sans for menus.'] },
  { heading: F('Rubik', 'sans'), body: F('Karla', 'sans'), mood: ['Produk digital', 'Digital product'], why: ['Sudut sedikit membulat dan sans grotesk yang hangat.', 'Slightly rounded corners and a warm grotesque.'] },
  { heading: F('EB Garamond', 'serif'), body: F('EB Garamond', 'serif'), mood: ['Buku, akademik', 'Book, academic'], why: ['Serif klasik untuk judul dan isi, seperti buku cetak.', 'A classic serif throughout, like a printed book.'] },
  { heading: F('JetBrains Mono', 'mono'), body: F('Inter', 'sans'), mood: ['Developer', 'Developer'], why: ['Mono untuk judul dan kode, Inter untuk penjelasan.', 'Mono for titles and code, Inter for prose.'] },
]

/** System fonts that look alike, used when the family is not installed. */
export const STACKS: Record<Kind, string> = {
  serif: "Charter, 'Bitstream Charter', 'Sitka Text', Cambria, Georgia, serif",
  sans: "system-ui, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  slab: "Rockwell, 'Rockwell Nova', 'Roboto Slab', 'DejaVu Serif', 'Sitka Small', serif",
  display: "Impact, Haettenschweiler, 'Arial Narrow Bold', sans-serif-condensed, sans-serif",
  mono: "ui-monospace, 'Cascadia Code', Menlo, Consolas, 'DejaVu Sans Mono', monospace",
  script: "'Segoe Script', 'Brush Script MT', 'Snell Roundhand', cursive",
}

export const cssFamily = (f: Font) => `'${f.family}', ${STACKS[f.kind]}`

/** Whether the family is installed here: try to load it with local(). */
export async function installed(family: string): Promise<boolean> {
  try {
    const face = new FontFace(`toowl-probe-${family}`, `local("${family}")`)
    await face.load()
    return true
  } catch {
    return false
  }
}

export function cssSnippet(p: Pair) {
  return `h1, h2, h3 {\n  font-family: ${cssFamily(p.heading)};\n}\nbody {\n  font-family: ${cssFamily(p.body)};\n}`
}

/** The family names joined for a Google Fonts css2 URL, for the visitor’s own site. */
export function googleQuery(p: Pair) {
  const fam = (f: Font, w: string) => `family=${f.family.replace(/ /g, '+')}:wght@${w}`
  return p.heading.family === p.body.family ? fam(p.heading, '400;700') : `${fam(p.heading, '700')}&${fam(p.body, '400;700')}`
}
