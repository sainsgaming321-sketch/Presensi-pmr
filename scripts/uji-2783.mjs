import {readFileSync} from 'fs';
const html=readFileSync('public/index.html','utf8');
let pass=0,fail=0;const ok=(c,n)=>{c?pass++:(fail++,console.log('GAGAL',n))};
ok(html.includes('VERSI="2.78.3"'),'versi 2.78.3');
ok(html.includes('padding-bottom:calc(280px'),'ruang bawah SOS 280px');
ok(html.includes('html{scroll-padding-bottom:calc(280px'),'scroll-padding html');
ok(/\.pu-banner \.pu-tutup\{[^}]*background:#0a1730!important[^}]*color:#fff!important/.test(html),'tutup banner kontras');
ok(/#pu-fokus \.pu-keluar[^}]*background:#0a1730!important[^}]*color:#fff!important/.test(html),'keluar fokus kontras');
ok(html.includes('dariAng=D.anggota.filter'),'struktur dari anggota jabatanAktif');
ok(html.includes('a.jabatanAktif&&a.statusAnggota!=="alumni"'),'alumni tidak masuk struktur');
// simulasi gabungan struktur
const nmk=s=>String(s||'').toLowerCase().trim();
const dasar=[{nama:'Rann',jabatan:'Ketua'}];
const dariPeng=[];
const anggota=[{nama:'Rann',jabatanAktif:'Ketua'},{nama:'Agni',jabatanAktif:'Wakil Ketua 2',statusAnggota:'aktif'},{nama:'Lama',jabatanAktif:'Sekretaris 1',statusAnggota:'alumni'},{nama:'Biasa',statusAnggota:'aktif'}];
const dariAng=anggota.filter(a=>a.nama&&a.jabatanAktif&&a.statusAnggota!=="alumni"&&a.statusAnggota!=="nonaktif"&&!dasar.some(x=>nmk(x.nama)===nmk(a.nama))&&!dariPeng.some(x=>nmk(x.nama)===nmk(a.nama)));
ok(dariAng.length===1&&dariAng[0].nama==='Agni','pengurus anggota tampil, tidak dobel/alumni');
console.log(pass+'/'+(pass+fail)+' lolos');process.exit(fail?1:0);
