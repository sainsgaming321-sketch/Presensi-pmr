# Pustaka lokal (vendor)

Berkas di folder ini dibundel lokal agar Siaga Delta tidak bergantung pada CDN
(gstatic/cdnjs/jsdelivr/unpkg/Google Fonts) saat dibuka. Versi dipertahankan
sama seperti yang sebelumnya dimuat dari CDN:

- Firebase JS SDK 10.14.1 (app/auth/firestore/messaging + compat untuk
  service worker) — Apache License 2.0, © Google LLC.
- qrcode-generator 1.4.4 — MIT License, © Kazuhiko Arase.
- SheetJS XLSX 0.18.5 — Apache License 2.0, © SheetJS LLC.
- jsQR 1.4.0 — Apache License 2.0, © Cosmo Wolfe.
- pdf-lib 1.17.1 — MIT License, © Andrew Dillon.
- PDF.js (pdfjs-dist) 6.2.108 legacy build — Apache License 2.0, © Mozilla Foundation.

Lisensi lengkap masing-masing pustaka berlaku; pemberitahuan hak cipta di
dalam berkas vendor dipertahankan apa adanya. Font aplikasi memakai font
sistem perangkat (tanpa unduhan eksternal).
