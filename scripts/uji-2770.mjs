import fs from 'fs';
const h=fs.readFileSync('public/index.html','utf8'),r=fs.readFileSync('firestore.rules','utf8');
let ok=0,gagal=0;const t=(n,c)=>{c?ok++:(gagal++,console.log('GAGAL',n))};
// extract pure helpers + dependencies
const BPH={ketua:"Ketua",wakil:"Wakil Ketua",bendahara:"Bendahara",sekretaris:"Sekretaris",utama:"BPH"};
const isBph=x=>Object.prototype.hasOwnProperty.call(BPH,x);
const akunAng=p=>/^agt\d+(?:v\d+)?@anggota-pmr\.com$/.test(String(p&&p.email||""));
const JABATAN=["Ketua","Wakil Ketua 1","Wakil Ketua 2","Sekretaris 1","Sekretaris 2","Bendahara 1","Bendahara 2","Ketua Sekbid Humas","Sekbid Humas","Ketua Sekbid Kesehatan","Sekbid Kesehatan","Ketua Sekbid Kebersihan","Sekbid Kebersihan","Ketua Sekbid Kedisiplinan","Sekbid Kedisiplinan","Pengurus"];
const jabatanUnik=j=>["Ketua","Wakil Ketua 1","Wakil Ketua 2","Sekretaris 1","Sekretaris 2","Bendahara 1","Bendahara 2","Ketua Sekbid Humas","Ketua Sekbid Kesehatan","Ketua Sekbid Kebersihan","Ketua Sekbid Kedisiplinan"].includes(j);
const start=h.indexOf('const statusAnggota='),end=h.indexOf('const JABR=',start);
eval(h.slice(start,end)+';globalThis.__uji={statusAnggota,akunAktif,kelas12,tingkatKelas,angkatanDariKelas,angkatanOk,legacyPengurus,sertijabRencana}');
const {statusAnggota,akunAktif,kelas12,tingkatKelas,angkatanDariKelas,angkatanOk,legacyPengurus,sertijabRencana}=globalThis.__uji;
const A=[
 {kode:'1',nama:'Ketua Lama',uid:'u1',kelas:'12.1',statusAnggota:'aktif'},
 {kode:'2',nama:'Ketua Baru',uid:'u2',kelas:'11.1',statusAnggota:'aktif'},
 {kode:'3',nama:'Sekbid',uid:'u3',kelas:'XI 2',statusAnggota:'aktif'},
 {kode:'4',nama:'Alumni',uid:'u4',kelas:'XII 1',statusAnggota:'alumni'},
 {kode:'5',nama:'Tanpa Akun',tanpaAkun:true,kelas:'10.1'}];
const P=[{id:'u1',nama:'Ketua Lama',email:'agt1@anggota-pmr.com',role:'ketua',jabatan:'Ketua'},
 {id:'legacy',nama:'Bendahara Lama',email:'lama@example.com',role:'bendahara',jabatan:'Bendahara'}];
t('status default aktif',statusAnggota({})==='aktif');
t('alumni tidak aktif',!akunAktif(A[3]));
t('kelas 12 angka',kelas12(A[0])&&kelas12(A[3])&&!kelas12(A[1]));
t('tingkat kelas angka/romawi',tingkatKelas('10.1')===10&&tingkatKelas('XI RPL 1')===11&&tingkatKelas('XII-2')===12&&tingkatKelas('X')===10);
t('angkatan kelas10 Desember',angkatanDariKelas('10.1',new Date(2026,11,26))==='2026');
t('angkatan kelas10 semester genap',angkatanDariKelas('X RPL 1',new Date(2027,0,15))==='2026');
t('angkatan kelas11/12',angkatanDariKelas('11.1',new Date(2026,11,26))==='2025'&&angkatanDariKelas('XII 1',new Date(2027,5,30))==='2024');
t('angkatan awal tahun ajaran',angkatanDariKelas('10.1',new Date(2027,6,1))==='2027');
t('angkatan invalid',angkatanDariKelas('kelas bebas',new Date(2026,11,26))===''&&!angkatanOk('26')&&angkatanOk('2026'));
t('legacy email',legacyPengurus(P[1],['owner@example.com']));
t('PIN bukan legacy',!legacyPengurus(P[0],[]));
let plan=sertijabRencana(A,P,{'2':'Ketua','3':'Sekbid Humas'},['1'],'u1','agt1@anggota-pmr.com',[],true);
t('sertijab valid',plan.ok&&plan.ringkas.ketua==='Ketua Baru');
t('alumni dicatat',plan.ok&&plan.alumni.length===1&&plan.alumni[0].kode==='1');
t('pengurus lama dicopot',plan.ok&&plan.copot.some(p=>p.id==='legacy'));
t('executor alumni tidak dipertahankan',plan.ok&&plan.pertahankan===false);
t('executor dipertahankan bila tidak alumni',sertijabRencana(A,P,{'2':'Ketua'},[],'u1','x',[],true).pertahankan===true);
t('tanpa ketua ditolak',!sertijabRencana(A,P,{'3':'Pengurus'},[],'u1','x',[],true).ok);
t('dua ketua ditolak',!sertijabRencana(A,P,{'2':'Ketua','3':'Ketua'},[],'u1','x',[],true).ok);
t('alumni dipasang ditolak',!sertijabRencana(A,P,{'4':'Ketua'},[],'u1','x',[],true).ok);
t('tanpa PIN dipasang ditolak',!sertijabRencana(A,P,{'5':'Ketua'},[],'u1','x',[],true).ok);
t('alumni sekaligus pengurus ditolak',!sertijabRencana(A,P,{'2':'Ketua'},['2'],'u1','x',[],true).ok);
t('ketua lama alumni dengan ketua baru boleh',sertijabRencana(A,P,{'2':'Ketua'},['1'],'u1','x',[],true).ok);
t('diri tercopot sesudah ketua baru boleh',sertijabRencana(A,P,{'2':'Ketua'},[],'u1','x',[],false).ok);
t('owner boleh menjalankan',sertijabRencana(A,P,{'2':'Ketua'},['1'],'owner','owner@example.com',['owner@example.com'],false).ok);
for(const m of ['Masuk dengan nama dan PIN','Masuk pengembang/akun lama','Kembali ke login nama + PIN','Satukan akun kepengurusan lama','Sertijab / pergantian periode','QR berganti otomatis dan bukan alat login','statusAnggota','periodeMulai','migrasi_akun','sertijab','2.77.1'])t('marker '+m,h.includes(m));
t('tidak ada tambah pengurus email',!h.includes('<h2>Tambah pengurus</h2>'));
t('login alumni disaring',h.includes('x.uid&&akunAktif(x)&&!x.tanpaAkun'));
t('scan alumni ditolak',h.includes('QR-nya tidak bisa dipakai absen lagi'));
t('reset PIN migrasi jabatan',h.includes('Jabatannya tetap'));
for(const m of ['statusAnggota','periodeMulai','statusJabatan','anggotaOk()','pengurusOk()',"'kelas','angkatan'","angkatan.matches('^[0-9]{4}$')"])t('rules '+m,r.includes(m));
t('rules placeholder',r.includes('pemilik@contoh.com'));
for(const m of ['sos_v4','jarakMeter','materiteks','templat','pushUji','bn-pill','Partikel jatuh musiman','Lengkapi materi perpustakaan','Pasang jabatan','Copot jabatan'])t('regresi '+m,h.includes(m));
for(const m of ['Angkatan / tahun masuk *','Terisi otomatis dari kelas','data-pdident','Periksa kelas dan angkatan','kelas,angkatan,statusAnggota:"aktif",jabatanAktif:""','"Angkatan"'])t('pendaftaran '+m,h.includes(m));
t('satu pill',!h.includes('bn-arc'));
console.log(ok+' lolos, '+gagal+' gagal');process.exit(gagal?1:0);
