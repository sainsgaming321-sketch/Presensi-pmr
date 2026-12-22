# Siaga Delta (Presensi PMR)

Aplikasi web dan Android untuk mencatat untuk mencatat **kehadiran** dan **uang kas** kegiatan PMR. Anggota bisa absen sendiri, kepengurusan memantau kehadiran, merekap, dan mengelola kas. Bisa dipasang ke layar utama seperti aplikasi (PWA) dan dibungkus menjadi aplikasi Android.

> Versi saat dokumen ini ditulis: **2.65.0**. Nomor versi yang berlaku ada di `public/version.json`.

---

## Fitur

**Anggota**
- Absen sendiri saat pertemuan dibuka, lengkap dengan pilihan jumlah kas; absensi lokasi (geofencing) bila diaktifkan pengurus, dengan jalur absen manual bila GPS bermasalah
- Beranda personal: ringkasan kehadiran bulan ini, persentase, api streak absensi (menyala saat rajin, padam saat putus; juga tampil untuk kepengurusan), iuran terbayar, agenda terdekat, dan status izin terakhir
- Kartu anggota berkode QR yang berganti otomatis
- Riwayat kehadiran, kas yang dibayar, dan tunggakan
- Pengajuan izin atau sakit
- Kuis materi dengan pembahasan dan badge (Sempurna, Cerdas Materi, Rajin Beruntun, Bintang Bulan Ini)
- Kegiatan dengan RSVP ikut/tidak ikut dan jadwal piket UKS
- Aspirasi ke kepengurusan, bisa anonim, dengan status dan balasan
- Piagam digital PMR Delta SMAN 8 Kabupaten Tangerang dengan 4 pilihan template (Batik Sulur, Biru Modern, Navy Emas, Pita Marun) lewat menu galeri template, bisa dicetak/disimpan PDF
- Pengumuman, agenda kegiatan, struktur kepengurusan, pemilihan, dan perpustakaan dengan Tanya Materi AI (menjawab hanya dari isi materi PMR)
- Tombol SOS dan notifikasi, termasuk saat aplikasi tertutup (SOS, pengumuman, agenda baru, dan keputusan izin); SOS yang ditekan saat offline tersimpan dan terkirim otomatis saat internet kembali

**Kepengurusan**
- Membuka dan menutup absensi, mencatat hadir lewat scan QR, kode manual, atau tombol
- Rekap kehadiran, detail per pertemuan, dan pertemuan susulan
- Buku kas dan ekspor ke Excel
- Persetujuan izin atau sakit, pendaftar baru, dan akun pengurus
- Pengumuman, agenda, struktur kepengurusan (bagan pohon), pemilihan, dan perpustakaan
- Statistik & laporan: grafik kehadiran per pertemuan dan 6 bulan, anggota paling rajin, rekap kas, ekspor CSV, dan cetak/PDF laporan
- Membuat kuis materi dan melihat rekap skor, membuat kegiatan dan mengatur piket UKS, membaca/membalas aspirasi, menerbitkan/mencabut piagam digital
- Mengatur titik dan radius lokasi absensi sekolah, menyetujui absen manual
- Tanda tangan digital
- Absensi pengurus sendiri: kartu "Absensi saya" di beranda dengan pilihan kas. Kartu kehadiran pengurus dibuat otomatis (tanpa PIN) dan dihubungkan ke akunnya lewat field `uidPeng`, jadi pengurus tidak perlu mendaftar ulang
- Mode pemeliharaan

**Umum**
- Suara konfirmasi "Berhasil absen untuk hari ini"
- Menu bawah kaca yang selalu menempel (sticky) saat digulir, header ringkas di atas, dan smooth scrolling di semua tempat (halaman, pindah menu, modal, dan daftar)
- Layar masuk bergaya kaca, dibuka splash animasi logo Siaga Delta Navy Premium (sulur daun melingkar, palang merah bercahaya)
- Tema terang/gelap dengan toggle matahari dan bulan sabit (matahari bersinar saat terang, bulan sabit bersinar saat gelap) atau mengikuti pengaturan HP
- Mode offline: aplikasi tetap terbuka tanpa internet dan absensi/SOS yang tertunda terkirim otomatis saat online lagi
- Pembaruan otomatis: aplikasi memeriksa `version.json` dan memuat ulang bila ada versi baru

---

## Teknologi

| Bagian | Dipakai |
| --- | --- |
| Tampilan dan logika | Satu berkas `public/index.html` (HTML, CSS, dan JavaScript tanpa proses build) |
| Data dan login | Firebase Authentication dan Cloud Firestore |
| Hosting | Cloudflare (aset statis dari folder `public`, diatur lewat `wrangler.jsonc`) |
| Notifikasi di luar aplikasi | Firebase Cloud Messaging lewat Cloudflare Worker `pmr-sos` (kodenya di folder `worker/`) |
| Aplikasi Android | Capacitor (proyek di `android/`, appId `id.sch.delta.siaga`, nama Siaga Delta) |

---

## Struktur repo

```text
.
├── wrangler.jsonc          # pengaturan Cloudflare: folder aset = ./public
├── firestore.rules         # aturan keamanan Firestore (salinan untuk kendali versi)
├── CHANGELOG.md            # catatan perubahan tiap versi
├── LICENSE
├── scripts/
│   ├── bump-version.sh     # naikkan nomor versi di index.html dan version.json sekaligus
│   └── check.py            # periksa nomor versi sama dan JSON valid
├── worker/
│   ├── pmr-sos.js          # kode Cloudflare Worker pengirim notifikasi SOS
│   └── pmr-ai.js           # kode Cloudflare Worker Tanya Materi (AI)
├── .gitignore
└── public/                 # semua yang tayang di situs
    ├── index.html          # seluruh aplikasi
    ├── version.json        # nomor versi untuk pembaruan otomatis
    ├── manifest.json       # pengaturan PWA
    ├── push-config.js      # kunci publik dan alamat Worker untuk notifikasi
    ├── firebase-messaging-sw.js   # penerima notifikasi di latar belakang
    ├── sw.js, service-worker.js, serviceworker.js   # pembersih cache lama
    ├── assetlinks.json     # penghubung situs dengan aplikasi Android
    ├── privasi.html        # kebijakan privasi
    ├── hapus-data.html     # permintaan hapus akun dan data
    ├── _headers            # aturan cache dan keamanan
    ├── _redirects          # pengalihan /.well-known/assetlinks.json
    └── icon-*.png          # ikon aplikasi
```

---

## Cara memperbarui situs

Situs terhubung ke Cloudflare, jadi **setiap commit ke cabang utama otomatis di-deploy**.

1. Ubah file di folder `public` (lewat website GitHub atau Git).
2. Kalau mengubah `index.html`, naikkan nomor versi di **dua tempat sekaligus**:
   - `const VERSI="..."` di `public/index.html`
   - `{"v": "..."}` di `public/version.json`

   Dengan Git, cukup jalankan `scripts/bump-version.sh 2.46.5`, lalu `python3 scripts/check.py` untuk memeriksanya.
3. Catat perubahannya di `CHANGELOG.md`.
4. Commit, lalu tunggu deploy Cloudflare selesai.
5. Buka aplikasi. Pengguna yang masih memakai versi lama akan melihat banner pembaruan.

Kalau mengubah `worker/pmr-sos.js` atau `worker/pmr-ai.js`, kode itu tidak ikut ter-deploy otomatis. Tempel dan deploy manual di dasbor Cloudflare Worker masing-masing.

---

## Membangun aplikasi Android (Siaga Delta)

Isi aplikasi Android adalah folder `public/` yang sama dengan website, dibungkus Capacitor.

Prasyarat: Node.js 20+, JDK 21, Android SDK (platform dan build-tools terbaru sesuai `android/variables.gradle`), atau Android Studio.

```bash
npm install
pip install pillow && python3 scripts/generate-logo.py
npx cap sync android
cd android
./gradlew assembleDebug
```

APK debug hasil build ada di `android/app/build/outputs/apk/debug/app-debug.apk` dan bisa langsung diinstal untuk percobaan. Untuk rilis resmi perlu keystore tanda tangan sendiri (jangan pernah commit keystore/kata sandinya ke repo) dan `google-services.json` dari Firebase Console (daftarkan aplikasi Android `id.sch.delta.siaga`) ditaruh di `android/app/` agar notifikasi push native bekerja.

---

## Pengaturan di luar repo

Beberapa hal tidak tersimpan di repo ini dan harus diatur di tempat lain.

- **Firebase Console**
  - Aturan Firestore ada di file `firestore.rules` di repo ini dan dipublikasikan lewat Firestore Database, tab Rules. Di salinan repo, email pemilik ditulis sebagai `pemilik@contoh.com` — ganti kembali dengan email asli pemilik proyek sebelum menempel rules ke Firebase Console.
  - Authentication, Settings, Authorized domains harus memuat alamat situs ini
- **Google Cloud Console**
  - Kunci web aplikasi: pembatasan Websites berisi `firebaseapp.com`, `web.app`, dan alamat situs ini (`/*`)
- **Cloudflare Worker `pmr-sos`**
  - Kodenya tersimpan di `worker/pmr-sos.js`. Di salinan repo, email pemilik pada `OWNER_EMAILS` ditulis sebagai placeholder — isi email asli pada kode yang di-deploy.
  - Variabel: `ALLOWED_ORIGIN` dan `SITE_URL` (alamat situs, tanpa garis miring di akhir), `FIREBASE_API_KEY`, dan `SERVICE_ACCOUNT` (Secret)
  - `ALLOWED_ORIGIN` harus sama persis dengan alamat tempat aplikasi di-host, lengkap dengan `https://`. Beberapa alamat dipisah koma tanpa spasi
  - `FIREBASE_API_KEY` di Worker sebaiknya **kunci terpisah** dari kunci web aplikasi: dibuat di Google Cloud Console (APIs & Services, Credentials), pembatasan API hanya **Identity Toolkit API**, pembatasan aplikasi **None**. Kunci web aplikasi dibatasi referrer (Websites), sehingga permintaan dari Worker, yang tidak membawa alamat situs, akan ditolak dengan kode `401 token`
  - Worker menerima `POST /sos`, `/daftar`, dan `/info` (pengumuman, agenda, keputusan izin). Log `INFO hasil` menunjukkan jumlah perangkat yang dituju, terkirim, dan gagal
- **Cloudflare Worker `pmr-ai` (Tanya Materi)**
  - Kodenya tersimpan di `worker/pmr-ai.js`. Worker ini perantara ke Cloudflare Workers AI, jadi aplikasi tidak menyimpan kunci API apa pun.
  - Aktivasi sekali: buat Worker baru bernama `pmr-ai` di Cloudflare, deploy isi `worker/pmr-ai.js`, tambahkan binding Workers AI bernama `AI` (Worker > Settings > Bindings), lalu isi `aiUrl` di `public/push-config.js` dengan URL Worker tersebut dan deploy situs seperti biasa. Selama `aiUrl` kosong, fitur menampilkan "belum aktif" dan tidak mengganggu perpustakaan.
  - Variabel opsional: `AI_MODEL` (default `@cf/meta/llama-3.1-8b-instruct-fp8-fast`), `ALLOWED_ORIGIN` (default alamat situs saat ini), `AI_RATE_LIMIT` (maks pertanyaan per IP per menit, default 10).
  - Workers AI punya jatah gratis harian (Neuron) di akun Cloudflare; bila habis, pertanyaan gagal sampai jatah reset dan aplikasi menampilkan pesan coba lagi. Tidak ada kunci API eksternal yang perlu dibuat.
- **Aplikasi Android**
  - `host`, `iconUrl`, `maskableIconUrl`, `webManifestUrl`, dan `fullScopeUrl` di `twa-manifest.json` harus memakai alamat situs. Setiap membangun ulang, naikkan `appVersionCode`
  - Simpan keystore dan passwordnya di minimal dua tempat di luar repo. Kalau hilang, sidik jari berubah dan `assetlinks.json` harus diganti
  - Aplikasi memakai Trusted Web Activity, jadi berbagi penyimpanan dengan Chrome. Login di Chrome HP yang sama ikut berlaku di aplikasi, dan Android menampilkan pemberitahuan "Berjalan di Chrome"
  - Setelah memasang APK baru atau pindah alamat, tiap akun harus masuk lagi dan mengaktifkan ulang notifikasi
  - Sidik jari SHA-256 di `public/assetlinks.json` harus sama dengan keystore yang dipakai membangun APK

---

## Berkas yang jangan diubah sembarangan

| Berkas | Alasan |
| --- | --- |
| `public/push-config.js` | Kalau salah, notifikasi di luar aplikasi berhenti |
| `public/firebase-messaging-sw.js` | Penerima notifikasi di latar belakang |
| `public/assetlinks.json` | Kalau salah, aplikasi Android menampilkan bilah alamat peramban |
| `public/privasi.html` dan `public/hapus-data.html` | Halaman yang dibutuhkan untuk publikasi aplikasi |

---

## Keamanan

Jangan pernah menaruh hal berikut di repo ini, bahkan di repo privat:

- file keystore Android (`*.keystore`) dan passwordnya
- file JSON akun layanan Firebase
- password, PIN, atau token apa pun

`.gitignore` sudah mengabaikan `*.keystore`, `.dev.vars`, `node_modules/`, dan `.wrangler/`, tetapi tetap periksa sebelum commit. Kunci VAPID di `push-config.js` memang kunci publik dan aman berada di repo.

---

## Kredit

Dikembangkan oleh **Rannsky**.
