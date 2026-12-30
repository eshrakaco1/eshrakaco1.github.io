/* 30/12: صفحة البداية بتفتح من غير نت (شرط جودة تطبيق جوجل بلاي). الصفحات التانية ليها الـ sw بتاعها. */
var C = 'esh-start-v1', F = ['./', './index.html', './manifest.webmanifest', '/mods/play.js?v=1', '/app-512.png'];
self.addEventListener('install', function(e){ e.waitUntil(caches.open(C).then(function(c){ return c.addAll(F); }).then(function(){ return self.skipWaiting(); })); });
self.addEventListener('activate', function(e){ e.waitUntil(caches.keys().then(function(k){ return Promise.all(k.filter(function(x){ return /^esh-start-/.test(x) && x !== C; }).map(function(x){ return caches.delete(x); })); }).then(function(){ return self.clients.claim(); })); });
self.addEventListener('fetch', function(e){
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function(r){ var cp = r.clone(); caches.open(C).then(function(c){ c.put(e.request, cp); }); return r; })
    .catch(function(){ return caches.match(e.request, { ignoreSearch: true }).then(function(r){ return r || caches.match('./index.html'); }); }));
});
