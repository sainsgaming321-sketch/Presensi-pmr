# Presensi PMR

Aplikasi web untuk mencatat **kehadiran** dan **uang kas** kegiatan PMR. Anggota bisa absen sendiri, kepengurusan memantau kehadiran, merekap, dan mengelola kas. Bisa dipasang ke layar utama seperti aplikasi (PWA) dan dibungkus menjadi aplikasi Android.

> Versi saat dokumen ini ditulis: **2.43.3**. Nomor versi yang berlaku ada di `public/version.json`.

---

## Fitur

**Anggota**
- Absen sendiri saat pertemuan dibuka, lengkap dengan pilihan jumlah kas
- Kartu anggota berkode QR yang berganti otomatis
- Riwayat kehadiran, kas yang dibayar, dan tunggakan
- Pengajuan izin atau sakit
- Pengumuman, agenda kegiatan, struktur kepengurusan, pemilihan, dan perpustakaan
- Tombol SOS dan notifikasi, termasuk saat aplikasi tertutup

**Kepengurusan**
- Membuka dan menutup absensi, mencatat hadir lewat scan QR, kode manual, atau tombol
- Rekap kehadiran, detail per pertemuan, dan pertemuan susulan
- Buku kas dan ekspor ke Excel
- Persetujuan izin atau sakit, pendaftar baru, dan akun pengurus
- Pengumuman, agenda, struktur kepengurusan (bagan pohon), pemilihan, dan perpustakaan
- Statistik kehadiran dan tanda tangan digital
- Mode pemeliharaan

**Umum**
- Suara konfirmasi "Berhasil absen untuk hari ini"
- Menu bawah dan layar masuk bergaya kaca
- Pembaruan otomatis: aplikasi memeriksa `version.json` dan memuat ulang bila ada versi baru

---

## Teknologi

| Bagian | Dipakai |
| --- | --- |
| Tampilan dan logika | Satu berkas `public/index.html` (HTML, CSS, dan JavaScript tanpa proses build) |
| Data dan login | Firebase Authentication dan Cloud Firestore |
| Hosting | Cloudflare (aset statis dari folder `public`, diatur lewat `wrangler.jsonc`) |
| Notifikasi di luar aplikasi | Firebase Cloud Messaging lewat Cloudflare Worker `pmr-sos` (kodenya di folder `worker/`) |
| Aplikasi Android | Bubblewrap (Trusted Web Activity) |

---

## Struktur repo

```text
.
├── wrangler.jsonc          # pengaturan Cloudflare: folder aset = ./public
├── firestore.rules         # aturan keamanan Firestore (salinan untuk kendali versi)
├── worker/
│   └── pmr-sos.js          # kode Cloudflare Worker pengirim notifikasi SOS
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
3. Commit, lalu tunggu deploy Cloudflare selesai.
4. Buka aplikasi. Pengguna yang masih memakai versi lama akan melihat banner pembaruan.

---

## Pengaturan di luar repo

Beberapa hal tidak tersimpan di repo ini dan harus diatur di tempat lain.

- **Firebase Console**
  - Aturan Firestore ada di file `firestore.rules` di repo ini dan dipublikasikan lewat Firestore Database, tab Rules. Di salinan repo, email pemilik ditulis sebagai `pemilik@contoh.com` — ganti kembali dengan email asli pemilik proyek sebelum menempel rules ke Firebase Console.
  - Authentication, Settings, Authorized domains harus memuat alamat situs ini
- **Cloudflare Worker `pmr-sos`**
  - Kodenya tersimpan di `worker/pmr-sos.js`. Di salinan repo, email pemilik pada `OWNER_EMAILS` ditulis sebagai placeholder — isi email asli pada kode yang di-deploy.
  - Variabel: `ALLOWED_ORIGIN` dan `SITE_URL` (alamat situs, tanpa garis miring di akhir), `FIREBASE_API_KEY`, dan `SERVICE_ACCOUNT` (Secret)
  - `ALLOWED_ORIGIN` harus sama persis dengan alamat tempat aplikasi di-host
- **Aplikasi Android**
  - `host` di `twa-manifest.json` harus sama dengan alamat situs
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
