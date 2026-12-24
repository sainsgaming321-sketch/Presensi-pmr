#!/usr/bin/env node
/* Matriks uji Paket Unggul 2.72.0 + regresi penanda fitur lama.
   Mock fungsi murni (bukan E2E produksi): mengambil sumber fungsi murni
   dari public/index.html lalu menjalankannya dengan data contoh.
   Jalankan: node scripts/uji-2720.mjs */
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(join(root, "public/index.html"), "utf8");
let lolos = 0, gagal = 0;
const gagalList = [];
function uji(nama, fn) {
  try { fn(); lolos++; }
  catch (e) { gagal++; gagalList.push(nama + ": " + e.message); }
}
function sama(a, b, pesan) {
  if (JSON.stringify(a) !== JSON.stringify(b))
    throw new Error((pesan || "") + " dapat=" + JSON.stringify(a) + " mau=" + JSON.stringify(b));
}
function benar(v, pesan) { if (!v) throw new Error(pesan || "tidak benar"); }
function ada(teks, pesan) { benar(html.includes(teks), pesan || ("penanda hilang: " + teks)); }

/* --- Sintaks semua blok script (node --check) --- */
const blok = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)]
  .filter(m => !/src=/.test(m[1]) && m[2].trim());
blok.forEach((m, i) => {
  uji("node --check blok script " + i, () => {
    const dir = mkdtempSync(join(tmpdir(), "pu-"));
    const f = join(dir, /type="module"/.test(m[1]) ? "b.mjs" : "b.js");
    writeFileSync(f, m[2]);
    execFileSync(process.execPath, ["--check", f], { stdio: "pipe" });
  });
});
uji("scripts/check.py", () =>
  execFileSync("python3", [join(root, "scripts/check.py")], { stdio: "pipe" }));

/* --- Ambil fungsi murni dari monolit --- */
function potong(awal, akhir) {
  const a = html.indexOf(awal), b = html.indexOf(akhir, a + 1);
  benar(a >= 0 && b > a, "potongan hilang: " + awal);
  return html.slice(a, b);
}
const stub = `
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pgUrut=(a,b)=>String(b.tgl||"").localeCompare(String(a.tgl||""));
const SL={hadir:"Hadir",izin:"Izin",sakit:"Sakit",alpa:"Alpa"},stOf=l=>l.status||"hadir",isH=l=>stOf(l)==="hadir";
`;
const sumberMurni = stub
  + potong("function berandaHitung", "/* Ikon api streak")
  + potong("function kuisParse", "const kuisHasilSaya")
  + potong("function selisihHari", "const kegKapan")
  + potong("function piagamSaya", "const pgTglPanjang")
  + potong("const puNorm=", "const puSulurSvg");
const F = new Function(sumberMurni + `
return {berandaHitung,kuisParse,kuisNilai,badgeHitung,kegHitung,rsvpRekap,piketSaya,
 piagamSaya,puCari,puMusimUntuk,puTimerSisa,puTimerFmt,puSwipeArah,puGestureBoleh,
 puTarikBoleh,puWidgetPayload,puProfilData};`)();

/* --- Fitur baru: pencarian global + hak akses --- */
const sumber = {
  anggota: [{ nama: "Sari Wulandari", kode: "122601" }, { nama: "Bima Sakti", kode: "122602" }],
  materi: [{ id: "m1", judul: "Balut Luka", kategori: "PP" }],
  kegiatan: [{ id: "k1", judul: "Latihan Balut", tgl: "2026-12-27", tempat: "UKS" }],
  agenda: [{ id: "a1", judul: "Apel Pagi", tgl: "2026-12-28" }],
  pengumuman: [{ id: "p1", judul: "Balut massal Sabtu", kategori: "Kegiatan" }]
};
uji("cari pengurus: anggota+materi+kegiatan+pengumuman", () => {
  const r = F.puCari("balut", sumber, { pengurus: true, bisaPerpus: true, kodeSaya: "" });
  sama(r.map(x => x.jenis).sort(), ["kegiatan", "materi", "pengumuman"]);
  sama(F.puCari("sari", sumber, { pengurus: true, bisaPerpus: true })[0].judul, "Sari Wulandari");
});
uji("cari anggota: tidak melihat anggota lain", () => {
  sama(F.puCari("bima", sumber, { pengurus: false, bisaPerpus: true, kodeSaya: "122601" }), []);
  sama(F.puCari("sari", sumber, { pengurus: false, bisaPerpus: true, kodeSaya: "122601" }).length, 1);
});
uji("cari anggota: materi tertutup tidak bocor", () =>
  sama(F.puCari("balut luka", sumber, { pengurus: false, bisaPerpus: false, kodeSaya: "122601" }), []));
uji("cari kosong & multi-kata", () => {
  sama(F.puCari("  ", sumber, { pengurus: true, bisaPerpus: true }), []);
  sama(F.puCari("latihan uks", sumber, { pengurus: false, bisaPerpus: false })[0].jenis, "kegiatan");
});

/* --- Fitur baru: tema musiman --- */
uji("musiman HUT PMI 17 Sep + jendela", () => {
  sama(F.puMusimUntuk("2026-09-17", {}).id, "hutpmi");
  sama(F.puMusimUntuk("2026-09-10", {}).id, "hutpmi");
  sama(F.puMusimUntuk("2026-09-18", {}), null);
});
uji("musiman 8 Mei, 17 Agu, 10 Nov, mati", () => {
  sama(F.puMusimUntuk("2026-05-08", {}).id, "sedunia");
  sama(F.puMusimUntuk("2026-08-17", {}).id, "hutri");
  sama(F.puMusimUntuk("2026-11-10", {}).id, "pahlawan");
  sama(F.puMusimUntuk("2026-09-17", { aktif: false }), null);
  sama(F.puMusimUntuk("bukan-tanggal", {}), null);
});
uji("musiman Ramadhan hanya rentang diatur", () => {
  sama(F.puMusimUntuk("2027-02-20", {}), null);
  sama(F.puMusimUntuk("2027-02-20",
    { ramadhanAwal: "2027-02-18", ramadhanAkhir: "2027-03-20" }).id, "ramadhan");
  sama(F.puMusimUntuk("2027-03-21",
    { ramadhanAwal: "2027-02-18", ramadhanAkhir: "2027-03-20" }), null);
});

/* --- Fitur baru: timer fokus --- */
uji("timer fokus sisa/jeda/habis/fmt", () => {
  sama(F.puTimerSisa(1800, 0, 0, 999999, false, 0), 1800);
  sama(F.puTimerSisa(1800, 100000, 0, 160000, true, 0), 1740);
  sama(F.puTimerSisa(1800, 100000, 30000, 999999, false, 190000), 1740);
  sama(F.puTimerSisa(60, 0 + 1000, 0, 999999, true, 0), 0);
  sama(F.puTimerFmt(1740), "29:00"); sama(F.puTimerFmt(65), "01:05");
  sama(F.puTimerFmt(-5), "00:00");
});

/* --- Fitur baru: gesture guard --- */
uji("gesture swipe arah & ambang", () => {
  sama(F.puSwipeArah(-120, 10, 300), "kiri");
  sama(F.puSwipeArah(120, -10, 300), "kanan");
  sama(F.puSwipeArah(-40, 5, 200), null);
  sama(F.puSwipeArah(-120, 100, 200), null);
  sama(F.puSwipeArah(-160, 0, 900), null);
});
uji("gesture guard input/modal/overlay/tombol", () => {
  const dasar = { masuk: true, overlay: false, input: false, modal: false, gulirMendatar: false, tombol: false };
  benar(F.puGestureBoleh(dasar));
  for (const k of ["overlay", "input", "modal", "gulirMendatar", "tombol"])
    benar(!F.puGestureBoleh({ ...dasar, [k]: true }), k);
  benar(!F.puGestureBoleh({ ...dasar, masuk: false }));
  benar(F.puTarikBoleh({ masuk: true, scrollY: 0 }));
  benar(!F.puTarikBoleh({ masuk: true, scrollY: 300 }));
  benar(!F.puTarikBoleh({ masuk: true, scrollY: 0, modal: true }));
});

/* --- Fitur baru: payload widget --- */
uji("widget payload latihan terdekat + streak", () => {
  const p = F.puWidgetPayload({ hariIni: "2026-12-25", streakTeks: "Streak 4x latihan",
    agenda: [{ judul: "Latihan Rutin", tgl: "2026-12-27", jam: "15.30", tempat: "Lapangan" },
             { judul: "Lewat", tgl: "2026-12-20" }],
    kegiatan: [{ judul: "Bakti Sosial", tgl: "2026-12-26" }], diperbarui: "25 Des 01.00" });
  sama(p.latihan, "Bakti Sosial"); sama(p.streak, "Streak 4x latihan");
  benar(p.detail.includes("2026-12-26"));
  const kosong = F.puWidgetPayload({ hariIni: "2026-12-25", agenda: [], kegiatan: [] });
  sama(kosong.latihan, "Belum ada jadwal latihan");
});

/* --- Fitur baru: data profil hidup --- */
uji("profil hidup data dibatasi & aman", () => {
  const d = F.puProfilData({ nama: "Sari", peran: "Anggota", kode: "122601", streak: 4,
    ringkasan: { p: 90, hadir: 9, n: 10, rows: [{ tgl: "2026-12-20", v: "hadir" }] },
    badge: [{ nama: "Rajin Beruntun" }], piagam: [{ judul: "Piagam A", tgl: "2026-11-01", aktif: true }] });
  sama([d.persen, d.hadir, d.streak, d.badge[0], d.piagam[0].judul],
       [90, 9, 4, "Rajin Beruntun", "Piagam A"]);
  sama(F.puProfilData({}).nama, "Pengguna");
});

/* --- Regresi fungsi murni lama --- */
uji("regresi berandaHitung streak/persen/agenda", () => {
  const b = F.berandaHitung({ kode: "1", uid: "u", hariIni: "2026-12-25", gabung: "2026-12-01",
    sesi: [{ tgl: "2026-12-18" }, { tgl: "2026-12-25", buka: true }],
    absensi: [{ kode: "1", tgl: "2026-12-18", kas: 2000 }],
    agenda: [{ judul: "Latihan", tgl: "2026-12-27" }], izin: [] });
  sama([b.streak, b.hadir, b.persen, b.hitungMundur], [1, 1, 100, "2 hari lagi"]);
});
uji("regresi kuis parse/nilai/badge", () => {
  const k = F.kuisParse("Apa? | A | B | C | D | 2 | karena");
  sama(F.kuisNilai(k.soal, [1]), { benar: 1, total: 1, skor: 100 });
  benar(F.kuisParse("rusak").error);
  benar(F.badgeHitung({ hasil: [{ terbaik: 100 }], streak: 4 }).length >= 2);
});
uji("regresi kegiatan/rsvp/piket", () => {
  const kg = F.kegHitung([{ id: "k", judul: "L", tgl: "2026-12-26" }],
    [{ kegId: "k", uid: "u", status: "ikut" }], "u", "2026-12-25");
  sama(kg.mendatang[0].statusSaya, "ikut");
  sama(F.rsvpRekap([{ kegId: "k", status: "ikut", nama: "A" }], "k").ikut.length, 1);
  benar(F.piketSaya([{ tgl: "2026-12-27", kode: "1", nama: "S" }], "1", "2026-12-25").pengingat);
});
uji("regresi piagamSaya hanya milik sendiri aktif", () => {
  const L = [{ kode: "1", aktif: true, tgl: "2026-01-01" },
             { kode: "2", aktif: true, tgl: "2026-02-01" },
             { kode: "1", aktif: false, tgl: "2026-03-01" }];
  sama(F.piagamSaya(L, "1").length, 1);
});

/* --- Regresi penanda fitur lama + baru di monolit --- */
const penanda = [
  ["login PIN anggota", "PIN"], ["login pengurus", "signInWithEmailAndPassword"],
  ["beranda personal", "berandaSaya"], ["presensi lokasi jarak", "jarakMeter"],
  ["absen manual", "manualCard"], ["antre offline absen", "antreKirim"],
  ["SOS antre offline", "sosAntreKirim"], ["push uji", "pushUji"],
  ["kanal v4", "sos_v4"], ["kanal info v4", "info_v4"],
  ["perpustakaan", "libScreen"], ["Tanya Materi", "aiKirim"],
  ["materiteks chunk", "materiteks"], ["kuis badge", "badgeHitung"],
  ["kegiatan RSVP piket", "piketSaya"], ["aspirasi", "aspView"],
  ["piagam templat", "PG_TEMPLAT"], ["statistik laporan", "statView"],
  ["kas ledger", "function ledger"], ["pemilihan suara", "pemView"],
  ["izin", "izinForm"], ["agenda", "agdView"], ["anggota", "anggotaTab"],
  ["struktur", "strChart"], ["jejak audit", "jejak"],
  ["ekspor XLSX", "XLSX"], ["tanda tangan", "ttdView"], ["QR live", "liveQR"],
  ["toggle matahari bulan", "tema-pill"], ["nav pill", "bn-pill"],
  ["splash curtain", "sp-tirai"], ["back button native", "backButton"],
  ["streak flame", "apiStreakSvg"], ["dynamic pill", "dynpill"],
  ["nebula/aurora", "aurora"], ["reduced motion", "prefers-reduced-motion"],
  ["print piagam", "@media print"], ["ripple", "rpl"],
  ["liquid glass", "liquid"], ["glass", "glass"],
  ["widget sync JS", "SiagaWidget"], ["mode fokus", "puFokusBuka"],
  ["gesture", "puPasangGesture"], ["musiman", "puMusimUntuk"],
  ["profil hidup", "puProfilCard"], ["cari global", "puCariView"],
  ["versi 2.72.1", 'VERSI="2.72.1"'], ["cache 2.72.1", 'CACHE_APP="pmr-v2.72.1"']
];
penanda.forEach(([nama, teks]) => uji("penanda " + nama, () => ada(teks)));
uji("tanpa simbol delta segitiga di blok baru", () => {
  const blokBaru = html.slice(html.indexOf("Paket Unggul 2.72.0: fokus"),
    html.indexOf("function homeHero"));
  benar(!blokBaru.includes("Δ"), "ada simbol delta");
});

/* --- Native widget: berkas + manifest --- */
const berkasNative = [
  "android/app/src/main/java/id/sch/delta/siaga/SiagaWidgetProvider.java",
  "android/app/src/main/java/id/sch/delta/siaga/SiagaWidgetPlugin.java",
  "android/app/src/main/res/layout/widget_siaga.xml",
  "android/app/src/main/res/xml/widget_siaga_info.xml",
  "android/app/src/main/res/drawable/widget_bg.xml",
  "android/app/src/main/res/drawable/widget_sos_bg.xml",
  "android/app/src/main/res/drawable/ic_widget_cross.xml"
];
berkasNative.forEach(f => uji("berkas " + f.split("/").pop(),
  () => benar(existsSync(join(root, f)), "hilang")));
uji("manifest receiver widget + kanal v4 utuh", () => {
  const m = readFileSync(join(root, "android/app/src/main/AndroidManifest.xml"), "utf8");
  benar(m.includes("SiagaWidgetProvider") && m.includes("APPWIDGET_UPDATE")
    && m.includes("@xml/widget_siaga_info") && m.includes("sos_v4"));
  const main = readFileSync(join(root,
    "android/app/src/main/java/id/sch/delta/siaga/MainActivity.java"), "utf8");
  benar(main.includes("registerPlugin(SiagaWidgetPlugin.class)")
    && main.includes("sos_v4") && main.includes("setBypassDnd(true)"));
});
uji("layout widget id lengkap", () => {
  const l = readFileSync(join(root, "android/app/src/main/res/layout/widget_siaga.xml"), "utf8");
  for (const id of ["widget_akar", "widget_latihan", "widget_detail", "widget_streak", "widget_sos"])
    benar(l.includes(id), id);
});
uji("versi selaras version.json + gradle + changelog", () => {
  sama(JSON.parse(readFileSync(join(root, "public/version.json"), "utf8")).v, "2.72.1");
  benar(readFileSync(join(root, "android/app/build.gradle"), "utf8")
    .includes('versionName "2.72.1"'));
  benar(readFileSync(join(root, "CHANGELOG.md"), "utf8").includes("## 2.72.1"));
});

/* --- 2.72.1: pill terlihat, arc/dot hilang, menu tidak dobel --- */
uji("arc/dot nav dihapus total", () => {
  for (const t of ["bn-arc", "bn-svg", "#bnav .bn .dt", 'class="dt"'])
    benar(!html.includes(t), "masih ada " + t);
});
uji("bnavPaint tidak menunggu arc, offset pill 33", () => {
  const f = html.slice(html.indexOf("function bnavPaint"), html.indexOf("function bnavMove"));
  benar(!f.includes("svg"), "paint masih menunggu svg");
  benar(f.includes("bnS.cx-33"), "offset pill bukan 33");
  benar(f.includes("pl.style.opacity"), "opacity pill tidak diatur");
});
uji("pill besar jelas 66x46 gradasi pekat", () => {
  ada("#bnav .bn-pill{top:6px;width:66px;height:46px");
  ada("linear-gradient(150deg,#fb4d6d,#e01e37 45%,#7c5cff)");
});
uji("menu samping satu pintu per fitur", () => {
  const menu = html.slice(html.indexOf("function menuDraw"), html.indexOf("function menuKlik"));
  for (const t of ['it("prof"', 'it("notif"', 'it("fitur"', 'it("about"', 'it("out"'])
    sama(menu.split(t).length - 1, 1, t);
  for (const t of ['it("cari"', 'it("fokus"', 'it("profilhidup"', 'data-m="prof"'])
    benar(!menu.includes(t), "menu dobel " + t);
});
uji("bar pintasan cepat beranda dihapus", () => {
  benar(!html.includes("puCepatCard"), "puCepatCard masih ada");
  benar(!html.includes("puprofilhidup"), "pintasan profil hidup masih ada");
});
uji("cari/fokus satu tile per peran, profil via Profil saya", () => {
  sama(html.split('["cari","cari","Cari"').length - 1, 2, "tile cari pengurus+anggota");
  sama(html.split('["fokus","fokus","Mode fokus"').length - 1, 2, "tile fokus pengurus+anggota");
  benar(html.includes("profilCard()+puProfilCard()+puMusimCard()"), "profil hidup tidak menyatu di Profil saya");
  benar(!html.includes("Profil anggota hidup"), "label profil dobel masih ada");
});
console.log(`\nHasil: ${lolos} lolos, ${gagal} gagal dari ${lolos + gagal} uji.`);
if (gagal) { console.log(gagalList.map(x => " - " + x).join("\n")); process.exit(1); }
