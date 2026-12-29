// Guarda so a casca do app (pra abrir rapido e sem internet). Video nunca entra aqui. Rede primeiro: versao nova aparece sozinha.
var C = 'caixa-videos-6bd7dd7f', CASCA = ['./', 'app.css?v=6bd7dd7f', 'app.js?v=6bd7dd7f', 'videos.json?v=6bd7dd7f', 'turma.json?v=6bd7dd7f', 'fonts/dm-sans-latin.woff2', 'icones/icone-192.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(CASCA); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n.indexOf('caixa-videos-') === 0 && n !== C; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || /\/videos\//.test(u.pathname)) return;
  e.respondWith((e.request.mode === 'navigate' ? fetch(e.request.url, { cache: 'no-cache' }) : fetch(e.request)).then(function (r) { if (r.ok) { var k = r.clone(); caches.open(C).then(function (c) { c.put(e.request, k); }); } return r; }).catch(function () { return caches.match(e.request).then(function (r) { return r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()); }); }));
});
