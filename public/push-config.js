/* Pengaturan notifikasi SOS dan Tanya Materi (AI) di luar aplikasi.
   aiUrl diisi URL Worker pmr-ai setelah Worker itu di-deploy, contoh:
   aiUrl:"https://pmr-ai.<subdomain>.workers.dev"
   Selama kosong, fitur Tanya Materi menampilkan "belum aktif". */
window.PUSH_CFG={
  vapidKey:"BOC6A2_9XitJrEB1jaKmi05vLna9u4npTKPoYIaVBgVj2cYl8e4_7KeH78mgaNyKrpNUddzKp95Kae516yWg-0g",
  pushUrl:"https://pmr-sos.jakff18.workers.dev",
  aiUrl:"https://pmr-ai.jakff18.workers.dev"
};
