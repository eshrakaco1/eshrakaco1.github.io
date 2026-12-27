/* إشراقة — مرحلة 27/12 بند ٧: بصمة الـQR (صفحة الموظف والمصرح)
   المصرح: «📱 اعرض QR الموقع» ← كود بيتغيّر كل دقيقة (27/12-ب: كان 20 ثانية)، متوقّع من مفتاح اليوم (بيشتغل حتى لو النت قطع، والشاشة ما بتطفيش).
   الموظف: «📷 بصمة QR» أو لما السيرفر يقول «الموقع ده بالـQR» ← الكاميرا الخلفية تمسح الكود ← البصمة بتمشي بنفس قواعدها
   (الصورة، الطابور لو السيستم مشغول، البصمة من غير نت بوقت الضغطة). الكود صالح دقيقتين من وقت ظهوره علشان وقت التحميل والزحمة. */
(function(){
  'use strict';
  var W = window, Q = W.QRM = {};
  var $$ = function(id){ return document.getElementById(id); };
  var KP = W.KP || 'ish_';
  var SLOT = 60000,   // 27/12-ب: دقيقة؛ والسيرفر بيبعت slot_ms فبنمشي عليه
      RX = /^ESQ1\.[A-Za-z0-9]{8}\.\d{6,}\.[A-Za-z0-9_-]{8,}$/;
  var lib = function(src, g){
    if (W[g]) return Promise.resolve(W[g]);
    return new Promise(function(ok, bad){ var s = document.createElement('script'); s.src = src; s.onload = function(){ W[g] ? ok(W[g]) : bad(); }; s.onerror = function(){ s.remove(); bad(); }; document.head.appendChild(s); });
  };
  var css = document.createElement('style');
  css.textContent = [
    '.qrov{position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px;box-sizing:border-box;text-align:center}',
    '.qrov.show{background:#fff;color:#0f1620}',
    '.qrov.scan{background:#000;color:#fff}',
    '.qrov h3{margin:0;font-size:20px}',
    '.qrov .qsite{font-size:22px;font-weight:800;color:#12365a}',
    '.qrov canvas.qc{width:min(82vw,62vh);height:min(82vw,62vh);image-rendering:pixelated;background:#fff}',
    '.qrov .qbar{width:min(82vw,62vh);height:10px;border-radius:6px;background:#e5e7eb;overflow:hidden}',
    '.qrov .qbar i{display:block;height:100%;background:#4a7aab;transition:width .25s linear}',
    '.qrov .qn{font-size:14px;color:#374151;max-width:520px;line-height:1.6}',
    '.qrov.scan .qn{color:#e5e7eb}',
    '.qrov .qw{color:#b45309;font-weight:700}',
    '.qrov video{width:min(92vw,70vh);height:min(92vw,70vh);object-fit:cover;border-radius:14px;background:#111}',
    '.qrov .qfr{position:relative}',
    '.qrov .qfr:after{content:"";position:absolute;inset:14%;border:4px solid #4ade80;border-radius:14px;box-shadow:0 0 0 2000px rgba(0,0,0,.25);pointer-events:none}',
    '.qrov .qbt{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}',
    '.qrov button{font:inherit;font-size:17px;font-weight:700;border:0;border-radius:12px;padding:12px 22px;min-height:48px;cursor:pointer;transition:transform .08s,filter .08s}',
    '.qrov button:active{transform:scale(.96);filter:brightness(.9)}',
    '.qrov .qx{background:#e5e7eb;color:#111827}.qrov .qok{background:#1f9d55;color:#fff}.qrov .qout{background:#d64545;color:#fff}',
    '.qrov select{font:inherit;font-size:16px;padding:8px;border-radius:10px;min-height:44px}',
    '#bQr{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:10px;min-height:52px;border:2px solid #4a7aab;background:#fff;color:#12365a;font:inherit;font-size:18px;font-weight:800;border-radius:14px;cursor:pointer;transition:transform .08s}',
    '#bQr:active{transform:scale(.97);background:#eef3f9}',
    'body.dark #bQr{background:#1f2937;color:#e5e7eb}'
  ].join('\n');
  document.head.appendChild(css);

  /* ---------- الأدوات ---------- */
  var b64d = function(s){ s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  var b64e = function(u){ var s = ''; for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  var ymdCairo = function(ms){ try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms)); } catch (e) { return new Date(ms + 7200000).toISOString().slice(0, 10); } };
  var keyCache = {};
  function sign(dayKeyB64, id, slot){
    var k = dayKeyB64 + '|';
    var p = keyCache[k] ? Promise.resolve(keyCache[k]) : crypto.subtle.importKey('raw', b64d(dayKeyB64), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']).then(function(x){ keyCache[k] = x; return x; });
    return p.then(function(ck){ return crypto.subtle.sign('HMAC', ck, new TextEncoder().encode(id + '|' + slot)); })
      .then(function(sig){ return b64e(new Uint8Array(sig).slice(0, 9)); });
  }
  Q.sign = sign;
  var lsGet = function(k){ try { return JSON.parse(localStorage.getItem(KP + k) || 'null'); } catch (e) { return null; } };
  var lsSet = function(k, v){ try { localStorage.setItem(KP + k, JSON.stringify(v)); } catch (e) {} };
  var vib = function(n){ try { if (navigator.vibrate) navigator.vibrate(n); } catch (e) {} };

  /* ---------- شاشة المصرح ---------- */
  var SH = null;
  function fetchKey(site){
    return W.api({ action: 'qr_key', t: W.token, site: site || '' }).then(function(r){
      if (!r || !r.ok) throw new Error((r && (r.error || r.msg)) || 'مش قادر أجيب كود الموقع');
      var c = lsGet('qrk') || {}; c[r.site] = { id: r.id, keys: r.keys, off: Number(r.srv) - Date.now(), at: Date.now() }; lsSet('qrk', c);
      return { site: r.site, sites: r.sites || [r.site], k: c[r.site] };
    });
  }
  Q.show = function(site){
    var sites = (W.boot && W.boot.qr_sites) || [];
    site = site || lsGet('qrlast') || sites[0] || '';
    if (sites.indexOf(site) < 0) site = sites[0] || '';
    if (!W.crypto || !crypto.subtle) { W.toast && W.toast('الموبايل ده مش بيدعم شاشة الـQR', 'err', 'حدّث المتصفح (Chrome) وجرّب تاني'); return; }
    Q.close();
    var ov = document.createElement('div'); ov.className = 'qrov show'; ov.setAttribute('role', 'dialog');
    ov.innerHTML = '<h3>كود البصمة</h3>' + (sites.length > 1 ? '<select class="qsel">' + sites.map(function(s){ return '<option' + (s === site ? ' selected' : '') + '>' + (W.escH ? W.escH(s) : s) + '</option>'; }).join('') + '</select>' : '') +
      '<div class="qsite"></div><canvas class="qc" width="10" height="10"></canvas><div class="qbar"><i></i></div>' +
      '<div class="qn">الكود بيتغيّر كل دقيقة. سيب الشاشة مفتوحة وعلّي الإضاءة — الموظف يدوس «📷 بصمة QR» ويوجّه الكاميرا على الكود. <span class="qw"></span></div>' +
      '<div class="qbt"><button type="button" class="qx">✕ قفل الشاشة</button></div>';
    document.body.appendChild(ov);
    SH = { ov: ov, site: site, k: null, tm: 0, wl: null, last: '' };
    ov.querySelector('.qx').onclick = Q.close;
    var sel = ov.querySelector('.qsel'); if (sel) sel.onchange = function(){ lsSet('qrlast', sel.value); Q.show(sel.value); };
    lsSet('qrlast', site);
    ov.querySelector('.qsite').textContent = '📍 ' + site;
    var cache = (lsGet('qrk') || {})[site];
    if (cache) SH.k = cache;
    var warn = function(t){ var w = ov.querySelector('.qw'); if (w) w.textContent = t || ''; };
    var refresh = function(){
      if (navigator.onLine === false) return;
      fetchKey(site).then(function(r){ if (SH && SH.site === site) { SH.k = r.k; warn(''); } })
        .catch(function(e){ if (!SH || !SH.k) warn(e.message || 'مفيش نت — الشاشة محتاجة نت أول مرة بس'); });
    };
    refresh();
    var lastRef = Date.now();
    var draw = function(){
      if (!SH || SH.ov !== ov) return;
      var k = SH.k;
      if (k) {
        var SL = +k.slot_ms > 0 ? +k.slot_ms : SLOT, now = Date.now() + (k.off || 0), slot = Math.floor(now / SL), ymd = ymdCairo(slot * SL), dk = k.keys && k.keys[ymd];
        ov.querySelector('.qbar i').style.width = (100 - ((now % SL) / SL) * 100) + '%';
        if (!dk) warn('مفتاح النهارده مش موجود — افتح النت دقيقة علشان الكود يتحدّث');
        else if (SH.last !== k.id + slot) {
          var want = k.id + slot; SH.last = want;
          sign(dk, k.id, slot).then(function(sg){ if (SH && SH.last === want) paint('ESQ1.' + k.id + '.' + slot + '.' + sg); }).catch(function(){ warn('الموبايل ده مش قادر يعمل الكود'); });
        }
      }
      if (Date.now() - lastRef > 30 * 60000) { lastRef = Date.now(); refresh(); }
      SH.tm = setTimeout(draw, 250);
    };
    var paint = function(txt){
      lib('/ui/lib/qrcode.js?v=1.4.4', 'qrcode').then(function(qrcode){
        if (!SH || SH.ov !== ov) return;
        var q = qrcode(0, 'M'); q.addData(txt); q.make();
        var n = q.getModuleCount(), m = 4, cv = ov.querySelector('canvas.qc'), sz = n + m * 2, sc = 8;
        cv.width = cv.height = sz * sc; var g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#000';
        for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect((c + m) * sc, (r + m) * sc, sc, sc);
      }).catch(function(){ warn('مش قادر أحمّل أداة الكود — افتح النت مرة'); });
    };
    draw();
    var wake = function(){ try { if (navigator.wakeLock && document.visibilityState === 'visible') navigator.wakeLock.request('screen').then(function(l){ if (SH) SH.wl = l; }).catch(function(){}); } catch (e) {} };
    wake(); SH.vis = function(){ if (document.visibilityState === 'visible') { wake(); if (SH) SH.last = ''; } }; document.addEventListener('visibilitychange', SH.vis);
    try { history.pushState({ qr: 1 }, ''); SH.pop = function(){ Q.close(true); }; W.addEventListener('popstate', SH.pop); } catch (e) {}
  };
  Q.close = function(fromBack){
    if (!SH) return;
    clearTimeout(SH.tm); try { if (SH.wl) SH.wl.release(); } catch (e) {}
    document.removeEventListener('visibilitychange', SH.vis); if (SH.pop) W.removeEventListener('popstate', SH.pop);
    SH.ov.remove(); var hadPop = !!SH.pop; SH = null;
    if (hadPop && fromBack !== true) try { history.back(); } catch (e) {}
  };

  /* ---------- الماسح عند الموظف ---------- */
  function scan(title){
    return new Promise(function(done){
      var ov = document.createElement('div'); ov.className = 'qrov scan'; ov.setAttribute('role', 'dialog');
      ov.innerHTML = '<h3>' + (title || 'امسح كود البصمة') + '</h3><div class="qfr"><video playsinline muted autoplay></video></div>' +
        '<div class="qn">وجّه الكاميرا على الكود اللي على موبايل المصرح لحد ما الموبايل يهز.</div><div class="qbt"><button type="button" class="qx">رجوع</button></div>';
      document.body.appendChild(ov);
      var v = ov.querySelector('video'), stream = null, fin = false, det = null, cv = document.createElement('canvas'), tm = 0, t0 = Date.now();
      var end = function(tok){
        if (fin) return; fin = true; clearTimeout(tm);
        try { if (stream) stream.getTracks().forEach(function(t){ t.stop(); }); } catch (e) {}
        ov.remove(); done(tok || null);
      };
      ov.querySelector('.qx').onclick = function(){ end(null); };
      var check = function(txt){ txt = String(txt || '').trim(); if (RX.test(txt)) { vib(80); end(txt); return true; } return false; };
      var tick = function(){
        if (fin) return;
        if (Date.now() - t0 > 90000) { end(null); W.toast && W.toast('ما قريتش الكود', 'err', 'قرّب الموبايل من الكود وخلي الإضاءة كويسة وجرّب تاني'); return; }
        if (v.readyState < 2) { tm = setTimeout(tick, 200); return; }
        if (det) {
          det.detect(v).then(function(a){ if (!(a && a.some(function(x){ return check(x.rawValue); }))) tm = setTimeout(tick, 180); })
            .catch(function(){ det = null; tm = setTimeout(tick, 100); });
          return;
        }
        if (!W.jsQR) { tm = setTimeout(tick, 250); return; }
        var w = v.videoWidth, h = v.videoHeight, s = Math.min(1, 640 / Math.max(w, h)); cv.width = Math.round(w * s); cv.height = Math.round(h * s);
        var g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(v, 0, 0, cv.width, cv.height);
        var r = W.jsQR(g.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, { inversionAttempts: 'dontInvert' });
        if (!(r && check(r.data))) tm = setTimeout(tick, 220);
      };
      var useDet = function(){
        try { if ('BarcodeDetector' in W) return W.BarcodeDetector.getSupportedFormats().then(function(f){ if (f.indexOf('qr_code') >= 0) det = new W.BarcodeDetector({ formats: ['qr_code'] }); }).catch(function(){}); } catch (e) {}
        return Promise.resolve();
      };
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { end(null); W.toast && W.toast('الموبايل ده مش بيفتح الكاميرا من الصفحة', 'err', 'افتح التطبيق من Chrome وحدّثه'); return; }
      navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }).then(function(s){
        if (fin) { s.getTracks().forEach(function(t){ t.stop(); }); return; }
        stream = s; v.srcObject = s; var pl = v.play(); if (pl && pl.catch) pl.catch(function(){});
        useDet().then(function(){ if (!det) lib('/ui/lib/jsQR.js?v=1.4.0', 'jsQR').catch(function(){ end(null); W.toast && W.toast('مش قادر أحمّل أداة قراية الكود', 'err', 'افتح النت مرة وجرّب تاني'); }); tick(); });
      }).catch(function(){
        end(null);
        W.toast && W.toast('الكاميرا مقفولة', 'err', 'اسمح للتطبيق بالكاميرا: الإعدادات ← التطبيقات ← Chrome ← الأذونات ← الكاميرا ← سماح، وبعدين جرّب تاني');
      });
    });
  }
  Q.scan = scan;
  var setTok = function(t){ W.QRT = t; W.QRT_AT = Date.now(); };
  Q.tok = function(){ return W.QRT && Date.now() - (W.QRT_AT || 0) < 150000 ? W.QRT : ''; };
  Q.clear = function(){ W.QRT = null; W.QRT_AT = 0; };
  function pickType(){
    var inV = $$('bIn') && !$$('bIn').classList.contains('hide'), outV = $$('bOut') && !$$('bOut').classList.contains('hide');
    return new Promise(function(done){
      var ov = document.createElement('div'); ov.className = 'qrov show';
      ov.innerHTML = '<h3>✔ الكود اتقرا</h3><div class="qn">دوس على البصمة اللي عايزها:</div><div class="qbt">' +
        (inV || !outV ? '<button type="button" class="qok" data-t="IN">حضور</button>' : '') + (outV || !inV ? '<button type="button" class="qout" data-t="OUT">انصراف</button>' : '') +
        '<button type="button" class="qx">رجوع</button></div>';
      document.body.appendChild(ov);
      ov.onclick = function(e){ var b = e.target.closest('button'); if (!b) return; ov.remove(); done(b.getAttribute('data-t') || null); };
    });
  }
  Q.go = function(){
    scan().then(function(t){
      if (!t) return;
      setTok(t);
      pickType().then(function(type){ if (!type) { Q.clear(); return; } W.go(type); });   // الضغطة دي نفسها بتفتح الكاميرا الأمامية لو الشركة طالبة صورة
    });
  };
  /* السيرفر قال: الموقع ده بالـQR (need_qr) أو الكود قديم/غلط (qr_bad) ← نمسح ونبعت نفس البصمة تاني */
  Q.need = function(r){
    Q.clear();
    var bad = !!r.qr_bad;
    var ask = W.ask ? W.ask({ title: bad ? '⚠️ الكود ما نفعش' : '📷 البصمة هنا بالـQR', msg: (r.msg || '') + (bad ? '' : '\nاطلب من المصرح يفتح «اعرض QR الموقع» وامسح الكود.'), noInput: true, ok: '📷 افتح الكاميرا' }) : Promise.resolve(true);
    ask.then(function(v){
      if (v == null) { W.result && W.result(false, 'ما اتسجلش!', bad ? 'الكود ما نفعش' : 'الموقع ده البصمة فيه بالـQR', 'دوس «📷 بصمة QR» وامسح الكود اللي على موبايل المصرح'); return; }
      scan().then(function(t){
        if (!t) { W.result && W.result(false, 'ما اتسجلش!', 'ما اتمسحش كود', 'دوس «📷 بصمة QR» وامسح الكود اللي على موبايل المصرح'); return; }
        setTok(t); W.send(W.pending, W.lastCoords, W.lastPlace, W.LAST_REASON, W.LAST_ROK);
      });
    });
  };

  /* ---------- الزراير ---------- */
  Q.boot = function(b){
    if (!b) return;
    var btns = document.querySelector('.btns');
    if (btns) {
      var q = $$('bQr');
      if (!q) { q = document.createElement('button'); q.id = 'bQr'; q.type = 'button'; q.innerHTML = '📷 <span>بصمة QR</span>'; q.title = 'لو موقعك البصمة فيه بالـQR: دوس هنا وامسح الكود اللي على موبايل المصرح'; q.onclick = Q.go;
        var nd = $$('ndL'); btns.insertBefore(q, nd || null); }
      q.classList.toggle('hide', !b.qr);
    }
    var tools = $$('tools');
    if (tools) {
      var s = $$('qrShowBtn');
      if (!s) { s = document.createElement('button'); s.id = 'qrShowBtn'; s.type = 'button'; s.className = 'tool2'; s.innerHTML = (typeof W.IC === 'function' && W.ICP ? (W.ICP.qr || (W.ICP.qr = QR_IC), W.IC('qr')) : '<span style="font-size:24px;line-height:1">📱</span>') + '<span>اعرض QR الموقع</span>';
        s.onclick = function(){ Q.show(); };   // 27/12-ب بند ٧: أيقونة + كلام في سطر واحد زي باقي أزرار المصرح
        tools.appendChild(s); }
      s.classList.toggle('hide', !(b.qr_sites && b.qr_sites.length));
      if (b.qr_sites && b.qr_sites.length) tools.classList.remove('hide');
    }
  };
  var QR_IC = '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4M20 17v3"/>';
  if (W.boot) Q.boot(W.boot);
})();
