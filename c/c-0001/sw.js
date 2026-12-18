// خدمة بسيطة: بتخلي الصفحة قابلة للتثبيت وتفتح بسرعة. التسجيل نفسه لازم نت.
// إشراقة: الملف ده واحد لكل العملاء — اسم الكاش بياخد اسم فولدر العميل من config.js.
// اللوحة بتكبّر رقم V لكل عميل مع كل رفع، والصفحة المفتوحة بتلاحظ وتعمل ريفرش لوحدها.
const V = 'v32';
try { importScripts('config.js'); } catch (e) {}
const SLUG = (self.ISH && self.ISH.slug) || 'x';
const P = 'ish-' + SLUG + '-';
const C = P + V;
const FILES = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'app-512.png'];
const UIF = ['/ui/ui.js', '/ui/ui.css'];   // 12/18: مكتبة الواجهة المشتركة (برّه فولدر العميل) — بتتخزن علشان التطبيق يفتح من غير نت
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES).then(() => c.addAll(UIF).catch(() => {})))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  // بيمسح الكاش القديم بتاع العميل ده بس (العملاء التانيين على نفس الدومين)
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf(P) === 0 && k !== C).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;               // طلبات جوجل تعدي على طول
  const isUI = u.pathname.indexOf('/ui/') === 0;
  if (!isUI && u.pathname.indexOf(self.registration.scope.replace(location.origin, '')) !== 0) return;   // صفحات عميل تاني
  const net = e.request.method === 'GET' ? new Request(u.href, { cache: 'no-cache' }) : e.request;   // دايماً آخر نسخة من GitHub
  e.respondWith(fetch(net).then(r => {                     // النت الأول، ولو مفيش نت من الكاش
    if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: isUI }).then(r => r || (isUI ? Response.error() : caches.match('index.html')))));
});
