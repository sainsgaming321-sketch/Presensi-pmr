#!/usr/bin/env node
/* Matriks uji Paket 2.74.1 partikel musiman + Viral 2.73.0 + regresi fitur lama + anti-bug lama.
   Mock fungsi murni (bukan E2E produksi, tidak login data asli):
   mengambil sumber fungsi murni dari public/index.html lalu
   menjalankannya dengan data contoh, plus penanda statis monolit
   dan berkas native Android.
   Jalankan: node scripts/uji-2730.mjs */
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
const hitung = teks => html.split(teks).length - 1;

/* --- Sintaks semua blok script (node --check) --- */
const blok = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)]
  .filter(m => !/src=/.test(m[1]) && m[2].trim());
blok.forEach((m, i) => {
  uji("node --check blok script " + i, () => {
    const dir = mkdtempSync(join(tmpdir(), "pv-"));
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
  + potong("const puNorm=", "const puSulurSvg")
  + potong("const PV_AKSEN=", "/* --- Keadaan + penerapan ke DOM --- */");
const F = new Function(sumberMurni + `
return {berandaHitung,kuisParse,kuisNilai,badgeHitung,kegHitung,rsvpRekap,piketSaya,
 piagamSaya,puCari,puMusimUntuk,puPartikelKonfig,puPartikelBoleh,puTimerSisa,puTimerFmt,puSwipeArah,puGestureBoleh,
 puTarikBoleh,puWidgetPayload,puProfilData,
 PV_AKSEN,PV_IKON,PV_BAWAAN,pvPengaturanBaca,pvKacaVars,pvHematPutus,pvBateraiTeks,
 pvGetarPola,pvCountdown,pvIslandPilih,pvSharedCara,pvFlipHitung,pvShortcutTujuan};`)();

/* --- 1. Slider kaca frost-crystal --- */
uji("kaca bawaan aman Poco 45 + sanitasi rusak", () => {
  sama(F.pvPengaturanBaca(""), F.PV_BAWAAN);
  sama(F.pvPengaturanBaca("{rusak"), F.PV_BAWAAN);
  sama(F.pvPengaturanBaca('{"kaca":250,"aksen":"x","ikon":"y","hemat":"z"}').kaca, 100);
  sama(F.pvPengaturanBaca('{"kaca":-5}').kaca, 0);
  sama(F.pvPengaturanBaca('{"kaca":70,"aksen":"nila","ikon":"bulat","getar":false,"hemat":"on"}'),
    { kaca: 70, aksen: "nila", ikon: "bulat", getar: false, hemat: "on" });
});
uji("kaca vars naik monoton blur/specular, opacity turun", () => {
  const a = F.pvKacaVars(0, false, false), b = F.pvKacaVars(45, false, false),
    c = F.pvKacaVars(100, false, false);
  benar(a.blur < b.blur && b.blur < c.blur, "blur");
  benar(a.op > b.op && b.op > c.op, "opacity");
  benar(a.spec < b.spec && b.spec < c.spec, "specular");
  sama([b.blur, b.op], [13.2, 0.73]);
});
uji("kaca hemat memangkas blur/specular, gerak kurang matikan animasi", () => {
  const h = F.pvKacaVars(100, true, false);
  benar(h.blur <= 6 && h.op >= 0.9 && h.spec <= 0.3 && !h.animasi);
  benar(!F.pvKacaVars(45, false, true).animasi);
  benar(F.pvKacaVars(45, false, false).animasi);
});
uji("kaca tersimpan localStorage + variabel CSS + pratinjau", () => {
  ada('localStorage.setItem("pmr_pv"'); ada('localStorage.getItem("pmr_pv")');
  ada("--pv-blur"); ada("--pv-op"); ada("--pv-spec"); ada("--pv-sat");
  ada('id="pv-kaca"'); ada("pv-pratinjau"); ada("Pratinjau kaca");
  ada('e.target.id==="pv-kaca"');
});

/* --- 2. Tema ikon + aksen sulur --- */
uji("aksen 5 pilihan + ikon 4 gaya, sulur bawaan", () => {
  sama(F.PV_AKSEN.map(a => a.id), ["merah", "nila", "zamrud", "emas", "ungu"]);
  sama(F.PV_IKON.map(a => a.id), ["sulur", "bulat", "kotak", "garis"]);
  sama([F.PV_BAWAAN.aksen, F.PV_BAWAAN.ikon], ["merah", "sulur"]);
});
uji("aksen CSS terang+gelap semua id, ikon CSS semua gaya", () => {
  for (const id of ["nila", "zamrud", "emas", "ungu"]) {
    ada(`[data-aksen="${id}"]`, "aksen terang " + id);
    ada(`[data-theme="dark"][data-aksen="${id}"]`, "aksen gelap " + id);
  }
  for (const id of ["sulur", "bulat", "kotak", "garis"])
    ada(`html[data-ikon="${id}"]`, "ikon " + id);
  ada("data-a=\"pvaksen\""); ada("data-a=\"pvikon\"");
});
uji("kontras teks tombol aksen >= 4.5 terang+gelap", () => {
  const lum = h => {
    const rgb = [0, 2, 4].map(i => parseInt(h.slice(1 + i, 3 + i), 16) / 255)
      .map(c => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };
  const cr = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  const pasangan = [
    ["#e01e37", "#ffffff"], ["#4f46e5", "#ffffff"], ["#047857", "#ffffff"],
    ["#b45309", "#ffffff"], ["#7c3aed", "#ffffff"],
    ["#fb4d6d", "#2b0008"], ["#a5b4fc", "#171233"], ["#34d399", "#04241a"],
    ["#fbbf24", "#2a1a00"], ["#c4b5fd", "#1e1038"]];
  for (const [a, b] of pasangan) benar(cr(a, b) >= 4.5, a + " vs " + b + " = " + cr(a, b).toFixed(2));
  ada(':root[data-theme="dark"]{--accent-ink:#2b0008}');
});
uji("tanpa simbol segitiga di blok baru + SOS tetap merah", () => {
  const blokBaru = html.slice(html.indexOf("Paket 2.74.1 partikel musiman + Viral 2.73.0: kaca"),
    html.indexOf("function homeHero"));
  benar(!blokBaru.includes("Δ"), "ada simbol delta");
  ada("#sosfab{position:fixed"); ada("background:#a10c25");
});

/* --- 3. Dynamic island hidup --- */
uji("island prioritas SOS>timer>countdown>menu", () => {
  const semua = { sos: "SOS", timer: "Fokus 10:00", countdown: "Latihan", menu: "Beranda" };
  sama(F.pvIslandPilih(semua).jenis, "sos");
  sama(F.pvIslandPilih({ ...semua, sos: "" }).jenis, "timer");
  sama(F.pvIslandPilih({ ...semua, sos: "", timer: "" }).jenis, "countdown");
  sama(F.pvIslandPilih({ menu: "Kas" }), { jenis: "menu", teks: "Kas", tampil: true });
  sama(F.pvIslandPilih({}), { jenis: "", teks: "", tampil: false });
});
uji("island tidak dobel banner/toast", () => {
  const p = F.pvIslandPilih({ sos: "SOS aktif", banner: true });
  sama([p.jenis, p.tampil], ["sos", false]);
  ada('$("sosbar")||$("sosov")'); ada('offpill.classList.contains("on")');
  sama(hitung('dynpill.id="dynpill"'), 1, "dynpill dibuat sekali");
  ada('data-jenis="sos"'); ada('data-jenis="timer"'); ada('data-jenis="countdown"');
  ada("setInterval(pvIslandGambar,1000)");
});
uji("countdown terdekat kegiatan/agenda, jam titik, lewat dilewati", () => {
  const sekarang = new Date("2026-12-25T10:00:00").getTime();
  const cd = F.pvCountdown(
    [{ judul: "Apel", tgl: "2026-12-27", jam: "07.00" }, { judul: "Lewat", tgl: "2026-12-20" }],
    [{ judul: "Latihan Balut", tgl: "2026-12-26", jam: "15.30" }],
    "2026-12-25", sekarang);
  sama([cd.judul, cd.kapan], ["Latihan Balut", "besok 15.30"]);
  const dekat = F.pvCountdown([{ judul: "Latihan", tgl: "2026-12-25", jam: "10:45" }], [],
    "2026-12-25", sekarang);
  sama(dekat.kapan, "45 menit lagi");
  sama(F.pvCountdown([], [], "2026-12-25", sekarang), null);
  sama(F.pvCountdown([{ judul: "Rusak", tgl: "bukan" }], [], "2026-12-25", sekarang), null);
});
uji("island timer fokus + SOS antre/aktif dari state lama", () => {
  ada("puTimerSisa(puFokus.durasi"); ada("SOS antre · menunggu internet");
  ada("SOS Anda aktif"); ada("Waktu fokus habis");
  ada("pvCountdown(D.agd,D.kegiatan,today(),Date.now())");
});

/* --- 4. Shared element --- */
uji("shared cara VT web, FLIP app, mati gerak-kurang/hemat", () => {
  sama(F.pvSharedCara({ vtAda: true, dalamApp: false }), "vt");
  sama(F.pvSharedCara({ vtAda: true, dalamApp: true }), "flip");
  sama(F.pvSharedCara({ vtAda: false, dalamApp: false }), "flip");
  sama(F.pvSharedCara({ vtAda: true, gerakKurang: true }), "tidak");
  sama(F.pvSharedCara({ vtAda: true, hemat: true }), "tidak");
});
uji("shared FLIP hitung geser+skala terbatas", () => {
  sama(F.pvFlipHitung({ left: 10, top: 100, width: 80, height: 90 },
    { left: 30, top: 40, width: 160, height: 45 }),
    { dx: 20, dy: -60, sx: 1.6, sy: 0.5 });
  sama(F.pvFlipHitung(null, { left: 0, top: 0, width: 10 }), null);
  ada("pv-shared"); ada("pointer-events:none"); ada("viewTransitionName=\"pv-kartu\"");
  ada('closest(".tile,.rg-c")');
});

/* --- 5. Haptic halus --- */
uji("haptic pola beda menu/sukses/peringatan/sos", () => {
  const pola = ["menu", "sukses", "peringatan", "sos"].map(j => F.pvGetarPola(j, true, false));
  sama(new Set(pola.map(p => JSON.stringify(p))).size, 4);
  sama(F.pvGetarPola("menu", false, false), null);
  sama(F.pvGetarPola("menu", true, true), null);
  sama(F.pvGetarPola("ngawur", true, false), null);
});
uji("haptic terpasang nav/menu/tab/SOS/timer + bisa dimatikan", () => {
  benar(hitung('pvGetar("menu")') >= 3, "menu haptic");
  ada('pvGetar("sukses")'); ada('pvGetar("peringatan")');
  ada('id="pv-getar"'); ada('e.target.id==="pv-getar"');
  ada("navigator.vibrate(pola)");
  ada('window.pvGetar("sentuh")');
});

/* --- 6. Hemat baterai visual --- */
uji("hemat auto baterai rendah tidak charging saja", () => {
  sama(F.pvHematPutus({ mode: "auto", baterai: { level: 0.2, charging: false } }).aktif, true);
  sama(F.pvHematPutus({ mode: "auto", baterai: { level: 0.2, charging: true } }).aktif, false);
  sama(F.pvHematPutus({ mode: "auto", baterai: { level: 0.8, charging: false } }).aktif, false);
  sama(F.pvHematPutus({ mode: "on", baterai: null }).aktif, true);
  sama(F.pvHematPutus({ mode: "off", baterai: { level: 0.1, charging: false } }).aktif, false);
});
uji("hemat API tidak ada jujur, teks status jelas", () => {
  const p = F.pvHematPutus({ mode: "auto", baterai: null });
  sama([p.aktif, p.apiAda, p.alasan], [false, false, "api-tidak-ada"]);
  benar(F.pvBateraiTeks({ mode: "auto", baterai: null }).includes("tidak menyediakan Battery API"));
  benar(F.pvBateraiTeks({ mode: "auto", baterai: { level: 0.42, charging: false } })
    .includes("Baterai 42%"));
  ada("navigator.getBattery"); ada("levelchange"); ada("chargingchange");
  ada("body.pv-hemat"); ada('data-a="pvhemat"');
});

/* --- 7. Shortcut tekan lama native --- */
uji("shortcut tujuan parse absen/sos/cari saja", () => {
  sama(F.pvShortcutTujuan("siaga://shortcut/absen"), "absen");
  sama(F.pvShortcutTujuan("siaga://shortcut/sos"), "sos");
  sama(F.pvShortcutTujuan("siaga://shortcut/cari"), "cari");
  sama(F.pvShortcutTujuan("siaga://widget/sos"), "sos");
  sama(F.pvShortcutTujuan("https://contoh.com/?menu=cari"), "cari");
  sama(F.pvShortcutTujuan("siaga://shortcut/hapus"), "");
  sama(F.pvShortcutTujuan(""), "");
});
uji("shortcut SOS membuka form bukan kirim langsung", () => {
  ada('if(tujuan==="sos")setTimeout(()=>sosForm(),350)');
  ada('if(t==="sos")sosForm()');
  const cabang = html.slice(html.indexOf('if(tujuan==="sos")'),
    html.indexOf('if(tujuan==="sos")') + 320);
  benar(!cabang.includes("sosKirim"), "shortcut SOS mengirim langsung");
});
const berkasNative = [
  "android/app/src/main/res/xml/shortcuts.xml",
  "android/app/src/main/res/drawable/ic_shortcut_absen.xml",
  "android/app/src/main/res/drawable/ic_shortcut_sos.xml",
  "android/app/src/main/res/drawable/ic_shortcut_cari.xml",
  "android/app/src/main/java/id/sch/delta/siaga/SiagaWidgetProvider.java",
  "android/app/src/main/java/id/sch/delta/siaga/SiagaWidgetPlugin.java",
  "android/app/src/main/res/layout/widget_siaga.xml",
  "android/app/src/main/res/xml/widget_siaga_info.xml"
];
berkasNative.forEach(f => uji("berkas " + f.split("/").pop(),
  () => benar(existsSync(join(root, f)), "hilang")));
uji("shortcuts.xml 3 pintasan intent+ikon+label", () => {
  const x = readFileSync(join(root, "android/app/src/main/res/xml/shortcuts.xml"), "utf8");
  for (const id of ["absen", "sos", "cari"]) {
    benar(x.includes(`android:shortcutId="${id}"`), id);
    benar(x.includes(`siaga://shortcut/${id}`), "data " + id);
    benar(x.includes(`@drawable/ic_shortcut_${id}`), "ikon " + id);
    benar(x.includes(`@string/shortcut_${id}_short`), "label " + id);
  }
  benar(x.includes('android:targetClass="id.sch.delta.siaga.MainActivity"'));
  benar(!x.includes("sosKirim"));
});
uji("manifest meta-data shortcuts + deep link, widget+kanal v4 utuh", () => {
  const m = readFileSync(join(root, "android/app/src/main/AndroidManifest.xml"), "utf8");
  benar(m.includes("android.app.shortcuts") && m.includes("@xml/shortcuts"));
  benar(m.includes('android:host="shortcut"') && m.includes('android:host="widget"'));
  benar(m.includes("SiagaWidgetProvider") && m.includes("APPWIDGET_UPDATE")
    && m.includes("@xml/widget_siaga_info") && m.includes("sos_v4"));
  const main = readFileSync(join(root,
    "android/app/src/main/java/id/sch/delta/siaga/MainActivity.java"), "utf8");
  benar(main.includes("registerPlugin(SiagaWidgetPlugin.class)")
    && main.includes("sos_v4") && main.includes("setBypassDnd(true)"));
  benar(main.includes('"shortcut".equals(induk)') && main.includes('"/cari".equals(jalur)'));
  const str = readFileSync(join(root, "android/app/src/main/res/values/strings.xml"), "utf8");
  for (const id of ["absen", "sos", "cari"])
    benar(str.includes(`shortcut_${id}_short`) && str.includes(`shortcut_${id}_long`), id);
});
uji("ikon shortcut vector valid sederhana", () => {
  for (const id of ["absen", "sos", "cari"]) {
    const x = readFileSync(join(root,
      `android/app/src/main/res/drawable/ic_shortcut_${id}.xml`), "utf8");
    benar(x.includes("<vector") && x.includes("android:pathData"), id);
  }
});

/* --- Anti-bug lama: satu pill, satu menu, satu tempat pengaturan --- */
uji("arc/dot nav tetap hilang, satu bn-pill terlihat", () => {
  for (const t of ["bn-arc", "bn-svg", "#bnav .bn .dt", 'class="dt"'])
    benar(!html.includes(t), "masih ada " + t);
  sama(hitung('class="bn-pill"'), 1, "elemen bn-pill");
  ada("#bnav .bn-pill{top:6px;width:66px;height:46px");
  const f = html.slice(html.indexOf("function bnavPaint"), html.indexOf("function bnavMove"));
  benar(!f.includes("svg") && f.includes("bnS.cx-33") && f.includes("pl.style.opacity"));
  ada("linear-gradient(155deg,rgba(22,38,80,.94)"); /* nav kontras 2.71.3 utuh */
});
uji("menu samping satu pintu, pengaturan baru hanya Profil", () => {
  const menu = html.slice(html.indexOf("function menuDraw"), html.indexOf("function menuKlik"));
  for (const t of ['it("prof"', 'it("notif"', 'it("fitur"', 'it("about"', 'it("out"'])
    sama(menu.split(t).length - 1, 1, t);
  for (const t of ['it("cari"', 'it("fokus"', 'it("tampilan"', 'data-m="pv'])
    benar(!menu.includes(t), "menu dobel " + t);
  sama(hitung("pvTampilanCard()"), 2, "definisi + satu panggilan Profil");
  ada("puMusimCard()+pvTampilanCard()+amanCard()");
  sama(hitung('data-a="pvaksen"'), 1); sama(hitung('id="pv-kaca"'), 1);
  benar(!html.includes("puCepatCard") && !html.includes("puprofilhidup"));
});
uji("cari/fokus satu tile per peran, efek tidak dobel", () => {
  sama(hitung('["cari","cari","Cari"'), 2, "tile cari pengurus+anggota");
  sama(hitung('["fokus","fokus","Mode fokus"'), 2, "tile fokus pengurus+anggota");
  sama(hitung('dynpill.id="dynpill"'), 1, "dynpill hanya dibuat JS sekali");
  sama(hitung("pvIslandGambar,1000"), 1, "satu interval island");
  sama(hitung("pvSharedPasang()"), 2, "definisi + satu pasang");
  ada("window.__pvShared");
});

/* --- Regresi fungsi murni lama --- */
uji("regresi berandaHitung streak/persen/agenda", () => {
  const b = F.berandaHitung({ kode: "1", uid: "u", hariIni: "2026-12-25", gabung: "2026-12-01",
    sesi: [{ tgl: "2026-12-18" }, { tgl: "2026-12-25", buka: true }],
    absensi: [{ kode: "1", tgl: "2026-12-18", kas: 2000 }],
    agenda: [{ judul: "Latihan", tgl: "2026-12-27" }], izin: [] });
  sama([b.streak, b.hadir, b.persen, b.hitungMundur], [1, 1, 100, "2 hari lagi"]);
});
uji("regresi kuis/kegiatan/rsvp/piket/piagam", () => {
  const k = F.kuisParse("Apa? | A | B | C | D | 2 | karena");
  sama(F.kuisNilai(k.soal, [1]), { benar: 1, total: 1, skor: 100 });
  const kg = F.kegHitung([{ id: "k", judul: "L", tgl: "2026-12-26" }],
    [{ kegId: "k", uid: "u", status: "ikut" }], "u", "2026-12-25");
  sama(kg.mendatang[0].statusSaya, "ikut");
  sama(F.rsvpRekap([{ kegId: "k", status: "ikut", nama: "A" }], "k").ikut.length, 1);
  benar(F.piketSaya([{ tgl: "2026-12-27", kode: "1", nama: "S" }], "1", "2026-12-25").pengingat);
  sama(F.piagamSaya([{ kode: "1", aktif: true }, { kode: "2", aktif: true }], "1").length, 1);
});
uji("regresi cari hak akses + musiman + timer + gesture + widget + profil", () => {
  const sumber = {
    anggota: [{ nama: "Sari", kode: "1" }, { nama: "Bima", kode: "2" }],
    materi: [{ id: "m1", judul: "Balut Luka" }],
    kegiatan: [{ id: "k1", judul: "Latihan Balut", tgl: "2026-12-27" }],
    agenda: [], pengumuman: [] };
  sama(F.puCari("bima", sumber, { pengurus: false, bisaPerpus: true, kodeSaya: "1" }), []);
  sama(F.puCari("balut luka", sumber, { pengurus: false, bisaPerpus: false, kodeSaya: "1" }), []);
  sama(F.puMusimUntuk("2026-09-17", {}).id, "hutpmi");
  sama(F.puMusimUntuk("2027-02-20", {}), null);
  sama(F.puTimerFmt(F.puTimerSisa(1800, 100000, 0, 160000, true, 0)), "29:00");
  sama(F.puSwipeArah(-120, 10, 300), "kiri");
  benar(!F.puGestureBoleh({ masuk: true, modal: true }));
  sama(F.puWidgetPayload({ hariIni: "2026-12-25", agenda: [], kegiatan: [] }).latihan,
    "Belum ada jadwal latihan");
  sama(F.puProfilData({}).nama, "Pengguna");
});

/* --- Regresi penanda fitur lama lengkap --- */
const penanda = [
  ["login PIN anggota", "PIN"], ["login pengurus", "signInWithEmailAndPassword"],
  ["beranda personal", "berandaSaya"], ["presensi lokasi jarak", "jarakMeter"],
  ["absen manual", "manualCard"], ["antre offline absen", "antreKirim"],
  ["SOS antre offline", "sosAntreKirim"], ["push uji", "pushUji"],
  ["kanal v4", "sos_v4"], ["kanal info v4", "info_v4"],
  ["foreground banner", "sos_v4"], ["perpustakaan", "libScreen"],
  ["Tanya Materi", "aiKirim"], ["materiteks chunk", "materiteks"],
  ["kuis badge", "badgeHitung"], ["kegiatan RSVP piket", "piketSaya"],
  ["aspirasi", "aspView"], ["piagam templat", "PG_TEMPLAT"],
  ["statistik laporan", "statView"], ["kas ledger", "function ledger"],
  ["pemilihan suara", "pemView"], ["izin", "izinForm"],
  ["agenda", "agdView"], ["anggota", "anggotaTab"],
  ["struktur", "strChart"], ["jejak audit", "jejak"],
  ["ekspor XLSX", "XLSX"], ["tanda tangan", "ttdView"],
  ["QR live", "liveQR"], ["toggle matahari bulan", "tema-pill"],
  ["nav pill", "bn-pill"], ["splash curtain", "sp-tirai"],
  ["back button native", "backButton"], ["streak flame", "apiStreakSvg"],
  ["dynamic pill", "dynpill"], ["nebula/aurora", "aurora"],
  ["reduced motion", "prefers-reduced-motion"], ["print piagam", "@media print"],
  ["ripple", "rpl"], ["liquid glass", "liquid"], ["glass", "glass"],
  ["widget sync JS", "SiagaWidget"], ["mode fokus", "puFokusBuka"],
  ["gesture", "puPasangGesture"], ["musiman", "puMusimUntuk"],
  ["profil hidup", "puProfilCard"], ["cari global", "puCariView"],
  ["versi 2.74.1", 'VERSI="2.74.1"'], ["cache 2.74.1", 'CACHE_APP="pmr-v2.74.1"']
];
penanda.forEach(([nama, teks]) => uji("penanda " + nama, () => ada(teks)));
uji("versi selaras semua tempat + changelog + atribusi", () => {
  sama(JSON.parse(readFileSync(join(root, "public/version.json"), "utf8")).v, "2.74.1");
  const gradle = readFileSync(join(root, "android/app/build.gradle"), "utf8");
  benar(gradle.includes('versionName "2.74.1"') && gradle.includes("versionCode 288"));
  benar(readFileSync(join(root, "public/firebase-messaging-sw.js"), "utf8")
    .includes('CACHE = "pmr-v2.74.1"'));
  const cl = readFileSync(join(root, "CHANGELOG.md"), "utf8");
  benar(cl.includes("## 2.74.1") && cl.includes("Partikel musiman"));
  const at = readFileSync(join(root, "ATRIBUSI.md"), "utf8");
  benar(at.includes("GPL-3.0") && at.includes("SmoothCam") && at.includes("Nebula Touch")
    && at.includes("tidak ada kode"));
  benar(!html.includes('VERSI="2.72.1"') && !html.includes("pmr-v2.72.1"));
});
uji("tanpa rules/worker baru di paket ini", () => {
  benar(!html.includes("pmr_pv_"), "koleksi baru?");
  ada("tanpa\n   koleksi/rules/Worker baru");
});

uji("pill tepat tengah ikon+label (regresi)", () => {
  ada("Paket 27: pill nav tepat tengah");
  ada("#bnav .bn-pill{top:8px;height:58px}");
  ada("#bnav .bn{justify-content:center;padding:0}");
  // nav 74px pusat 37; pill 8+58/2=37 tepat tengah
  sama(8 + 58 / 2, 74 / 2);
  benar(!html.includes("bn-arc") && !html.includes("bn-svg"));
});


/* --- 2.73.2: permission-denied tidak tampil mentah --- */
uji("banner mentah permission-denied hilang",()=>benar(!html.includes('Gagal memuat data ("+e.code')));
uji("koleksi inti terdaftar",()=>ada('new Set(["anggota","sesi","absensi"])'));
uji("opsional degrade diam + diagnostik",()=>{ada("D._gagal");ada("langganan ditolak:")});
uji("pesan inti ramah tanpa kode",()=>ada("Sebagian data inti belum bisa dimuat"));
uji("rules repo memuat materiteks+kuis+piagam",()=>{
  const r=readFileSync(join(root,"firestore.rules"),"utf8");
  ["materiteks","/kuis/","/piagam/","/aspirasi/","/pushtoken/"].forEach(x=>benar(r.includes(x),"rules hilang "+x));
  benar(r.includes("pemilik@contoh.com"),"placeholder rules");
});

/* --- 2.74.1: partikel musiman jatuh + latar musiman + toggle --- */
uji("natal aktif 25 Des dengan salju, di luar jendela mati", () => {
  const m = F.puMusimUntuk("2026-12-25", {});
  sama(m.id, "natal"); sama(m.partikel, "salju");
  sama(F.puMusimUntuk("2026-12-18", {}).id, "natal");
  sama(F.puMusimUntuk("2026-12-17", {}), null);
});
uji("tahun baru lintas tahun confetti", () => {
  sama(F.puMusimUntuk("2026-12-31", {}).partikel, "confetti");
  sama(F.puMusimUntuk("2027-01-01", {}).id, "tahunbaru");
  sama(F.puMusimUntuk("2027-01-03", {}), null);
});
uji("semua musim punya partikel terdaftar", () => {
  const tgl = ["2026-09-17","2026-05-08","2026-08-17","2026-11-10","2026-11-12"];
  tgl.forEach(t => { const m = F.puMusimUntuk(t, {});
    benar(m && F.puPartikelKonfig(m.partikel), t); });
  const r = F.puMusimUntuk("2027-02-20", {ramadhanAwal:"2027-02-18",ramadhanAkhir:"2027-03-20"});
  sama(r.partikel, "bintang");
  sama(F.puPartikelKonfig("tidak-ada"), null);
});
uji("toggle/hemat/gerak-kurang mematikan partikel", () => {
  const m = F.puMusimUntuk("2026-12-25", {});
  benar(F.puPartikelBoleh(m, {aktif:true,partikel:true}, false, false));
  benar(!F.puPartikelBoleh(m, {aktif:true,partikel:false}, false, false));
  benar(!F.puPartikelBoleh(m, {aktif:false,partikel:true}, false, false));
  benar(!F.puPartikelBoleh(m, {aktif:true,partikel:true}, true, false));
  benar(!F.puPartikelBoleh(m, {aktif:true,partikel:true}, false, true));
  benar(!F.puPartikelBoleh(null, {aktif:true,partikel:true}, false, false));
});
uji("toggle partikel tersimpan + pratinjau langsung", () => {
  ada('id="pu-musim-partikel"'); ada("pmr_musim_partikel");
  ada("Partikel jatuh musiman (salju, daun, bintang)");
});
uji("canvas aman: pointer none, bawah nav/SOS, print/reduced mati", () => {
  ada("#pu-partikel{position:fixed;inset:0;width:100%;height:100%;z-index:58;pointer-events:none;opacity:1}");
  ada("@media print{#pu-partikel{display:none!important}}");
  ada("puPartikelMulai();");
  sama((html.match(/id=\\"pu-partikel\\"/g) || []).length, 0);
  benar(html.split('c.id="pu-partikel"').length - 1 === 1, "canvas harus satu");
});
uji("latar musiman per musim termasuk natal", () => {
  ["natal","tahunbaru","ramadhan","hutpmi","hutri","pahlawan","hkn"].forEach(id =>
    ada('html[data-musim="' + id + '"]'));
  ada("document.documentElement.dataset.musim=m.id");
});
console.log(`\nHasil: ${lolos} lolos, ${gagal} gagal dari ${lolos + gagal} uji.`);
if (gagal) { console.log(gagalList.map(x => " - " + x).join("\n")); process.exit(1); }