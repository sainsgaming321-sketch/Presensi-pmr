# Changelog

## 2.80.0 — Performa adaptif, effect tetap

- Satu paket performa: effect semua tetap terlihat (curtain liquid, nebula, liquid glass, dynamic island, pill, toggle, flame, ripple, partikel musiman), cara menggambarnya dibuat efisien dengan containment dan will-change terbatas.
- FPS diukur saat aplikasi terlihat; bila lag, blur dan jumlah partikel turun halus otomatis, lalu naik lagi sampai kualitas penuh saat mulus. Hemat baterai tetap menang, partikel berhenti saat aplikasi disembunyikan.

## 2.79.1 — Banner musiman tampil lagi di aplikasi

- Menutup banner musiman kini hanya menyembunyikannya hari itu (sebelumnya tersimpan per tahun, jadi sekali ditutup hilang semusim di HP).
- Profil > Tema musiman PMR: penjelasan toggle banner vs partikel dan tombol "Tampilkan lagi banner" bila banner ditutup hari ini; menyalakan tema musiman juga menampilkan banner lagi.

## 2.79.0 — Bersih fitur lama sistem PIN

- Keamanan akun: akun PIN (termasuk yang berjabatan) kini ganti PIN, bukan kata sandi; kata sandi hanya pengembang/akun email lama.
- Hapus akun: teks dan pengaman disesuaikan jabatan PIN; serahkan jabatan dulu sebelum hapus.
- Profil akun PIN berjabatan menyimpan nama ke kartu anggota, tidak membuat dokumen pengurus baru.
- Handler mati tambah pengurus email dan cabang aktivasi pengurus email dihapus; aktivasi hanya akun PIN anggota lama.

## 2.78.4 — Daftar pengurus tampil

- Daftar pengurus kini menggabungkan dokumen pengurus dan jabatan
  aktif di kartu anggota, jadi pengurus yang jabatannya hanya
  tercatat di kartu anggota tetap tampil dengan nama, jabatan, dan
  kode. Tidak dobel; alumni/nonaktif tidak ikut.
- Ganti dan copot jabatan untuk baris dari kartu anggota aman:
  dokumen pengurus dibuat saat ganti jabatan, copot membersihkan
  jabatan aktif, pengaman ketua terakhir tetap berlaku.

## 2.78.3 — Sisa audit tester

- Ruang gulir bawah diperbesar dan scroll-padding ditambah supaya
  tombol/form akhir halaman bisa digulir bebas melewati SOS melayang.
- Tombol Keluar mode fokus dan tutup banner musiman dibuat kontras
  tegas, teks/ikon × terlihat.
- Bagan Struktur kini juga mengambil pengurus dari jabatan aktif di
  kartu anggota, bukan hanya dokumen pengurus, jadi semua pengurus
  tampil.

## 2.78.2 — Formulir tidak reset saat konfirmasi

- Pilihan dropdown dan isian formulir di semua menu dipertahankan saat
  layar digambar ulang di halaman yang sama (tombol berubah jadi
  konfirmasi, data Firestore masuk). Sebelumnya pilihan balik ke paling
  atas, sehingga konfirmasi bisa membaca nilai yang salah.
- Teks sisa ">Pasang jabatan}" di samping tombol Batal dibersihkan.
- Banner kesalahan "messaging/unsupported-browser" di peramban yang
  tidak mendukung notifikasi web tidak lagi ditampilkan; aplikasi tetap
  jalan normal tanpa push web.
- Audit akun tester: ruang bawah halaman diperbesar agar tombol SOS
  melayang tidak menimpa form/tombol; SOS Mode fokus dan tombol tutup
  banner musiman dibuat kontras terlihat; tile Perpustakaan dobel
  dihapus (satu pintu lewat tab); tabel Rekap jadi kartu responsif di
  HP dan tombol aksi Anggota sejajar; Struktur menampilkan semua
  pengurus aktif beserta periode; buka/tutup absensi kini konfirmasi
  dulu; ikon Keluar diganti ikon keluar standar.

## 2.78.1 — Pindah jabatan ketua atomik

- Memasang jabatan unik yang masih terisi (termasuk Ketua) tidak lagi
  ditolak. Pemegang lama dicopot dalam batch yang sama dengan
  pemasangan penggantinya, jadi jabatan ketua langsung berpindah dan
  tidak pernah ada saat tanpa ketua. Berlaku di Pasang jabatan maupun
  ganti jabatan dari Daftar pengurus; calon yang sudah punya jabatan
  lain juga bisa dipasang.
- Pengaman ketua terakhir hanya menolak copot/ganti/hapus tanpa
  pengganti. Sesudah transfer, ketua lama kembali jadi anggota biasa
  dan bisa dihapus permanen.
- Menu pengurus sinkron dari jabatan aktif di kartu anggota dan
  dokumen pengurus yang terhubung lewat kode anggota, bukan hanya
  dokumen ber-id uid, sehingga kartu lama yang dibuat ulang tetap
  membuka menu sesuai jabatannya. Hak tulis tetap dijaga rules.

## 2.78.0 — Hapus permanen satu orang tersinkron

- Tombol Hapus permanen di daftar Anggota dan Pengurus menghapus satu
  orang secara tersinkron: kartu anggota, dokumen pengurus/jabatan,
  kontak, QR/rahasia, profil, token notifikasi, akses perpustakaan,
  tanda tangan, dan seluruh riwayat terhubung (absensi, izin, kas
  terkait, kuis, RSVP, piket, aspirasi, piagam, SOS/respon, suara,
  calon, struktur, pendaftar/aktivasi, permintaan reset, dan jejak
  yang menyebut orang itu). Nama penulis pada konten organisasi
  dikosongkan tanpa menghapus isi/data orang lain.
- Konfirmasi menyebut nama + kode dan memperingatkan riwayat hilang
  permanen. Penghapusan batch bertahap; kartu anggota/pengurus
  dihapus terakhir agar proses bisa diulang bila gagal di tengah.
- Sinkronisasi pengurus tidak lagi membuat kartu anggota otomatis,
  sehingga orang yang dihapus tidak muncul lagi dengan kode baru.
  Kartu hanya dibuat lewat aksi eksplisit tambah/aktivasi/daftar.
- Akun PIN yang datanya sudah dihapus atau PIN-nya sudah diganti
  tidak bisa masuk lagi. Ketua bisa menghapus permanen dirinya
  sendiri; jalur pemulihan tetap ada lewat pengembang, dan akun
  pengembang tidak bisa dihapus dari aplikasi.
- Rules: hapus anggota hanya BPH/pengembang; pengurus utama boleh
  menghapus token push, permintaan reset, jejak, tanda tangan,
  verifikasi tanda tangan, dan respon SOS untuk hapus permanen.

## 2.77.2 — Anti-glitch masuk akun baru

- Snapshot Firestore awal saat login akun baru tidak lagi memicu
  render penuh belasan kali: data disimpan seketika, tampilan
  digabung sampai ledakan snapshot tenang (maksimal 1,1 detik),
  lalu Beranda tampil sekali dengan animasi masuk yang sama.
- Pill menu bawah, dynamic island, dan variabel kaca tidak dibuat
  ulang bila isinya belum berubah; hitung angka hanya berjalan saat
  masuk halaman atau skeleton selesai.
- Skeleton menunggu status kontak WhatsApp diketahui, sehingga
  Beranda tidak berkedip sebelum gerbang WhatsApp tampil.
- Callback auth lama yang selesai terlambat tidak bisa menimpa sesi
  akun yang lebih baru.
- Semua effect dipertahankan: curtain + liquid, nebula, liquid
  glass/prism, dynamic island, pill, toggle, flame, ripple, dan
  partikel musiman tidak diubah atau dilemahkan.

## 2.77.1 — Kartu daftar HP + struktur jabatan 2026/2027

- Daftar anggota, pengurus, aktivasi, dan pendaftar menjadi kartu
  responsif di HP: nama di atas, kelas/angkatan/status/WhatsApp
  tersusun, tombol aksi sejajar di bawah, tanpa kolom bertumpuk atau
  geser mendatar paksa.
- Kelola susunan struktur: pilihan atasan selebar barisnya, tombol
  naik/turun/hapus sejajar di bawahnya. Baris sertijab juga bertumpuk
  rapi di HP.
- Pilihan jabatan mengikuti struktur PMR Delta 2026/2027: Ketua;
  Wakil Ketua 1–2; Sekretaris 1–2; Bendahara 1–2; Ketua Sekbid dan
  Sekbid Humas, Kesehatan, Kebersihan, serta Kedisiplinan.
- Semua varian BPH tetap akses BPH; ketua sekbid dan anggota sekbid
  akses pengurus terbatas. Slot bernomor dan ketua sekbid hanya boleh
  diisi satu orang pada pasang/ganti jabatan dan sertijab; anggota
  sekbid biasa boleh banyak. Nama pengurus tidak dipasang otomatis.
- Login disederhanakan: langsung nama + PIN tanpa toggle besar;
  akses pengembang/akun lama menjadi tautan kecil di bawah dan bisa
  kembali. Pendaftaran anggota baru tetap jelas bila dibuka.
- firestore.rules memvalidasi jabatan baru dan tetap menerima jabatan
  lama. Rules perlu diterbitkan ulang agar validasi server hidup.

## 2.77.0 — Satu orang satu akun satu QR + sertijab

- Login utama kini satu pintu nama + PIN untuk anggota dan
  kepengurusan; jabatan terbuka otomatis dari akun yang sama.
  Email hanya untuk pengembang, pemulihan darurat, dan akun
  kepengurusan lama yang belum disatukan.
- Menu kepengurusan: satukan akun email lama ke akun PIN orang yang
  sama (PIN dibuat bila kartu lama belum punya PIN), jabatan dan QR
  lama tetap, riwayat tidak dihapus. Tidak ada lagi tambah pengurus
  dengan email baru.
- Data anggota: kelas, angkatan, status aktif/alumni/nonaktif, dan
  jabatan aktif; pengurus menyimpan periode mulai/selesai jabatan.
- Pendaftaran anggota baru kini mewajibkan kelas dan angkatan/tahun
  masuk. Angkatan terisi otomatis dari kelas dan tahun ajaran mulai
  Juli, bisa dikoreksi pendaftar maupun kepengurusan sebelum diterima;
  akun hasil penerimaan langsung menyimpan kelas, angkatan, status
  aktif, kode, PIN, dan QR. Aktivasi dan tambah anggota manual
  mengikuti pola yang sama.
- Menu Sertijab / pergantian periode dengan ringkasan konfirmasi:
  pasang struktur baru, copot pengurus lama, jadikan kelas 12/alumni
  tidak bisa login lagi tanpa menghapus riwayat. Pengaman ketua
  tepat satu, diri sendiri, dan pengembang; tercatat di jejak audit.
- QR tetap berganti otomatis sebagai kartu absensi, bukan login.
  QR alumni ditolak saat dipindai. Reset PIN kini memindahkan
  jabatan ke uid baru agar tidak putus.
- firestore.rules: validasi kelas/angkatan/status/periode dan
  penolakan absensi alumni. Rules WAJIB diterbitkan ulang dari file
  padat yang disiapkan agar validasi server hidup.

## 2.76.0 — Pasang, ganti, dan copot jabatan

- Menu kepengurusan kini bisa memasang jabatan ke anggota (termasuk
  sekbid), mengganti jabatan pengurus dari Daftar pengurus, dan
  mencopot jabatan kembali jadi anggota biasa tanpa menghapus akun,
  PIN, riwayat absensi, atau kas.
- Jabatan tersimpan di field `jabatan`; peran akses BPH diturunkan
  darinya. Pasang jabatan BPH hanya oleh ketua.
- Pengaman: tidak bisa mengubah jabatan sendiri atau pengembang,
  ketua terakhir tidak bisa dicopot/diganti. Semua perubahan tercatat
  di jejak audit. Aturan Firestore tidak berubah.

## 2.75.1 — Audit menyeluruh sebelum disebar ke anggota

- KRITIS: Worker pmr-sos menolak semua id SOS aplikasi (`sos-<uuid>`)
  karena regex id tidak mengizinkan strip, sehingga notifikasi push
  SOS ke perangkat tertutup tidak pernah terkirim. Regex diperbaiki
  dan id di-encode di path Firestore. Worker pmr-sos WAJIB di-deploy
  ulang agar perbaikan ini hidup.
- Notifikasi uji di web kini tampil juga saat aplikasi tertutup
  (service worker menangani tipe `uji`) dan saat aplikasi terbuka
  (handler foreground `onMessage` yang sebelumnya tidak ada).
- Antrean offline lebih jujur: absensi offline yang ditolak server
  (sesi sudah ditutup/sudah tercatat) kini memberi pesan, bukan
  hilang diam; SOS tersimpan lebih dari 7 hari (batas aturan
  Firestore) dibuang dengan pesan, bukan macet di antrean selamanya.
- Ketahanan data lama/kosong: `esc` tidak lagi menampilkan teks
  "null/undefined", `rp` dan penjumlahan kas tidak lagi crash/NaN
  bila field kas kosong, nama profil dibatasi 60 karakter.
- Ekspor CSV laporan kebal injeksi formula (sel diawali `= + - @`
  dikutip aman; angka negatif tetap angka).
- Listener resize canvas partikel musiman dibersihkan saat berhenti
  (tidak menumpuk), dan logo Siaga Delta masuk cache offline.
- Matriks audit baru `scripts/uji-2751.mjs`: sintaks, versi selaras,
  koleksi + whitelist field kode-vs-rules, kontrak id SOS/CORS/kanal
  klien-Worker, duplikasi menu, dan fungsi murni rawan crash.
  Tanpa perubahan firestore.rules dan tanpa mengubah akses
  perpustakaan.

## 2.75.0 — Materi pelengkap PMR Wira untuk Tanya Materi AI

- Paket 15 materi ringkas orisinal (gerakan/prinsip/Tri Bakti,
  pertolongan pertama, pingsan, perdarahan/balut, RJP/CPR/AED,
  tersedak, bidai, luka bakar, mimisan/kejang/demam/keracunan,
  tandu, donor darah, sanitasi/DBD, kesehatan remaja,
  kesiapsiagaan bencana, kepemimpinan/perawatan keluarga) dengan
  4 video pendamping dari IFRC, Kemenkes RI, dan BNPB/PMI.
- Tombol sekali klik pengurus di Perpustakaan untuk memasukkan
  paket; judul yang sudah ada dilewati, materi lama dan akses
  perpustakaan tidak diubah.
- Pencarian Tanya Materi diperkuat sinonim dan bobot isi/frasa,
  contoh pertanyaan ditambah. Tanpa perubahan rules/Worker.

## 2.74.1 — Salju musiman terlihat + toggle rapi

- Partikel musiman diperkuat (lebih banyak, lebih besar, lebih terang, lapisan di atas latar di bawah menu bawah/SOS/modal) agar salju Natal benar-benar terlihat jatuh.
- Toggle tema/partikel/getar menjadi saklar rapi, tidak memanjang vertikal.

## 2.74.0 — Partikel musiman jatuh + latar musiman

- Tema musiman tidak lagi hanya banner: latar aplikasi berubah halus
  mengikuti musim dan partikel jatuh di atasnya — salju Natal
  (18–26 Desember), confetti Tahun Baru, bintang Ramadhan (rentang
  diatur sendiri), daun sulur HUT PMI, palang merah Hari Palang
  Merah Sedunia, merah-putih HUT RI, bintang Hari Pahlawan, daun
  Hari Kesehatan Nasional.
- Toggle "Partikel jatuh musiman" di Profil > Tema musiman PMR,
  tersimpan di perangkat, pratinjau langsung saat digeser.
- Canvas ringan pointer-events none di bawah menu bawah/SOS/modal;
  berhenti sendiri saat tema/partikel dimatikan, hemat baterai
  visual, kurangi gerakan, tab disembunyikan, atau mencetak.
  Tanpa perubahan rules/Worker.

## 2.73.2 — Banner permission-denied dibersihkan

- Langganan koleksi opsional yang ditolak aturan (mis. rules produksi
  belum diterbitkan ulang) kini degrade diam dan dicatat untuk
  diagnostik, tanpa banner mentah "Gagal memuat data
  (permission-denied)". Hanya kegagalan data inti
  (anggota/sesi/absensi) yang memberi pesan ramah tanpa kode mentah.
  Data inti tetap jalan. Rules repo sudah memuat materiteks dan
  koleksi fitur; terbitkan rules terbaru agar semua koleksi terbaca.

## 2.73.1 — Pill menu bawah tepat tengah

- Pill indikator menu bawah digeser ke tengah vertikal (top 8px,
  tinggi 58px pada nav 74px) agar sejajar membungkus ikon + label
  tab aktif; sebelumnya 8px terlalu ke atas. Satu pill saja,
  tanpa arc/dot/kurva. Tanpa perubahan rules/Worker.

## 2.73.0 — Paket Viral: kaca frost-crystal, aksen sulur, island hidup

Tujuh fitur, semua pengaturan baru satu tempat di Profil > Tampilan
& rasa, tersimpan di perangkat. Tanpa koleksi, Firestore rules, atau
Worker baru. Teknik animasi/gaya diadaptasi dari aplikasi viral open
source; kode, aset, dan branding tidak disalin (lihat ATRIBUSI.md).

- **Slider kualitas kaca frost-crystal**: blur, bening permukaan,
  kilau specular, dan saturasi kaca diatur satu slider dengan
  pratinjau langsung. Bawaan 45 aman untuk Poco; tersimpan lokal.
- **Tema ikon + aksen sulur**: lima aksen warna (Merah PMR, Nila,
  Zamrud, Emas sulur, Ungu nebula) dengan kontras terang/gelap
  terpisah dan empat gaya ikon (Sulur daun, Bulat, Kotak, Garis).
  Identitas sulur daun tetap; brand merah PMR dan tombol SOS tidak
  berubah. Pill menu bawah tetap satu dan mengikuti aksen.
- **Dynamic island hidup**: pill atas berubah mengikuti prioritas
  SOS > timer mode fokus > countdown kegiatan/agenda terdekat >
  nama menu. Sembunyi saat banner SOS/offline tampil agar tidak
  dobel; timer tetap terlihat setelah layar fokus ditutup.
- **Shared element kartu ke layar**: kartu/tile yang diketuk
  bertransisi ke judul layar tujuan (View Transitions di web,
  FLIP sederhana di aplikasi), mati saat kurangi gerakan/hemat.
- **Haptic halus beda rasa**: pola getar berbeda untuk pindah menu,
  sukses, dan peringatan; bisa dimatikan dan menghormati kurangi
  gerakan. Alarm SOS tetap seperti sebelumnya demi keselamatan.
- **Hemat baterai visual**: otomatis dari Battery API bila ada
  (baterai 25% ke bawah dan tidak mengisi daya) atau manual
  Otomatis/Selalu hemat/Mati. Nebula diam dan redup, blur dan
  animasi dipangkas. Bila Battery API tidak ada, statusnya
  ditampilkan jujur di pengaturan.
- **Pintasan tekan lama ikon Android**: Absen, SOS, dan Cari dari
  ikon Siaga Delta (shortcuts.xml + deep link siaga://shortcut/...).
  SOS hanya membuka form setelah login, tidak mengirim langsung.

## 2.72.1 — Pill menu bawah terlihat, menu fitur tidak dobel

- **Akar bug pill**: `bnavPaint` berhenti karena menunggu elemen arc
  SVG yang sudah tidak dirender, sehingga pill selamanya transparan
  dan yang terlihat hanya kurva/dot lama. Arc/kurva/dot kini dihapus
  total dari CSS dan JS; satu-satunya indikator menu bawah adalah
  pill merah-ungu meluncur yang lebih besar dan jelas di mode terang
  maupun gelap, kontras tidak menyatu dengan latar.
- **Menu fitur tidak dobel**: tiap fitur satu pintu saja. Pencarian
  global dan Mode fokus hanya dari tile Beranda; profil hidup
  menyatu di menu Profil saya (kartu bagikan + tema musiman tetap
  ada di sana); bar pintasan cepat Beranda dan entri dobel di menu
  samping dihapus. Fitur lama tidak berubah.

## 2.72.0 — Paket Unggul: widget, fokus, gesture, musiman, profil hidup, cari

- **Widget Android layar utama**: jadwal latihan berikutnya, streak, dan
  tombol SOS yang membuka aplikasi langsung ke form SOS. Data ditulis
  aplikasi ke shared preferences (plugin native `SiagaWidget`) setiap
  aplikasi dibuka/data berubah; widget menampilkan data terakhir,
  bukan realtime. Ketuk badan widget membuka Presensi/Beranda.
- **Mode fokus latihan**: layar khusus timer (15/30/45/60 menit,
  mulai/jeda/ulangi), daftar hadir cepat dengan cari + saring
  hadir/belum, tombol SOS besar, dan tombol keluar yang jelas.
- **Pintasan gesture**: geser kiri/kanan berpindah menu bawah, tarik ke
  bawah menyegarkan data dengan animasi sulur, tahan lama tombol SOS
  membuka konfirmasi kirim cepat. Gesture tidak jalan saat mengetik,
  di modal/overlay, atau di area gulir mendatar.
- **Tema musiman PMR**: banner sulur HUT PMI 17 September, Hari Palang
  Merah Sedunia 8 Mei, HUT RI, dan hari besar lain; Ramadhan hanya
  aktif bila rentang tanggal diatur sendiri dari pengumuman resmi
  (tidak ditebak). Bisa dimatikan dan banner bisa ditutup.
- **Profil anggota hidup**: foto, badge, streak, piagam, dan riwayat
  dalam satu kartu; bisa dibagikan sebagai gambar PNG (canvas).
- **Pencarian global**: anggota, materi, kegiatan, agenda, dan
  pengumuman sesuai hak akses — anggota hanya menemukan dirinya,
  materi hanya bila perpustakaan boleh dibuka.
- Tanpa perubahan Firestore rules/Worker dan tanpa koleksi baru.
  Efek lama utuh: aurora/nebula, glass, liquid-glass prism, toggle
  matahari-bulan sabit, streak flame, ripple, dynamic island pill,
  menu bawah satu pill kontras, splash curtain+liquid Logo B, dan
  kanal notifikasi `sos_v4`/`info_v4`.

## 2.71.3 — Menu bawah kontras, satu animasi pill

- Menu bawah tidak lagi menyatu dengan mode tampilan: di mode terang
  memakai kaca navy gelap pekat + border terang + bayangan kuat agar
  terpisah jelas dari latar pucat; di mode gelap sedikit lebih terang
  dari latar dengan tepi prism cyan-merah.
- Satu-satunya animasi indikator menu bawah adalah pill merah-ungu
  yang meluncur mengikuti menu aktif; arc/kurva dan dot lama dibuang.

## 2.71.2 — Banner saat aplikasi terbuka + bypass mode senyap

- `presentationOptions` ditambah `alert`: notifikasi tampil sebagai
  banner sistem juga saat aplikasi terbuka (sebelumnya hanya pesan
  di dalam aplikasi).
- Kanal `sos_v4`/`info_v4` importance 5 dibuat native di MainActivity
  dengan `setBypassDnd(true)` agar SOS/info tetap muncul saat mode
  senyap/DND — aktif setelah pengguna mengizinkan akses kebijakan
  notifikasi sekali di pengaturan HP (aturan Android).
- Kanal lama `sos`, `info`, `sos_v2`, `info_v2`, `sos_v3`, `info_v3`
  dihapus otomatis setelah kanal v4 terdaftar, agar tidak menumpuk.
- Worker `pmr-sos` dan manifest diarahkan ke kanal v4.

## 2.71.1 — Kanal notifikasi v3, kanal lama dibersihkan

- Kanal `sos_v3`/`info_v3` importance 5 menggantikan v2 yang di sebagian
  perangkat terbaca importance 3 sehingga banner tidak tampil.
- Kanal lama `sos`, `info`, `sos_v2`, `info_v2` dihapus otomatis setelah
  kanal v3 terdaftar, agar kategori notifikasi tidak menumpuk.
- Worker `pmr-sos` dan manifest diarahkan ke kanal v3.

## [Belum dirilis]

## 2.71.0 — Efek viral benar-benar terlihat

- Root cause efek Paket 22 tidak terasa di Poco diperbaiki:
  specular/kartu/aurora/pill yang terlalu tipis diperkuat.
  Liquid glass refraction + prism/chromatic edge, frosted blur
  terukur elemen besar, floating pill nav morph satu efek,
  dynamic island status pill mengembang saat pindah menu,
  nebula hero/login, press liquid morph, transisi blur-slide.
  Toggle matahari-bulan bersinar dan efek lama tetap utuh.

## 2.70.1 — Logo Aurora Glass, menu bawah satu efek, splash besar

- Logo aplikasi baru B Aurora Glass (pilihan Rann): aurora
  biru/merah/indigo, lingkaran kaca gelap specular, palang merah
  membulat, terbaca di ukuran kecil, tanpa simbol delta.
  `public/logo-siaga.svg` dan `scripts/generate-logo.py`
  diperbarui agar workflow APK menghasilkan ikon/splash baru.
- Menu bawah satu efek saja: arc merah lama dan dot dihapus,
  tersisa satu pill kaca meluncur mengikuti menu aktif.
- Animasi masuk curtain+liquid dibesarkan proporsional
  (logo min(68vw,280px), judul lebih besar), tetap elegan.


### Diperbaiki
- **Tanya Materi & Sinkronkan teks dari aplikasi Android**: Worker `pmr-ai` kini selalu mengizinkan origin aplikasi Capacitor (`https://localhost`) pada semua endpoint (Tanya Materi dan `/sinkron-pdf`), di samping alamat situs web di `ALLOWED_ORIGIN`. Sebelumnya permintaan dari aplikasi Siaga Delta ditolak sehingga Tanya Materi menampilkan "Tidak bisa menghubungi AI" walau internet normal. Origin asing tetap ditolak. Perubahan hanya di Worker (di luar `public/`), jadi versi aplikasi tidak berubah; pemilik perlu men-deploy ulang Worker `pmr-ai` agar perbaikan berlaku, APK tidak perlu diganti.

## 2.70.0 — Animasi curtain-liquid + layout rapi, efek lama utuh, warna Gen Z

- Bahasa efek aplikasi viral (liquid glass): specular edge dan
  highlight halus di kartu/hero/modal, floating pill menu bawah
  dengan indikator aktif meluncur, press morph lembut, transisi
  satu easing cubic-bezier(.22,1,.36,1) 150-350ms fade+blur kecil
  tanpa bounce. Efek lama (aurora, glass beranda, toggle
  matahari-bulan bersinar, api streak, ripple) tetap utuh; blur
  terukur di aplikasi agar tidak glitch.
- Efek lama dipastikan utuh seperti sebelumnya: aurora, glass beranda,
  toggle matahari-bulan sabit bersinar, api streak, press/ripple,
  menu bawah kaca. Bagian yang sempat dikecilkan paket layout
  dikembalikan persis; layout saja yang dirapikan fondasi shadcn.
- Warna disegarkan modern Gen Z tanpa kehilangan identitas: navy
  segar, merah hidup, sentuhan indigo dan emas tipis, aurora soft,
  kontras terjaga terang/gelap.
- Transisi UI modern: pindah menu fade-slide halus, modal scale-fade,
  press feedback, stagger sangat halus, easing natural 180-320ms,
  menghormati reduced-motion.

- Koreksi arah desain: warna dan efek lama Siaga Delta **tetap
  diadakan** — navy premium, marun, emas, aurora, glass premium, dan
  sulur daun adalah fondasinya, tidak diganti netral polos.
- Dari shadcn/ui hanya diambil kerapihannya: design tokens yang
  memetakan warna lama, spacing/radius/border konsisten, hierarki
  judul tenang, pola button/card/input/badge/dialog/bottom nav
  seragam, dan focus ring. Efek lama dipertahankan tetapi dirapikan
  dan dibuat soft, tidak rame.
- Animasi masuk curtain + liquid memakai warna lama: tirai navy dan
  marun membuka simetris dengan easing natural, liquid edge tipis
  marun-emas mengikuti tepi tirai, logo palang + sulur muncul tenang,
  teks SIAGA DELTA. Tanpa blob, partikel, atau ornamen bertumpuk.
  Total sekitar 2,05 detik; mode gerak dikurangi menampilkan logo
  tenang tanpa curtain, splash tetap tidak menutupi cetakan.
- Fungsi, data, Firestore rules, dan Worker tidak berubah.


## 2.69.2 — Teks materi penuh tanpa terpotong (chunk)

- Sinkronkan teks kini menyimpan **seluruh** teks PDF per bagian
  (chunk 50.000 karakter) di subcollection `materiteks`, lengkap dengan
  indeks kata per bagian dan metadata jumlah karakter/bagian/halaman.
  Buku tebal seperti PRS yang sebelumnya terpotong 200.000 karakter kini
  tersimpan penuh; kolom `isi` tetap berisi 200.000 karakter pertama
  untuk tampilan Baca materi dan kompatibilitas.
- Tanya Materi mengambil hanya chunk yang mengandung kata pertanyaan
  (indeks kata), jadi jawaban dari bagian akhir buku tetap ketemu tanpa
  mengunduh seluruh buku tiap bertanya. Materi lama tanpa chunk tetap
  bekerja seperti sebelumnya; sinkron ulang membersihkan chunk lama,
  menghapus materi ikut menghapus chunk-nya.
- Worker `pmr-ai` batas teks sinkron naik ke 2.000.000 karakter.
- Pemilik perlu: terbitkan aturan Firestore terbaru (ada koleksi
  `materiteks`), deploy ulang Worker `pmr-ai`, instal APK 2.69.2, lalu
  sinkronkan ulang materi yang terpotong. Bila aturan belum diterbitkan,
  aplikasi menyimpan cara lama dan memberi tahu dengan jujur.

## 2.69.1 — Sinkron PDF dibaca di perangkat + tombol Kembali HP

- Sinkronkan teks kini jalur utamanya membaca PDF **di perangkat** dengan
  PDF.js lokal yang sudah ter-bundle: Worker `pmr-ai` endpoint baru
  `/unduh-pdf` meneruskan byte PDF Drive (validasi host Google, maks 10 MB,
  batas laju sama), aplikasi mengekstrak lapisan teks per halaman dengan
  penanda kemajuan. Buku besar yang gagal dikonversi server
  ("Server gagal membaca PDF ini", batas konversi Cloudflare) kini tetap
  tersinkron; ilustrasi PDF tidak diubah. Konversi server `/sinkron-pdf`
  tetap jadi cadangan, dengan coba-ulang sekali dan pesan spesifik bila
  PDF terlalu besar/kompleks. Isi teks lama tidak ditimpa bila gagal.
- Tombol Kembali HP di aplikasi Android kini ditangani plugin resmi
  `@capacitor/app`: menutup overlay/panel (potong foto, tanda tangan,
  kartu ID, form SOS, menu, penampil dokumen), kembali ke Beranda dari
  menu lain, dan hanya keluar aplikasi bila sudah di Beranda. Sebelumnya
  aplikasi langsung keluar karena trik history tidak cukup di WebView.
- Pemilik perlu: deploy ulang Worker `pmr-ai`, lalu instal APK 2.69.1.
  Aturan Firestore tidak berubah.

## 2.69.0 — Tanya Materi membaca isi buku secara menyeluruh

- Batas teks materi (`isi`) naik dari 15.000 menjadi 200.000 karakter di
  aplikasi, Firestore rules, dan Worker `pmr-ai` (`/sinkron-pdf`), sehingga
  Sinkronkan teks menyimpan isi buku utuh (buku PMR terbesar ±109 ribu
  karakter, masih jauh di bawah batas dokumen Firestore 1 MiB; file
  lampiran tetap tersimpan terpisah di `materifile`).
- Pencarian potongan untuk Tanya Materi kini menilai jendela teks di
  seluruh buku dan mengirim potongan paling relevan (maks 4.000 karakter
  per materi, 9.000 total, diselaraskan di Worker), bukan lagi sekitar
  kemunculan kata pertama — jawaban di bagian akhir buku bisa ditemukan.
- Tampilan "Baca materi" dibatasi 20.000 karakter pertama agar daftar
  perpustakaan tetap ringan di HP; seluruh teks tetap bisa dicari AI.
- Pemilik perlu: deploy ulang Worker `pmr-ai`, publish `firestore.rules`
  terbaru, mengganti PDF Drive dengan versi OCR, lalu Sinkronkan teks
  ulang per materi agar teks utuh tersimpan.

## 2.68.7 — Ikon notifikasi monokrom

- Ikon kecil notifikasi Android kini siluet palang putih transparan
  (`ic_stat_siaga`, vector drawable tercommit + cadangan PNG yang dibuat
  workflow), menggantikan ikon launcher adaptive berwarna yang tidak
  valid sebagai ikon kecil dan bisa membuat notifikasi bergetar tapi
  tidak tampil visual di sebagian perangkat.
- Manifest `default_notification_icon` dan payload Worker `pmr-sos`
  (`icon` + `color` merah PMR) diselaraskan ke ikon baru; Worker perlu
  dideploy ulang agar payload ikon aktif.

## 2.68.6 — Kanal notifikasi v2 kepentingan maksimum

- Kanal Android baru `sos_v2` dan `info_v2`, keduanya importance maksimum
  dan tampil di layar kunci. Android melarang aplikasi menaikkan importance
  kanal lama, jadi kanal baru menggantikan `sos`/`info` yang mungkin
  terlanjur rendah/bisu di perangkat.
- Parameter `sound:"default"` yang salah dihapus agar suara bawaan sistem
  kanal dipertahankan; error pembuatan kanal kini dicatat, tidak ditelan.
- Layar Notifikasi menampilkan diagnostik kanal asli perangkat
  (ID + importance dari `listChannels()`).
- Worker `pmr-sos` dan manifest Android diselaraskan ke kanal v2;
  Worker perlu dideploy ulang agar kiriman masuk kanal baru.

## 2.68.5 — CORS aplikasi Android diperbaiki

- Worker `pmr-sos` kini selalu mengizinkan origin aplikasi Capacitor (`https://localhost` Android, `capacitor://localhost` iOS) pada semua endpoint (`/sos`, `/info`, `/daftar`, `/uji`), di samping alamat situs web di `ALLOWED_ORIGIN`. Sebelumnya preflight dari aplikasi ditolak sehingga tombol notifikasi uji gagal "Failed to fetch" walau token tersimpan. Worker perlu di-deploy ulang agar perbaikan aktif.
- Bila server notifikasi tidak terhubung, aplikasi menampilkan pesan ramah (periksa internet / Worker mungkin belum diperbarui) alih-alih error mentah.

## 2.68.4 — Notifikasi uji benar-benar terkirim

- Tombol "Kirim notifikasi uji" di aplikasi Android kini mengirim push asli ke token perangkat sendiri lewat Worker `pmr-sos` (endpoint baru `/uji`, terbatas laju, teks tetap dari server), bukan hanya menampilkan pesan. Hasil kirim server ditampilkan jujur; notifikasi uji yang diterima saat aplikasi terbuka tampil sebagai banner dalam aplikasi plus getar, dan saat aplikasi di latar tampil di panel notifikasi kanal Info PMR. Worker perlu di-deploy ulang agar endpoint uji aktif.

## 2.68.3 — Tombol pengaturan dihapus

- Tombol "Buka pengaturan aplikasi" di layar Notifikasi dihapus karena intent pengaturan tidak terbuka dari WebView Android. Panduan teks baterai/autostart/kunci recent tetap ada.

## 2.68.2 — Token Android benar-benar tersimpan
- Listener token notifikasi kini selesai terpasang sebelum pendaftaran dimulai, token lokal lama disimpan ulang saat masuk/aktifkan, dan status Aktif hanya tampil setelah token terverifikasi terbaca kembali dari server.
- Layar Notifikasi menampilkan diagnostik jujur: izin, token perangkat, status tersimpan di server, dan error terakhir, dengan tombol Coba lagi.


## 2.68.1
- Notifikasi SOS diperkuat: prioritas dan masa simpan FCM lebih panjang, suara/getar/lampu bawaan, kanal berlampu, izin boot, dan panduan baterai/autostart/kunci recent di layar Notifikasi. Android tetap memblokir notifikasi aplikasi yang dipaksa berhenti sampai dibuka lagi.

Semua perubahan penting pada Presensi PMR dicatat di file ini.
Format mengikuti [Keep a Changelog](https://keepachangelog.com/) dan
penomoran versi mengikuti versi aplikasi di `public/version.json`.

## [2.68.0]

### Ditambahkan
- **Notifikasi push native Siaga Delta (tahap 2)**: aplikasi Android kini terdaftar di Firebase (`google-services.json`, paket `id.sch.delta.siaga`) dan memakai plugin resmi Capacitor Push Notifications. Layar Notifikasi di aplikasi menampilkan status izin perangkat dan tombol aktifkan; token FCM native disimpan ke koleksi `pushtoken` yang sama (kolom baru `platform`: `android`/`web`), tidak dobel, dan dilepas saat keluar/matikan. Dua kanal notifikasi dibuat: **SOS PMR** (penting, getar+bunyi) dan **Info PMR**. SOS yang datang saat aplikasi terbuka tampil sebagai sirene dalam aplikasi seperti sebelumnya; saat aplikasi tertutup tampil sebagai notifikasi sistem, dan mengetuknya membuka aplikasi ke beranda/SOS. Website tetap memakai web-push seperti sebelumnya. Agar notifikasi tampil saat aplikasi tertutup, Worker `pmr-sos` kini mengirim payload notifikasi khusus token Android (token web tetap data-only agar tidak dobel) — Worker perlu di-deploy ulang dan aturan Firestore terbaru perlu diterbitkan; sebelum keduanya, aplikasi tetap jalan dan token tersimpan tanpa kolom platform.

## [2.67.0]

### Diperbaiki
- **Aplikasi tidak lagi bergantung CDN saat dibuka**: Firebase (app/auth/firestore/messaging), qrcode, XLSX, jsQR, pdf-lib, dan PDF.js kini dibundel lokal di `public/vendor/` dengan versi yang sama seperti sebelumnya, service worker mengimpor Firebase compat lokal dan menyimpan vendor kritis di cache offline, dan font memakai font sistem perangkat. Pesan "gagal memuat skrip dari modul / jaringan memblokir gstatic atau cdnjs" yang muncul berulang seharusnya tidak terjadi lagi; bila berkas gagal dimuat, kini tampil satu panel jujur dengan tombol **Muat ulang**, bukan peringatan berulang. Fitur, data, dan aturan Firestore tidak berubah.

## [2.66.2]

### Diperbaiki
- **Efek kaca premium kembali di aplikasi, glitch tetap dibetulkan**: perbaikan 2.66.1 mematikan semua blur sehingga tampilan aplikasi jadi solid gelap. Sekarang blur kaca dipulihkan lebih ringan (10–12px) pada elemen besar — kartu, layar login, header, menu bawah, dan modal — dengan permukaan transparan seperti sebelum 2.66.1; ubin kecil, kolom isian, dan tombol tetap bening berkilap tanpa blur sendiri. Anti-glitch terarah dipertahankan: latar aurora statis di aplikasi, animasi masuk kartu dan transisi blur antarmenu mati, `contain` pada kartu/ubin, `will-change` dibatasi, dan splash menunggu beranda selesai digambar. Website tidak berubah, fitur dan data tidak berubah. Aturan Firestore tidak berubah.

## [2.66.1]

### Diperbaiki
- **Glitch kedip blok hitam di beranda saat membuka aplikasi**: di dalam aplikasi Android (Capacitor/WebView), efek kaca berat kini dimatikan — `backdrop-filter` blur di kartu, ubin, tombol, menu bawah, dan modal diganti permukaan semi-solid yang tetap elegan, latar aurora dibuat statis (tidak beranimasi terus), animasi masuk kartu dan transisi blur antarmenu dimatikan, dan splash menunggu beranda selesai digambar sebelum menghilang. Website di browser tetap kaca premium seperti sebelumnya, mode terang/gelap dan `prefers-reduced-motion` tetap dihormati, fitur dan data tidak berubah. Aturan Firestore tidak berubah.

## [2.66.0]

### Diubah
- **Animasi masuk Siaga Delta hidup seperti sulur tumbuh**: layar masuk kini menampilkan batang sulur/akar yang tumbuh merambat dari bawah dua sisi membentuk lingkaran, daun marun-emas bermunculan berurutan mengikuti pertumbuhan, bunga mekar di puncak, lalu palang merah muncul membesar dengan cahaya berdenyut dan tulisan SIAGA DELTA serta PMR DELTA · SMAN 8 KABUPATEN TANGERANG muncul, total sekitar 2,5 detik lalu hilang halus. Simetris, ringan, `prefers-reduced-motion` menampilkan splash tenang, tidak menghalangi login/SOS, tersembunyi saat cetak, dan hanya sekali per membuka aplikasi. Aturan Firestore tidak berubah.

## [2.65.0]

### Ditambahkan
- **Siaga Delta — aplikasi Android asli (Capacitor, tahap 1)**: proyek Android Capacitor (`id.sch.delta.siaga`, nama **Siaga Delta**) membungkus isi web yang sama di `public/`, lengkap ikon adaptif dan splash navy premium (palang merah, sulur daun melingkar marun-emas), izin internet/lokasi/notifikasi/getar. Website tetap jalan seperti biasa dan data tetap sama; di dalam aplikasi, ajakan memasang PWA disembunyikan. Tahap berikutnya (di luar repo): daftarkan aplikasi Android di Firebase Console dan masukkan `google-services.json` agar push native menyambung.
- **Logo dan efek masuk baru**: ikon PWA/web diganti logo Siaga Delta varian Navy Premium, dan layar masuk kini splash navy beranimasi — logo membesar halus, cahaya palang berdenyut sekali, tulisan SIAGA DELTA dan PMR DELTA · SMAN 8 KABUPATEN TANGERANG muncul, lalu hilang halus tanpa menghalangi login. Pengaturan `prefers-reduced-motion` menampilkan splash tenang. Aturan Firestore tidak berubah.

## [2.64.0]

### Diubah
- **Menu bawah sticky dan smooth scrolling di semua tempat**: menu navigasi bawah kaca kini ditegaskan selalu menempel (fixed) dan terlihat saat halaman digulir, dengan jarak aman safe-area HP, padding bawah konten agar isi terakhir tidak tertutup, tombol SOS tetap di atas menu dan tidak bertabrakan, serta indikator menu aktif yang lebih jelas (label tebal dan titik bercahaya). Header ringkas di atas tetap muncul menempel saat digulir.
- Guliran dibuat mulus menyeluruh: halaman utama, pindah menu (kembali ke atas dengan halus, bukan melompat), tautan anchor, panel menu, modal, dan daftar/tabel yang bisa digulir, lengkap dengan `scroll-padding` agar tujuan anchor tidak tertutup header/menu bawah. Pengaturan `prefers-reduced-motion` mematikan guliran mulus. Cetak piagam/laporan tetap tidak menampilkan menu, header, dan tombol SOS. Aturan Firestore tidak berubah.

## [2.63.0]

### Ditambahkan
- **Menu 4 template piagam**: piagam kini punya daftar/galeri template dengan pratinjau mini berlabel, dan keempatnya bisa digunakan semua — **Batik Sulur** (motif sulur daun ciri khas PMR Delta, bawaan), **Biru Modern** (geometris biru, judul tegas, nama emas), **Navy Emas** (sudut garis emas, aksen navy), dan **Pita Marun** (pita marun dengan segel bintang). Tiga template baru adalah desain orisinal terinspirasi gaya umum contoh yang diberikan pemilik, bukan salinan. Semua tetap berkepala Palang Merah Remaja / PMR Delta / SMAN 8 Kabupaten Tangerang (tanpa simbol segitiga), lengkap nomor, nama penerima, keterangan, tanggal, dan garis tanda tangan Pembina serta Ketua, rapi dan simetris, pratinjau HP dan cetak A4 landscape fluid yang tidak kepotong berlaku untuk semua template.
- Pengurus memilih template saat menerbitkan piagam (dari galeri atau pilihan di formulir) dan pilihan itu tersimpan di dokumen piagam (field `templat`); anggota melihat dan mencetak sesuai template terpilih. Piagam lama tanpa field `templat` otomatis tampil Batik Sulur. Anggota maupun pengurus juga bisa mengganti template tampilan pratinjau/cetakan piagam yang sedang dibuka dari galeri atau baris pilihan template — itu hanya tampilan lokal di perangkatnya, data piagam tidak berubah.
- Aturan Firestore diperbarui: field `templat` masuk whitelist piagam dengan nilai hanya `sulur`/`biru`/`navy`/`pita` (boleh tidak ada untuk piagam lama). **Pemilik perlu menerbitkan ulang rules dari Firebase Console** (ganti placeholder email pemilik dengan email asli saat menempel) agar pilihan template tersimpan; sebelum rules baru diterbitkan, penerbitan piagam tetap berhasil tanpa field template (tampil Batik Sulur) dan aplikasi memberi catatan, jadi tidak gagal total. Salinan repo tetap memakai placeholder email pemilik.

## [2.62.0]

### Diubah
- **Ikon streak absensi menjadi kobaran api**: streak kehadiran kini ditampilkan sebagai ikon api SVG orisinal beranimasi (lidah api bergoyang, gradasi oranye-kuning, glow, percikan halus) beserta angka streak-nya, untuk anggota maupun kepengurusan. Api **menyala** berwarna dan bergerak bila streak aktif (hadir pada pertemuan terakhir), dan **padam** abu-abu redup dengan asap kecil tanpa animasi bila streak putus/belum absen, lengkap dengan teks pendukung ("Streak 4x latihan — api menyala, pertahankan!" / "Streak padam, absen lagi untuk menyalakan apinya."). Tampil di kartu "Bulan ini untuk Anda" dan chip kehadiran beranda anggota, kartu Badge pada layar kuis, serta kartu "Absensi saya" kepengurusan (streak milik sendiri). Animasi ringan dan dimatikan oleh `prefers-reduced-motion`; logika hitung streak dan aturan Firestore tidak berubah.

## [2.61.1]

### Diperbaiki
- **Cetak PDF piagam tidak lagi kepotong di HP**: sebelumnya lembar piagam memakai margin halaman 10mm, tinggi minimum tetap, dan ukuran font pt tetap, sehingga dialog cetak HP yang memakai orientasi portrait/skala bawaan membuat sisi piagam terpotong. Sekarang `@page` A4 landscape tanpa margin, dan lembar piagam dibuat fluid proporsional terhadap halaman cetak yang tersedia (rasio A4 landscape dipertahankan, seluruh isi mengecil sebanding memakai satuan `cqw`), sehingga selalu muat satu halaman penuh — termasuk bila dialog cetak HP tetap portrait atau memakai ukuran Letter. Pratinjau piagam kini juga menampilkan petunjuk pengaturan cetak terbaik (Landscape, A4, skala Fit/Sesuaikan, margin Tidak ada, grafis latar aktif). Motif batik sulur dan simetri piagam tidak berubah. Aturan Firestore tidak berubah.

## [2.61.0]

### Diubah
- **Toggle tema matahari dan bulan sabit**: kontrol Tampilan di Tentang aplikasi yang sebelumnya berupa segmen Ikuti HP/Terang/Gelap kini menjadi satu toggle pill matahari dan bulan sabit — saat tema terang mataharinya bersinar keemasan dan bulan redup, saat tema gelap bulan sabitnya bersinar lembut dengan bintang kecil dan matahari redup, knob bergeser halus (menghormati `prefers-reduced-motion`). Pilihan "Ikuti HP" tetap ada sebagai tombol terpisah, logika tema dan penyimpanan (`pmr_tema`) tidak berubah, dan status tema yang aktif ditampilkan di samping toggle.
- **Info fitur diperbarui**: layar Fitur aplikasi, README, dan changelog kini mencantumkan fitur terbaru secara akurat — beranda personal anggota, kuis & badge, kegiatan/RSVP/piket, aspirasi, piagam digital motif batik sulur PMR Delta SMAN 8 Kabupaten Tangerang, Tanya Materi AI, statistik & laporan, absensi lokasi, antrean SOS offline, dan toggle tema matahari-bulan. Aturan Firestore tidak berubah.

## [2.60.0]

### Diubah
- **Template piagam elegan bermotif batik sulur daun, ciri khas PMR Delta**: lembar piagam yang sebelumnya hitam-putih kini memakai desain orisinal yang elegan, sederhana, dan modern — banyak ruang kosong, tipografi serif dengan spasi huruf lebar, garis tipis emas, palet krem/marun dalam/emas muted/navy — dengan identitas **ornamen batik sulur daun merambat (lung-lungan**: batang melengkung, daun, bunga kecil, titik isen) menghiasi **keempat ujung/sudut dan menyusuri tepi** piagam, tengah tetap bersih. Satu ornamen sudut yang sama dicerminkan persis ke empat sudut dan semua teks rata tengah pada sumbu vertikal (segel tepat di tengah, dua tanda tangan sejajar simetris kiri-kanan) agar desain **simetris ketat**. Kepala piagam bertuliskan Palang Merah Remaja, PMR Delta, dan SMAN 8 Kabupaten Tangerang (Delta adalah nama sekolahnya, tanpa simbol segitiga), dilengkapi lambang palang merah dalam lingkaran elegan, segel lingkaran emas sederhana, dan semboyan Tri Bakti PMR. Pratinjau di layar anggota dan cetakan A4 landscape memakai template yang sama (semua CSS/SVG inline, tanpa gambar eksternal, `print-color-adjust:exact`), tetap terbaca bila dicetak hitam-putih, dan aplikasi/tombol SOS/navigasi tetap tidak ikut tercetak. Nama Ketua PMR pada garis tanda tangan diambil dari data kepengurusan bila ada; garis Pembina tetap kosong untuk tanda tangan basah. Aturan Firestore tidak berubah.

## [2.59.1]

### Diubah
- **Beranda anggota tidak lagi dobel menu**: chip pintasan di kartu "Bulan ini untuk Anda" (Kuis & badge, Kegiatan & piket, Aspirasi, Piagam, Pengumuman, Riwayat & ajukan izin, Perpustakaan & Tanya Materi) dihapus karena tujuan yang sama sudah ada di menu Informasi/Layanan dan navigasi bawah. Kartu beranda kini fokus ke ringkasan pribadi, badge, pengingat, agenda terdekat, dan status pengajuan terakhir. Aturan Firestore tidak berubah.

## [2.59.0]

### Ditambahkan
- **Sertifikat/piagam digital**: menu baru **Piagam** untuk anggota dan pengurus. Pengurus menerbitkan piagam (pilih anggota, judul piagam misalnya "Piagam Penghargaan", kegiatan/pencapaian, tanggal, dan nomor dengan saran otomatis `PMR/<tahun>/<urut 3 digit>` yang bisa diubah; nomor yang sudah dipakai ditolak), melihat daftar semua piagam terbit (aktif/dicabut), mencabut piagam (tidak tampil lagi ke anggota, riwayat tetap ada), mengaktifkannya lagi, dan menghapus permanen dengan konfirmasi; penerbitan/pencabutan tercatat di jejak perubahan. Anggota melihat daftar piagam aktif miliknya sendiri, membuka tampilan piagam (nama besar, judul, kegiatan, tanggal, nomor, diterbitkan oleh kepengurusan PMR, garis tanda tangan Ketua/Pembina), dan mencetaknya atau menyimpannya sebagai PDF lewat area cetak khusus (aplikasi, tombol SOS, dan navigasi tidak ikut tercetak; lembar piagam hitam-putih dan landscape). Anggota tidak melihat piagam anggota lain maupun piagam yang dicabut.
- Aturan Firestore baru untuk koleksi `piagam` (dibaca pengurus semua atau anggota pemilik kode piagam itu; dibuat/diubah/dihapus hanya pengurus dengan whitelist field, judul ≤120 karakter, kegiatan ≤160, nomor ≤40, tanggal 10 karakter, `aktif` boolean, `waktu == request.time`). **Pemilik perlu menerbitkan ulang rules dari Firebase Console** (ganti placeholder email pemilik dengan email asli saat menempel) agar fitur ini berfungsi; sebelum rules diterbitkan aplikasi tetap berjalan normal dan daftar piagam tampil kosong. Salinan repo tetap memakai placeholder email pemilik.

## [2.58.0]

### Ditambahkan
- **Aspirasi anggota**: menu baru **Aspirasi** untuk anggota dan pengurus. Anggota mengirim aspirasi (isi maksimal 1.000 karakter, boleh **anonim**), melihat daftar aspirasinya sendiri beserta status (**Baru** / **Dibaca** / **Ditindaklanjuti**) dan balasan pengurus, dan bisa menarik aspirasinya selama statusnya masih Baru. Pengurus melihat semua aspirasi (terbaru dulu, bisa disaring per status, dengan lencana jumlah aspirasi baru di tile beranda), menandai dibaca/ditindaklanjuti, membalas per aspirasi (membalas yang masih Baru sekalian menandainya Dibaca), dan menghapus. Isi aspirasi tidak pernah ditulis ke jejak perubahan.
- **Batas anonim yang jujur**: bila anonim, nama dan kode pengirim tidak disimpan dan tidak ditampilkan ke pengurus di aplikasi — aturan Firestore mewajibkan keduanya kosong. Namun ID akun (uid) tetap tersimpan agar anggota bisa melihat status dan balasan miliknya, jadi pengurus yang membuka Firestore Console secara teknis bisa melihat ID itu. Ini bukan anonim mutlak, dan batas tersebut ditulis di layar Aspirasi. Anggota hanya membaca aspirasi miliknya sendiri; pengurus hanya bisa mengubah status, balasan, dan nama pembalas.
- Aturan Firestore baru untuk koleksi `aspirasi` (dibuat hanya oleh pemiliknya dengan status awal `baru`; anonim mewajibkan nama/kode kosong; dibaca pengurus atau pemiliknya; diubah hanya pengurus pada status/balasan; dihapus pengurus atau pemilik yang statusnya masih `baru`). **Pemilik perlu menerbitkan ulang rules dari Firebase Console** (ganti placeholder email pemilik dengan email asli saat menempel) agar fitur ini berfungsi; sebelum rules diterbitkan aplikasi tetap berjalan normal dan daftar aspirasi tampil kosong. Salinan repo tetap memakai placeholder email pemilik.

## [2.57.0]

### Ditambahkan
- **Kegiatan & RSVP + jadwal piket UKS**: menu baru **Kegiatan & piket** untuk anggota dan pengurus, terpisah dari Agenda lama (agenda tetap ada sebagai pengumuman jadwal). Pengurus membuat kegiatan (nama, tanggal, jam, tempat, keterangan), menghapus kegiatan beserta RSVP-nya, dan melihat rekap RSVP per kegiatan (jumlah dan nama yang ikut/tidak ikut). Anggota melihat kegiatan mendatang terurut tanggal dan menjawab **Ikut** / **Tidak ikut**; pilihan bisa diganti selama kegiatan belum lewat. Privasi: anggota hanya membaca RSVP miliknya sendiri, jadi jumlah dan nama peserta hanya terlihat pengurus — anggota cukup melihat pilihan RSVP-nya sendiri.
- **Jadwal piket UKS**: pengurus menambah jadwal piket (tanggal, pilih anggota petugas, keterangan) dan menghapusnya; semua pengguna login melihat daftar piket mendatang (tanggal + nama petugas, internal organisasi). Anggota melihat giliran piket terdekatnya menonjol di atas daftar, dan kartu beranda anggota menampilkan pengingat bila piketnya dalam 7 hari ke depan atau ada kegiatan besok yang belum di-RSVP, lengkap dengan pintasan ke menu Kegiatan & piket.
- Aturan Firestore baru untuk koleksi `kegiatan` (dibaca pengguna login; dibuat/diubah/dihapus pengurus, judul ≤120 karakter), `rsvp` (satu dokumen per anggota per kegiatan dengan id `kegId_uid`; anggota hanya membaca/menulis RSVP miliknya sendiri dengan status `ikut`/`tidak`; pengurus membaca semua untuk rekap dan boleh menghapus), dan `piket` (dibaca pengguna login; ditulis pengurus). **Pemilik perlu menerbitkan ulang rules dari Firebase Console** (ganti placeholder email pemilik dengan email asli saat menempel) agar fitur ini berfungsi; sebelum rules diterbitkan aplikasi tetap berjalan normal dan daftar kegiatan/piket tampil kosong. Salinan repo tetap memakai placeholder email pemilik.

## [2.56.0]

### Ditambahkan
- **Kuis materi & badge**: pengurus bisa membuat kuis pilihan ganda (maksimal 20 soal, satu soal per baris dengan format `Pertanyaan | Pilihan A | B | C | D | nomor kunci 1-4 | penjelasan`, opsional terkait materi perpustakaan), mengaktifkan/menonaktifkan, menghapus kuis beserta hasilnya, dan melihat rekap skor per kuis (skor terakhir, terbaik, rata-rata, badge kuis tiap anggota). Anggota membuka menu **Kuis & badge**, mengerjakan kuis aktif, langsung melihat skor dan pembahasan per soal (benar/salah, kunci, penjelasan), dan boleh mengulang — skor terakhir dan skor terbaiknya tersimpan. Badge **Sempurna** (skor kuis 100), **Cerdas Materi** (skor terbaik 80+), **Rajin Beruntun** (hadir 4 latihan berturut-turut), dan **Bintang Bulan Ini** (kehadiran bulan ini 90%+, minimal 3 pertemuan) tampil di layar kuis dan kartu beranda anggota; anggota hanya melihat data dan badge miliknya sendiri.
- Aturan Firestore baru untuk koleksi `kuis` (dibaca pengguna login; dibuat/diubah/dihapus pengurus, judul ≤120 karakter, soal 1–20) dan `kuishasil` (anggota hanya membaca/menulis hasil miliknya sendiri dengan skor 0–100; pengurus membaca semua untuk rekap). **Pemilik perlu menerbitkan ulang rules dari Firebase Console** (ganti placeholder email pemilik dengan email asli saat menempel) agar fitur ini berfungsi; sebelum rules diterbitkan aplikasi tetap berjalan normal dan daftar kuis tampil kosong. Salinan repo tetap memakai placeholder email pemilik.
- Catatan jujur: kunci jawaban tersimpan di dokumen kuis yang terbaca pengguna login (aplikasi tanpa server penilai), jadi kunci tidak ditampilkan sebelum jawaban dikumpulkan, tetapi anggota yang teknis bisa mengintip dokumennya. Kuis ini untuk latihan memahami materi, bukan ujian anti-curang.

## [2.55.0]

### Ditambahkan
- **Beranda personal anggota**: di beranda anggota kini ada kartu "Bulan ini untuk Anda" berisi ringkasan pribadi bulan berjalan (hadir, izin/sakit, persentase kehadiran, rentetan latihan berturut-turut, iuran yang sudah dibayar bulan ini), agenda terdekat dengan hitung mundur, status pengajuan izin/sakit/absen manual terakhir, dan pintasan ke Perpustakaan & Tanya Materi (bila berhak), Pengumuman, serta Riwayat & ajukan izin. Hanya data anggota itu sendiri yang ditampilkan — tidak ada peringkat atau data anggota lain — dan datanya memakai koleksi yang sudah termuat, jadi tidak ada query Firestore tambahan. Saat offline kartu menampilkan data terakhir di perangkat dengan keterangan. Tampilan dan akses kepengurusan tidak berubah; aturan Firestore tidak berubah.

## [Belum dirilis]

### Diperbaiki
- **Sinkron teks PDF Google Drive**: Worker `pmr-ai` kini mengizinkan pengalihan unduhan Drive ke host resmi `drive.usercontent.google.com` (sebelumnya ditolak dengan pesan "Tautan Drive mengarah ke luar Google, ditolak."). Perlindungan SSRF tetap ketat: hanya HTTPS dan host Google tertentu yang diizinkan. Perubahan hanya di Worker (di luar `public/`), jadi versi aplikasi tidak berubah; pemilik perlu men-deploy ulang Worker `pmr-ai` agar perbaikan berlaku.

## [2.54.0]

### Ditambahkan
- **Sinkron teks PDF Google Drive** khusus pengurus di Perpustakaan: materi yang tautannya PDF Google Drive (diatur "siapa saja yang memiliki link dapat melihat") kini punya tombol **Sinkronkan teks**. Worker `pmr-ai` mengambil PDF itu, mengekstrak teksnya memakai konversi dokumen bawaan binding Workers AI, dan aplikasi menyimpan teksnya ke kolom isi materi (maksimal 15.000 karakter, dengan keterangan bila terpotong) beserta tanggal sinkron terakhir. Setelah itu Tanya Materi menjawab dari isi PDF tersebut. PDF hasil scan/foto yang tidak punya teks digital ditolak dengan pesan jujur (OCR belum didukung), begitu pula link privat, bukan PDF, atau PDF di atas 10 MB.
- Endpoint Worker baru `POST /sinkron-pdf` hanya menerima ID/link file Google Drive yang valid (host lain ditolak), membatasi ukuran unduhan dan laju permintaan per IP, dan tidak menyimpan data apa pun.
- Aturan Firestore: field status sinkron materi (`sinkronPada`, `sinkronSumber`, `sinkronTerpotong`) divalidasi. Salinan repo tetap memakai placeholder email pemilik; pemilik perlu menerbitkan ulang rules dari Firebase Console agar validasi baru berlaku (fitur tetap jalan dengan rules lama karena field tambahan diizinkan).

## [2.53.1]

### Diperbaiki
- **Akses khusus perpustakaan**: daftar anggota kini hanya menampilkan anggota yang sudah punya akun login. Sebelumnya data anggota pengurus tanpa akun ikut tampil dan memberi akses kepadanya memicu error mentah "Cannot read properties of undefined (reading 'indexOf')"; pesan error mentah juga tidak lagi ditampilkan ke pengguna.
- **Tanya Materi** kini mencari di judul, kategori, deskripsi, nama file, dan isi teks materi — sebelumnya hanya materi yang kolom Isi teksnya terisi yang dipertimbangkan, sehingga materi berupa tautan/file selalu dijawab "tidak ditemukan". Pencocokan kata kini memahami imbuhan sederhana dan sinonim PMR (mis. membalut/perban, pingsan/sadar). Bila perpustakaan kosong atau isi teks materi belum diisi pengurus, pesan yang tampil menjelaskan sebabnya.

## [2.53.0]

### Ditambahkan
- **Statistik & laporan bulanan** khusus pengurus: pemilih bulan, ringkasan kehadiran/pertemuan/anggota/pengurus aktif/kas, grafik kehadiran bertumpuk per pertemuan (hadir/izin/sakit/belum), grafik kehadiran dan kas masuk 6 bulan terakhir, peringkat 5 anggota paling rajin, serta unduh **CSV** dan **cetak/PDF** laporan periode terpilih untuk pembina (tanpa PIN, email, atau koordinat). Data memakai koleksi yang sudah termuat untuk pengurus, jadi tidak ada query Firestore tambahan dan aturan Firestore tidak berubah; saat offline laporan menampilkan data terakhir di perangkat dengan keterangan.

## [2.52.0]

### Ditambahkan
- **Tanya Materi (AI)** di Perpustakaan PMR: anggota dan pengurus yang berhak membuka perpustakaan bisa bertanya isi materi, dan AI menjawab hanya berdasarkan materi yang ada di perpustakaan (maksimal 3 materi paling relevan dipilih di perangkat). Bila jawabannya tidak ada di materi, AI menyatakan tidak ditemukan dan menyarankan bertanya ke pelatih/pembina, bukan mengarang. Judul materi sumber ditampilkan, ada contoh pertanyaan dan riwayat tanya-jawab selama sesi.
- Worker baru `worker/pmr-ai.js` sebagai perantara ke Cloudflare Workers AI (binding `env.AI`), jadi tidak ada kunci API di aplikasi. Worker membatasi ukuran pertanyaan/konteks, hanya menerima origin aplikasi, dan membatasi laju per IP. Model bisa diganti lewat variabel `AI_MODEL` (default `@cf/meta/llama-3.1-8b-instruct-fp8-fast`).
- Selama Worker AI belum di-deploy (`aiUrl` di `public/push-config.js` masih kosong), fitur menampilkan pesan "belum aktif" dan perpustakaan tetap berjalan seperti biasa. Saat offline, fitur menyatakan butuh internet. Aturan Firestore tidak berubah.

## [2.51.1]

### Diperbaiki
- Pengambilan lokasi jauh lebih gigih agar benar-benar terhubung: tombol **Gunakan lokasi saya saat ini** mulai dari posisi cache segar, lalu memantau GPS akurasi tinggi sampai 30 detik sambil mengambil bacaan terbaik dan menambahkan lokasi jaringan/Wi-Fi di tengah jalan, lengkap dengan status progres — tidak lagi menyerah pada timeout 10 detik pertama di dalam ruangan. Alur absen anggota memakai pemantauan yang sama (25 detik) tetapi tanpa posisi cache, agar keputusan dalam/luar radius selalu memakai bacaan segar.
- Pesan gagal GPS di kartu pengaturan kini sesuai konteks pengurus (tanpa menyebut absen manual), dan menyimpan dengan saklar wajib lokasi aktif tanpa titik sekolah yang valid kini ditolak dengan penjelasan, agar anggota tidak terkunci.

## [2.51.0]

### Ditambahkan
- Absensi berbasis lokasi (geofence sekolah). BPH mengatur titik sekolah dan radius (50-300 m) di kartu **Lokasi absensi** pada tab Presensi, lengkap dengan saklar wajib lokasi. Bila saklar aktif, anggota hanya bisa absen di dalam radius; di luar radius absensi ditolak dengan keterangan jarak. Lokasi hanya dicek saat tombol absen ditekan dan yang tercatat hanya jarak, akurasi GPS, dan status dalam radius - koordinat anggota tidak disimpan.
- Jalur absen manual bila GPS ditolak, terlalu lama, atau akurasinya terlalu lemah: anggota mengajukan dengan alasan, pengurus menyetujui/menolak dari daftar pengajuan, dan keputusan tercatat di jejak audit.
- Rekap presensi pengurus menampilkan jarak absen tiap anggota, tanda absen manual, dan penanda "perlu dicek" untuk pembacaan GPS yang mencurigakan (akurasi/jarak persis 0).
- Antrean absensi offline: absen yang sudah lolos cek lokasi saat internet mati tersimpan di perangkat dan terkirim otomatis saat internet kembali.
- Antrean SOS offline: SOS yang ditekan saat internet mati tersimpan di perangkat beserta waktu kejadiannya dan terkirim otomatis saat internet kembali (tanpa menggandakan SOS), lengkap dengan tombol telepon 112/kepengurusan dan status antrean yang jujur di layar.

### Diubah
- Aturan Firestore: field lokasi pada dokumen absensi masuk whitelist dengan validasi rentang, geofence ditegakkan juga di rules (anggota tidak bisa menulis absensi di luar radius saat wajib lokasi aktif), dokumen pengaturan/lokasi hanya bisa ditulis BPH dengan validasi, dan pengajuan jenis manual diterima selama sesi absensi terbuka. Salinan repo tetap memakai placeholder email pemilik.
- Nama cache offline service worker diselaraskan ke versi aplikasi (pmr-v2.51.0).

## [2.50.0]

### Ditambahkan
- Tab Pengurus: kartu **Angkat anggota jadi pengurus**. Anggota yang sudah punya akun bisa diberi peran pengurus tanpa membuat akun baru. Akunnya tetap akun anggota, masuk dengan PIN yang sama, dan menu pengurus terbuka sesuai peran. BPH bisa memberi peran "Pengurus (bukan BPH)", sedangkan peran BPH (ketua, wakil ketua, bendahara, sekretaris) hanya bisa diberi ketua, sama seperti aturan sebelumnya.
- Daftar pengurus: akun semacam itu tampil sebagai "Akun anggota (kode)", dan tombol Hapus berubah menjadi **Jadikan anggota** yang mengembalikannya menjadi anggota biasa. Akun, PIN, dan kartu absennya tetap.
- Peran diubah dengan menu Peran di Daftar pengurus (hanya ketua), seperti sebelumnya.
- Aplikasi memuat ulang sendiri saat peran akun anggota berubah (diangkat atau dikembalikan), tanpa harus keluar dan masuk lagi.

### Diubah
- Satu orang satu suara di pemilihan memakai kode anggota untuk akun gabungan, supaya suara yang sudah diberikan sebagai anggota tidak bisa diberikan lagi sebagai pengurus.
- Hapus akun tidak tersedia untuk akun gabungan. Minta ketua mengembalikan menjadi anggota dulu. Aturan Firestore tidak berubah.

## [2.49.1]

### Diperbaiki
- Tab Presensi: halaman tidak bisa digulir ke atas atau ke bawah saat jari atau penunjuk berada di atas tabel "Presensi hari ini" (dan tabel lain berpembungkus `.wrap`, serta baris tab). Penyebabnya `overscroll-behavior: contain` pada kedua sumbu, yang menahan gulir vertikal agar tidak diteruskan ke halaman. Sekarang hanya sumbu horizontal yang ditahan, sedangkan gulir vertikal diteruskan ke halaman. Tidak ada perubahan lain.

## [2.49.0]

### Ditambahkan
- Mode offline: halaman aplikasi, ikon, manifest, font, dan pustaka (Firebase SDK, qrcode, jsQR, xlsx, pdf-lib) disimpan di cache perangkat. Saat internet mati, aplikasi tetap terbuka dengan data terakhir.
- Data terakhir tetap terbaca saat offline lewat cache lokal Firestore (beberapa tab). Peramban yang tidak mendukung (lama atau mode privat) tetap berjalan seperti sebelumnya tanpa pesan galat.
- Pill kaca "Mode offline — menampilkan data terakhir" di bagian atas layar saat tidak ada internet, hilang otomatis saat tersambung lagi.
- Pintasan layar utama di `manifest.json`: "Absen" dan "SOS". Parameter `?menu=absen` / `?menu=sos` dipakai sekali setelah masuk (diabaikan bila belum masuk), lalu dibersihkan dari URL. `?menu=sos` hanya membuka form SOS, tidak mengirim sinyal.
- `scripts/check.py` dan `scripts/bump-version.sh` ikut menjaga nama cache `pmr-v<versi>`.

### Diubah
- `firebase-messaging-sw.js` kini satu-satunya service worker: handler notifikasi tidak berubah, ditambah cache offline. Halaman utama memakai jaringan dulu (versi baru tetap cepat sampai); `version.json` dan `push-config.js` tidak pernah dilayani dari cache; Firestore, Auth, dan FCM tidak disentuh.
- Skrip awal di `index.html` tidak lagi menghapus semua cache dan tidak mencopot service worker notifikasi: hanya mencopot service worker lama (`sw.js`, `service-worker.js`, `serviceworker.js`) dan menghapus cache yang bukan versi sekarang, lalu mendaftarkan service worker notifikasi sejak aplikasi dimuat.
- Layout, logika bisnis, dan aturan Firestore tidak berubah. Perubahan tetap ditolak saat tidak ada internet, seperti sebelumnya.

## [2.48.0]

### Diubah
- Getar halus (8 ms) saat menyentuh ubin menu, tab bawah, tombol utama, dan tombol menu. Memakai pendengar riak yang sudah ada, tidak bergetar saat tombol nonaktif, saat memakai mouse, atau saat "kurangi gerakan" aktif.
- Skeleton loading (`.skl`): beranda anggota dan kepengurusan menampilkan blok abu-abu berkilau selama data Firestore dimuat, lalu diganti konten asli. Tidak tampil selamanya: berhenti setelah 8 detik, saat ada galat, atau saat perangkat offline, dan pesan galat tetap tampil seperti sebelumnya.
- Angka statistik (persentase kehadiran, jumlah, kas) menghitung naik dalam sekitar 700 ms saat pertama tampil atau berubah cukup besar, dengan format ribuan dan "Rp" yang sama.
- Kartu dan ubin masuk berurutan (jeda 40 ms, 12 elemen pertama) hanya saat halaman baru dibuka, bukan saat data diperbarui diam-diam.
- Sentuhan akhir: scrollbar tipis, warna seleksi teks merah muda merek, dan cincin fokus papan ketik pada ubin dan tombol menu.
- Semua animasi dan getaran mati saat "kurangi gerakan" aktif. Tata letak, struktur HTML, dan fungsi tidak berubah.

## [2.47.1]

### Diperbaiki
- Menu bawah: tab aktif memakai dua penanda sekaligus, yaitu gelombang bercahaya dan kotak bulat kemerahan di belakangnya, sehingga tampak ganda. Kotaknya dihapus, gelombang tetap.

## [2.47.0]

### Diubah
- Tampilan liquid glass penuh (Paket 16): latar aurora lembut yang bergeser pelan di belakang kaca (merah brand, indigo, toska, pink; versi gelap lebih menyala), kartu dan ubin menu lebih bening dengan kilap di tepi atas, kepala kartu identitas berkilap miring, menu bawah melayang dengan kaca lebih bening dan pil merah muda pada item aktif, tombol utama bergradien dengan kilap, panel dialog kaca, dan cincin fokus merah muda di kolom isian.
- Efek tekan: ubin menu, tombol, dan item menu mengecil saat ditekan lalu memantul kembali, ditambah riak merah lembut di titik sentuh. Semua gerakan mati bila "kurangi gerakan" aktif, dan browser tanpa `backdrop-filter` kembali ke permukaan solid.
- Hanya tampilan: layout, struktur HTML, nama kelas, dan logika JavaScript tidak berubah. Halaman masuk tidak diubah tampilannya.

## [2.46.7]

### Diperbaiki
- Status di tab Presensi (Hadir/Belum, jumlah, kas) tidak ikut berubah secara langsung selama kolom "Cari nama" masih terfokus, misalnya setelah mencari lalu membiarkan kursor di situ. Sekarang kartu dan tabel diperbarui di tempat tanpa mengganggu kolom cari, sehingga data baru langsung tampil. Pada kondisi lain perilaku lama tetap dipakai.

## [2.46.6]

### Diperbaiki (mode terang)
- Tombol, kartu, dan kolom isian di mode terang hampir tak terlihat karena tepinya putih di atas latar putih pucat. Tepi tombol dan kolom isian kini abu-abu kebiruan yang jelas, tepi kartu lebih tegas, dan kaca dibuat lebih pekat agar tulisan lebih menonjol.
- Daftar di panel Menu kini berupa tombol berkotak, bukan teks polos.
- Label menu beranda lebih tebal dan ikonnya punya cincin tipis. Garis pemisah terang diperjelas.
- Mode gelap tidak berubah.

## [2.46.5]

### Diubah (tampilan)
- Bayangan berwarna merah (efek menyala) pada tombol utama, tab aktif, logo kartu, tombol SOS, dan bilah atas diganti bayangan netral yang tipis. Titik menyala pada menu bawah dihapus.
- Latar halaman tidak lagi memakai bercak warna ungu, biru, dan oranye. Tersisa satu semburat merah merek yang sangat tipis.
- Label seksi (Data anggota, Agenda, kalender) memakai huruf biasa, bukan huruf kapital berjarak lebar.
- Kartu, tombol, dan ikon menu tidak lagi bergeser atau membesar saat di-hover.
- Bilah tab tidak lagi memakai efek kaca buram; titik "live" berdenyut tiga kali lalu diam.
- Kolom konfirmasi "Ketik HAPUS" di Reset data kini punya label untuk pembaca layar.
- Halaman Hapus data: pemisah titik tengah diganti titik biasa.
- Tidak ada perubahan pada fungsi, letak tombol, warna merek (#c8102e), atau font. Layar login tidak disentuh.

### Diperbaiki
- Kedipan saat aplikasi pengurus dibuka: sapaan sempat tampil "Kepengurusan" dengan avatar "?" dan kartu "Absensi pengurus: Daftarkan saya" muncul sebentar sebelum data termuat. Sekarang menunggu data pengurus dan anggota termuat, dan kartu itu hanya muncul bila kartu otomatis tidak bisa dibuat.
- Tombol "Kirim rekap pertemuan terakhir" di Statistik tampil putih polos (teks tak terlihat) di tema terang. Warna hijau WhatsApp kini berlaku juga untuk elemen `<button>`. Warna hijau status (`--ok`) di tema terang digelapkan agar kontras 4,5:1.

### Ditambahkan
- Bila notifikasi pengumuman, agenda, atau keputusan izin gagal dikirim, aplikasi kini menampilkan kodenya (misalnya "403 bukan_pengurus" atau "jaringan atau CORS") alih-alih diam saja, agar penyebabnya mudah dilacak.
- Kartu absen pengurus kini dibuat otomatis. Setiap akun pengurus yang punya nama dihubungkan ke satu data anggota lewat field `uidPeng`. Bila namanya sudah ada di daftar anggota, data itu yang dihubungkan; bila belum, dibuat kartu baru tanpa PIN (`tanpaAkun`). BPH atau pengembang yang membuka aplikasi memprosesnya untuk semua pengurus, sedangkan pengurus biasa hanya untuk dirinya sendiri. Kartu "Absensi pengurus: Daftarkan saya" hanya muncul bila otomatisasi tidak bisa memastikan (nama kosong atau ganda).
- Tombol Absen sekarang untuk pengurus (kartu "Absensi saya" di beranda) dengan pilihan kas: bayar penuh, bayar Rp2.000 saja, atau tidak bayar (jadi tunggakan). Menggantikan kartu QR pengurus. Daftar anggota menampilkan "Pengurus, tanpa PIN" alih-alih tombol Reset PIN.
- Pengurus bisa membuat kartu kehadiran (QR) tanpa PIN. Datanya masuk daftar anggota dengan penanda `tanpaAkun`, tidak muncul di daftar masuk anggota, dan ikut rekap kehadiran.
- Pengurus atau pengembang yang namanya tidak cocok kini bisa memilih sendiri namanya di daftar anggota (disimpan di perangkat).
- Kartu kehadiran (QR) untuk akun pengurus yang juga anggota. Dihubungkan lewat nama yang sama di daftar Anggota, atau lewat field `kodeAnggota` di dokumen pengurus. Kehadiran pengurus masuk ke rekap yang sama dengan anggota.
- File `CHANGELOG.md`, `LICENSE`, template laporan bug, dan pemeriksaan
  otomatis (GitHub Actions) untuk sinkronisasi nomor versi dan keabsahan
  file JSON.
- Skrip `scripts/bump-version.sh` untuk menaikkan nomor versi di
  `public/index.html` dan `public/version.json` dalam satu perintah.
- File `firestore.rules` (aturan keamanan Firestore) kini tersimpan di repo
  untuk kendali versi. Email pemilik di dalamnya diganti placeholder.
- Kode Cloudflare Worker `pmr-sos` kini tersimpan di `worker/pmr-sos.js`.
  Email pemilik di dalamnya diganti placeholder.

## [2.43.3] - 2026-12-07

Versi yang berjalan saat repo ini dibuat publik.

### Fitur yang berjalan
- Presensi anggota dengan QR, kas, riwayat, izin/sakit, pengumuman,
  agenda, struktur, pemilihan, perpustakaan, verifikasi dokumen, SOS,
  dan notifikasi.
- Kepengurusan: buka/tutup absensi, scan QR, rekap dan ekspor Excel,
  kelola anggota/pengurus, kas, statistik, tanda tangan digital,
  mode pemeliharaan, dan log aktivitas sistem.
- Pembaruan otomatis: aplikasi memeriksa `public/version.json` dan
  memuat ulang bila ada versi baru.
