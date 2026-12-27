// خدمة بسيطة: بتخلي الصفحة قابلة للتثبيت وتفتح بسرعة. التسجيل نفسه لازم نت.
// إشراقة: الملف ده واحد لكل العملاء — اسم الكاش بياخد اسم فولدر العميل من config.js.
// اللوحة بتكبّر رقم V لكل عميل مع كل رفع، والصفحة المفتوحة بتلاحظ وتعمل ريفرش لوحدها.
const V = 'v102';
try { importScripts('config.js'); } catch (e) {}
const SLUG = (self.ISH && self.ISH.slug) || 'x';
const P = 'ish-' + SLUG + '-';
const C = P + V;
const FILES = ['./', 'index.html', 'emp/index.html', 'config.js', 'emp/manifest.webmanifest', 'app-512.png'];   // 12/20: صفحة الموظف في emp/ والمتحكم في ctl/
const UIF = ['/ui/ui.js', '/ui/ui.css'];   // 12/18: مكتبة الواجهة المشتركة (برّه فولدر العميل) — بتتخزن علشان التطبيق يفتح من غير نت
// 12/20: كل ملف لوحده — ملف ناقص مايوقفش تشغيل الخدمة كلها
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => Promise.all(FILES.concat(UIF).map(f => c.add(f).catch(() => {}))))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  // بيمسح الكاش القديم بتاع العميل ده بس (العملاء التانيين على نفس الدومين)
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf(P) === 0 && k !== C).map(k => caches.delete(k)))));
  self.clients.claim();
});
function slow_(P, req, ign) {
  return new Promise((res, rej) => {
    let done = false;
    const t = setTimeout(() => caches.match(req, { ignoreSearch: ign }).then(c => { if (c && !done) { done = true; res(c); } }), 3000);
    P.then(r => { clearTimeout(t); if (!done) { done = true; res(r); } }, er => { clearTimeout(t); if (!done) { done = true; rej(er); } });
  });
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;               // طلبات جوجل تعدي على طول
  const isUI = u.pathname.indexOf('/ui/') === 0;
  if (!isUI && u.pathname.indexOf(self.registration.scope.replace(location.origin, '')) !== 0) return;   // صفحات عميل تاني
  const net = e.request.method === 'GET' ? new Request(u.href, { cache: 'no-cache' }) : e.request;   // دايماً آخر نسخة من GitHub
  const nav = e.request.mode === 'navigate';
  const home = u.pathname.indexOf('/ctl/') > 0 ? 'ctl/admin.html' : 'emp/index.html';   // 12/20: لو مفيش نت يفتح الصفحة الصح
  const P = fetch(net).then(r => {                         // النت الأول، ولو مفيش نت من الكاش
    if (nav && r.redirected) return Response.redirect(r.url, 302);   // 12/20: فتح صفحة اتحوّلت مايدّيش شاشة بيضا
    if (r.ok && !r.redirected) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r;
  });
  // 12/21 بند ٤٦: صفحة الموظف و config.js — لو النت بطيء (أكتر من 3 ثواني) تفتح من الكاش، والنسخة الجديدة بتتحفظ في الخلفية للمرة الجاية
  const fast = (nav && u.pathname.indexOf('/emp/') > 0) || /\/config\.js$/.test(u.pathname);
  e.respondWith((fast ? slow_(P, e.request, nav) : P).catch(() => caches.match(e.request, { ignoreSearch: isUI || nav }).then(r => r || (isUI ? Response.error() : caches.match(home).then(h => h || caches.match('index.html'))))));
});
