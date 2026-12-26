#!/usr/bin/env node
/* Uji 2.79.1 banner musiman: tanggal Natal 25/26 Des, dismiss per hari,
   nilai tutup lama per-tahun tidak lagi menyembunyikan, toggle partikel
   tidak menyembunyikan banner, tampilkan lagi dari Profil.
   Mock fungsi murni dari monolit, tanpa produksi. */
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(join(root, "public/index.html"), "utf8");
let lolos = 0, gagal = 0; const gagalList = [];
const uji = (n, fn) => { try { fn(); lolos++; } catch (e) { gagal++; gagalList.push(n + ": " + e.message); } };
const benar = (v, m) => { if (!v) throw new Error(m || "tidak benar"); };
const ada = (t, m) => benar(html.includes(t), m || ("penanda hilang: " + t));

uji("check.py", () => execFileSync("python3", [join(root, "scripts/check.py")], { stdio: "pipe" }));

function potong(a, b) {
  const i = html.indexOf(a), j = html.indexOf(b, i + 1);
  benar(i >= 0 && j > i, "potongan hilang " + a);
  return html.slice(i, j);
}
/* Stub: localStorage + today yang bisa diganti per skenario */
const stub = `
const esc=s=>String(s==null?"":s).replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const puSulurSvg="<svg></svg>";
let HARI="2026-12-26"; const today=()=>HARI;
const store={}; const localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}};
`;
const sumber = stub
  + potong("function puMusimUntuk", "/* Timer fokus murni")
  + potong("function puMusimPengaturan", "/* Mesin partikel musiman")
  + potong("function puMusimBannerTutupHariIni", "function puMusimCard")
  + potong("function puMusimCard", "function puProfilSaya")
  + "\nreturn {puMusimUntuk,puMusimBanner,puMusimCard,store,setHari:h=>{HARI=h}};";
const F = new Function(sumber)();

uji("25 Des tema Natal aktif", () => benar(F.puMusimUntuk("2026-12-25", {}).id === "natal"));
uji("26 Des tema Natal masih aktif", () => benar(F.puMusimUntuk("2026-12-26", {}).id === "natal"));
uji("27 Des ganti Tahun Baru", () => benar(F.puMusimUntuk("2026-12-27", {}).id === "tahunbaru"));
uji("banner tampil 26 Des tanpa dismiss", () => { F.setHari("2026-12-26"); benar(F.puMusimBanner().includes("Natal")); });
uji("dismiss lama per-tahun tidak menyembunyikan lagi", () => {
  F.store.pmr_musim_tutup = "natal-2026"; F.setHari("2026-12-26");
  benar(F.puMusimBanner().includes("Natal"), "banner harus tampil lagi");
});
uji("tutup hari ini menyembunyikan hari itu saja", () => {
  F.store.pmr_musim_tutup = "natal-2026-12-26"; F.setHari("2026-12-26");
  benar(F.puMusimBanner() === "");
});
uji("besoknya banner tampil lagi", () => {
  F.store.pmr_musim_tutup = "natal-2026-12-25"; F.setHari("2026-12-26");
  benar(F.puMusimBanner().includes("Natal"));
});
uji("toggle partikel mati tidak menyembunyikan banner", () => {
  delete F.store.pmr_musim_tutup; F.store.pmr_musim_partikel = "0"; F.setHari("2026-12-26");
  benar(F.puMusimBanner().includes("Natal"));
});
uji("tema dimatikan menyembunyikan banner", () => {
  F.store.pmr_musim = "0"; benar(F.puMusimBanner() === ""); delete F.store.pmr_musim;
});
uji("kartu Profil ada tombol tampilkan lagi saat banner ditutup hari ini", () => {
  F.store.pmr_musim_tutup = "natal-2026-12-26"; F.setHari("2026-12-26");
  benar(F.puMusimCard().includes("pumusimtampil"));
  benar(F.puMusimCard().includes("tidak menyembunyikan banner"));
});
uji("handler tutup menyimpan per hari", () => ada('d.v+"-"+today()'));
uji("handler tampil lagi membersihkan dismiss", () => ada('pumusimtampil:()=>{try{localStorage.removeItem("pmr_musim_tutup")}'));
uji("simpan tema aktif membersihkan dismiss", () => ada('if(($("pu-musim-aktif")||{}).checked)localStorage.removeItem("pmr_musim_tutup")'));
uji("versi 2.79.1", () => ada('const VERSI="2.79.1"'));

console.log(`uji-2791: ${lolos} lolos, ${gagal} gagal`);
gagalList.forEach(g => console.log("GAGAL " + g));
process.exit(gagal ? 1 : 0);
