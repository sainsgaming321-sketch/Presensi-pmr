/* Service worker notifikasi PMR (SOS, pendaftar, pengumuman, agenda, izin).
   Menampilkan notifikasi saat aplikasi tertutup atau berada di latar belakang. */
importScripts(
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js",
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js"
);
firebase.initializeApp({
  apiKey:"AIzaSyDD4owBMO54oBmyz2Fn4_tFU0H3WBg2iY0",
  authDomain:"presensi-pmr-33932.firebaseapp.com",
  projectId:"presensi-pmr-33932",
  storageBucket:"presensi-pmr-33932.firebasestorage.app",
  messagingSenderId:"228053455143",
  appId:"1:228053455143:web:f844ded23595eaeb901902"
});
const messaging=firebase.messaging();

self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));

messaging.onBackgroundMessage(async p=>{
  const d=(p&&p.data)||{};
  if(d.type==="daftar"){
    const cl0=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    if(cl0.some(c=>c.visibilityState==="visible"))return;
    const n=d.nama||"Seseorang",pg=d.k==="pendaftar";
    return self.registration.showNotification(pg?"Pendaftar baru":"Aktivasi akun baru",{
      body:pg?n+" mendaftar sebagai calon anggota.":d.jenis==="pengurus"?n+" (pengurus) menunggu persetujuan pengurus utama.":n+" (anggota lama) meminta akun.",
      tag:"daftar-"+(d.id||"x"),
      vibrate:[200,100,200],
      icon:"icon-192.png",
      badge:"icon-192.png"
    });
  }
  if(d.type==="info"){
    const cl1=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    if(cl1.some(c=>c.visibilityState==="visible"))return;
    return self.registration.showNotification(d.judul||"Presensi PMR",{
      body:d.isi||"",
      tag:"info-"+(d.k||"x")+"-"+(d.id||""),
      vibrate:[200,100,200],
      icon:"icon-192.png",
      badge:"icon-192.png"
    });
  }
  if(d.type!=="sos")return;
  /* Jika aplikasi sedang terlihat, layar SOS di dalam aplikasi yang menangani. */
  const cl=await self.clients.matchAll({type:"window",includeUncontrolled:true});
  if(cl.some(c=>c.visibilityState==="visible"))return;
  const who=d.nama||"Anggota";
  return self.registration.showNotification("SOS PMR",{
    body:who+" membutuhkan bantuan"+(d.catatan?": "+d.catatan:"."),
    tag:"sos-"+(d.sosId||"x"),
    renotify:true,
    requireInteraction:true,
    vibrate:[600,200,600,200,600,200,900],
    icon:"icon-192.png",
    badge:"icon-192.png",
    data:{sosId:d.sosId||""}
  });
});

self.addEventListener("notificationclick",e=>{
  e.notification.close();
  e.waitUntil((async()=>{
    const cl=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    for(const c of cl){if("focus" in c)return c.focus()}
    return self.clients.openWindow(self.registration.scope);
  })());
});
