/* Cloudflare Worker: pengirim notifikasi SOS PMR (gratis, tanpa kartu kredit).
 *
 * Alur: aplikasi memanggil POST /sos dengan token login Firebase pengirim.
 * Worker memeriksa bahwa SOS itu memang milik pengirim dan masih baru, lalu
 * mengirim notifikasi lewat Firebase Cloud Messaging ke semua perangkat yang
 * terdaftar (koleksi pushtoken), kecuali perangkat si pengirim.
 *
 * Variabel yang perlu diisi di dashboard Cloudflare:
 *   SERVICE_ACCOUNT  (Secret)  isi file JSON kunci akun layanan Firebase
 *   FIREBASE_API_KEY (Text)    apiKey web Firebase (yang ada di index.html)
 *   ALLOWED_ORIGIN   (Text)    alamat situs web, contoh https://pmr.pages.dev
 *                              (origin aplikasi Capacitor selalu diizinkan)
 *   SITE_URL         (Text, opsional) alamat situs untuk tautan notifikasi
 *
 * Versi ini menambah batas laju (koleksi pushlimit), jeda SOS per akun,
 * dan tidak lagi mengirim detail galat internal ke pemanggil.
 * Versi 3 menambah POST /info: notifikasi pengumuman, agenda, dan keputusan izin,
 * hanya dari akun pengurus. Isi notifikasi diambil dari dokumen di Firestore.
 */
const SCOPE = "https://www.googleapis.com/auth/firebase.messaging https://www.googleapis.com/auth/datastore";
const PER_PART = 35; /* paket gratis Worker dibatasi 50 permintaan keluar per panggilan */
const JEDA_SOS_MS = 30 * 1000; /* satu SOS baru per akun per 30 detik */
const JEDA_DAFTAR_MS = 20 * 1000, MAKS_DAFTAR_HARI = 60; /* seluruh pendaftaran, per hari */
const JEDA_IP_MS = 45 * 1000, MAKS_IP_HARI = 20; /* per alamat IP */
const JEDA_INFO_MS = 20 * 1000, MAKS_INFO_HARI = 40; /* pengumuman dan agenda, per akun pengurus */
const JEDA_IZIN_MS = 2 * 1000, MAKS_IZIN_HARI = 300; /* keputusan izin, per akun pengurus */
const JEDA_UJI_MS = 10 * 1000, MAKS_UJI_HARI = 30; /* notifikasi uji ke perangkat sendiri, per akun */
// CATATAN REPO: email pemilik di bawah ini placeholder; isi email asli di kode yang di-deploy ke Cloudflare.
const OWNER_EMAILS = ["pemilik@contoh.com"];
const cache = { tok: null, exp: 0, sa: null };
const enc = new TextEncoder();

const b64u = b => { const a = new Uint8Array(b); let s = ""; for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") };
const b64uStr = s => b64u(enc.encode(s));
function pemToBuf(pem) { const b = pem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, ""), bin = atob(b), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a.buffer }
function sa(env) { if (!cache.sa) cache.sa = typeof env.SERVICE_ACCOUNT === "string" ? JSON.parse(env.SERVICE_ACCOUNT) : env.SERVICE_ACCOUNT; return cache.sa }

async function accessToken(env) {
  const now = Math.floor(Date.now() / 1000);
  if (cache.tok && cache.exp - 60 > now) return cache.tok;
  const s = sa(env), head = b64uStr(JSON.stringify({ alg: "RS256", typ: "JWT" })),
    claim = b64uStr(JSON.stringify({ iss: s.client_email, scope: SCOPE, aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 })),
    key = await crypto.subtle.importKey("pkcs8", pemToBuf(String(s.private_key).replace(/\\n/g, "\n")), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]),
    sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, enc.encode(head + "." + claim)),
    r = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: "grant_type=" + encodeURIComponent("urn:ietf:params:oauth:grant-type:jwt-bearer") + "&assertion=" + head + "." + claim + "." + b64u(sig)
    });
  if (!r.ok) throw new Error("oauth " + r.status);
  const j = await r.json(); cache.tok = j.access_token; cache.exp = now + (j.expires_in || 3600); return cache.tok;
}

function dv(v) { if (!v) return null; if ("stringValue" in v) return v.stringValue; if ("integerValue" in v) return Number(v.integerValue); if ("doubleValue" in v) return v.doubleValue; if ("booleanValue" in v) return v.booleanValue; if ("timestampValue" in v) return new Date(v.timestampValue); return null }
const dd = d => { const o = {}, f = (d && d.fields) || {}; for (const k in f) o[k] = dv(f[k]); return o };
const json = (o, s, h) => new Response(JSON.stringify(o), { status: s, headers: { ...h, "Content-Type": "application/json" } });

/* Origin aplikasi Android/iOS (Capacitor) selalu diizinkan: WebView aplikasi
 * mengirim Origin https://localhost (Android) / capacitor://localhost (iOS),
 * yang tidak ada di ALLOWED_ORIGIN situs web sehingga preflight-nya ditolak
 * dan fetch gagal ("Failed to fetch"). Aman karena endpoint tetap wajib
 * token login Firebase dan origin ini hanya milik aplikasi di perangkat. */
const ORIGIN_APLIKASI = ["https://localhost", "capacitor://localhost"];
function corsHeaders(req, env) {
  const o = req.headers.get("Origin") || "", allow = (env.ALLOWED_ORIGIN || "*").split(",").map(s => s.trim()).filter(Boolean), any = allow.includes("*");
  const diizinkan = any || allow.includes(o) || ORIGIN_APLIKASI.includes(o);
  return { "Access-Control-Allow-Origin": any ? "*" : (diizinkan ? o : allow[0]), "Access-Control-Allow-Methods": "POST, GET, OPTIONS", "Access-Control-Allow-Headers": "Authorization, Content-Type", "Access-Control-Max-Age": "86400", "Vary": "Origin" };
}

async function verify(idToken, env) {
  const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + encodeURIComponent(env.FIREBASE_API_KEY || ""),
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken }) });
  if (!r.ok) return null;
  const j = await r.json(), u = j.users && j.users[0];
  return u ? { uid: u.localId, email: u.email || "" } : null;
}

/* Batas laju: satu dokumen di koleksi pushlimit per kunci. Mengembalikan true bila boleh lanjut.
 * jedaMs = jarak minimal antar-panggilan, maks = batas per hari (0 = tanpa batas harian).
 * tag dipakai agar percobaan ulang untuk pekerjaan yang sama (mis. SOS yang sama) tidak ditolak. */
async function gerbang(base, H, kunci, jedaMs, maks, tag) {
  const url = base + "/pushlimit/" + encodeURIComponent(kunci), hari = new Date().toISOString().slice(0, 10);
  const r = await fetch(url, { headers: H });
  let pre = "currentDocument.exists=false", n = 0;
  if (r.ok) {
    const d = await r.json(), f = dd(d);
    if (tag && f.s === tag) return true;
    if (Date.now() - (Number(f.t) || 0) < jedaMs) return false;
    n = f.h === hari ? (Number(f.n) || 0) : 0;
    if (maks && n >= maks) return false;
    pre = "currentDocument.updateTime=" + encodeURIComponent(d.updateTime);
  } else if (r.status !== 404) throw new Error("limit " + r.status);
  const fields = { t: { integerValue: String(Date.now()) }, h: { stringValue: hari }, n: { integerValue: String(n + 1) } };
  if (tag) fields.s = { stringValue: tag };
  const w = await fetch(url + "?updateMask.fieldPaths=t&updateMask.fieldPaths=h&updateMask.fieldPaths=n&updateMask.fieldPaths=s&" + pre,
    { method: "PATCH", headers: H, body: JSON.stringify({ fields }) });
  return w.ok;
}

async function hashIp(ip) {
  const h = await crypto.subtle.digest("SHA-256", enc.encode("pmr|" + ip));
  return Array.from(new Uint8Array(h)).slice(0, 12).map(b => b.toString(16).padStart(2, "0")).join("");
}

function judulIsi(data) {
  if (data.type === "sos") return { title: "SOS PMR", body: (data.nama || "Anggota") + " membutuhkan bantuan" + (data.catatan ? ": " + data.catatan : "") };
  if (data.type === "daftar") return { title: data.k === "pendaftar" ? "Pendaftar baru" : "Aktivasi akun baru", body: (data.nama || "Seseorang") + " menunggu persetujuan kepengurusan." };
  if (data.type === "uji") return { title: "Notifikasi uji PMR", body: "Jika Anda melihat ini, notifikasi di perangkat ini berfungsi." };
  return { title: data.judul || "Info PMR", body: data.isi || "" };
}

async function fcm(pid, at, row, data, env) {
  const token = row.token, native = row.platform === "android";
  const sos = data.type === "sos";
  const m = { message: { token, data,
    android: { priority: "high", ttl: sos ? "86400s" : "3600s", collapse_key: data.type + "-" + (data.sosId || data.id || "info") },
    webpush: { headers: { Urgency: "high", TTL: sos ? "86400" : "3600" } } } };
  /* Token aplikasi Android butuh payload notification agar tampil saat aplikasi tertutup;
     token web tetap data-only karena service worker yang menampilkan (hindari dobel). */
  if (native) {
    m.message.notification = judulIsi(data);
    m.message.android.notification = {
      channel_id: data.type === "sos" ? "sos_v4" : "info_v4",
      icon: "ic_stat_siaga",
      color: "#C8102E",
      sound: "default",
      default_sound: true,
      default_vibrate_timings: true,
      default_light_settings: true,
      sticky: false,
      local_only: false,
      visibility: "PUBLIC",
      notification_priority: data.type === "sos" ? "PRIORITY_MAX" : "PRIORITY_HIGH",
      tag: data.type + "-" + (data.sosId || data.id || "")
    };
  }
  if (env.SITE_URL && /^https:\/\//.test(env.SITE_URL)) m.message.webpush.fcm_options = { link: env.SITE_URL };
  try {
    const r = await fetch("https://fcm.googleapis.com/v1/projects/" + pid + "/messages:send", { method: "POST", headers: { Authorization: "Bearer " + at, "Content-Type": "application/json" }, body: JSON.stringify(m) });
    if (!r.ok) console.log("FCM gagal", r.status, (await r.clone().text()).slice(0, 400));
    return r.status;
  } catch (e) { console.log("FCM error", String(e)); return 0 }
}

async function kirim(req, env, cors) {
  const m = (req.headers.get("Authorization") || "").match(/^Bearer\s+(.+)$/i);
  if (!m) return json({ error: "auth" }, 401, cors);
  let body; try { body = await req.json() } catch (e) { return json({ error: "body" }, 400, cors) }
  const id = String(body.sosId || ""), part = Number.isInteger(body.part) ? body.part : 0;
  /* Id SOS aplikasi berbentuk "sos-<uuid>" (atau "sos-<waktu>-<acak>" bila
     crypto.randomUUID tidak ada), jadi strip WAJIB diizinkan. Regex lama
     /^[A-Za-z0-9]{10,40}$/ menolak semua id itu -> push SOS tidak pernah
     terkirim (400 param). Tetap ketat: tanpa garis miring/titik. */
  if (!/^[A-Za-z0-9-]{10,60}$/.test(id) || part < 0 || part > 20) return json({ error: "param" }, 400, cors);
  const user = await verify(m[1], env);
  if (!user) return json({ error: "token" }, 401, cors);

  const s = sa(env), pid = s.project_id || env.FIREBASE_PROJECT_ID,
    base = "https://firestore.googleapis.com/v1/projects/" + pid + "/databases/(default)/documents",
    at = await accessToken(env), H = { Authorization: "Bearer " + at, "Content-Type": "application/json" };

  const r1 = await fetch(base + "/sos/" + encodeURIComponent(id), { headers: H });
  if (r1.status === 404) return json({ error: "sos_tidak_ada" }, 404, cors);
  if (!r1.ok) throw new Error("sos " + r1.status);
  const d1 = await r1.json(), f = dd(d1);
  if (f.uid !== user.uid) return json({ error: "bukan_pengirim" }, 403, cors);
  if (f.aktif !== true) return json({ error: "tidak_aktif" }, 409, cors);
  const w = f.waktu instanceof Date ? f.waktu.getTime() : 0;
  if (!w || Date.now() - w > 10 * 60 * 1000) return json({ error: "kedaluwarsa" }, 409, cors);

  const done = Number.isInteger(f.pushDone) ? f.pushDone : -1;
  if (part <= done) return json({ ok: true, dup: true, next: null }, 200, cors);
  if (part > done + 1) return json({ error: "urutan" }, 409, cors);

  /* Jeda per akun, hanya di bagian pertama. SOS yang sama boleh dicoba ulang. */
  if (part === 0 && !(await gerbang(base, H, "sos_" + user.uid, JEDA_SOS_MS, 0, id))) return json({ error: "terlalu_sering" }, 409, cors);

  /* Tandai bagian ini lebih dulu (dengan prasyarat waktu ubah) agar tidak terkirim dua kali. */
  const r2 = await fetch(base + "/sos/" + encodeURIComponent(id) + "?updateMask.fieldPaths=pushDone&currentDocument.updateTime=" + encodeURIComponent(d1.updateTime),
    { method: "PATCH", headers: H, body: JSON.stringify({ fields: { pushDone: { integerValue: String(part) } } }) });
  if (!r2.ok) { if (r2.status === 400 || r2.status === 409 || r2.status === 412) return json({ ok: true, dup: true, next: null }, 200, cors); throw new Error("patch " + r2.status) }

  const r3 = await fetch(base + ":runQuery", { method: "POST", headers: H, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "pushtoken" }], limit: 1000 } }) });
  if (!r3.ok) throw new Error("token " + r3.status);
  const rows = (await r3.json()).filter(x => x.document).map(x => ({ id: x.document.name.split("/").pop(), ...dd(x.document) })),
    mine = new Set(rows.filter(x => x.uid === user.uid).map(x => x.token)),
    uniq = [...new Map(rows.filter(x => x.token && !mine.has(x.token)).map(x => [x.token, x])).values()].sort((a, b) => a.id < b.id ? -1 : 1),
    slice = uniq.slice(part * PER_PART, (part + 1) * PER_PART),
    next = (part + 1) * PER_PART < uniq.length ? part + 1 : null,
    data = { type: "sos", sosId: id, nama: String(f.nama || "Anggota").slice(0, 60), catatan: String(f.catatan || "").slice(0, 120) };

  const hasil = await Promise.all(slice.map(t => fcm(pid, at, t, data, env).then(code => ({ t, code }))));
  const mati = hasil.filter(x => x.code === 404);
  await Promise.all(mati.slice(0, 8).map(x => fetch(base + "/pushtoken/" + encodeURIComponent(x.t.id), { method: "DELETE", headers: H })));
  const ok = hasil.filter(x => x.code >= 200 && x.code < 300).length;
  console.log("SOS hasil", JSON.stringify({ baris: rows.length, milikSaya: mine.size, total: uniq.length, terkirim: ok, gagal: hasil.length - ok }));
  return json({ ok: true, terkirim: ok, gagal: hasil.length - ok, total: uniq.length, next }, 200, cors);
}

/* Pengajuan baru (pendaftar atau aktivasi akun) -> notifikasi ke semua perangkat pengurus.
 * Pemanggilnya belum tentu login, jadi dokumen diperiksa langsung di Firestore:
 * harus ada, berstatus baru, dibuat < 10 menit lalu, dan belum pernah memicu notifikasi.
 * Batas laju: per alamat IP, lalu untuk seluruh pendaftaran, agar tidak bisa dipakai membanjiri pengurus. */
async function kirimDaftar(req, env, cors) {
  let body; try { body = await req.json() } catch (e) { return json({ error: "body" }, 400, cors) }
  const k = body.k === "pendaftar" ? "pendaftar" : body.k === "aktivasi" ? "aktivasi" : "", id = String(body.id || "");
  if (!k || !/^[A-Za-z0-9]{10,40}$/.test(id)) return json({ error: "param" }, 400, cors);
  const s = sa(env), pid = s.project_id || env.FIREBASE_PROJECT_ID,
    base = "https://firestore.googleapis.com/v1/projects/" + pid + "/databases/(default)/documents",
    at = await accessToken(env), H = { Authorization: "Bearer " + at, "Content-Type": "application/json" };

  const r1 = await fetch(base + "/" + k + "/" + id, { headers: H });
  if (r1.status === 404) return json({ error: "tidak_ada" }, 404, cors);
  if (!r1.ok) throw new Error("doc " + r1.status);
  const d1 = await r1.json(), f = dd(d1);
  if (f.status !== "baru") return json({ error: "bukan_baru" }, 409, cors);
  if (f.pushDone === true) return json({ ok: true, dup: true }, 200, cors);
  const wk = f.waktu instanceof Date ? f.waktu.getTime() : 0;
  if (!wk || Date.now() - wk > 10 * 60 * 1000) return json({ error: "kedaluwarsa" }, 409, cors);

  const ip = req.headers.get("CF-Connecting-IP") || "";
  if (ip && !(await gerbang(base, H, "ip_" + await hashIp(ip), JEDA_IP_MS, MAKS_IP_HARI))) return json({ ok: true, skip: "ip" }, 200, cors);
  if (!(await gerbang(base, H, "daftar", JEDA_DAFTAR_MS, MAKS_DAFTAR_HARI))) return json({ ok: true, skip: "jeda" }, 200, cors);

  const r3 = await fetch(base + "/" + k + "/" + id + "?updateMask.fieldPaths=pushDone&currentDocument.updateTime=" + encodeURIComponent(d1.updateTime),
    { method: "PATCH", headers: H, body: JSON.stringify({ fields: { pushDone: { booleanValue: true } } }) });
  if (!r3.ok) return json({ ok: true, dup: true }, 200, cors);

  const r4 = await fetch(base + ":runQuery", {
    method: "POST", headers: H, body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: "pushtoken" }],
        where: { fieldFilter: { field: { fieldPath: "role" }, op: "EQUAL", value: { stringValue: "pengurus" } } }, limit: 60
      }
    })
  });
  if (!r4.ok) throw new Error("token " + r4.status);
  const rows = (await r4.json()).filter(x => x.document).map(x => ({ id: x.document.name.split("/").pop(), ...dd(x.document) })),
    uniq = [...new Map(rows.filter(x => x.token).map(x => [x.token, x])).values()].slice(0, 40),
    data = { type: "daftar", k, id, jenis: k === "pendaftar" ? "baru" : String(f.jenis || "anggota").slice(0, 12), nama: String(f.nama || "").slice(0, 60) };
  const hasil = await Promise.all(uniq.map(t => fcm(pid, at, t, data, env).then(code => ({ t, code }))));
  const mati = hasil.filter(x => x.code === 404);
  await Promise.all(mati.slice(0, 8).map(x => fetch(base + "/pushtoken/" + encodeURIComponent(x.t.id), { method: "DELETE", headers: H })));
  const ok = hasil.filter(x => x.code >= 200 && x.code < 300).length;
  console.log("DAFTAR hasil", JSON.stringify({ baris: rows.length, total: uniq.length, terkirim: ok, gagal: hasil.length - ok }));
  return json({ ok: true, terkirim: ok, gagal: hasil.length - ok }, 200, cors);
}

/* Pengumuman, agenda baru, atau keputusan izin -> notifikasi.
 * Hanya pengurus (atau pengembang) yang boleh memanggil. Judul dan isi diambil dari dokumen,
 * bukan dari permintaan, jadi pemanggil tidak bisa mengirim teks bebas. */
async function kirimInfo(req, env, cors) {
  const m = (req.headers.get("Authorization") || "").match(/^Bearer\s+(.+)$/i);
  if (!m) return json({ error: "auth" }, 401, cors);
  let body; try { body = await req.json() } catch (e) { return json({ error: "body" }, 400, cors) }
  const k = ["pengumuman", "agenda", "izin"].includes(body.k) ? body.k : "", id = String(body.id || ""), part = Number.isInteger(body.part) ? body.part : 0;
  const okId = k === "izin" ? /^\d{4}-\d{2}-\d{2}_[A-Za-z0-9]{1,24}$/.test(id) : /^[A-Za-z0-9]{10,40}$/.test(id);
  if (!k || !okId || part < 0 || part > 20) return json({ error: "param" }, 400, cors);
  const user = await verify(m[1], env);
  if (!user) return json({ error: "token" }, 401, cors);

  const s = sa(env), pid = s.project_id || env.FIREBASE_PROJECT_ID,
    base = "https://firestore.googleapis.com/v1/projects/" + pid + "/databases/(default)/documents",
    at = await accessToken(env), H = { Authorization: "Bearer " + at, "Content-Type": "application/json" };

  if (!OWNER_EMAILS.includes(String(user.email).toLowerCase())) {
    const rp = await fetch(base + "/pengurus/" + encodeURIComponent(user.uid), { headers: H });
    if (rp.status === 404) return json({ error: "bukan_pengurus" }, 403, cors);
    if (!rp.ok) throw new Error("pengurus " + rp.status);
  }

  const r1 = await fetch(base + "/" + k + "/" + id, { headers: H });
  if (r1.status === 404) return json({ error: "tidak_ada" }, 404, cors);
  if (!r1.ok) throw new Error("doc " + r1.status);
  const d1 = await r1.json(), f = dd(d1);
  const ref = k === "izin" ? Date.parse(d1.updateTime) : (f.waktu instanceof Date ? f.waktu.getTime() : 0);
  if (!ref || Date.now() - ref > 10 * 60 * 1000) return json({ error: "kedaluwarsa" }, 409, cors);

  let mark, data, target;
  if (k === "izin") {
    if (f.status !== "disetujui" && f.status !== "ditolak") return json({ error: "belum_diputuskan" }, 409, cors);
    if (f.pushStatus === f.status) return json({ ok: true, dup: true, next: null }, 200, cors);
    if (!(await gerbang(base, H, "izin_" + user.uid, JEDA_IZIN_MS, MAKS_IZIN_HARI, id + "_" + f.status))) return json({ error: "terlalu_sering" }, 409, cors);
    mark = { fields: { pushStatus: { stringValue: String(f.status) } } };
    const ok = f.status === "disetujui", tg = String(f.tgl || "").split("-").reverse().join("/");
    data = { type: "info", k, id, judul: ok ? "Izin disetujui" : "Izin ditolak", isi: ("Pengajuan " + String(f.jenis || "izin").slice(0, 10) + " tanggal " + tg + (ok ? " disetujui." : " ditolak.")).slice(0, 120) };
    target = { uid: String(f.uid || "") };
    if (!target.uid) return json({ error: "tanpa_penerima" }, 409, cors);
  } else {
    const done = Number.isInteger(f.pushDone) ? f.pushDone : -1;
    if (part <= done) return json({ ok: true, dup: true, next: null }, 200, cors);
    if (part > done + 1) return json({ error: "urutan" }, 409, cors);
    if (part === 0 && !(await gerbang(base, H, "info_" + user.uid, JEDA_INFO_MS, MAKS_INFO_HARI, k + "_" + id))) return json({ error: "terlalu_sering" }, 409, cors);
    mark = { fields: { pushDone: { integerValue: String(part) } } };
    if (k === "pengumuman") data = { type: "info", k, id, judul: ("Pengumuman: " + String(f.judul || "")).slice(0, 90), isi: String(f.isi || "").replace(/\s+/g, " ").slice(0, 120) };
    else data = { type: "info", k, id, judul: ("Agenda baru: " + String(f.judul || "")).slice(0, 90), isi: [String(f.tgl || "").split("-").reverse().join("/"), f.jam, f.tempat].filter(Boolean).join(" \u00b7 ").slice(0, 120) };
    target = {};
  }

  const fld = k === "izin" ? "pushStatus" : "pushDone";
  const r2 = await fetch(base + "/" + k + "/" + id + "?updateMask.fieldPaths=" + fld + "&currentDocument.updateTime=" + encodeURIComponent(d1.updateTime),
    { method: "PATCH", headers: H, body: JSON.stringify(mark) });
  if (!r2.ok) { if (r2.status === 400 || r2.status === 409 || r2.status === 412) return json({ ok: true, dup: true, next: null }, 200, cors); throw new Error("patch " + r2.status) }

  const q = { from: [{ collectionId: "pushtoken" }], limit: k === "izin" ? 10 : 1000 };
  if (k === "izin") q.where = { fieldFilter: { field: { fieldPath: "uid" }, op: "EQUAL", value: { stringValue: target.uid } } };
  const r3 = await fetch(base + ":runQuery", { method: "POST", headers: H, body: JSON.stringify({ structuredQuery: q }) });
  if (!r3.ok) throw new Error("token " + r3.status);
  const rows = (await r3.json()).filter(x => x.document).map(x => ({ id: x.document.name.split("/").pop(), ...dd(x.document) })),
    mine = new Set(k === "izin" ? [] : rows.filter(x => x.uid === user.uid).map(x => x.token)),
    uniq = [...new Map(rows.filter(x => x.token && !mine.has(x.token)).map(x => [x.token, x])).values()].sort((a, b) => a.id < b.id ? -1 : 1),
    slice = k === "izin" ? uniq : uniq.slice(part * PER_PART, (part + 1) * PER_PART),
    next = k !== "izin" && (part + 1) * PER_PART < uniq.length ? part + 1 : null;

  const hasil = await Promise.all(slice.map(t => fcm(pid, at, t, data, env).then(code => ({ t, code }))));
  const mati = hasil.filter(x => x.code === 404);
  await Promise.all(mati.slice(0, 8).map(x => fetch(base + "/pushtoken/" + encodeURIComponent(x.t.id), { method: "DELETE", headers: H })));
  const ok = hasil.filter(x => x.code >= 200 && x.code < 300).length;
  console.log("INFO hasil", JSON.stringify({ k, baris: rows.length, total: uniq.length, terkirim: ok, gagal: hasil.length - ok }));
  return json({ ok: true, terkirim: ok, gagal: hasil.length - ok, total: uniq.length, next }, 200, cors);
}


/* Notifikasi uji: hanya ke token milik pemanggil sendiri (tidak dikecualikan
 * seperti SOS/info), agar pengguna bisa membuktikan jalur push perangkatnya.
 * Teks tetap dari Worker, pemanggil tidak bisa mengirim teks bebas. */
async function kirimUji(req, env, cors) {
  const m = (req.headers.get("Authorization") || "").match(/^Bearer\s+(.+)$/i);
  if (!m) return json({ error: "auth" }, 401, cors);
  let body = {}; try { body = await req.json() } catch (e) {}
  const docId = String(body.doc || "");
  if (docId && !/^[A-Za-z0-9_-]{5,120}$/.test(docId)) return json({ error: "param" }, 400, cors);
  const user = await verify(m[1], env);
  if (!user) return json({ error: "token" }, 401, cors);
  const s = sa(env), pid = s.project_id || env.FIREBASE_PROJECT_ID,
    base = "https://firestore.googleapis.com/v1/projects/" + pid + "/databases/(default)/documents",
    at = await accessToken(env), H = { Authorization: "Bearer " + at, "Content-Type": "application/json" };
  if (!(await gerbang(base, H, "uji_" + user.uid, JEDA_UJI_MS, MAKS_UJI_HARI))) return json({ error: "terlalu_sering" }, 409, cors);
  let row = null;
  if (docId) {
    const r = await fetch(base + "/pushtoken/" + encodeURIComponent(docId), { headers: H });
    if (r.ok) { const d = dd(await r.json()); if (d.uid === user.uid && d.token) row = { id: docId, ...d }; }
    else if (r.status !== 404) throw new Error("token " + r.status);
  }
  if (!row) {
    const r = await fetch(base + ":runQuery", { method: "POST", headers: H, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "pushtoken" }], where: { fieldFilter: { field: { fieldPath: "uid" }, op: "EQUAL", value: { stringValue: user.uid } } }, limit: 10 } }) });
    if (!r.ok) throw new Error("token " + r.status);
    const rows = (await r.json()).filter(x => x.document).map(x => ({ id: x.document.name.split("/").pop(), ...dd(x.document) })).filter(x => x.token);
    row = rows.find(x => x.platform === "android") || rows[0] || null;
  }
  if (!row) return json({ error: "token_tidak_ada" }, 404, cors);
  const data = { type: "uji", id: String(Date.now()), judul: "Notifikasi uji PMR", isi: "Jika Anda melihat ini, notifikasi di perangkat ini berfungsi." };
  const code = await fcm(pid, at, row, data, env);
  if (code === 404) await fetch(base + "/pushtoken/" + encodeURIComponent(row.id), { method: "DELETE", headers: H });
  const ok = code >= 200 && code < 300;
  console.log("UJI hasil", JSON.stringify({ platform: row.platform || "web", terkirim: ok ? 1 : 0, kode: code }));
  return json({ ok, terkirim: ok ? 1 : 0, gagal: ok ? 0 : 1, total: 1, kode: code }, ok ? 200 : 502, cors);
}

export default {
  async fetch(req, env) {
    const cors = corsHeaders(req, env), u = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.method === "GET" && u.pathname === "/") return json({ ok: true, layanan: "pmr-sos-push" }, 200, cors);
    if (req.method !== "POST" || !["/sos", "/daftar", "/info", "/uji"].includes(u.pathname)) return json({ error: "tidak_ditemukan" }, 404, cors);
    try { return await (u.pathname === "/daftar" ? kirimDaftar : u.pathname === "/info" ? kirimInfo : u.pathname === "/uji" ? kirimUji : kirim)(req, env, cors) }
    catch (e) { console.log("ERROR", u.pathname, String((e && e.message) || e)); return json({ error: "server" }, 500, cors) }
  }
};
