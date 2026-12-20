// Keeps a copy of the app on the device so it opens without signal. Newest version wins when online.
const V = "field-hub-demo-8", FILES = ["./", "index.html", "config.js", "platform.js", "parser.js", "safety-data.js", "records-data.js", "sheet-pdf.js", "demo.json", "map-metro.jpg", "vendor/leaflet.js", "vendor/leaflet.css", "font.woff2", "shot-dash.jpg", "shot-phone.jpg", "icon-192.png", "icon-512.png", "manifest.webmanifest", "photo-site.jpg", "photo-crew.jpg", "photo-drone.jpg", "photo-road.jpg", "photo-truck.jpg", "vendor/jspdf.umd.min.js", "vendor/xlsx.full.min.js", "vendor/firebase-app-compat.js", "vendor/firebase-auth-compat.js", "vendor/firebase-firestore-compat.js"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(FILES))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("field-hub-demo-") && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(Promise.race([fetch(e.request), new Promise((_, no) => setTimeout(() => no(new Error("slow")), 4000))]).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(V).then(k => k.put(e.request, c))); } return r; }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === "navigate" ? caches.match("index.html") : fetch(e.request))));
});
