// words.js — the thief's deck: Indonesian words with a category hint each.
// Every word is 4 to 8 letters and holds at least two vowels, so the
// consonant skeleton is a real puzzle and the hint is genuinely needed.
// No word is borrowed from another game; the list is written for this game.
export const WORDS = [
  { word: 'KUCING', hint: 'Hewan peliharaan' },
  { word: 'MATAHARI', hint: 'Benda langit' },
  { word: 'PISANG', hint: 'Buah kuning' },
  { word: 'SEPEDA', hint: 'Kendaraan roda dua' },
  { word: 'JENDELA', hint: 'Bagian rumah' },
  { word: 'PELANGI', hint: 'Setelah hujan' },
  { word: 'GUNUNG', hint: 'Tempat mendaki' },
  { word: 'SEKOLAH', hint: 'Tempat belajar' },
  { word: 'KERTAS', hint: 'Untuk menulis' },
  { word: 'BURUNG', hint: 'Bisa terbang' },
  { word: 'MANGGA', hint: 'Buah musiman' },
  { word: 'KELAPA', hint: 'Pohon pantai' },
  { word: 'BINTANG', hint: 'Bersinar malam' },
  { word: 'BULAN', hint: 'Satelit Bumi' },
  { word: 'HUJAN', hint: 'Air dari langit' },
  { word: 'ANGIN', hint: 'Tak terlihat, terasa' },
  { word: 'GAJAH', hint: 'Hewan berbelalai' },
  { word: 'BUNGA', hint: 'Mekar di taman' },
  { word: 'POHON', hint: 'Berakar di tanah' },
  { word: 'RUMAH', hint: 'Tempat tinggal' },
  { word: 'MEJA', hint: 'Perabot makan' },
  { word: 'IKAN', hint: 'Berenang di air' },
  { word: 'APEL', hint: 'Buah merah' },
  { word: 'JERUK', hint: 'Buah asam manis' },
];

// A word is playable when it has at least two vowels to steal. Words with
// one vowel make a one-guess round; words with none make no round at all.
export function playableWords() {
  return WORDS.filter((entry) => (entry.word.match(/[AEIOU]/g) || []).length >= 2);
}
