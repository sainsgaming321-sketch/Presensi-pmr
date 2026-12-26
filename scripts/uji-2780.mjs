import fs from 'fs';
const h=fs.readFileSync('public/index.html','utf8');
const rules=fs.readFileSync('firestore.rules','utf8');
let ok=0,gagal=0;const t=(n,c)=>{c?ok++:(gagal++,console.log('GAGAL',n))};
const seg=(a,b)=>h.slice(h.indexOf(a),h.indexOf(b,h.indexOf(a)));

/* --- Helper murni identitas & izin hapus --- */
globalThis.isBph=r=>['ketua','wakil','bendahara','sekretaris','utama'].includes(r);
globalThis.jabatanLabel=p=>p&&p.jabatan?p.jabatan:(p&&p.role==='ketua'?'Ketua':'Pengurus');
eval(seg('function hapusIdentitas','const statusAnggota')+
 ';globalThis.__h={hapusIdentitas,hapusBoleh,hapusTeksTerkait,hapusNorm};globalThis.hapusNorm=hapusNorm;globalThis.hapusTeksTerkait=hapusTeksTerkait');
const H=globalThis.__h;
const aRann={kode:'122633',nama:'Rann',uidPeng:'uid-rann',tanpaAkun:true};
const pRann={id:'uid-rann',nama:'Rann',email:'rann@contoh.com',role:'ketua',jabatan:'Ketua'};
const idn=H.hapusIdentitas(aRann,[pRann],null);
t('identitas Rann kode',idn.kode==='122633');
t('identitas Rann uid pengurus ikut',idn.uids.includes('uid-rann'));
t('identitas Rann pengurus terkait',idn.peng.length===1&&idn.jabatan[0]==='Ketua');
const aktorKetua={uid:'uid-rann',utama:true,ketua:true,owner:false};
t('ketua boleh hapus permanen dirinya',H.hapusBoleh(idn,aktorKetua,[pRann],['pemilik@contoh.com']).ok);
t('diri sendiri terdeteksi',H.hapusBoleh(idn,aktorKetua,[pRann],[]).diriSendiri===true);
t('BPH lain tidak boleh hapus ketua terakhir',!H.hapusBoleh(idn,{uid:'uid-lain',utama:true,ketua:false,owner:false},[pRann],[]).ok);
t('pengurus biasa tidak boleh hapus permanen',!H.hapusBoleh(idn,{uid:'uid-lain',utama:false,ketua:false,owner:false},[pRann],[]).ok);
const idnOwner=H.hapusIdentitas({kode:'1',nama:'Dev',uid:'uid-dev',email:'pemilik@contoh.com'},[],null);
t('pengembang tidak bisa dihapus',!H.hapusBoleh(idnOwner,{uid:'x',utama:true,ketua:true,owner:true},[],['pemilik@contoh.com']).ok);
const aNasya={kode:'122604',nama:'Nasya Ramadhani',uidPeng:'uid-nasya',tanpaAkun:true};
const pNasya={id:'uid-nasya',nama:'Nasya Ramadhani',email:'nasya@contoh.com',role:'wakil',jabatan:'Wakil Ketua'};
const idnNasya=H.hapusIdentitas(aNasya,[pNasya],null);
t('identitas kartu lama Nasya',idnNasya.kode==='122604'&&idnNasya.uids.includes('uid-nasya'));
t('teks jejak menyebut kode',H.hapusTeksTerkait('Rann (122633) dicopot',idn));
t('teks jejak menyebut nama',H.hapusTeksTerkait('Nasya Ramadhani dipasang',idnNasya));
t('teks orang lain tidak terkait',!H.hapusTeksTerkait('Aulia Putri Cahyani dipasang',idnNasya));
t('kode mirip tidak salah cocok',!H.hapusTeksTerkait('kode 1122633 lain',idn));

/* --- Mock Firestore untuk pengumpulan referensi --- */
const docs=[];
const tambah=(path,data)=>docs.push({id:path.split('/').pop(),path,data,ref:{path,id:path.split('/').pop()}});
tambah('anggota/122633',{kode:'122633',nama:'Rann',uidPeng:'uid-rann'});
tambah('pengurus/uid-rann',{nama:'Rann',role:'ketua'});
tambah('kontak/122633',{wa:'0812'});tambah('rahasia/122633',{s:'x'});
tambah('profil/122633',{});tambah('profil/uid-rann',{});
tambah('aksesperpus/uid-rann',{});tambah('tandatangan/uid-rann',{});
tambah('absensi/2026-12-26_122633',{kode:'122633',nama:'Rann'});
tambah('absensi/2026-12-26_122604',{kode:'122604',nama:'Nasya Ramadhani'});
tambah('izin/2026-12-26_122633',{kode:'122633',uid:'uid-rann'});
tambah('kuishasil/k1_uid-rann',{kode:'122633',uid:'uid-rann'});
tambah('rsvp/g1_uid-rann',{kode:'122633',uid:'uid-rann'});
tambah('piket/p1',{kode:'122633',nama:'Rann'});
tambah('piagam/pg1',{kode:'122633',nama:'Rann',oleh:'Ketua'});
tambah('piagam/pg2',{kode:'122604',nama:'Nasya Ramadhani',oleh:'Rann'});
tambah('aspirasi/as1',{uid:'uid-rann',kode:'122633'});
tambah('aspirasi/as2',{uid:'uid-nasya',kode:'122604',balasOleh:'Rann'});
tambah('sos/s1',{kode:'122633',uid:'uid-rann',nama:'Rann'});
tambah('sos/s2/respon/uid-rann',{kode:'122633',nama:'Rann'});
tambah('sos/s1/respon/uid-nasya',{kode:'122604',nama:'Nasya Ramadhani'});
tambah('suara/pem_122633',{pemilih:'122633',uid:'uid-rann',calon:'c1'});
tambah('calon/c9',{ketua:'Rann',wakil:'Nasya Ramadhani'});
tambah('suara/pem_122604',{pemilih:'122604',uid:'uid-nasya',calon:'c9'});
tambah('struktur/st1',{nama:'Rann',jabatan:'Ketua'});
tambah('struktur/st2',{nama:'Nasya Ramadhani',induk:'st1'});
tambah('pendaftar/pdf1',{nama:'Rann',kode:'122633'});
tambah('aktivasi/uid-rann',{nama:'Rann'});
tambah('permintaan/pin_122633',{jenis:'pin',kode:'122633'});
tambah('pushtoken/uid-rann_abc',{uid:'uid-rann',token:'x'});
tambah('ttd/t1',{uid:'uid-rann',judul:'Dok'});tambah('ttdfile/t1',{});tambah('ttdfile/t1_ttd',{});
tambah('ttdverif/v1',{oleh:'Rann'});
tambah('jejak/j1',{oleh:'rann@contoh.com',ket:'apa pun'});
tambah('jejak/j2',{oleh:'lain@contoh.com',ket:'Rann (122633) dicopot'});
tambah('jejak/j3',{oleh:'lain@contoh.com',ket:'Nasya Ramadhani dipasang'});
tambah('transaksi/tx1',{ket:'Kas Rann 122633'});
tambah('transaksi/tx2',{ket:'Kas Nasya Ramadhani'});
tambah('agenda/ag1',{judul:'Latihan',oleh:'Rann'});
tambah('pengumuman/pn1',{judul:'Info',oleh:'Rann',uid:'uid-rann'});
tambah('materi/m1',{judul:'Materi',oleh:'rann@contoh.com'});
globalThis.db={};
globalThis.doc=(db,...parts)=>{const path=parts.join('/');return{path,id:parts[parts.length-1]}};
globalThis.collection=(db,c)=>({col:c});
globalThis.collectionGroup=(db,c)=>({group:c});
globalThis.where=(f,op,v)=>({f,v});
globalThis.query=(base,w)=>({base,w});
globalThis.serverTimestamp=()=>'SERVER_TIME';
globalThis.getDocs=async q=>{
 let hasil=docs;
 if(q&&q.col)hasil=docs.filter(d=>d.path.startsWith(q.col+'/')&&d.path.split('/').length===q.col.split('/').length+1);
 else if(q&&q.base&&q.base.group)hasil=docs.filter(d=>d.path.includes('/'+q.base.group+'/'));
 else if(q&&q.base&&q.base.col)hasil=docs.filter(d=>d.path.startsWith(q.base.col+'/')&&d.path.split('/').length===2);
 if(q&&q.w)hasil=hasil.filter(d=>d.data[q.w.f]===q.w.v);
 return{docs:hasil.map(d=>({id:d.id,ref:d.ref,data:()=>d.data}))};
};
let batchUkuran=[];
globalThis.writeBatch=()=>{let n=0;return{delete(){n++},update(){n++},async commit(){batchUkuran.push(n)}}};
eval(seg('async function hapusKumpul','const A={')+
 ';globalThis.__k={hapusKumpul,hapusJalankan}');
const K=globalThis.__k;
const hasil=await K.hapusKumpul(idn);
const paths=hasil.hapus.map(r=>r.path);
for(const p of['anggota/122633','pengurus/uid-rann','kontak/122633','rahasia/122633',
 'profil/122633','profil/uid-rann','aksesperpus/uid-rann','tandatangan/uid-rann',
 'absensi/2026-12-26_122633','izin/2026-12-26_122633','kuishasil/k1_uid-rann',
 'rsvp/g1_uid-rann','piket/p1','piagam/pg1','aspirasi/as1','sos/s1',
 'sos/s2/respon/uid-rann','sos/s1/respon/uid-nasya','suara/pem_122633','calon/c9',
 'suara/pem_122604','struktur/st1','pendaftar/pdf1','aktivasi/uid-rann',
 'permintaan/pin_122633','pushtoken/uid-rann_abc','ttd/t1','ttdfile/t1','ttdfile/t1_ttd',
 'ttdverif/v1','jejak/j1','jejak/j2','transaksi/tx1','pengumuman/pn1'])
 t('hapus '+p,paths.includes(p));
for(const p of['absensi/2026-12-26_122604','piagam/pg2','aspirasi/as2','jejak/j3','transaksi/tx2','struktur/st2'])
 t('data orang lain utuh '+p,!paths.includes(p));
const ubahPaths=hasil.ubah.map(x=>x.ref.path);
for(const p of['struktur/st2','piagam/pg2','aspirasi/as2','agenda/ag1','materi/m1'])
 t('nama penulis dikosongkan '+p,ubahPaths.includes(p));
t('anggota/pengurus dihapus terakhir',
 paths.indexOf('anggota/122633')>paths.indexOf('absensi/2026-12-26_122633')&&
 paths.indexOf('pengurus/uid-rann')>paths.indexOf('jejak/j1'));
const jalan=await K.hapusJalankan(idn);
t('hapusJalankan total konsisten',jalan.total===hasil.hapus.length+hasil.ubah.length&&jalan.selesai===jalan.total);
t('batch tidak melebihi 450',batchUkuran.every(n=>n<=450));

/* --- Penanda kode & rules --- */
for(const m of['Hapus permanen','Ya, hapus permanen','hapuspermanen','hapuspermanenp',
 'collectionGroup(db,"respon")','Akun ini sudah dihapus atau PIN-nya sudah diganti',
 'Jangan buat kartu','tidak akan dibuat ulang otomatis'])
 t('penanda '+m,h.includes(m));
t('sinkPeng tidak membuat anggota otomatis',!seg('async function sinkPeng','async function ambilRahasia').includes('tx.set(r,{kode,nama,tanpaAkun:true'));
t('hapus lama satu dokumen sudah hilang',!h.includes('Anggota dihapus dari daftar.'));
for(const m of['match /{path=**}/respon/{rid}','allow delete: if utama();',
 'Hapus permanen satu orang (2.78.0)','pemilik@contoh.com'])
 t('rules '+m,rules.includes(m));
t('rules jejak bisa dihapus utama',/match \/jejak\/\{id\}[\s\S]*allow delete: if utama\(\);/.test(rules));
t('rules pushtoken dibaca utama',rules.includes('allow read: if utama() || (login() && resource.data.uid == request.auth.uid);'));
t('versi index',h.includes('const VERSI="2.78.0"'));
t('versi json',fs.readFileSync('public/version.json','utf8').includes('2.78.0'));
t('versi sw',fs.readFileSync('public/firebase-messaging-sw.js','utf8').includes('pmr-v2.78.0'));
t('versi cache app',h.includes('CACHE_APP="pmr-v2.78.0"'));
const gradle=fs.readFileSync('android/app/build.gradle','utf8');
t('versi android',gradle.includes('versionCode 295')&&gradle.includes('versionName "2.78.0"'));
console.log(ok+' lolos, '+gagal+' gagal');process.exit(gagal?1:0);
