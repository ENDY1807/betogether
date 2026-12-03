// Curated Indonesian topic banks for configurable games

export const TOPIC_LABELS = {
  buah: 'Buah',
  hewan: 'Hewan',
  tumbuhan: 'Tumbuhan',
  makanan: 'Makanan',
  tokoh: 'Tokoh Nasional',
  semua: 'Semua Kategori'
};

export const WHO_AM_I_BANK = {
  buah: ['Mangga', 'Durian', 'Rambutan', 'Manggis', 'Salak', 'Semangka', 'Alpukat', 'Pisang', 'Pepaya', 'Nanas'],
  hewan: ['Komodo', 'Orangutan', 'Harimau Sumatera', 'Badak Jawa', 'Gajah', 'Kucing', 'Lumba-lumba', 'Elang Jawa', 'Kupu-kupu', 'Penyu'],
  tumbuhan: ['Bunga Melati', 'Anggrek Bulan', 'Pohon Beringin', 'Bunga Bangkai', 'Raflesia Arnoldii', 'Pohon Kelapa', 'Bambu', 'Lidah Buaya', 'Teratai', 'Kaktus'],
  makanan: ['Rendang', 'Nasi Goreng', 'Sate Ayam', 'Soto Betawi', 'Bakso', 'Gado-gado', 'Pempek', 'Gudeg', 'Martabak Manis', 'Seblak'],
  tokoh: ['Soekarno', 'Mohammad Hatta', 'R.A. Kartini', 'Ki Hajar Dewantara', 'Jenderal Soedirman', 'Cut Nyak Dien', 'Pangeran Diponegoro', 'B.J. Habibie', 'Pattimura', 'Tuanku Imam Bonjol']
};

export const TABOO_BANK = {
  buah: [
    { word: 'DURIAN', banned: ['BAU', 'DURI', 'RAJA', 'KUNING'] },
    { word: 'SEMANGKA', banned: ['MERAH', 'BIJI', 'AIR', 'BULAT'] },
    { word: 'MANGGA', banned: ['MANIS', 'HIJAU', 'POHON', 'JUS'] },
    { word: 'PISANG', banned: ['KUNING', 'MONYET', 'KULIT', 'GORENG'] }
  ],
  hewan: [
    { word: 'KOMODO', banned: ['KADAL', 'PULAU', 'NTT', 'BESAR'] },
    { word: 'KUCING', banned: ['MEONG', 'BULU', 'IMUT', 'TIKUS'] },
    { word: 'GAJAH', banned: ['BELALAI', 'BESAR', 'GADING', 'TELINGA'] },
    { word: 'LUMBA-LUMBA', banned: ['LAUT', 'PINTAR', 'IKAN', 'LOMPAT'] }
  ],
  tumbuhan: [
    { word: 'MELATI', banned: ['PUTIH', 'WANGI', 'BUNGA', 'KUNCUP'] },
    { word: 'KAKTUS', banned: ['DURI', 'GURUN', 'HIJAU', 'AIR'] },
    { word: 'KELAPA', banned: ['PANTAI', 'SANTAN', 'POHON', 'AIR'] },
    { word: 'BAMBU', banned: ['PANDA', 'HIJAU', 'RUAS', 'RUNCING'] }
  ],
  makanan: [
    { word: 'RENDANG', banned: ['DAGING', 'PADANG', 'SANTAN', 'PEDAS'] },
    { word: 'BAKSO', banned: ['BULAT', 'KUAH', 'MIE', 'DAGING'] },
    { word: 'NASI GORENG', banned: ['KECAP', 'TELUR', 'WAJAN', 'BERAS'] },
    { word: 'MARTABAK', banned: ['MANIS', 'COKELAT', 'KEJU', 'MALAM'] }
  ],
  tokoh: [
    { word: 'SOEKARNO', banned: ['PRESIDEN', 'PROKLAMASI', 'MERDEKA', 'BUNG'] },
    { word: 'KARTINI', banned: ['WANITA', 'EMANSIPASI', 'JEPARA', 'SURAT'] },
    { word: 'B.J. HABIBIE', banned: ['PESAWAT', 'PRESIDEN', 'JERMAN', 'AINUN'] },
    { word: 'SOEDIRMAN', banned: ['JENDERAL', 'TENTARA', 'GERILYA', 'TANDU'] }
  ]
};

export const ANAGRAM_BANK = {
  buah: ['SEMANGKA', 'RAMBUTAN', 'ALPUKAT', 'MANGGIS', 'PEPAYA', 'DURIAN'],
  hewan: ['ORANGUTAN', 'HARIMAU', 'KOMODO', 'KELINCI', 'FLAMINGO', 'MERPATI'],
  tumbuhan: ['ANGGREK', 'BERINGIN', 'TERATAI', 'MELATI', 'RAFLESIA', 'KEMBOJA'],
  makanan: ['RENDANG', 'MARTABAK', 'PEMPEK', 'RAWON', 'SOTOAYAM', 'SERABI'],
  tokoh: ['SOEKARNO', 'KARTINI', 'HABIBIE', 'HATTA', 'PATTIMURA', 'DIPONEGORO'],
  romantis: ['ROMANTIS', 'BAHAGIA', 'PELANGI', 'KENANGAN', 'MATAHARI', 'BINTANG']
};

export const WORDLE_BANK = {
  umum: ['CINTA', 'KASIH', 'RINDU', 'SENJA', 'HUJAN', 'LAMPU', 'PINTU', 'BUNGA', 'MANIS', 'MIMPI', 'TEMAN', 'DUNIA'],
  buah: ['JERUK', 'JAMBU', 'SALAK', 'MELON', 'LEMON', 'NANAS', 'KURMA', 'TIMUN'],
  hewan: ['GAJAH', 'MACAN', 'SINGA', 'ZEBRA', 'KOALA', 'PANDA', 'BEBEK', 'ELANG', 'PENYU', 'BADAK'],
  makanan: ['BAKSO', 'PIZZA', 'DONAT', 'BUBUR', 'RAWON', 'GULAI', 'TEMPE', 'PECEL', 'RUJAK']
};

export const TRIVIA_BANK = {
  umum: [
    { q: 'Planet terdekat dari Matahari adalah...', opts: ['Venus', 'Merkurius', 'Mars', 'Bumi'], a: 1 },
    { q: 'Unsur kimia dengan simbol Au adalah...', opts: ['Perak', 'Aluminium', 'Emas', 'Argon'], a: 2 },
    { q: 'Ibukota negara Jepang adalah...', opts: ['Kyoto', 'Osaka', 'Tokyo', 'Nagoya'], a: 2 },
    { q: 'Warna primer cahaya (RGB) terdiri dari Merah, Hijau, dan...', opts: ['Kuning', 'Biru', 'Ungu', 'Oranye'], a: 1 }
  ],
  tokoh: [
    { q: 'Siapakah Bapak Pendidikan Nasional Indonesia?', opts: ['Mohammad Hatta', 'Ki Hajar Dewantara', 'Soekarno', 'Ahmad Dahlan'], a: 1 },
    { q: 'Tokoh nasional yang dikenal sebagai Bapak Teknologi & Dirgantara Indonesia adalah...', opts: ['B.J. Habibie', 'Adam Malik', 'Sutan Sjahrir', 'Agus Salim'], a: 0 },
    { q: 'Pahlawan wanita dari Aceh yang memimpin perang melawan Belanda adalah...', opts: ['R.A. Kartini', 'Dewi Sartika', 'Cut Nyak Dien', 'Martha Christina Tiahahu'], a: 2 },
    { q: 'Teks Proklamasi Kemerdekaan Indonesia diketik oleh...', opts: ['Sayuti Melik', 'Ahmad Soebardjo', 'Wikana', 'Latief Hendraningrat'], a: 0 }
  ],
  alam: [
    { q: 'Hewan mamalia tercepat di darat adalah...', opts: ['Singa', 'Cheetah', 'Kuda', 'Rusa'], a: 1 },
    { q: 'Bunga nasional Indonesia yang dijuluki Puspa Bangsa adalah...', opts: ['Mawar', 'Melati Putih', 'Anggrek Bulan', 'Raflesia'], a: 1 },
    { q: 'Reptil purba endemik Indonesia yang hidup di NTT adalah...', opts: ['Biawak', 'Komodo', 'Iguana', 'Buaya Muara'], a: 1 },
    { q: 'Buah yang dijuluki "King of Fruits" di Asia Tenggara adalah...', opts: ['Mangga', 'Manggis', 'Durian', 'Rambutan'], a: 2 }
  ],
  kuliner: [
    { q: 'Makanan khas Sumatera Barat yang dimasak berjam-jam dengan santan dan rempah adalah...', opts: ['Gudeg', 'Rendang', 'Rawon', 'Pempek'], a: 1 },
    { q: 'Makanan khas Yogyakarta berbahan nangka muda yang manis adalah...', opts: ['Gudeg', 'Soto Lamongan', 'Tahu Tek', 'Pecel'], a: 0 },
    { q: 'Hidangan khas Palembang berbahan ikan tenggiri dengan kuah cuko adalah...', opts: ['Siomay', 'Batagor', 'Pempek', 'Otak-otak'], a: 2 },
    { q: 'Sup daging berkuah hitam khas Jawa Timur menggunakan bumbu kluwek adalah...', opts: ['Soto Betawi', 'Coto Makassar', 'Rawon', 'Konro'], a: 2 }
  ]
};

export const DRAW_BANK = {
  buah: ['Semangka', 'Nanas', 'Pisang', 'Apel', 'Anggur', 'Stroberi', 'Kelapa'],
  hewan: ['Kucing Tidur', 'Gajah', 'Kupu-kupu', 'Ikan Paus', 'Jerapah', 'Burung Hantu'],
  tumbuhan: ['Bunga Matahari', 'Kaktus', 'Pohon Kelapa', 'Jamur', 'Daun Monstera', 'Pohon Natal'],
  makanan: ['Bakso', 'Pizza', 'Es Krim', 'Kue Ulang Tahun', 'Donat', 'Sate Ayam'],
  benda: ['Rumah Pohon', 'Sepeda Ontel', 'Payung Hujan', 'Kapal Layar', 'Gitar Akustik', 'Roket']
};
