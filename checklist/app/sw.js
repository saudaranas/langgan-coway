/* Sweet & Sour Rumah Tangga: simpan app untuk dibuka tanpa internet */
const V = "ss-v15";
const ASAS = ["./", "./index.html", "./manifest.json", "a/kakmanis.jpg", "a/km_rumah.jpg", "a/dapur.jpg", "a/bilik.jpg", "a/km-favicon-32.png", "a/km-icon-any-192.png", "a/km-icon-any-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(ASAS)).catch(() => {})); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  if (/\.mp4$/.test(new URL(r.url).pathname)) return;   // video: terus dari internet (sokong range request)
  if (r.mode === "navigate") {   // halaman: cuba internet dulu, kalau tiada guna simpanan
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); return res; }).catch(() => caches.match(r).then(x => x || caches.match("./"))));
    return;
  }
  e.respondWith(caches.match(r).then(x => x || fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(y => y.put(r, c)); } return res; })));
});
