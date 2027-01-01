// Development indicators for a PAUD report, in our own words, grouped by
// the Kurikulum Merdeka elements or the older six K13 aspects. Each is
// [id, en]; the narrative turns them into sentences by level.

export type Level = 'BB' | 'MB' | 'BSH' | 'BSB'
export const LEVELS: [Level, string, string][] = [['BB', 'Belum berkembang', 'Not yet developing'], ['MB', 'Mulai berkembang', 'Starting to develop'], ['BSH', 'Berkembang sesuai harapan', 'Developing as expected'], ['BSB', 'Berkembang sangat baik', 'Developing very well']]

type Group = { id: string; name: [string, string]; items: [string, string][] }
export const FRAMEWORKS: Record<'merdeka' | 'k13', Group[]> = {
  merdeka: [
    { id: 'nab', name: ['Nilai Agama dan Budi Pekerti', 'Religious values and character'], items: [
      ['berdoa sebelum dan sesudah kegiatan', 'prays before and after activities'], ['menyayangi teman, hewan dan tanaman', 'is kind to friends, animals and plants'], ['berkata sopan dan mau meminta maaf', 'speaks politely and can say sorry'], ['menjaga kebersihan diri dan lingkungan', 'keeps self and surroundings clean'],
    ] },
    { id: 'jd', name: ['Jati Diri', 'Identity'], items: [
      ['mengenal dan mengungkapkan perasaannya', 'recognises and expresses feelings'], ['mau berbagi dan bergantian', 'shares and takes turns'], ['mandiri mengurus diri (makan, ke toilet, merapikan)', 'manages self-care (eating, toilet, tidying)'], ['menggerakkan tubuh dengan terkoordinasi (melompat, menangkap)', 'moves with coordination (jumping, catching)'], ['menggunakan jari dengan terampil (menggunting, meronce)', 'uses fingers skilfully (cutting, threading)'],
    ] },
    { id: 'lit', name: ['Dasar Literasi, Matematika, Sains, Teknologi, Rekayasa dan Seni', 'Foundations of literacy, maths, science, technology, engineering and art'], items: [
      ['menyimak cerita dan menceritakannya kembali', 'listens to stories and retells them'], ['mengenal huruf dan bunyinya', 'knows letters and their sounds'], ['membilang dan mengenal lambang bilangan', 'counts and recognises numerals'], ['mengelompokkan benda menurut warna, bentuk, ukuran', 'sorts objects by colour, shape and size'], ['bertanya dan mencoba mencari tahu', 'asks questions and explores to find out'], ['membangun dan berkarya dengan balok atau bahan bekas', 'builds and creates with blocks or loose parts'], ['berekspresi lewat gambar, gerak dan lagu', 'expresses through drawing, movement and song'],
    ] },
  ],
  k13: [
    { id: 'nam', name: ['Nilai Agama dan Moral', 'Religious and moral values'], items: [['berdoa sebelum dan sesudah kegiatan', 'prays before and after activities'], ['berkata sopan dan jujur', 'speaks politely and honestly'], ['menyayangi ciptaan Tuhan', 'cares for living things']] },
    { id: 'fm', name: ['Fisik-Motorik', 'Physical-motor'], items: [['melompat, berlari dan menjaga keseimbangan', 'jumps, runs and keeps balance'], ['menggunting, meronce, menempel dengan rapi', 'cuts, threads and glues neatly'], ['menjaga kebersihan dan kesehatan diri', 'keeps clean and healthy']] },
    { id: 'kog', name: ['Kognitif', 'Cognitive'], items: [['membilang dan mengenal lambang bilangan', 'counts and recognises numerals'], ['mengelompokkan benda menurut ciri', 'sorts objects by features'], ['memecahkan masalah sederhana', 'solves simple problems']] },
    { id: 'bhs', name: ['Bahasa', 'Language'], items: [['menyimak dan memahami perintah', 'listens and follows instructions'], ['menceritakan pengalaman dengan kalimat sederhana', 'tells experiences in simple sentences'], ['mengenal huruf dan bunyinya', 'knows letters and their sounds']] },
    { id: 'se', name: ['Sosial-Emosional', 'Social-emotional'], items: [['mau berbagi dan bergantian', 'shares and takes turns'], ['mengenal dan mengelola perasaannya', 'recognises and manages feelings'], ['bermain bersama teman dengan rukun', 'plays well with friends']] },
    { id: 'sen', name: ['Seni', 'Art'], items: [['menggambar dan mewarnai dengan bebas', 'draws and colours freely'], ['bernyanyi dan bergerak mengikuti irama', 'sings and moves to rhythm'], ['membuat karya dari berbagai bahan', 'makes things from various materials']] },
  ],
}

const OPEN: Record<Level, [string, string]> = {
  BSB: ['sudah sangat baik dalam', 'is already very good at'], BSH: ['sudah mampu', 'is able to'], MB: ['mulai mampu', 'is beginning to'], BB: ['masih perlu bimbingan untuk', 'still needs guidance to'],
}

/** One paragraph for a group: strengths first, then what to practise. */
export function narrative(name: string, items: [string, string][], marks: (Level | '')[], en: boolean) {
  const who = en ? name : `Ananda ${name}`
  const by = (lv: Level[]) => items.filter((_, i) => lv.includes(marks[i] as Level)).map((x) => (en ? x[1] : x[0]))
  const list = (a: string[]) => (a.length <= 1 ? a.join('') : `${a.slice(0, -1).join(', ')} ${en ? 'and' : 'dan'} ${a[a.length - 1]}`)
  const parts: string[] = []
  for (const lv of ['BSB', 'BSH', 'MB', 'BB'] as Level[]) {
    const a = by([lv])
    if (a.length) parts.push(`${parts.length ? (en ? 'They' : 'Ananda') : who} ${en ? OPEN[lv][1] : OPEN[lv][0]} ${list(a)}.`)
  }
  return parts.join(' ')
}
