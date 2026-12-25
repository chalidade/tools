// Common non-standard spellings and their standard (baku) forms, following
// KBBI edition VI and the EYD V spelling rules. Compiled by toowl; not an
// official KBBI product. Format per entry: "tidak baku>baku".

const RAW = `
acapkali>acap kali
adzan>azan
aktifitas>aktivitas
akte>akta
analisa>analisis
anggauta>anggota
antri>antre
apapun>apa pun
apotik>apotek
aqidah>akidah
aquarium>akuarium
ashar>asar
atlit>atlet
atmosfir>atmosfer
azas>asas
bilyar>biliar
bis>bus
blangko>blanko
brangkas>brankas
cabe>cabai
cendikiawan>cendekiawan
cidera>cedera
cinderamata>cendera mata
coklat>cokelat
darimana>dari mana
debet>debit
detil>detail
diagnosa>diagnosis
diatas>di atas
dibawah>di bawah
didalam>di dalam
didepan>di depan
diluar>di luar
dimana>di mana
dimanapun>di mana pun
disamping>di samping
disana>di sana
disini>di sini
disitu>di situ
dirubah>diubah
do'a>doa
dollar>dolar
duren>durian
dzikir>zikir
dzuhur>zuhur
efektifitas>efektivitas
ekstrim>ekstrem
elit>elite
esei>esai
faham>paham
familiar>familier
fikih>fikih
fiqih>fikih
fikir>pikir
foto copy>fotokopi
frase>frasa
frekwensi>frekuensi
goa>gua
gubug>gubuk
hadist>hadis
hadits>hadis
hakekat>hakikat
handal>andal
hapal>hafal
hembus>embus
hipotesa>hipotesis
hirarki>hierarki
hisap>isap
hutang>utang
ibukota>ibu kota
ihlas>ikhlas
ijasah>ijazah
ijin>izin
ilmuan>ilmuwan
imbau>imbau
himbau>imbau
himbauan>imbauan
indera>indra
isteri>istri
jadual>jadwal
jaman>zaman
jamaah>jemaah
jenasah>jenazah
jendral>jenderal
jum'at>Jumat
kadaluarsa>kedaluwarsa
kadaluwarsa>kedaluwarsa
kalendar>kalender
kaos>kaus
kapanpun>kapan pun
karir>karier
katagori>kategori
kebelakang>ke belakang
kedepan>ke depan
kemana>ke mana
kerjasama>kerja sama
kesana>ke sana
kesini>ke sini
kharisma>karisma
kharismatik>karismatik
komoditi>komoditas
komplit>komplet
kongkrit>konkret
konkrit>konkret
konsekwensi>konsekuensi
kontinyu>kontinu
kosa kata>kosakata
kotbah>khotbah
kreatifitas>kreativitas
kreteria>kriteria
kuatir>khawatir
kwalitas>kualitas
kwantitas>kuantitas
kwartal>kuartal
kwitansi>kuitansi
legalisir>legalisasi
lembab>lembap
lobang>lubang
maghrib>magrib
managemen>manajemen
manapun>mana pun
mantera>mantra
materai>meterai
memparkir>memarkir
mempengaruhi>memengaruhi
mempesona>memesona
mengkonsumsi>mengonsumsi
mensosialisasikan>menyosialisasikan
mensukseskan>menyukseskan
mentaati>menaati
menterjemahkan>menerjemahkan
merk>merek
merubah>mengubah
mesjid>masjid
methode>metode
metoda>metode
mie>mi
milyar>miliar
milyuner>miliuner
moderen>modern
musholla>musala
mushola>musala
nafas>napas
nahkoda>nakhoda
nampak>tampak
nasehat>nasihat
negri>negeri
nekad>nekat
nomer>nomor
nopember>November
obyek>objek
olah raga>olahraga
orangtua>orang tua
orisinil>orisinal
otentik>autentik
paska>pasca
pasport>paspor
pebruari>Februari
penalti>penalti
pinalti>penalti
pengrajin>perajin
pengrusakan>perusakan
perangko>prangko
perduli>peduli
pernafasan>pernapasan
photo>foto
pondasi>fondasi
praktek>praktik
propinsi>provinsi
prosen>persen
prosentase>persentase
putera>putra
puteri>putri
rame>ramai
ramadhan>Ramadan
rapih>rapi
rapot>rapor
raport>rapor
realita>realitas
rejeki>rezeki
relijius>religius
resiko>risiko
respon>respons
rizki>rezeki
saklar>sakelar
samudera>samudra
sekedar>sekadar
sekertaris>sekretaris
seksama>saksama
sertipikat>sertifikat
shalat>salat
sholat>salat
shampo>sampo
shubuh>subuh
silahkan>silakan
siapapun>siapa pun
sistim>sistem
sorban>serban
sorga>surga
sprei>seprai
standarisasi>standardisasi
supir>sopir
survey>survei
sutera>sutra
syah>sah
syaraf>saraf
taqwa>takwa
taubat>tobat
tauladan>teladan
taraweh>tarawih
taxi>taksi
tehnik>teknik
tehnologi>teknologi
tekhnologi>teknologi
telor>telur
telpon>telepon
teoritis>teoretis
terlanjur>telanjur
tolak ukur>tolok ukur
tradisionil>tradisional
trampil>terampil
trilyun>triliun
ujicoba>uji coba
ustad>ustaz
ustadz>ustaz
ustadzah>ustazah
varitas>varietas
walikota>wali kota
wudhu>wudu
wudlu>wudu
`

export interface Entry {
  wrong: string
  right: string
}

export const ENTRIES: Entry[] = RAW.trim()
  .split('\n')
  .map((l) => l.split('>'))
  .filter(([a, b]) => a && b && a.toLowerCase() !== b.toLowerCase())
  .map(([wrong, right]) => ({ wrong, right }))

const index = new Map(ENTRIES.map((e) => [e.wrong.toLowerCase(), e.right]))
export const lookup = (w: string) => index.get(w.toLowerCase())

/** Keeps the capitalisation of the word it replaces (Sholat → Salat, SHOLAT → SALAT). */
export function matchCase(orig: string, repl: string) {
  if (orig === orig.toUpperCase() && orig.length > 1) return repl.toUpperCase()
  if (orig[0] === orig[0].toUpperCase()) return repl[0].toUpperCase() + repl.slice(1)
  return repl
}

export interface Hit {
  start: number
  end: number
  word: string
  right: string
}

// Two-word entries first ("tolak ukur"), then single words; letters, digits,
// apostrophes and hyphens make a word.
const multi = ENTRIES.filter((e) => e.wrong.includes(' '))

export function check(text: string): Hit[] {
  const hits: Hit[] = []
  const taken = new Set<number>()
  for (const e of multi) {
    const re = new RegExp(`(?<![\\p{L}\\d])${e.wrong.replace(/ /g, '\\s+')}(?![\\p{L}\\d])`, 'giu')
    for (const m of text.matchAll(re)) {
      hits.push({ start: m.index!, end: m.index! + m[0].length, word: m[0], right: matchCase(m[0], e.right) })
      for (let k = m.index!; k < m.index! + m[0].length; k++) taken.add(k)
    }
  }
  for (const m of text.matchAll(/[\p{L}\d][\p{L}\d'’-]*/gu)) {
    if (taken.has(m.index!)) continue
    const right = lookup(m[0].replace(/’/g, "'"))
    if (right) hits.push({ start: m.index!, end: m.index! + m[0].length, word: m[0], right: matchCase(m[0], right) })
  }
  return hits.sort((a, b) => a.start - b.start)
}

export function fixAll(text: string, hits: Hit[]) {
  let out = ''
  let at = 0
  for (const h of hits) {
    out += text.slice(at, h.start) + h.right
    at = h.end
  }
  return out + text.slice(at)
}
