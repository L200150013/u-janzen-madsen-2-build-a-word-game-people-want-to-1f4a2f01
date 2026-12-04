// Bank kata "Pencuri Vokal: Buruan Tiga Babak".
// Setiap kata: teks asli (huruf besar, vokal a/e/i/o/u), kategori, dan satu
// kalimat petunjuk yang cukup untuk menebak kata tanpa melihat vokalnya.
// Kata dikelompokkan per babak berdasarkan panjang: babak 1 pendek (4-6),
// babak 2 menengah (5-8), babak 3 panjang (8-10). Tidak ada kata yang sama
// dua kali dalam satu permainan: mesin mengambil 4 kata acak per babak.

export const CATEGORIES = ["Hewan", "Makanan", "Benda", "Alam", "Profesi"];

export const WORDS_BY_ACT = [
  // Babak 1 — Jejak: kata 4-6 huruf, 25 detik per kata.
  [
    { word: "KUCING", category: "Hewan", clue: "Hewan peliharaan yang mengeong dan suka tidur di pangkuan." },
    { word: "BURUNG", category: "Hewan", clue: "Hewan bersayap yang berkicau di pagi hari." },
    { word: "IKAN", category: "Hewan", clue: "Hewan yang hidup di air dan bernapas lewat insang." },
    { word: "GAJAH", category: "Hewan", clue: "Hewan darat terbesar, berbelalai panjang dan bertelinga lebar." },
    { word: "ROTI", category: "Makanan", clue: "Makanan dari tepung yang dipanggang, teman selai di pagi hari." },
    { word: "NASI", category: "Makanan", clue: "Makanan pokok orang Indonesia, dimasak dari beras." },
    { word: "SATE", category: "Makanan", clue: "Daging tusuk yang dibakar lalu disiram saus kacang." },
    { word: "APEL", category: "Makanan", clue: "Buah bulat yang merah atau hijau dan renyah digigit." },
    { word: "MEJA", category: "Benda", clue: "Perabot datar berkaki tempat menulis atau makan." },
    { word: "PINTU", category: "Benda", clue: "Jalan masuk ruangan yang bisa dibuka dan ditutup." },
    { word: "BUKU", category: "Benda", clue: "Kumpulan halaman berisi tulisan yang dibaca." },
    { word: "LAMPU", category: "Benda", clue: "Alat yang menyala untuk menerangi ruangan gelap." },
    { word: "HUJAN", category: "Alam", clue: "Air yang jatuh dari awan ke bumi." },
    { word: "BULAN", category: "Alam", clue: "Benda langit yang bersinar di malam hari." },
    { word: "PANTAI", category: "Alam", clue: "Tepi laut berpasir tempat ombak berdebur." },
    { word: "GURU", category: "Profesi", clue: "Orang yang mengajar murid di sekolah." },
    { word: "DOKTER", category: "Profesi", clue: "Orang yang memeriksa dan mengobati orang sakit." },
    { word: "PETANI", category: "Profesi", clue: "Orang yang menanam padi dan sayur di sawah." },
    { word: "KOKI", category: "Profesi", clue: "Orang yang memasak di dapur restoran." },
    { word: "PILOT", category: "Profesi", clue: "Orang yang menerbangkan pesawat di langit." },
  ],
  // Babak 2 — Licin: kata 5-8 huruf, 20 detik per kata.
  [
    { word: "HARIMAU", category: "Hewan", clue: "Kucing besar berloreng yang hidup di hutan." },
    { word: "KELINCI", category: "Hewan", clue: "Hewan bertelinga panjang yang suka makan wortel." },
    { word: "GORENGAN", category: "Makanan", clue: "Camilan yang digoreng sampai garing, teman teh sore." },
    { word: "RENDANG", category: "Makanan", clue: "Daging sapi berbumbu santan khas Sumatra Barat." },
    { word: "SEPEDA", category: "Benda", clue: "Kendaraan dua roda yang dikayuh kakimu." },
    { word: "PAYUNG", category: "Benda", clue: "Pelindung dari hujan yang bisa dilipat." },
    { word: "KAMERA", category: "Benda", clue: "Alat untuk mengambil foto dan merekam momen." },
    { word: "GUNUNG", category: "Alam", clue: "Daratan yang menjulang tinggi, puncaknya sering berawan." },
    { word: "PELANGI", category: "Alam", clue: "Busur warna-warni yang muncul setelah hujan reda." },
    { word: "SUNGAI", category: "Alam", clue: "Aliran air panjang yang mengalir menuju laut." },
    { word: "NELAYAN", category: "Profesi", clue: "Orang yang mencari ikan di laut dengan perahu." },
    { word: "PENULIS", category: "Profesi", clue: "Orang yang pekerjaannya menulis buku atau cerita." },
    { word: "POLISI", category: "Profesi", clue: "Penegak hukum berseragam yang menjaga keamanan." },
    { word: "TUKANG", category: "Profesi", clue: "Orang yang memperbaiki rumah atau membuat perabot." },
    { word: "JERAPAH", category: "Hewan", clue: "Hewan berleher sangat panjang pemakan daun pohon." },
    { word: "KUMBANG", category: "Hewan", clue: "Serangga bersayap keras yang berdengung di kebun." },
    { word: "MANGGA", category: "Makanan", clue: "Buah tropis manis berkulit hijau kekuningan." },
    { word: "BAKSO", category: "Makanan", clue: "Bola daging kenyal yang disajikan dalam kuah panas." },
    { word: "JENDELA", category: "Benda", clue: "Lubang di dinding rumah tempat cahaya masuk." },
    { word: "BANTAL", category: "Benda", clue: "Alas kepala yang empuk saat tidur." },
  ],
  // Babak 3 — Bayangan: kata 8-10 huruf, 15 detik per kata.
  [
    { word: "KUPU-KUPU", category: "Hewan", clue: "Serangga bersayap warna-warni, dulunya ulat." },
    { word: "BELALANG", category: "Hewan", clue: "Serangga pelompat hijau yang hidup di padang rumput." },
    { word: "KELELAWAR", category: "Hewan", clue: "Mamalia bersayap yang tidur menggantung dan terbang malam." },
    { word: "MARTABAK", category: "Makanan", clue: "Kue tebal manis atau telur yang dijual gerobak malam." },
    { word: "ONDE-ONDE", category: "Makanan", clue: "Kue bulat berwijen berisi kacang hijau manis." },
    { word: "GADO-GADO", category: "Makanan", clue: "Sayur rebus disiram saus kacang, khas Betawi." },
    { word: "KOMPUTER", category: "Benda", clue: "Mesin berlayar tempat mengetik dan bekerja." },
    { word: "TELEVISI", category: "Benda", clue: "Kotak layar yang menayangkan acara di rumah." },
    { word: "MESIN CUCI", category: "Benda", clue: "Alat listrik yang mencuci pakaian sampai bersih." },
    { word: "AIR TERJUN", category: "Alam", clue: "Air sungai yang jatuh dari tebing tinggi." },
    { word: "MATAHARI", category: "Alam", clue: "Bintang yang menyinari bumi di siang hari." },
    { word: "HALILINTAR", category: "Alam", clue: "Kilatan petir yang menyambar saat badai." },
    { word: "HELIKOPTER", category: "Benda", clue: "Kendaraan udara berbaling-baling yang bisa melayang." },
    { word: "APOTEKER", category: "Profesi", clue: "Orang yang meracik dan memberikan obat di apotek." },
    { word: "JURU MASAK", category: "Profesi", clue: "Orang yang memasak hidangan di dapur besar." },
    { word: "PEMANCING", category: "Profesi", clue: "Orang yang pekerjaannya menangkap ikan dengan kail." },
    { word: "KURA-KURA", category: "Hewan", clue: "Hewan bercangkang keras yang berjalan sangat lambat." },
    { word: "POHON JATI", category: "Alam", clue: "Pohon berkayu keras yang tumbuh di hutan jati." },
    { word: "JAM TANGAN", category: "Benda", clue: "Alat penunjuk waktu yang dipakai di pergelangan tangan." },
    { word: "JEMBATAN", category: "Benda", clue: "Bangunan yang menghubungkan dua tepi sungai." },
  ],
];

export const VOWELS = ["A", "E", "I", "O", "U"];

// Posisi huruf vokal di dalam kata (huruf selain A E I O U dan spasi/tanda
// hubung dianggap konsonan dan langsung terlihat di papan).
export function vowelSlots(word) {
  const slots = [];
  for (let i = 0; i < word.length; i++) {
    if (VOWELS.includes(word[i])) slots.push(i);
  }
  return slots;
}

// Kerangka kata: konsonan dan pemisah tampil, vokal diganti "?".
export function skeleton(word) {
  return [...word].map((ch) => (VOWELS.includes(ch) ? "?" : ch)).join("");
}
