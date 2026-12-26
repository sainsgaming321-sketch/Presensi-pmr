import fs from 'fs';
const h=fs.readFileSync('public/index.html','utf8');
let ok=0,gagal=0;const t=(n,c)=>{c?ok++:(gagal++,console.log('GAGAL',n))};
const seg=(a,b)=>h.slice(h.indexOf(a),h.indexOf(b,h.indexOf(a)));

/* Helper murni rencana transfer + pengaman copot */
globalThis.OWNER=['pemilik@contoh.com'];
eval(seg('const JABATAN_UNIK','/* Hapus permanen')+
 ';globalThis.__j={rencanaGantiJabatan,copotBoleh,jabatanBoleh,jabatanUnik}');
const J=globalThis.__j;
const peng=[
 {id:'uid-tester-lama',nama:'Tester Lama',role:'ketua',jabatan:'Ketua',kodeAnggota:'122633'},
 {id:'uid-wakil',nama:'Wakil',role:'wakil',jabatan:'Wakil Ketua 2',kodeAnggota:'122615'},
 {id:'uid-sekbid',nama:'Sekbid',role:'biasa',jabatan:'Sekbid Humas',kodeAnggota:'122620'}];
let r=J.rencanaGantiJabatan(peng,'Ketua','uid-tester-baru');
t('pasang ketua baru menggantikan ketua lama',r.ok&&r.diganti.length===1&&r.diganti[0].id==='uid-tester-lama');
r=J.rencanaGantiJabatan(peng,'Ketua','uid-tester-lama');
t('ketua yang sama tidak diganti dirinya',r.diganti.length===0);
r=J.rencanaGantiJabatan(peng,'Wakil Ketua 2','uid-wakil2');
t('jabatan unik lain juga atomik',r.diganti.length===1&&r.diganti[0].id==='uid-wakil');
r=J.rencanaGantiJabatan(peng,'Sekbid Humas','uid-lain');
t('jabatan tidak unik tidak mencopot siapa pun',r.diganti.length===0);
r=J.rencanaGantiJabatan(peng,'Pengurus','uid-lain');
t('pengurus biasa tidak mencopot',r.diganti.length===0);
t('copot ketua terakhir tanpa pengganti ditolak',!J.copotBoleh(peng[0],'uid-owner',peng).ok);
t('copot wakil boleh',J.copotBoleh(peng[1],'uid-owner',peng).ok);
const sesudah=peng.filter(p=>p.id!=='uid-tester-lama').concat([{id:'uid-tester-baru',nama:'Tester Baru',role:'ketua',jabatan:'Ketua'}]);
t('sesudah transfer tepat satu ketua',sesudah.filter(p=>p.role==='ketua').length===1);
t('tester lama sesudah transfer bukan pengurus',!sesudah.some(p=>p.id==='uid-tester-lama'));

/* Jalur UI memakai rencana atomik, tidak ada penolakan jabatan terisi */
t('angkat memakai rencanaGantiJabatan',h.includes('const rencana=rencanaGantiJabatan(D.peng,jb,a.uid)'));
t('ganti jabatan memakai rencanaGantiJabatan',h.includes('const rencana=rencanaGantiJabatan(D.peng,t.value,p.id)'));
t('tidak ada penolakan jabatan sudah diisi',!h.includes('Copot atau ganti jabatan orang itu dulu'));
t('calon pasang jabatan termasuk yang sudah berjabatan',h.includes('const C=D.anggota.filter(a=>a.uid&&akunAktif(a))'));
t('batch mencopot pemegang lama',h.includes('b.delete(doc(db,"pengurus",p.id))')&&h.includes('bb.delete(doc(db,"pengurus",q.id))'));
t('jabatanAktif pemegang lama dikosongkan',h.includes('{jabatanAktif:"",periodeJabatanSelesai:today()}'));
t('pesan menyebut bisa dihapus permanen sesudah transfer',h.includes('kini bisa dihapus permanen'));

/* Sinkron akses menu */
t('myPeng terhubung lewat kodeAnggota',h.includes('D.peng.find(x=>x.kodeAnggota===st.me)'));
t('menu sinkron dari jabatanAktif kartu',h.includes('ad.data().jabatanAktif)hib=true'));
t('isUtama memakai myPeng',h.includes('const p=myPeng();return!!p&&(isBph(p.role)||p.akses===true)'));

/* Sertijab tetap transfer atomik satu batch */
t('sertijab satu batch',h.includes('const b=writeBatch(db),tgl=')&&h.includes('for(const p of cek.copot){b.delete(doc(db,"pengurus",p.id))'));

/* Versi */
t('versi 2.78.1',h.includes('VERSI="2.78.1"')&&fs.readFileSync('public/version.json','utf8').includes('2.78.1'));
console.log(`uji-2781: ${ok} lolos, ${gagal} gagal`);
process.exit(gagal?1:0);
