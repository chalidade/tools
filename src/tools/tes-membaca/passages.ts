// Passages written for this tool (original text, no copied material).
// Each passage has three multiple-choice questions; `a` is the index of the right option.
import type { Lang } from '@/lib/i18n'

export type Level = 'easy' | 'medium' | 'hard'

export interface Question {
  q: string
  o: [string, string, string]
  a: number
}
export interface Passage {
  title: string
  text: string
  questions: Question[]
}

export const PASSAGES: Record<Lang, Record<Level, Passage>> = {
  id: {
    easy: {
      title: 'Pasar Pagi',
      text:
        'Setiap pagi sebelum matahari terbit, Bu Ratna sudah berada di pasar. Ia menjual sayur yang dipetik dari kebun kecil di belakang rumahnya. Bayam, kangkung, dan cabai ditata rapi di atas meja kayu. Pembeli pertama biasanya ibu-ibu yang mencari bahan masak untuk sarapan. Bu Ratna selalu menyapa mereka dengan ramah dan memberi sedikit tambahan cabai tanpa diminta. Karena itu, banyak orang kembali ke lapaknya setiap hari. Menjelang pukul sembilan, sayurnya biasanya sudah habis. Ia lalu membereskan meja, membeli ikan untuk makan siang, dan pulang naik angkot. Sore hari ia kembali ke kebun untuk menyiram tanaman. Menurutnya, kerja keras dan sikap ramah adalah kunci usaha kecil.',
      questions: [
        { q: 'Apa yang dijual Bu Ratna?', o: ['Ikan segar', 'Sayur dari kebunnya', 'Kayu bakar'], a: 1 },
        { q: 'Mengapa banyak orang kembali ke lapaknya?', o: ['Harganya paling murah', 'Lapaknya paling dekat', 'Ia ramah dan memberi tambahan cabai'], a: 2 },
        { q: 'Apa yang dibeli Bu Ratna sebelum pulang?', o: ['Ikan untuk makan siang', 'Bibit cabai', 'Sayur bayam'], a: 0 },
      ],
    },
    medium: {
      title: 'Mengapa Kita Perlu Tidur',
      text:
        'Tidur sering dianggap waktu yang terbuang, padahal tubuh dan otak bekerja keras saat kita terlelap. Pada malam hari otak memilah ingatan: hal penting dipindahkan ke ingatan jangka panjang, sedangkan yang tidak berguna dilepaskan. Itulah sebabnya pelajar yang tidur cukup biasanya lebih mudah mengingat pelajaran. Selain itu, tubuh memperbaiki jaringan dan mengatur hormon yang mengendalikan rasa lapar. Kurang tidur secara terus-menerus membuat orang mudah marah, sulit berkonsentrasi, dan lebih rentan sakit. Kebanyakan orang dewasa memerlukan tujuh sampai sembilan jam setiap malam, walaupun kebutuhan tiap orang sedikit berbeda. Kebiasaan sederhana seperti tidur pada jam yang sama dan menjauhkan ponsel dari tempat tidur dapat membantu kualitas istirahat. Kopi sore hari juga sebaiknya dikurangi karena efeknya bertahan berjam-jam.',
      questions: [
        { q: 'Apa yang dilakukan otak saat kita tidur?', o: ['Berhenti bekerja', 'Memilah ingatan', 'Menambah rasa lapar'], a: 1 },
        { q: 'Berapa jam tidur yang dibutuhkan kebanyakan orang dewasa?', o: ['Empat sampai lima jam', 'Tujuh sampai sembilan jam', 'Dua belas jam'], a: 1 },
        { q: 'Kebiasaan mana yang disarankan teks?', o: ['Minum kopi sore hari', 'Tidur pada jam yang sama', 'Membaca ponsel di tempat tidur'], a: 1 },
      ],
    },
    hard: {
      title: 'Inflasi dan Daya Beli',
      text:
        'Inflasi adalah kenaikan harga barang dan jasa secara umum dan terus-menerus dalam jangka waktu tertentu. Kenaikan harga satu komoditas, misalnya cabai karena gagal panen, belum tentu disebut inflasi apabila tidak menjalar ke barang lain. Ketika inflasi terjadi, nilai uang menurun: dengan jumlah rupiah yang sama, seseorang hanya dapat membeli barang yang lebih sedikit. Bank sentral berupaya menjaga inflasi pada tingkat rendah dan stabil, antara lain dengan menaikkan suku bunga acuan agar masyarakat lebih tertarik menabung daripada berbelanja. Namun suku bunga yang terlalu tinggi dapat menghambat pertumbuhan ekonomi karena biaya pinjaman bagi pelaku usaha ikut naik. Dampak inflasi juga tidak merata. Penerima gaji tetap lebih terpukul dibandingkan pedagang yang dapat menyesuaikan harga jualnya. Karena itu, banyak orang memilih menaruh sebagian tabungan pada instrumen yang imbal hasilnya cenderung mengikuti laju inflasi.',
      questions: [
        { q: 'Kapan kenaikan harga suatu barang belum disebut inflasi?', o: ['Bila tidak menjalar ke barang lain', 'Bila terjadi di pasar tradisional', 'Bila bank sentral menaikkan bunga'], a: 0 },
        { q: 'Apa risiko suku bunga yang terlalu tinggi?', o: ['Nilai uang makin menurun', 'Pertumbuhan ekonomi terhambat', 'Harga cabai naik'], a: 1 },
        { q: 'Siapa yang lebih terpukul oleh inflasi menurut teks?', o: ['Pedagang yang bisa menaikkan harga', 'Bank sentral', 'Penerima gaji tetap'], a: 2 },
      ],
    },
  },
  en: {
    easy: {
      title: 'The Morning Market',
      text:
        'Every morning before sunrise, Mrs. Rina is already at the market. She sells vegetables picked from the small garden behind her house. Spinach, water spinach and chillies are laid out neatly on a wooden table. The first customers are usually women looking for something to cook for breakfast. Mrs. Rina greets each of them warmly and adds a few extra chillies without being asked. Because of this, many people come back to her stall every day. By nine o’clock her vegetables are usually gone. She then packs up the table, buys fish for lunch and rides home on a shared minivan. In the afternoon she goes back to the garden to water the plants. In her view, hard work and a friendly manner are the secret of a small business.',
      questions: [
        { q: 'What does Mrs. Rina sell?', o: ['Fresh fish', 'Vegetables from her garden', 'Firewood'], a: 1 },
        { q: 'Why do many people return to her stall?', o: ['It has the lowest prices', 'It is the closest one', 'She is friendly and adds extra chillies'], a: 2 },
        { q: 'What does she buy before going home?', o: ['Fish for lunch', 'Chilli seedlings', 'Spinach'], a: 0 },
      ],
    },
    medium: {
      title: 'Why We Need Sleep',
      text:
        'Sleep is often treated as wasted time, yet the body and brain work hard while we are out. At night the brain sorts memories: what matters is moved into long-term storage, while what is useless is let go. This is why students who sleep enough usually remember lessons more easily. The body also repairs tissue and adjusts the hormones that control hunger. Going without enough sleep for a long time makes people irritable, unable to concentrate and more likely to fall ill. Most adults need seven to nine hours a night, although each person differs a little. Simple habits such as going to bed at the same hour and keeping the phone away from the bed can improve rest. Coffee late in the day is best avoided, because its effect lasts for hours.',
      questions: [
        { q: 'What does the brain do during sleep?', o: ['It stops working', 'It sorts memories', 'It increases hunger'], a: 1 },
        { q: 'How many hours do most adults need?', o: ['Four to five', 'Seven to nine', 'Twelve'], a: 1 },
        { q: 'Which habit does the text recommend?', o: ['Coffee in the afternoon', 'Sleeping at the same hour', 'Reading the phone in bed'], a: 1 },
      ],
    },
    hard: {
      title: 'Inflation and Purchasing Power',
      text:
        'Inflation is a general and sustained rise in the prices of goods and services over a given period. A price rise in a single commodity, such as chillies after a failed harvest, is not necessarily inflation unless it spreads to other goods. When inflation occurs the value of money falls: with the same amount of currency, a person can buy fewer goods. Central banks try to keep inflation low and stable, among other things by raising the policy rate so that people prefer saving to spending. However, an interest rate that is too high can hold back growth because borrowing costs for businesses rise as well. The effects of inflation are also uneven. Salaried workers on fixed pay are hit harder than traders who can adjust their selling prices. For this reason many people put part of their savings into instruments whose returns tend to follow the pace of inflation.',
      questions: [
        { q: 'When is a price rise not yet called inflation?', o: ['When it does not spread to other goods', 'When it happens in a traditional market', 'When the central bank raises rates'], a: 0 },
        { q: 'What is the risk of a very high interest rate?', o: ['Money loses more value', 'Economic growth is held back', 'Chilli prices rise'], a: 1 },
        { q: 'Who is hit harder by inflation, according to the text?', o: ['Traders who can raise prices', 'The central bank', 'Workers on fixed pay'], a: 2 },
      ],
    },
  },
}
