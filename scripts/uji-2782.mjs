import {readFileSync} from 'fs';
const html=readFileSync('public/index.html','utf8');
let pass=0,fail=0;const ok=(c,n)=>{c?pass++:(fail++,console.log('GAGAL',n))};
// statis
ok(!html.includes('>Pasang jabatan}'),'teks sisa pasang jabatan hilang');
ok(html.includes('FORM_DIRTY')&&html.includes('formPulih'),'form state ada');
ok((html.match(/messaging\\\/unsupported-browser/g)||[]).length>=2,'banner messaging disaring');
ok(html.includes('VERSI="2.78.2"'),'versi 2.78.2');
// simulasi logika form state
const block=html.slice(html.indexOf('const FORM_DIRTY'),html.indexOf('function render0'));
const listeners={};
const app={contains:()=>true,addEventListener:(t,f)=>listeners[t]=f,querySelector:null};
const els={};
app.querySelector=k=>els[k]||null;
const {FORM_DIRTY,formCatat,formPulih}=new Function('app',block+';return{FORM_DIRTY,formCatat,formPulih}')(app);
// dropdown agk dipilih bukan paling atas, lalu render ulang (elemen baru default)
const sel={tagName:'SELECT',id:'agk',dataset:{},value:'122635',options:[{value:'122601'},{value:'122635'}]};
formCatat({target:sel});
els['#agk']={tagName:'SELECT',id:'agk',dataset:{},value:'122601',options:sel.options};
formPulih();ok(els['#agk'].value==='122635','dropdown tidak reset ke paling atas');
// jabatan agr
formCatat({target:{tagName:'SELECT',id:'agr',dataset:{},value:'Ketua'}});
els['#agr']={tagName:'SELECT',id:'agr',dataset:{},value:'Pengurus',options:[{value:'Pengurus'},{value:'Ketua'}]};
formPulih();ok(els['#agr'].value==='Ketua','jabatan dipertahankan');
// input teks + checkbox + data-ident
formCatat({target:{tagName:'INPUT',id:'nama',dataset:{},type:'text',value:'Nasya'}});
els['#nama']={tagName:'INPUT',id:'nama',dataset:{},type:'text',value:''};
formCatat({target:{tagName:'INPUT',id:'',dataset:{ident:'122634',field:'kelas'},type:'text',value:'11.2.1'}});
els['[data-ident="122634"][data-field="kelas"]']={tagName:'INPUT',dataset:{},type:'text',value:''};
formCatat({target:{tagName:'INPUT',id:'cek',dataset:{},type:'checkbox',checked:true}});
els['#cek']={tagName:'INPUT',id:'cek',dataset:{},type:'checkbox',checked:false};
formPulih();
ok(els['#nama'].value==='Nasya','input teks dipertahankan');
ok(els['[data-ident="122634"][data-field="kelas"]'].value==='11.2.1','input data-ident dipertahankan');
ok(els['#cek'].checked===true,'checkbox dipertahankan');
// password tidak dicatat
formCatat({target:{tagName:'INPUT',id:'pin',dataset:{},type:'password',value:'123456'}});
ok(!FORM_DIRTY.has('#pin'),'password tidak disimpan');
// opsi sudah tidak ada -> tidak memaksa nilai invalid
formCatat({target:{tagName:'SELECT',id:'x',dataset:{},value:'hilang',options:[{value:'hilang'}]}});
els['#x']={tagName:'SELECT',id:'x',dataset:{},value:'ada',options:[{value:'ada'}]};
formPulih();ok(els['#x'].value==='ada','nilai invalid tidak dipaksa');

// audit tester
ok(html.includes('body.hasnav main{padding-bottom:calc(196px'),'padding bawah SOS/nav');
ok(html.includes('.pu-banner .pu-tutup{display:grid'),'tombol tutup musiman terlihat');
ok(html.includes('pu-sos-besar{color:#fff!important'),'SOS mode fokus terlihat');
ok(!html.includes('["lib","lib","Perpustakaan",0,"nav"]'),'tile Perpustakaan dobel hilang');
ok((html.match(/rekap-rc/g)||[]).length>=2,'tabel rekap responsif');
ok(html.includes('tambahan=D.peng.filter'),'struktur gabung pengurus aktif');
ok(html.includes('data-a="togglex"')&&html.includes('Ya, buka'),'buka absensi konfirmasi');
ok(!html.includes('class="exi"'),'ikon keluar bukan pintu plus');
console.log(`uji-2782: ${pass} lolos, ${fail} gagal`);process.exit(fail?1:0);
