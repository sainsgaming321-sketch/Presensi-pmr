import fs from 'fs';
const h=fs.readFileSync('public/index.html','utf8');
let ok=0,gagal=0;const t=(n,c)=>{c?ok++:(gagal++,console.log('GAGAL',n))};
const seg=(a,b)=>h.slice(h.indexOf(a),h.indexOf(b,h.indexOf(a)));

/* Mock scheduler: ledakan snapshot akun baru harus jadi satu render
   setelah tenang, dan tidak boleh melewati batas 1,1 detik. */
let sekarang=100000,renders=0,timers=new Map(),rafs=new Map(),id=0;
globalThis.Date={now:()=>sekarang};
globalThis.setTimeout=(fn,ms)=>{const k=++id;timers.set(k,{fn,at:sekarang+ms});return k};
globalThis.clearTimeout=k=>timers.delete(k);
globalThis.requestAnimationFrame=fn=>{const k=++id;rafs.set(k,fn);return k};
globalThis.cancelAnimationFrame=k=>rafs.delete(k);
globalThis.busyEl=()=>false;globalThis.softRefresh=()=>false;
globalThis.uiSibuk=false;globalThis.st={dirty:false};
globalThis.render=()=>{renders++};
eval(seg('let authGen=0','async function loadLogin')+
 ';globalThis.__r={refreshJadwal,refreshBatal,setMasuk:v=>{masukSampai=v}}');
const R=globalThis.__r;
const maju=ms=>{const target=sekarang+ms;
 while(true){let pilih=null;
  for(const [k,v] of timers)if(v.at<=target&&(!pilih||v.at<pilih[1].at))pilih=[k,v];
  if(!pilih)break;sekarang=pilih[1].at;timers.delete(pilih[0]);pilih[1].fn();
  const q=[...rafs.values()];rafs.clear();q.forEach(fn=>fn(sekarang));}
 sekarang=target;const q=[...rafs.values()];rafs.clear();q.forEach(fn=>fn(sekarang));};

R.setMasuk(sekarang+1100);
for(let i=0;i<24;i++){R.refreshJadwal();maju(35)}
t('ledakan snapshot awal belum render berulang',renders===0);
maju(200);
t('setelah tenang tepat satu render',renders===1);
R.setMasuk(sekarang+1100);renders=0;
for(let i=0;i<40;i++){R.refreshJadwal();maju(35)}
t('snapshot terus-menerus tetap dibatasi cap',renders>=1&&renders<=2);
R.setMasuk(0);renders=0;
for(let i=0;i<20;i++){R.refreshJadwal();maju(10)}
maju(80);
t('refresh biasa satu frame satu render',renders===1);
R.refreshJadwal();R.refreshBatal();maju(200);
t('refresh dibatalkan saat auth berganti',renders===1);

for(const m of [
 'const gen=++authGen','if(gen!==authGen)return','masukSampai=Date.now()+1100',
 'Math.min(120,sisa)','refreshJadwal()}','let bnavSig=""','sig===bnavSig',
 'let pvIslandSig=""','sig!==pvIslandSig','let pvTerapSig=""','sig!==pvTerapSig',
 'o.absensi&&KWok','p17Hitung(f||dariSkel)','if(navBaru)setTimeout(bnavCek,60)'
])t('anti-glitch '+m,h.includes(m));
t('bnav tidak assignment global',!h.includes('bnavSig=sig,\n it='));
t('refresh tidak render langsung lagi',!h.includes('if(busyEl()||uiSibuk){st.dirty=true;return}render(false)}'));

/* Effect lama wajib tetap ada, tidak dilemahkan oleh PR ini. */
for(const m of [
 'sp-tirai-kiri','sp-tirai-kanan','sp-liquid','sp-logo','nebula','liquid',
 'dynpill','bn-pill','tema-pill','apiStreak','pu-partikel','pv-shared',
 'Partikel jatuh musiman','sos_v4','jarakMeter','materiteks',
 'Masuk pengembang/akun lama','Daftar anggota baru','Sertijab / pergantian periode'
])t('effect/regresi '+m,h.includes(m));
t('tidak ada solid dark paksa baru',!h.includes('2.77.2')||!h.includes('background:#000!important'));

t('versi index',h.includes('const VERSI="2.77.2"'));
t('versi json',fs.readFileSync('public/version.json','utf8').includes('2.77.2'));
t('versi sw',fs.readFileSync('public/firebase-messaging-sw.js','utf8').includes('pmr-v2.77.2'));
t('versi cache app',h.includes('CACHE_APP="pmr-v2.77.2"'));
const gradle=fs.readFileSync('android/app/build.gradle','utf8');
t('versi android',gradle.includes('versionCode 294')&&gradle.includes('versionName "2.77.2"'));
console.log(ok+' lolos, '+gagal+' gagal');process.exit(gagal?1:0);
