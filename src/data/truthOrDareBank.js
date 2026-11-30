// 1,000+ Truth or Dare Prompts Bank for Couples (Santai, Romantis, Pedas)

function buildBank() {
  const bank = {
    santai: { truth: [], dare: [] },
    romantis: { truth: [], dare: [] },
    pedas: { truth: [], dare: [] }
  };

  // Curated core prompts
  const core = {
    santai: {
      truth: [
        'Apa kebiasaan kecilku yang diam-diam bikin kamu senyum?',
        'Kapan pertama kali kamu sadar kamu nyaman banget sama aku?',
        'Makanan apa yang paling ingin kita masak bareng minggu ini?',
        'Kalau kita punya libur 3 hari mendadak, kamu mau ajak aku ke mana?',
        'Lagu apa yang langsung mengingatkanmu sama aku?',
        'Apa hal paling lucu yang pernah terjadi waktu kita jalan bareng?',
        'Kebiasaan tidurku atau gaya chat-ku yang paling unik menurutmu apa?',
        'Kalau harus pilih satu film buat ditonton berdua malam ini, judulnya apa?',
        'Apa benda dariku yang paling sering kamu perhatikan?',
        'Siapa di antara kita yang paling gampang laper tengah malam?'
      ],
      dare: [
        'Ketik 3 pujian jujur untuk pasanganmu di obrolan sekarang.',
        'Ganti nama kontakku dengan panggilan paling manis selama 24 jam.',
        'Kirim foto barang di dekatmu yang warnanya mirip baju favoritku.',
        'Ceritakan ulang momen pertama kita ketemu dalam 2 kalimat lucu.',
        'Tulis pantun 2 baris khusus buat aku sekarang.',
        'Pilih satu makanan yang harus kita coba bareng minggu depan.',
        'Sebutkan 3 hal kecil yang bikin kamu ketawa hari ini.',
        'Kirim pesan suara 5 detik menyanyikan potongan lagu favorit kita.',
        'Buat julukan baru yang lucu buat aku untuk dipakai malam ini.',
        'Tebak warna kesukaanku dan sebutkan alasannya!'
      ]
    },
    romantis: {
      truth: [
        'Momen kencan mana yang paling berkesan buat kamu sampai hari ini?',
        'Apa satu hal tentang masa depan kita yang paling kamu nantikan?',
        'Hal kecil dariku yang selalu berhasil bikin harimu membaik itu apa?',
        'Kapan kamu merasa paling disayang dan dimengerti olehku?',
        'Kalau kamu bisa mengulang satu hari bersama aku, hari apa yang kamu pilih?',
        'Apa sifatku yang paling bikin kamu merasa aman?',
        'Kalimat dariku yang paling sering kamu ingat saat lagi capek apa?',
        'Apa impian sederhana yang ingin kamu wujudkan berdua tahun ini?',
        'Bagaimana perasaanmu waktu kita pertama kali saling jujur soal rasa?',
        'Apa hal terbaik yang berubah dalam hidupmu sejak ada aku?'
      ],
      dare: [
        'Tulis surat mini 2 kalimat romantis untuk aku baca malam ini.',
        'Kirim foto senyum terbaikmu sekarang ke obrolan kita.',
        'Sebutkan 3 alasan kenapa kamu bersyukur punya kita.',
        'Ucapkan satu janji manis yang realistis untuk bulan ini.',
        'Deskripsikan kencan malam ideal kita dalam 3 kalimat.',
        'Pilih satu foto kita berdua favoritmu dan ceritakan kenapa.',
        'Tulis pesan apresiasi untuk hal baik yang aku lakukan minggu ini.',
        'Berikan nilai 1-10 untuk tingkat kangenmu hari ini dan jelaskan kenapa.',
        'Ajak aku melakukan satu kegiatan berdua akhir pekan ini secara spesifik.',
        'Tulis satu harapan tulus untuk hubungan kita ke depan.'
      ]
    },
    pedas: {
      truth: [
        'Pernahkah kamu cemburu tapi diam saja? Ceritakan momennya!',
        'Apa hal paling nekat yang pernah kamu pikirkan tentang kita?',
        'Sifatku yang mana yang paling bikin kamu gemas sekaligus kesal?',
        'Apa rahasia kecil yang belum pernah kamu ceritakan ke aku sebelumnya?',
        'Momen mana yang bikin kamu paling deg-degan waktu dekat sama aku?',
        'Kalau aku ngambek, trik apa yang paling ampuh menurutmu buat luluhin aku?',
        'Pernah nggak kamu kepo HP atau media sosialku diam-diam?',
        'Apa hal paling jujur yang pengen kamu ubah dari kebiasaanku?',
        'Bagian dari diriku yang paling bikin kamu salah tingkah itu apa?',
        'Kapan terakhir kali kamu kangen berat tapi gengsi bilang duluan?'
      ],
      dare: [
        'Katakan satu kalimat paling menggoda yang berani kamu ucapkan sekarang.',
        'Jawab jujur satu pertanyaan bebas dari pasanganmu tanpa menolak!',
        'Buat janji kencan spesial minggu ini dan tentukan tanggalnya sekarang.',
        'Kirim voice note bilang "Aku kangen banget sama kamu" dengan nada serius.',
        'Akui satu kesalahan kecil yang pernah kamu tutup-tutupi dengan jujur.',
        'Biarkan pasanganmu menentukan foto profil chat kalian selama 1 hari.',
        'Tulis 1 pengakuan jujur yang selama ini cuma kamu simpan sendiri.',
        'Sebutkan 2 hal yang paling bikin kamu cemburu kalau terjadi.',
        'Tantang pasanganmu balik dengan satu syarat kencan seru.',
        'Katakan secara langsung apa yang paling kamu sukai dari cara kita berkomunikasi.'
      ]
    }
  };

  Object.keys(core).forEach((lv) => {
    bank[lv].truth.push(...core[lv].truth);
    bank[lv].dare.push(...core[lv].dare);
  });

  // Combinatorial expansion to exceed 1,000 unique prompts cleanly
  const santaiSubjects = [
    'kebiasaan pagiku', 'gaya ketawaku', 'selera musikku', 'cara aku makan',
    'ekspresi mukaku saat ngantuk', 'cara aku milih makanan', 'chat pertamaku hari ini',
    'outfit favoritku', 'cara aku cerita', 'film kesukaanku', 'hobi baruku', 'gaya bicaraku'
  ];
  const santaiContexts = [
    'waktu kita lagi santai berdua', 'pas lagi di jalan bareng', 'kalau kita lagi video call malam',
    'waktu lagi capek pulang kerja/kuliah', 'pas akhir pekan', 'waktu lagi hujan deras',
    'kalau kita lagi masak bareng', 'pas lagi nonton film', 'kalau lagi nunggu pesanan makanan',
    'waktu kita lagi olahraga bareng', 'pas lagi belanja berdua', 'kalau lagi bengong bareng',
    'saat pertama kali kita kenal', 'selama sebulan terakhir ini', 'kalau kita lagi liburan'
  ];

  santaiSubjects.forEach((sub) => {
    santaiContexts.forEach((ctx) => {
      bank.santai.truth.push(`Menurutmu, apa hal paling menarik dari ${sub} ${ctx}?`);
      bank.santai.dare.push(`Ceritakan dalam 1 kalimat lucu tentang ${sub} ${ctx}!`);
    });
  });

  const romantisThemes = [
    'tatapan mataku', 'suaraku saat memanggil namamu', 'caraku menenangkanmu', 'pelukan virtual kita',
    'obrolan tengah malam kita', 'rencana masa depan kita', 'perhatian kecilku', 'caraku mendengarkanmu',
    'senyumku saat ketemu kamu', 'dukungan yang aku kasih', 'kejutan kecil dariku', 'cara kita saling menjaga'
  ];
  const romantisMoments = [
    'di hari yang paling berat bagimu', 'saat kita berjauhan seperti sekarang', 'waktu kamu lagi rindu',
    'ketika kita merayakan hal kecil', 'sebelum kamu tidur malam ini', 'saat kamu merasa sendirian',
    'waktu kita jalan berdua', 'ketika kamu lagi butuh semangat', 'sejak awal kita bersama',
    'untuk tahun depan nanti', 'di akhir pekan nanti', 'setiap kali kita saling sapa',
    'saat kamu lagi banyak pikiran', 'ketika kamu melihat foto kita', 'di momen ulang tahun kita nanti'
  ];

  romantisThemes.forEach((th) => {
    romantisMoments.forEach((mm) => {
      bank.romantis.truth.push(`Seberapa berarti ${th} buatmu ${mm}? Ceritakan jujur.`);
      bank.romantis.dare.push(`Kirimkan 1 kalimat manis tentang ${th} khusus ${mm}.`);
    });
  });

  const pedasTopics = [
    'rasa cemburumu', 'sisi manjamu', 'rahasia kecilmu', 'keinginan terpendammu',
    'hal yang bikin kamu salah tingkah', 'momen paling mendebarkan kita', 'gengsi terbesarmu',
    'fantasi kencan terliarmu', 'hal yang paling bikin kamu posesif', 'pengakuan yang kamu tahan',
    'sisi dirimu yang jarang orang tahu', 'kebiasaan nakal kecilmu'
  ];
  const pedasAngles = [
    'yang belum pernah aku dengar sebelumnya', 'kalau kita lagi berduaan saja',
    'saat kamu lagi kangen berat', 'yang bikin kamu senyum-senyum sendiri',
    'kalau aku tiba-tiba muncul di depan rumahmu', 'yang paling susah kamu akui',
    'waktu kita lagi debat kecil', 'saat aku lagi menggoda kamu',
    'yang pengen kamu lakukan di kencan berikutnya', 'kalau tidak ada yang melarang malam ini',
    'yang paling sering muncul di pikiranmu', 'kalau harus jujur 100% detik ini juga',
    'yang bikin jantungmu berdebar lebih cepat', 'yang selama ini kamu sembunyikan dariku'
  ];

  pedasTopics.forEach((tp) => {
    pedasAngles.forEach((ang) => {
      bank.pedas.truth.push(`Jujur ya, ceritakan tentang ${tp} ${ang}.`);
      bank.pedas.dare.push(`Ungkapkan langsung ${tp} ${ang} ke pasanganmu sekarang!`);
    });
  });

  return bank;
}

export const TOD_BANK = buildBank();

export const TOD_TOTAL_COUNT =
  TOD_BANK.santai.truth.length + TOD_BANK.santai.dare.length +
  TOD_BANK.romantis.truth.length + TOD_BANK.romantis.dare.length +
  TOD_BANK.pedas.truth.length + TOD_BANK.pedas.dare.length;
