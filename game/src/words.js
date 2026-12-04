// words.js — the word bank for Pencuri Vokal: Rantai Kata.
// Sixty Indonesian words in five categories, chosen as a closed chain graph:
// every word ends in a two-letter seed that at least one other word in the
// bank starts with, so a solved word always grows the next link of the chain.
// Each word carries a full-sentence clue: the clue is the only hint the
// player gets besides the skeleton.
export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

export const WORDS = [
  // ---- Hewan ----
  { word: 'BUAYA', category: 'Hewan', clue: 'Reptil besar bermulut lebar yang berjemur di tepi sungai dan pandai menyamar seperti batang kayu.' },
  { word: 'SINGA', category: 'Hewan', clue: 'Raja hutan bersurai lebat yang aumannya terdengar sampai jauh.' },
  { word: 'KURA', category: 'Hewan', clue: 'Hewan bercangkang yang berjalan pelan dan bisa menarik kepala ke dalam rumahnya.' },
  { word: 'SAPI', category: 'Hewan', clue: 'Hewan ternak yang memberi kita susu dan sering terlihat merumput di padang.' },
  { word: 'KUPU', category: 'Hewan', clue: 'Serangga bersayap indah yang dulu adalah ulat dan suka hinggap di bunga.' },
  { word: 'LUMBA', category: 'Hewan', clue: 'Mamalia laut yang cerdas, suka melompat dan bermain di samping perahu.' },
  { word: 'RUSA', category: 'Hewan', clue: 'Hewan bertanduk bercabang yang hidup di hutan dan larinya sangat cepat.' },
  { word: 'IKAN', category: 'Hewan', clue: 'Hewan bersirip yang bernapas dengan insang dan hidup di air.' },
  { word: 'PANDA', category: 'Hewan', clue: 'Beruang hitam putih pemakan bambu yang berasal dari pegunungan jauh.' },
  { word: 'GARUDA', category: 'Hewan', clue: 'Burung besar dalam cerita lama yang menjadi lambang negara dan terbang gagah di angkasa.' },
  { word: 'ANGSA', category: 'Hewan', clue: 'Unggas berleher panjang yang berenang anggun di danau dan bersuara nyaring saat marah.' },
  { word: 'TUNA', category: 'Hewan', clue: 'Ikan laut besar yang berenang cepat dan dagingnya sering dijadikan sashimi.' },
  // ---- Makanan ----
  { word: 'NASI', category: 'Makanan', clue: 'Makanan pokok orang Indonesia yang dimasak dari beras dan dimakan dengan lauk.' },
  { word: 'MANGGA', category: 'Makanan', clue: 'Buah berkulit hijau kekuningan, dagingnya manis dan harum saat matang.' },
  { word: 'BAKSO', category: 'Makanan', clue: 'Bola daging kenyal yang disajikan panas dalam kuah bersama mi dan seledri.' },
  { word: 'ROTI', category: 'Makanan', clue: 'Makanan dari tepung yang dipanggang, enak dioles selai untuk sarapan.' },
  { word: 'SUSU', category: 'Makanan', clue: 'Minuman putih dari sapi yang baik untuk tulang dan biasa diminum pagi hari.' },
  { word: 'SATE', category: 'Makanan', clue: 'Daging yang ditusuk, dibakar di atas arang, lalu disiram saus kacang.' },
  { word: 'GULA', category: 'Makanan', clue: 'Butiran manis dari tebu yang membuat teh dan kopi terasa nikmat.' },
  { word: 'KOPI', category: 'Makanan', clue: 'Minuman pahit beraroma kuat dari biji yang diseduh, teman begadang.' },
  { word: 'BAKMI', category: 'Makanan', clue: 'Mi kuning berkuah atau kering yang dijual gerobak dan warung di pinggir jalan.' },
  { word: 'SOTO', category: 'Makanan', clue: 'Sup kuning berempah dengan suwiran ayam, telur, dan kerupuk di atasnya.' },
  { word: 'SERABI', category: 'Makanan', clue: 'Kue tradisional dari tepung beras yang dimasak di wajan tanah dan disiram santan.' },
  { word: 'DUKU', category: 'Makanan', clue: 'Buah kecil berkulit kuning kecokelatan yang dagingnya manis dan berair.' },
  // ---- Alam ----
  { word: 'HUTAN', category: 'Alam', clue: 'Hamparan pohon yang luas, rumah bagi banyak hewan dan paru-paru dunia.' },
  { word: 'HUJAN', category: 'Alam', clue: 'Air yang jatuh dari langit dan membuat orang berlari mencari tempat berteduh.' },
  { word: 'BUNGA', category: 'Alam', clue: 'Bagian tumbuhan yang berwarna-warni, harum, dan disukai lebah.' },
  { word: 'MATAHARI', category: 'Alam', clue: 'Bintang yang menyinari bumi dan terbit dari timur setiap pagi.' },
  { word: 'REMBULAN', category: 'Alam', clue: 'Nama puitis untuk bulan yang bersinar lembut di langit malam.' },
  { word: 'SENJA', category: 'Alam', clue: 'Waktu sore ketika langit berubah jingga sebelum malam datang.' },
];

export const WORDS_PART2 = [
  // ---- Alam (lanjutan) ----
  { word: 'BIRU', category: 'Alam', clue: 'Warna langit cerah dan laut dalam di hari yang tidak berawan.' },
  { word: 'BUMI', category: 'Alam', clue: 'Planet tempat kita tinggal, satu-satunya yang diketahui berpenghuni.' },
  { word: 'BATU', category: 'Alam', clue: 'Benda keras dari alam yang dipakai membangun rumah dan jalan.' },
  { word: 'API', category: 'Alam', clue: 'Nyala panas yang menerangi dan menghangatkan, tapi bisa membakar bila tak dijaga.' },
  { word: 'TELAGA', category: 'Alam', clue: 'Danau kecil yang airnya tenang dan jernih di tengah alam.' },
  { word: 'RIMBA', category: 'Alam', clue: 'Hutan lebat yang belum banyak dijamah manusia.' },
  // ---- Benda ----
  { word: 'BUKU', category: 'Benda', clue: 'Kumpulan halaman berisi tulisan yang dibaca untuk belajar atau hiburan.' },
  { word: 'KURSI', category: 'Benda', clue: 'Perabot berkaki untuk duduk, ada sandaran dan kadang berlengan.' },
  { word: 'LAMPU', category: 'Benda', clue: 'Alat yang menyala di malam hari supaya ruangan tidak gelap.' },
  { word: 'MEJA', category: 'Benda', clue: 'Perabot berkaki dengan permukaan datar tempat menulis dan makan.' },
  { word: 'PINTU', category: 'Benda', clue: 'Lembaran yang membuka dan menutup jalan masuk ke ruangan.' },
  { word: 'SEPEDA', category: 'Benda', clue: 'Kendaraan beroda dua yang dikayuh dan tidak butuh bensin.' },
  { word: 'DADU', category: 'Benda', clue: 'Kubus kecil bermata satu sampai enam yang dilempar dalam permainan.' },
  { word: 'TINTA', category: 'Benda', clue: 'Cairan berwarna untuk menulis atau mencetak di atas kertas.' },
  { word: 'MIMPI', category: 'Benda', clue: 'Bunga tidur yang datang saat kita terlelap, kadang indah kadang menakutkan.' },
  { word: 'RASA', category: 'Benda', clue: 'Kesan di lidah dan di hati: manis, asin, senang, atau sedih.' },
  { word: 'LIMA', category: 'Benda', clue: 'Bilangan setelah empat dan sebelum enam, sama dengan jumlah jari satu tangan.' },
  { word: 'SUARA', category: 'Benda', clue: 'Bunyi yang keluar dari mulut atau alat musik dan bisa didengar telinga.' },
  // ---- Tempat ----
  { word: 'KOTA', category: 'Tempat', clue: 'Wilayah ramai dengan gedung, jalan besar, dan banyak kendaraan.' },
  { word: 'DESA', category: 'Tempat', clue: 'Wilayah pedesaan yang tenang dengan sawah dan rumah-rumah sederhana.' },
  { word: 'TAMAN', category: 'Tempat', clue: 'Lahan hijau dengan bunga dan pepohonan tempat orang bersantai.' },
  { word: 'ISTANA', category: 'Tempat', clue: 'Gedung megah tempat tinggal raja atau presiden.' },
  { word: 'TOKO', category: 'Tempat', clue: 'Tempat kecil untuk membeli barang kebutuhan sehari-hari.' },
  { word: 'PERPUSTAKAAN', category: 'Tempat', clue: 'Gedung berisi ribuan buku yang bisa dibaca atau dipinjam.' },
  { word: 'BANDARA', category: 'Tempat', clue: 'Tempat pesawat lepas landas dan mendarat.' },
  { word: 'PELABUHAN', category: 'Tempat', clue: 'Tempat kapal bersandar untuk menurunkan penumpang dan barang.' },
  { word: 'JEMBATAN', category: 'Tempat', clue: 'Bangunan yang menghubungkan dua tepi sungai atau jurang.' },
  { word: 'JALAN', category: 'Tempat', clue: 'Lintasan panjang tempat kendaraan dan orang berjalan.' },
  { word: 'YAYASAN', category: 'Tempat', clue: 'Lembaga yang mengelola sekolah atau kegiatan sosial dan pendidikan.' },
  { word: 'PURA', category: 'Tempat', clue: 'Tempat ibadah umat Hindu dengan bangunan batu yang indah.' },
];

export const ALL_WORDS = WORDS.concat(WORDS_PART2);

/** The consonant skeleton of a word: vowels hidden as blanks, consonants shown. */
export function skeletonOf(word) {
  return [...word].map((ch) => (VOWELS.includes(ch) ? '_' : ch));
}

/** The two last letters of a word: the seed that starts the next chain link. */
export function seedOf(word) {
  return word.slice(-2);
}

/** Words that can follow a seed: they start with the seed's two letters. */
export function followersOf(seed, used) {
  return ALL_WORDS.filter((w) => !used.has(w.word) && w.word.startsWith(seed));
}

/** Does some unused word start with this word's seed, so the chain can continue? */
export function hasFollower(word, used) {
  return followersOf(seedOf(word), used).length > 0;
}
