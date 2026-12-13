// Cards for Jujur atau Tantangan, written for this site (not from any game). Each is [id, en].
export type Level = 'family' | 'friends' | 'couple' | 'office'
export type Card = [string, string]

export const LEVELS: { id: Level; label: [string, string] }[] = [
  { id: 'family', label: ['Keluarga', 'Family'] },
  { id: 'friends', label: ['Teman', 'Friends'] },
  { id: 'couple', label: ['Pasangan', 'Couple'] },
  { id: 'office', label: ['Kantor', 'Office'] },
]

export const TRUTHS: Record<Level, Card[]> = {
  family: [
    ['Makanan apa yang paling kamu rindukan dari masa kecil?', 'Which food from your childhood do you miss the most?'],
    ['Apa kenangan liburan keluarga yang paling lucu?', 'What is the funniest family holiday memory?'],
    ['Siapa di keluarga ini yang paling sering kamu tiru gayanya?', 'Whose style in this family do you imitate most?'],
    ['Apa kebiasaan kecilmu yang menurutmu aneh?', 'What small habit of yours do you find odd?'],
    ['Pernahkah kamu berbohong supaya tidak ikut acara keluarga? Ceritakan.', 'Did you ever fib to skip a family event? Tell us.'],
    ['Apa cita-citamu waktu kecil?', 'What did you want to be when you were little?'],
  ],
  friends: [
    ['Apa hal paling memalukan yang pernah terjadi padamu di depan umum?', 'What is the most embarrassing thing that happened to you in public?'],
    ['Aplikasi apa yang paling lama kamu buka hari ini, dan kenapa?', 'Which app did you spend the most time on today, and why?'],
    ['Siapa di ruangan ini yang paling mudah kamu ajak curhat?', 'Who in this room is easiest to confide in?'],
    ['Apa lagu yang diam-diam kamu suka tapi malu mengakuinya?', 'Which song do you secretly love but are shy to admit?'],
    ['Apa kebohongan kecil terakhir yang kamu ucapkan?', 'What was the last little lie you told?'],
    ['Kalau bisa tukar hidup sehari dengan seseorang di sini, siapa?', 'If you could swap lives for a day with someone here, who?'],
    ['Apa barang yang kamu beli tapi hampir tidak pernah dipakai?', 'What did you buy but almost never use?'],
  ],
  couple: [
    ['Apa hal kecil dari pasanganmu yang paling kamu suka?', 'What small thing about your partner do you like most?'],
    ['Kapan kamu pertama kali merasa nyaman bersamanya?', 'When did you first feel at ease with them?'],
    ['Tempat apa yang ingin kamu datangi berdua?', 'Where would you like to go together?'],
    ['Apa kebiasaannya yang membuatmu tersenyum?', 'Which of their habits makes you smile?'],
    ['Apa yang ingin kamu coba bersama tahun ini?', 'What would you like to try together this year?'],
    ['Kenangan terbaik kalian sejauh ini?', 'What is your best memory together so far?'],
  ],
  office: [
    ['Apa keahlian yang ingin kamu pelajari tahun ini?', 'Which skill do you want to learn this year?'],
    ['Apa pekerjaan pertamamu, dan apa yang kamu pelajari darinya?', 'What was your first job and what did it teach you?'],
    ['Rapat apa yang paling kamu harap bisa jadi email saja?', 'Which meeting do you wish had been an email?'],
    ['Apa makan siang kantor favoritmu?', 'What is your favorite office lunch?'],
    ['Kalau tidak bekerja di sini, kamu ingin bekerja sebagai apa?', 'If not here, what job would you like to have?'],
    ['Apa hal terbaik yang pernah dikatakan rekan kerja tentangmu?', 'What is the nicest thing a coworker has said about you?'],
  ],
}

export const DARES: Record<Level, Card[]> = {
  family: [
    ['Tirukan gaya bicara anggota keluarga selama 30 detik.', 'Imitate a family member’s way of talking for 30 seconds.'],
    ['Nyanyikan satu bait lagu anak-anak dengan gaya penyanyi opera.', 'Sing a verse of a kids’ song in opera style.'],
    ['Peragakan tiga hewan tanpa suara; yang lain menebak.', 'Act out three animals without sound; the others guess.'],
    ['Buat pantun lucu tentang orang di sebelah kananmu.', 'Make up a funny rhyme about the person on your right.'],
    ['Berjalan seperti robot sampai gilirannya berikutnya.', 'Walk like a robot until your next turn.'],
  ],
  friends: [
    ['Bicara dengan aksen daerah lain sampai giliran berikutnya.', 'Talk in a different accent until your next turn.'],
    ['Joget 20 detik tanpa musik.', 'Dance for 20 seconds without music.'],
    ['Biarkan temanmu memilih satu emoji, lalu peragakan dengan wajah.', 'Let a friend pick an emoji and act it out with your face.'],
    ['Ceritakan satu hari liburmu hanya dengan gerakan, tanpa kata.', 'Describe a holiday day using only gestures, no words.'],
    ['Sebutkan 10 buah dalam 15 detik.', 'Name 10 fruits in 15 seconds.'],
    ['Buat iklan 20 detik untuk benda di dekatmu.', 'Make a 20-second ad for an object near you.'],
  ],
  couple: [
    ['Tulis satu kalimat manis untuk pasanganmu dan bacakan.', 'Write one sweet sentence for your partner and read it out.'],
    ['Pijat bahu pasanganmu selama satu menit.', 'Massage your partner’s shoulders for one minute.'],
    ['Nyanyikan lagu favorit kalian berdua.', 'Sing your favorite song together.'],
    ['Peragakan momen pertama kali kalian bertemu.', 'Re-enact the moment you first met.'],
    ['Sebutkan 5 hal yang kamu syukuri dari pasanganmu.', 'Name 5 things you are grateful for about your partner.'],
  ],
  office: [
    ['Presentasikan benda di mejamu seolah itu produk baru, 30 detik.', 'Pitch an item on your desk as a new product, 30 seconds.'],
    ['Perkenalkan dirimu hanya dengan tiga kata.', 'Introduce yourself in just three words.'],
    ['Beri pujian tulus kepada tiga orang di ruangan.', 'Give three people in the room a sincere compliment.'],
    ['Tiru gaya pembawa berita membacakan jadwal hari ini.', 'Read today’s schedule like a news anchor.'],
    ['Ajak satu orang baru ngobrol minggu ini dan ceritakan hasilnya.', 'Chat with someone new this week and report back.'],
  ],
}
