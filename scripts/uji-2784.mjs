import {readFileSync} from 'fs';
const html=readFileSync('public/index.html','utf8');
let pass=0,fail=0;const ok=(c,n)=>{c?pass++:(fail++,console.log('GAGAL',n))};
ok(html.includes('VERSI="2.78.4"'),'versi 2.78.4');
ok(html.includes('daftarPengurusGabung(D.anggota,D.peng).map'),'daftar pengurus gabungan dirender');
ok(html.includes('Kode ${esc(p.kodeAnggota)}'),'kode tampil');
ok(html.includes('else bb.set(doc(db,"pengurus",t.dataset.jbt)'),'ganti jabatan baris anggota membuat dokumen');
ok(html.includes('copotBoleh(pp,st.uid,daftarPengurusGabung'),'copot pengaman gabungan');
// ekstrak helper murni dari html
const jabRole=j=>j==='Ketua'?'ketua':/^Wakil Ketua/.test(j)?'wakil':/^Sekretaris/.test(j)?'sekretaris':/^Bendahara/.test(j)?'bendahara':'biasa';
const roleDariJabatan=jabRole;
const m=html.match(/function daftarPengurusGabung[\s\S]*?\n}\n/);
ok(!!m,'helper ditemukan');
const daftarPengurusGabung=eval('('+m[0].trim()+')');
const anggota=[
 {nama:'Rann',kode:'122633',uid:'u-rann',email:'agt122633@anggota-pmr.com',jabatanAktif:'Ketua',statusAnggota:'aktif'},
 {nama:'Agni',kode:'122615',uid:'u-agni',jabatanAktif:'Wakil Ketua 2',statusAnggota:'aktif'},
 {nama:'Lama',kode:'1',uid:'u-lama',jabatanAktif:'Sekretaris 1',statusAnggota:'alumni'},
 {nama:'Non',kode:'2',uid:'u-non',jabatanAktif:'Bendahara 1',statusAnggota:'nonaktif'},
 {nama:'Biasa',kode:'3',uid:'u-biasa',statusAnggota:'aktif'}];
let rows=daftarPengurusGabung(anggota,[]);
ok(rows.length===2,'hanya pengurus aktif tampil: '+rows.length);
ok(rows[0].nama==='Rann'&&rows[0].jabatan==='Ketua'&&rows[0].kodeAnggota==='122633'&&rows[0].role==='ketua','Rann Ketua tampil nama/jabatan/kode');
ok(rows.every(r=>r.dariAnggota),'baris dari anggota ditandai');
// tidak dobel bila dokumen pengurus ada
rows=daftarPengurusGabung(anggota,[{id:'u-rann',nama:'Rann',jabatan:'Ketua',role:'ketua',kodeAnggota:'122633'}]);
ok(rows.filter(r=>r.nama==='Rann').length===1&&rows.length===2,'tidak dobel');
// jabatan selesai tidak tampil, anggota aktifnya tetap tampil dari kartu
rows=daftarPengurusGabung(anggota,[{id:'u-rann',nama:'Rann',jabatan:'Ketua',role:'ketua',kodeAnggota:'122633',statusJabatan:'selesai'}]);
ok(rows.filter(r=>r.nama==='Rann').length===1,'selesai tersaring, kartu aktif tampil');
console.log(pass+'/'+(pass+fail)+' lolos');process.exit(fail?1:0);
