/* Consultation sans connexion. Les copies des étudiants (data/copies, data/controle.js) ne sont jamais gardées. */
const C = "eds-v1", FIXE = /\/(data\/(cours|clips|scenes|visages)|js\/(donnees|vendor))\//, JAMAIS = /\/data\/(copies\/|controle\.js)/;
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("eds-") && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || JAMAIS.test(u.pathname) || r.headers.has("range")) return;
  const reseau = () => fetch(r).then(p => { if (p.status === 200) { const d = p.clone(); e.waitUntil(caches.open(C).then(c => c.put(r, d)).catch(() => {})); } return p; });
  e.respondWith(FIXE.test(u.pathname) ? caches.match(r).then(p => p || reseau()) : reseau().catch(() => caches.match(r, { ignoreSearch: true }).then(p => p || Response.error())));
});
