/* Service worker notifikasi PMR (SOS, pendaftar, pengumuman, agenda, izin).
   Menampilkan notifikasi saat aplikasi tertutup atau berada di latar belakang. */
importScripts(
  "vendor/firebase-app-compat.js",
  "vendor/firebase-messaging-compat.js"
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

/* install/activate ada di bagian "Cache offline" di bawah. */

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
  if(d.type==="uji"){
    const cl2=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    if(cl2.some(c=>c.visibilityState==="visible"))return;
    return self.registration.showNotification(d.judul||"Notifikasi uji PMR",{
      body:d.isi||"Jika Anda melihat ini, notifikasi di perangkat ini berfungsi.",
      tag:"uji",
      vibrate:[300,150,300],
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

/* ===== Cache offline (v2.51.0) =====
   Satu-satunya service worker aplikasi. Handler push/notificationclick di atas tidak diubah.
   Nama cache HARUS sama dengan CACHE_APP di skrip awal index.html dan nomor versi aplikasi
   (scripts/bump-version.sh dan scripts/check.py menjaganya). */
const CACHE = "pmr-v2.75.1";
const SCOPE = self.registration.scope;
const SHELL = ["index.html", "manifest.json", "logo-siaga.svg", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "vendor/firebase-app.js", "vendor/firebase-auth.js", "vendor/firebase-firestore.js", "vendor/firebase-messaging.js", "vendor/firebase-app-compat.js", "vendor/firebase-messaging-compat.js", "vendor/qrcode.min.js"];
const NET_ONLY = /\/(version\.json|push-config\.js)$/;
const TUNGGU_JARINGAN_MS = 4000;

/* Respons hasil pengalihan tidak boleh disajikan ke navigasi; bangun ulang tanpa penanda "redirected". */
async function bersih(res) {
  if (!res.redirected) return res;
  const b = await res.blob();
  return new Response(b, { status: res.status, statusText: res.statusText, headers: res.headers });
}
const kunciNav = u => {
  let p = u.pathname;
  if (p.endsWith("/") || p.endsWith("/index.html")) p = p.replace(/index\.html$/, "") + "index.html";
  return u.origin + p;
};
const polos = u => u.origin + u.pathname;

self.addEventListener("install", e => {
  self.skipWaiting(); /* cepat aktif, tanpa memaksa halaman yang sedang dipakai dimuat ulang */
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(SHELL.map(async f => {
      try {
        const r = await fetch(new Request(SCOPE + f, { cache: "reload" }));
        if (r && r.ok) await c.put(f === "index.html" ? SCOPE + "index.html" : SCOPE + f, await bersih(r));
      } catch (_) { /* satu berkas gagal tidak boleh menggagalkan pemasangan */ }
    }));
  })());
});

self.addEventListener("activate", e => e.waitUntil((async () => {
  const k = await caches.keys();
  await Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)));
  await self.clients.claim();
})()));

/* Navigasi halaman: jaringan dulu; bila gagal atau terlalu lambat, pakai salinan terakhir. */
async function navigasi(req, u) {
  const c = await caches.open(CACHE), key = kunciNav(u), hit = await c.match(key);
  const net = fetch(req).then(res => {
    if (res && res.ok && res.type === "basic") { const cp = res.clone(); bersih(cp).then(x => c.put(key, x)).catch(() => {}); }
    return res;
  });
  net.catch(() => {});
  if (!hit) return net;
  try {
    const res = await Promise.race([net, new Promise(ok => setTimeout(() => ok(null), TUNGGU_JARINGAN_MS))]);
    return res && res.status < 500 ? res : hit;
  } catch (_) { return hit; }
}

/* version.json dan push-config.js: jangan pernah dari cache. */
async function hanyaJaringan(req, u) {
  try { return await fetch(req); }
  catch (err) {
    /* push-config.js dimuat sebagai <script>; saat offline beri skrip kosong agar tidak muncul pesan galat. */
    if (/push-config\.js$/.test(u.pathname)) return new Response("/* offline */", { status: 200, headers: { "Content-Type": "application/javascript" } });
    throw err;
  }
}

/* Berkas statis: sajikan salinan cache, perbarui di latar belakang (stale-while-revalidate). */
async function segarkan(e, req, cors) {
  const c = await caches.open(CACHE), key = polos(new URL(req.url)), hit = await c.match(key);
  const net = fetch(cors ? new Request(req.url, { mode: "cors", credentials: "omit" }) : req)
    .then(res => { if (res && res.ok) c.put(key, res.clone()); return res; }).catch(() => null);
  if (hit) { e.waitUntil(net); return hit; }
  return (await net) || Response.error();
}

/* Pustaka berversi yang tidak berubah: cache dulu, jaringan hanya bila belum ada. */
async function cacheDulu(req, cors) {
  const c = await caches.open(CACHE), hit = await c.match(req.url);
  if (hit) return hit;
  const res = await fetch(cors ? new Request(req.url, { mode: "cors", credentials: "omit" }) : req);
  if (res && res.ok) c.put(req.url, res.clone());
  return res;
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  let u; try { u = new URL(req.url); } catch (_) { return; }
  if (u.origin === self.location.origin) {
    if (NET_ONLY.test(u.pathname)) return e.respondWith(hanyaJaringan(req, u));
    if (req.mode === "navigate") return e.respondWith(navigasi(req, u));
    if (/\/(manifest\.json|icon-[\w-]+\.png)$/.test(u.pathname)) return e.respondWith(segarkan(e, req, false));
    if (/\/vendor\//.test(u.pathname)) return e.respondWith(cacheDulu(req, false));
    return;
  }
  /* Firestore, Auth, FCM dan semua googleapis.com lain: tidak disentuh service worker. */
});
