#!/usr/bin/env node
import {readFileSync} from "node:fs";import{execFileSync}from"node:child_process";import{writeFileSync,mkdtempSync}from"node:fs";import{tmpdir}from"node:os";import{join,dirname}from"node:path";import{fileURLToPath}from"node:url";
const root=join(dirname(fileURLToPath(import.meta.url)),".."),html=readFileSync(join(root,"public/index.html"),"utf8");
let lolos=0,gagal=0;const list=[];
const uji=(n,f)=>{try{f();lolos++}catch(e){gagal++;list.push(n+": "+e.message)}};
const benar=(v,m)=>{if(!v)throw new Error(m||"tidak benar")};
const ada=t=>benar(html.includes(t),"penanda hilang "+t);
[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].filter(m=>!/src=/.test(m[1])&&m[2].trim()).forEach((m,i)=>uji("syntax "+i,()=>{const d=mkdtempSync(join(tmpdir(),"u-")),f=join(d,/type="module"/.test(m[1])?"b.mjs":"b.js");writeFileSync(f,m[2]);execFileSync(process.execPath,["--check",f],{stdio:"pipe"})}));
uji("check.py",()=>execFileSync("python3",[join(root,"scripts/check.py")],{stdio:"pipe"}));
function potong(a,b){const x=html.indexOf(a),y=html.indexOf(b,x+1);benar(x>=0&&y>x,"potong "+a);return html.slice(x,y)}
const src="const matAdaTeks=m=>!!(m&&String(m.isi||'').trim());\n"
 +potong("const MATERI_PELENGKAP=","/* Tanya Materi (AI):")
 +potong("const AI_STOP=","const AI_CONTOH=")
 +"return {MATERI_PELENGKAP,matPelengkapBelumAda,aiPilihMateri,aiKata};";
const F=new Function(src)();
uji("paket 15 materi isi lengkap",()=>{benar(F.MATERI_PELENGKAP.length===15);for(const m of F.MATERI_PELENGKAP){benar(m.judul.length<=100&&m.kategori.length<=40&&m.deskripsi.length<=200,m.judul);benar(m.isi.length>700,m.judul+" isi pendek")}});
uji("video resmi 4 tautan",()=>{const v=F.MATERI_PELENGKAP.filter(m=>m.url);benar(v.length===4);benar(v.every(m=>m.url.startsWith("https://www.youtube.com/watch?v=")))});
uji("seed dedupe judul",()=>{benar(F.matPelengkapBelumAda([]).length===15);benar(F.matPelengkapBelumAda([{judul:F.MATERI_PELENGKAP[0].judul}]).length===14);benar(F.matPelengkapBelumAda(F.MATERI_PELENGKAP).length===0)});
const tanya=[
 ["Bagaimana cara menangani anggota yang pingsan?","Pingsan"],
 ["Apa isi Tri Bakti PMR?","Tri Bakti"],
 ["Bagaimana cara membalut luka berdarah?","Membalut"],
 ["Kapan RJP CPR dilakukan dan bagaimana memakai AED?","RJP"],
 ["Teman tersedak tidak bisa bicara bagaimana?","Tersedak"],
 ["Apa syarat donor darah di PMI?","Donor Darah"],
 ["Bagaimana mencegah demam berdarah 3M Plus?","Demam Berdarah"],
 ["Apa yang dilakukan saat gempa di sekolah?","Kesiapsiagaan"],
 ["Bagaimana membidai patah tulang?","Pembidaian"],
 ["Luka bakar boleh dioles pasta gigi?","Luka Bakar"],
 ["Mimisan harus mendongak atau menunduk?","Mimisan"],
 ["Apa tujuh prinsip dasar Palang Merah?","Prinsip"],
 ["Bagaimana evakuasi korban dengan tandu?","Tandu"],
 ["Apa peran pendidik remaja sebaya?","Remaja"],
 ["Bagaimana merawat keluarga sakit di rumah?","Perawatan Keluarga"]];
for(const[q,j]of tanya)uji("retrieval: "+q,()=>{const k=F.aiPilihMateri(q,F.MATERI_PELENGKAP,{});benar(k.length&&k[0].judul.includes(j),JSON.stringify(k.map(x=>x.judul)))});
uji("seed satu klik pengurus saja",()=>{ada('data-a="seedmat"');ada('st.role!=="pengurus"');ada("writeBatch(db)");ada("akses perpustakaan tidak diubah")});
uji("akses tetap",()=>{ada("const bisaPerpus=()=>st.role===\"pengurus\"||P.buka||G.ada")});
uji("versi 2.75.0",()=>{ada('const VERSI="2.75.0"');benar(readFileSync(join(root,"public/version.json"),"utf8").includes("2.75.0"))});
for(const t of ["jarakMeter","pmr-sos-antre","materiteks","sos_v4","bn-pill","puPartikel","templat","kuis","aspirasi","piagam"])uji("regresi "+t,()=>ada(t));
console.log(`UJI 2.75.0: ${lolos} lolos, ${gagal} gagal`);list.forEach(x=>console.log("GAGAL",x));process.exit(gagal?1:0);
