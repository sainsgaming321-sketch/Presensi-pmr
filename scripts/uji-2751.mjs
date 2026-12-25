#!/usr/bin/env node
/* Matriks audit menyeluruh 2.75.1 sebelum aplikasi disebarkan ke anggota.
   Memeriksa: sintaks, keselarasan versi, kode-vs-rules Firestore (koleksi +
   whitelist field), kontrak klien-Worker (id SOS, CORS, kanal), service
   worker, duplikasi menu/efek, dan fungsi murni yang rawan crash. */
import {readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {writeFileSync,mkdtempSync} from "node:fs";
import {tmpdir} from "node:os";
import {join,dirname} from "node:path";
import {fileURLToPath} from "node:url";
const root=join(dirname(fileURLToPath(import.meta.url)),"..");
const baca=p=>readFileSync(join(root,p),"utf8");
const html=baca("public/index.html"),rules=baca("firestore.rules"),
  sw=baca("public/firebase-messaging-sw.js"),sosW=baca("worker/pmr-sos.js"),
  aiW=baca("worker/pmr-ai.js"),gradle=baca("android/app/build.gradle"),
  mainAct=baca("android/app/src/main/java/id/sch/delta/siaga/MainActivity.java"),
  manifest=baca("android/app/src/main/AndroidManifest.xml"),
  changelog=baca("CHANGELOG.md");
let lolos=0,gagal=0;const list=[];
const uji=(n,f)=>{try{f();lolos++}catch(e){gagal++;list.push(n+": "+e.message)}};
const benar=(v,m)=>{if(!v)throw new Error(m||"tidak benar")};
const ada=(s,t)=>benar(s.includes(t),"penanda hilang: "+t);

/* --- sintaks semua skrip --- */
[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)]
  .filter(m=>!/src=/.test(m[1])&&m[2].trim())
  .forEach((m,i)=>uji("syntax inline "+i,()=>{
    const d=mkdtempSync(join(tmpdir(),"u2751-")),
      f=join(d,/type="module"/.test(m[1])?"b.mjs":"b.js");
    writeFileSync(f,m[2]);execFileSync(process.execPath,["--check",f],{stdio:"pipe"})}));
for(const f of ["worker/pmr-sos.js","worker/pmr-ai.js","public/firebase-messaging-sw.js"])
  uji("syntax "+f,()=>execFileSync(process.execPath,["--check",join(root,f)],{stdio:"pipe"}));
uji("check.py",()=>execFileSync("python3",[join(root,"scripts/check.py")],{stdio:"pipe"}));

/* --- versi selaras 2.75.1 di semua tempat --- */
uji("versi selaras",()=>{
  ada(html,'const VERSI="2.75.1"');ada(html,'CACHE_APP="pmr-v2.75.1"');
  benar(JSON.parse(baca("public/version.json")).v==="2.75.1","version.json");
  ada(sw,'const CACHE = "pmr-v2.75.1"');
  ada(gradle,'versionName "2.75.1"');ada(gradle,"versionCode 290");
  benar(changelog.startsWith("# Changelog\n\n## 2.75.1"),"changelog teratas bukan 2.75.1");
});

/* --- kontrak id SOS klien <-> Worker (bug kritis audit) --- */
uji("id SOS aplikasi diterima Worker",()=>{
  ada(html,'"sos-"+crypto.randomUUID()');
  const m=sosW.match(/if \(!(\/\^[^/]+\/)\.test\(id\) \|\| part < 0/);
  benar(m,"regex id SOS Worker tidak ditemukan");
  const re=eval(m[1]);
  benar(re.test("sos-123e4567-e89b-12d3-a456-426614174000"),"id sos-uuid ditolak Worker: "+m[1]);
  benar(re.test("sos-1735689600000-ab12cd34"),"id sos fallback ditolak Worker");
  benar(!re.test("../sos"),"id traversal lolos");
  benar(!re.test("sos/abc"),"id garis miring lolos");
});
uji("Worker SOS encode id di path Firestore",()=>{
  benar((sosW.match(/encodeURIComponent\(id\)/g)||[]).length>=2,"path sos belum encodeURIComponent");
});

/* --- notifikasi uji web: SW latar + foreground --- */
uji("SW menampilkan notifikasi uji saat tertutup",()=>{
  ada(sw,'d.type==="uji"');ada(sw,"Notifikasi uji PMR");
});
uji("web foreground onMessage terpasang",()=>{
  ada(html,"onMessage");ada(html,'d.type==="uji"');
});

/* --- fungsi murni anti-crash --- */
function ambilBaris(pola){
  const m=html.match(pola);benar(m,"tidak ketemu "+pola);return m[0];
}
uji("esc null/undefined jadi kosong, bukan teks undefined",()=>{
  const esc=eval(ambilBaris(/const esc=[^\n]+/).replace("const esc=","") .replace(/;$/,""));
  benar(esc(null)===""&&esc(undefined)==="","esc(null)="+JSON.stringify(esc(null)));
  benar(esc('<a href="x">')==="&lt;a href=&quot;x&quot;&gt;","esc rusak");
});
uji("rp tahan undefined/NaN",()=>{
  const rp=eval(ambilBaris(/const rp=[^\n]+/).replace("const rp=","").replace(/;$/,""));
  benar(rp(undefined)==="Rp0"&&rp(null)==="Rp0"&&rp(NaN)==="Rp0","rp(undefined)="+rp(undefined));
  benar(rp(2000)==="Rp2.000","rp(2000)="+rp(2000));
});
uji("paid/ledger/presensi kas tahan field kosong (tanpa NaN)",()=>{
  ada(html,"reduce((s,l)=>s+(+l.kas||0),0)");
  benar(!html.includes("by[l.tgl].s+=l.kas}"),"ledger masih +=l.kas mentah");
  benar(!html.includes("kh=TA.reduce((s,l)=>s+l.kas,0)"),"presensi kh masih mentah");
});
uji("CSV anti injeksi formula",()=>{
  const lapCsvSel=eval(ambilBaris(/const lapCsvSel=[^\n]+/).replace("const lapCsvSel=","").replace(/;$/,""));
  benar(lapCsvSel("=2+2")==="'=2+2","formula = lolos: "+lapCsvSel("=2+2"));
  benar(lapCsvSel("+cmd")==="'+cmd"&&lapCsvSel("-cmd")==="'-cmd"&&lapCsvSel("@cmd")==="'@cmd","formula +-@ lolos");
  benar(lapCsvSel("Budi")==="Budi"&&lapCsvSel('a"b')==='"a""b"',"csv normal rusak");
  benar(lapCsvSel(2000)==="2000"&&lapCsvSel(-5)==="-5","angka CSV ikut dikutip: "+lapCsvSel(-5));
});
uji("nama profil dibatasi 60 karakter",()=>{
  benar(/pnama"\)\.value[^\n]*\.slice\(0,60\)/.test(html),"simpanprof nama tanpa slice");
});

/* --- kode vs rules: koleksi --- */
uji("semua koleksi kode ada di rules",()=>{
  const kode=new Set([...html.matchAll(/\b(?:collection|doc)\(\s*db\s*,\s*"([A-Za-z0-9_]+)"/g)].map(m=>m[1]));
  const diRules=new Set([...rules.matchAll(/match\s+\/([A-Za-z0-9_]+)\//g)].map(m=>m[1]));
  const hilang=[...kode].filter(k=>!diRules.has(k));
  benar(!hilang.length,"koleksi tanpa rules: "+hilang.join(","));
  benar(kode.size>=30,"koleksi terdeteksi terlalu sedikit: "+kode.size);
});
/* whitelist field rules vs payload yang ditulis kode (hasil audit manual) */
const WHITELIST={
  materiteks:["urut","teks","kata"],
  pushtoken:["uid","token","role","ua","ts","platform"],
  sos:["uid","kode","nama","catatan","aktif","waktu","kejadian","lat","lng"],
  respon:["nama","kode","waktu"],
  pengumuman:["judul","isi","kategori","pin","tgl","waktu","oleh","uid"],
  agenda:["judul","tgl","jam","tempat","deskripsi","waktu","oleh"],
  kuis:["judul","materiId","materiJudul","soal","aktif","waktu","oleh"],
  kuishasil:["kuisId","uid","kode","nama","skor","benar","total","terbaik","waktu"],
  kegiatan:["judul","tgl","jam","tempat","deskripsi","waktu","oleh"],
  rsvp:["kegId","uid","kode","nama","status","waktu"],
  piket:["tgl","kode","nama","ket","waktu","oleh"],
  aspirasi:["isi","anonim","uid","kode","nama","status","balasan","balasOleh","waktu"],
  piagam:["kode","nama","judul","kegiatan","tgl","nomor","oleh","aktif","waktu","templat"],
  calon:["pid","nomor","ketua","wakil","visi","misi","foto","waktu"],
  pemilihan:["judul","status","waktu","oleh"],
  suara:["pid","calon","pemilih","uid","waktu"],
  izin:["tgl","kode","nama","uid","jenis","alasan","status","waktu"],
  ttd:["judul","ket","fileNama","hash","status","oleh","uid","waktu"],
  ttdverif:["judul","hash","oleh","jabatan","waktu"],
  jejak:["waktu","oleh","aksi","ket"],
  rahasia:["s"],
  tandatangan:["ttd","paraf"],
};
for(const [kol,field] of Object.entries(WHITELIST))
  uji("whitelist rules "+kol,()=>{
    const pola=new RegExp("hasOnly\\(\\["+field.map(f=>"'"+f+"'").join(",")+"\\]\\)");
    benar(pola.test(rules),"hasOnly "+kol+" berubah/tidak cocok payload kode");
  });
uji("absensi anggota whitelist tanpa ket/manual (pengurus bebas)",()=>{
  ada(rules,"hasOnly(['tgl','kode','nama','jam','kas','by','status','jarakMeter','akurasiMeter','dalamRadius','curiga'])");
  ada(rules,"allow create: if pengurus() || (");
});
uji("lokasi whitelist persis payload kode",()=>{
  ada(rules,"hasOnly(['lat','lng','radius','aktif'])");
  ada(html,'setDoc(doc(db,"pengaturan","lokasi")');
});
uji("chunk materi dalam batas rules",()=>{
  const chunk=+html.match(/const MAT_CHUNK=(\d+)/)[1];
  benar(chunk<=60000,"MAT_CHUNK > batas rules 60000");
  ada(rules,"request.resource.data.urut < 200");
  ada(html,"out.size>=4000");
});
uji("templat piagam kode = rules",()=>{
  ada(rules,"templat in ['sulur','biru','navy','pita']");
  for(const t of ["sulur","biru","navy","pita"]) ada(html,'"'+t+'"');
});
uji("seed 15 materi dalam batas rules materi",()=>{
  const i=html.indexOf("const MATERI_PELENGKAP=["),j=html.indexOf("];",i);
  const arr=eval(html.slice(i+"const MATERI_PELENGKAP=".length,j+1));
  benar(arr.length===15,"seed bukan 15");
  for(const m of arr) benar(m.judul.length>=1&&m.judul.length<=100&&m.isi.length<=200000,m.judul);
  benar(new Set(arr.map(m=>m.judul.toLowerCase())).size===15,"judul seed dobel");
});

/* --- Worker CORS + kanal --- */
uji("CORS localhost kedua Worker",()=>{
  ada(sosW,'"https://localhost"');ada(aiW,'ORIGIN_APLIKASI = "https://localhost"');
});
uji("kanal sos_v4/info_v4 selaras di semua tempat",()=>{
  for(const s of [sosW,mainAct,html]){ada(s,"sos_v4");ada(s,"info_v4")}
  ada(manifest,'android:value="sos_v4"');
  ada(mainAct,"setBypassDnd(true)");
  ada(mainAct,"deleteNotificationChannel");
});
uji("batas konteks AI klien = Worker",()=>{
  ada(aiW,"MAKS_KONTEKS = 3");ada(aiW,"MAKS_ISI_PER_MATERI = 4000");ada(aiW,"MAKS_ISI_TOTAL = 9000");
  ada(html,"let sisa=9000");ada(html,"Math.min(4000,sisa)");
});

/* --- menu/aksi tidak dobel, semua aksi punya handler --- */
uji("semua data-a punya handler",()=>{
  const baris=html.split("\n");
  const seg=baris.slice(4400,5300).join("\n");
  const aksi=new Set([...html.matchAll(/data-a=["']([A-Za-z0-9_-]+)["']/g)].map(m=>m[1]));
  const hilang=[...aksi].filter(a=>
    !new RegExp("(?:^|[\\s,{])(?:async\\s+)?"+a+"\\s*(?:\\(|:)","m").test(seg));
  benar(!hilang.length,"aksi tanpa handler: "+hilang.join(","));
  benar(aksi.size>=200,"aksi terdeteksi sedikit: "+aksi.size);
});
uji("tile beranda tidak dobel per peran",()=>{
  const i=html.indexOf("function homeTiles()"),seg=html.slice(i,i+2600);
  const kunci=[...seg.matchAll(/\["([a-z]+)","[a-z]+","[^"]+",0,"(?:nav|go)"/g)].map(m=>m[1]);
  benar(kunci.length>=20,"tile terdeteksi sedikit: "+kunci.length);
  /* pengurus 18 + anggota 11; dobel hanya boleh antar-peran, bukan dalam satu peran */
  const p=seg.indexOf(":["),peng=kunci.slice(0,18),ang=kunci.slice(18);
  benar(new Set(peng).size===peng.length,"tile pengurus dobel: "+peng.join(","));
  benar(new Set(ang).size===ang.length,"tile anggota dobel: "+ang.join(","));
});
uji("nav bawah satu pill, item unik",()=>{
  benar((html.match(/class=\\"bn-pill\\"|"bn-pill"/g)||[]).length>=1,"bn-pill hilang");
  benar(!html.includes("bn-arc")&&!html.includes("bn-dot"),"arc/dot lama muncul lagi");
  const i=html.indexOf("function bnavDraw()"),seg=html.slice(i,i+1400);
  const item=[...seg.matchAll(/it\("([a-z]+)"/g)].map(m=>m[1]);
  benar(item.length===9,"item bnav bukan 5+4: "+item.join(","));
});
uji("partikel di bawah nav/SOS dan tidak menangkap sentuhan",()=>{
  const m=html.match(/#pu-partikel\{[^}]*z-index:(\d+)[^}]*pointer-events:none/);
  benar(m,"css partikel berubah");
  benar(+m[1]<60,"z partikel >= nav 60: "+m[1]);
  ada(html,"#sosfab{");benar(/#sosfab\{[^}]*z-index:80/.test(html),"z sosfab bukan 80");
});
uji("listener resize partikel dibersihkan",()=>{
  ada(html,"removeEventListener(\"resize\",puPartikelState.ukuran)");
});
uji("id yang dirujuk JS ada di dokumen/template",()=>{
  const def=new Set([...html.matchAll(/id=["']([A-Za-z0-9_-]+)["']/g)].map(m=>m[1]));
  const ref=new Set([...html.matchAll(/getElementById\(["']([A-Za-z0-9_-]+)["']\)/g)].map(m=>m[1]));
  const hilang=[...ref].filter(x=>!def.has(x));
  benar(!hilang.length,"id dirujuk tapi tidak ada: "+hilang.join(","));
});

/* --- antrean offline jujur ke pengguna --- */
uji("antrean absensi ditolak server memberi pesan, bukan hilang diam",()=>{
  ada(html,"antrean absensi");
  benar(/permission-denied"\)gagal\+\+/.test(html),"antreKirim belum menghitung penolakan");
});
uji("antrean SOS kedaluwarsa >7 hari dibuang dengan pesan",()=>{
  ada(html,"7*24*3600*1000");
});

/* --- SW shell offline lengkap --- */
uji("SHELL offline memuat logo + vendor inti",()=>{
  for(const f of ["index.html","manifest.json","logo-siaga.svg","vendor/firebase-firestore.js","vendor/qrcode.min.js"])
    ada(sw,'"'+f+'"');
});
uji("placeholder pemilik di repo, bukan email asli",()=>{
  ada(rules,"pemilik@contoh.com");ada(sosW,"pemilik@contoh.com");
});

console.log(`UJI 2.75.1: ${lolos} lolos, ${gagal} gagal`);
list.forEach(x=>console.log("GAGAL",x));
process.exit(gagal?1:0);
