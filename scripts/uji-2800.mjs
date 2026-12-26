#!/usr/bin/env node
/* Uji 2.80.0 performa adaptif: FPS putus, blur turun halus tapi effect
   tetap ada, faktor partikel, hemat baterai menang, penanda effect utuh. */
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(join(root, "public/index.html"), "utf8");
let lolos = 0, gagal = 0; const gagalList = [];
const uji = (n, fn) => { try { fn(); lolos++; } catch (e) { gagal++; gagalList.push(n + ": " + e.message); } };
const benar = (v, m) => { if (!v) throw new Error(m || "tidak benar"); };
const ada = t => benar(html.includes(t), "penanda hilang: " + t);

uji("check.py", () => execFileSync("python3", [join(root, "scripts/check.py")], { stdio: "pipe" }));
uji("versi 2.80.0", () => ada('VERSI="2.80.0"'));

function potong(a, b) {
  const i = html.indexOf(a), j = html.indexOf(b, i + 1);
  benar(i >= 0 && j > i, "potongan hilang " + a);
  return html.slice(i, j);
}
const sumber = potong("function pvPerfPutus", "/* Hemat baterai:")
  + "\nreturn {pvPerfPutus,pvPerfFaktor,pvKacaVars};";
const F = new Function(sumber)();

uji("lag FPS rendah naik level", () => benar(F.pvPerfPutus(30, 0) === 1 && F.pvPerfPutus(30, 1) === 2));
uji("level maksimum 2", () => benar(F.pvPerfPutus(10, 2) === 2));
uji("mulus FPS tinggi turun level", () => benar(F.pvPerfPutus(60, 2) === 1 && F.pvPerfPutus(60, 1) === 0));
uji("FPS sedang hysteresis tetap", () => benar(F.pvPerfPutus(45, 1) === 1));
uji("FPS tidak valid tetap", () => benar(F.pvPerfPutus(0, 1) === 1 && F.pvPerfPutus(NaN, 0) === 0));
uji("faktor partikel turun halus", () => benar(F.pvPerfFaktor(0) === 1 && F.pvPerfFaktor(1) === 0.65 && F.pvPerfFaktor(2) === 0.4));
uji("blur level penuh utuh", () => benar(F.pvKacaVars(45, false, false, 0).blur === 13.2));
uji("blur turun tapi kaca tetap ada", () => {
  const a = F.pvKacaVars(45, false, false, 1), b = F.pvKacaVars(45, false, false, 2);
  benar(a.blur < 13.2 && b.blur >= 5 && b.blur < a.blur && b.spec > 0);
});
uji("hemat baterai tetap menang", () => benar(F.pvKacaVars(100, true, false, 0).blur <= 6));
uji("containment kartu", () => ada(".card,.glass-card,.hglass{contain:layout style}"));
uji("will-change terbatas", () => ada("#bnav .bn-pill,#pv-island,#splash .sp-logo{will-change:transform,opacity}"));
uji("animasi berhenti saat sembunyi", () => ada("html.perf-sembunyi"));
uji("partikel berhenti hidden", () => ada("document.hidden"));
uji("effect curtain liquid tetap", () => benar(/curtain/i.test(html) && /liquid/i.test(html)));
uji("effect nebula tetap", () => benar(/nebula/i.test(html)));
uji("effect pill island toggle flame ripple tetap", () =>
  benar(html.includes("bn-pill") && html.includes("pv-island") && /flame|api/i.test(html) && /ripple/i.test(html)));
uji("partikel musiman tetap", () => ada("pu-partikel"));
uji("rules tidak disentuh penanda", () => benar(!html.includes("firestore.rules")));

console.log(`uji-2800: ${lolos} lolos, ${gagal} gagal`);
if (gagalList.length) { console.log(gagalList.join("\n")); process.exit(1); }
