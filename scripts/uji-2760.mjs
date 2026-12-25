import fs from 'fs';const h=fs.readFileSync('public/index.html','utf8');let ok=0,gagal=0;
const t=(n,c)=>{c?ok++:(gagal++,console.log('GAGAL',n))};
for(const m of ['Pasang jabatan','Copot jabatan','data-jbt','JABATAN','Sekbid Kesehatan & UKS','pasang_jabatan','ganti_jabatan','copot_jabatan','Ketua terakhir tidak bisa dicopot','Anda tidak bisa mengubah jabatan sendiri','riwayat absensi, dan kasnya tetap','2.76.0'])t(m,h.includes(m));
// pure logic extract
const BPH={ketua:"Ketua",wakil:"Wakil Ketua",bendahara:"Bendahara",sekretaris:"Sekretaris",utama:"BPH"};
const isBph=r=>Object.prototype.hasOwnProperty.call(BPH,r);
const JABR={ketua:"ketua","wakil ketua":"wakil",bendahara:"bendahara",sekretaris:"sekretaris"};
const jabRole=j=>{const k=String(j||"").trim().toLowerCase();return Object.prototype.hasOwnProperty.call(JABR,k)?JABR[k]:"biasa"};
t('ketua BPH',jabRole('Ketua')==='ketua');t('wakil',jabRole('Wakil Ketua')==='wakil');
t('sekbid biasa',jabRole('Sekbid Humas & Publikasi')==='biasa');t('pengurus biasa',jabRole('Pengurus')==='biasa');
// regression markers
for(const m of ['sos_v4','jarakMeter','materiteks','templat','pushUji','bn-pill','Partikel jatuh musiman','Lengkapi materi perpustakaan'])t('regresi '+m,h.includes(m));
t('satu pill',!h.includes('bn-arc'));
console.log(ok+' lolos, '+gagal+' gagal');process.exit(gagal?1:0)
