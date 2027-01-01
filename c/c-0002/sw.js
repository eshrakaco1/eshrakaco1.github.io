// خدمة بسيطة: بتخلي الصفحة قابلة للتثبيت وتفتح بسرعة. التسجيل نفسه لازم نت.
// إشراقة: الملف ده واحد لكل العملاء — اسم الكاش بياخد اسم فولدر العميل من config.js.
// اللوحة بتكبّر رقم V لكل عميل مع كل رفع، والصفحة المفتوحة بتلاحظ وتعمل ريفرش لوحدها.
const V = 'v60';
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
  // 01/01: وصفحة المتحكم كمان — كانت بتستنى النت للآخر (اتقاس 37 ثانية على نت موبايل ضعيف)
  const fast = (nav && (u.pathname.indexOf('/emp/') > 0 || u.pathname.indexOf('/ctl/') > 0)) || /\/config\.js$/.test(u.pathname);
  e.respondWith((fast ? slow_(P, e.request, nav) : P).catch(() => caches.match(e.request, { ignoreSearch: isUI || nav }).then(r => r || (isUI ? Response.error() : caches.match(home).then(h => h || caches.match('index.html'))))));
});

// 31/12-ب: الإرسال والتطبيق مقفول (أندرويد بس — Background Sync). الصفحة بتحط نسخة من البصمات المحفوظة في IndexedDB،
// وإحنا هنا بنبعتها لما النت يرجع حتى لو التطبيق مقفول. مفيش وقت مضمون (الموبايل هو اللي بيقرر إمتى).
// كل بصمة بمفتاحها (oid) والسيرفر بيرفض التكرار. اللي محتاجة رد الموظف (مكان/سبب) بتستنى لحد ما يفتح التطبيق.
const KP = 'ish_' + SLUG + '_';
const BG_API = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/;
function db_() { return new Promise(ok => { try { const r = indexedDB.open('ish-keep', 1);
  r.onupgradeneeded = () => { try { r.result.createObjectStore('kv'); r.result.createObjectStore('ph'); } catch (e) {} };
  r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch (e) { ok(null); } }); }
function idb_(db, st, k, v) { return new Promise(ok => { try {
  const tx = db.transaction(st, v === undefined ? 'readonly' : 'readwrite'), o = tx.objectStore(st);
  if (v === undefined) { const g = o.get(k); g.onsuccess = () => ok(g.result == null ? null : g.result); g.onerror = () => ok(null); }
  else { if (v === null) o.delete(k); else o.put(v, k); tx.oncomplete = () => ok(true); tx.onerror = tx.onabort = () => ok(null); }
} catch (e) { ok(null); } }); }
function day_(ms) { try { return new Date(ms).toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }); } catch (e) { return String(Math.floor(ms / 864e5)); } }
async function post_(api, b) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 20000);
  try { const r = await fetch(api, { method: 'POST', credentials: 'omit', redirect: 'follow', signal: ac.signal, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(b) }); return await r.json(); }
  finally { clearTimeout(t); }
}
async function bgSend_() {
  const db = await db_(); if (!db) return;
  const cl = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  if (cl.some(c => c.visibilityState === 'visible' && c.url.indexOf('/emp/') > 0)) return;   // التطبيق مفتوح قدام الموظف ← هو اللي بيبعت
  const lk = await idb_(db, 'kv', KP + 'bglock'); if (lk && Date.now() - Number(lk) < 45000) return;   // فيه مرة تانية شغالة
  const s = await idb_(db, 'kv', KP + 'bgq'); if (!s) return;
  let m; try { m = JSON.parse(s); } catch (e) { return; }
  if (!m || !BG_API.test(String(m.api)) || !Array.isArray(m.q) || !m.q.length) return;
  await idb_(db, 'kv', KP + 'bglock', String(Date.now()));
  const done = [], held = {}; let fail = false, mv = '';
  try {
    for (const it of m.q.slice()) {
      const d = day_(it.at); if (held[d]) continue;   // بصمة قبلها في نفس اليوم مستنية رد ← دي تستنى وراها
      const b = Object.assign({}, it), w = b.__w || ''; delete b.__w; delete b.phk;
      if (it.phk) { const ph = await idb_(db, 'ph', it.oid); if (ph && ph.photo) { b.photo = ph.photo; b.thumb = ph.thumb; } }
      let r; try { r = await post_(m.api, b); } catch (e) { fail = true; break; }
      if (r && r.moved && BG_API.test(String(r.moved)) && r.moved !== m.api) { m.api = mv = String(r.moved); try { r = await post_(m.api, b); } catch (e) { fail = true; break; } }
      if (!r || r.busy) { fail = true; break; }   // السيستم مشغول ← نجرب تاني بعدين
      if (r.need_place || r.need_reason) { held[d] = 1; continue; }   // محتاجة رد الموظف ← تستنى لحد ما يفتح التطبيق
      done.push({ oid: it.oid, w: w, ok: !!r.ok, pending: !!r.pending, stale: !!r.stale, m: String(r.msg || r.error || '') });
      m.q = m.q.filter(x => x.oid !== it.oid); if (it.phk) await idb_(db, 'ph', it.oid, null);
    }
  } finally {
    if (done.length) { let o = []; try { o = JSON.parse((await idb_(db, 'kv', KP + 'bgdone')) || '[]') || []; } catch (e) {} await idb_(db, 'kv', KP + 'bgdone', JSON.stringify(o.concat(done).slice(-40))); }
    if (mv) await idb_(db, 'kv', KP + 'bgmv', mv);
    await idb_(db, 'kv', KP + 'bgq', m.q.length ? JSON.stringify(m) : null);
    await idb_(db, 'kv', KP + 'bglock', null);
  }
  if (fail) throw new Error('retry');   // الموبايل يجرب تاني بعدين لوحده
}
self.addEventListener('sync', e => { if (e.tag === 'ish-offq') e.waitUntil(bgSend_()); });
self.addEventListener('periodicsync', e => { if (e.tag === 'ish-offq') e.waitUntil(bgSend_().catch(() => {})); });
