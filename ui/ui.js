/* إشراقة — مكتبة الواجهة المشتركة (ui.js). ملف واحد لكل الصفحات، ومفيش أي alert/confirm/prompt بتوع المتصفح.
 * UI.ask({title,msg,facts:[[اسم,قيمة]],fields:[{k,label,value,type,area,ph,min,max,re,msg,req,opts}],chips,ok,cancel,danger,link,one})
 *    ← Promise: null لو اتلغى، true لو مفيش خانات، أو {k: قيمة}.
 * UI.confirm(title,msg,ok,{danger,facts}) / UI.prompt(title,value,o) / UI.alert(title,msg)
 * UI.toast(نص, 'ok'|'err'|'warn', الحل) — بيختفي لوحده. UI.err(السبب, الحل).
 * UI.busy(زرار, true/false) و UI.track(promise): الزرار اللي اتداس قبلها مباشرة بيتقفل بمؤشر تحميل لحد الرد.
 * UI.steps(عنصر, [أسماء], رقم الخطوة) — UI.help(عنصر, شرح) «؟» — UI.check(خانة, دالة ترجع رسالة الخطأ) — UI.dirty(عنصر) — UI.empty(tbody, أعمدة, رسالة)
 * UI.track(promise, زرار, {quiet, hold}) — 31/12: بيقفل الزرار وجيرانه ويكتب «جاري …»، وبعد الرد النتيجة ثانيتين، ولو فشل رسالة «العملية ما اتمّتش».
 * وكمان: تأثير الضغط على كل زرار (اهتزاز خفيف) — قاعدة دائمة في البرنامج. */
(function () {
  if (window.UI) return;
  var d = document, U = {};
  function el(t, c, txt) { var e = d.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  function css() { if (d.getElementById('uiCss') || d.querySelector('link[href*="/ui/ui.css"]')) return;
    var l = el('link'); l.id = 'uiCss'; l.rel = 'stylesheet'; l.href = (U.base || '/ui/') + 'ui.css?v=' + U.v; d.head.appendChild(l); }
  U.v = 1;
  try { var me = d.currentScript && d.currentScript.src; if (me) U.base = me.replace(/ui\.js.*$/, ''); } catch (e) {}

  /* ---------- نافذة الحوار ---------- */
  var OPEN = [];
  U.ask = function (o) {
    o = o || {}; css();
    return new Promise(function (done) {
      var f = o.fields || [], w = el('div', 'ui-mdl'), b = el('div', 'ui-box' + (o.danger ? ' ui-danger' : ''));
      w._uiOp = U.opener();   // 31/12: الزرار اللي فتح النافذة هو اللي يتقفل ويتلوّن بعد التأكيد
      b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true');
      var h = el('h3'); h.textContent = (o.danger ? '⚠️ ' : '') + (o.title || ''); b.appendChild(h);
      if (o.msg) b.appendChild(el('div', 'ui-mm', o.msg));
      if (o.img && /^data:image\/(jpeg|png);base64,/.test(o.img)) { var im = el('img', 'ui-img', ''); im.src = o.img; im.alt = ''; b.appendChild(im); }
      if (o.link && o.link.href) { var a = el('a', '', o.link.text || o.link.href); a.href = o.link.href; a.target = '_blank'; a.rel = 'noopener'; a.style.cssText = 'display:block;margin:4px 0 8px;font-weight:bold'; b.appendChild(a); }
      if (o.facts && o.facts.length) {
        var t = el('table', 'ui-facts');
        o.facts.forEach(function (x) { if (!x) return; var r = t.insertRow(); r.insertCell().textContent = x[0]; r.insertCell().textContent = x[1] == null ? '' : x[1]; });
        b.appendChild(t);
      }
      var ins = [];
      f.forEach(function (x) {
        var l = el('label', 'ui-fl', x.label || ''), i;
        if (x.opts) { i = el('select'); x.opts.forEach(function (op) { var v = op && op.v != null ? op.v : op, n = op && op.t != null ? op.t : op; var q = el('option', '', n); q.value = v; i.appendChild(q); }); }
        else if (x.area) { i = el('textarea'); i.rows = x.rows || 4; }
        else { i = el('input'); i.type = x.type || 'text'; if (x.max != null && x.type === 'number') i.max = x.max; if (x.minv != null) i.min = x.minv; }
        if (x.value != null) i.value = x.value;
        if (x.ph) i.placeholder = x.ph;
        if (x.type === 'tel' || x.type === 'number' || x.type === 'email' || x.ltr) i.dir = 'ltr';
        i.setAttribute('data-k', x.k);
        var er = el('div', 'ui-ferr'); l.appendChild(i); l.appendChild(er); b.appendChild(l);
        ins.push({ x: x, i: i, e: er });
        U.check(i, function (v) { return fieldErr(x, v); }, er);
      });
      if (o.chips && o.chips.length) {
        var cw = el('div', 'ui-chips');
        o.chips.forEach(function (c) { var cb = el('button', '', c); cb.type = 'button'; cb.onclick = function () { if (ins[0]) { ins[0].i.value = c; ins[0].i.focus(); ins[0].i.dispatchEvent(new Event('input')); } }; cw.appendChild(cb); });
        b.appendChild(cw);
      }
      var ge = el('div', 'ui-ferr'); if (o.err) ge.textContent = o.err; b.appendChild(ge);
      var mb = el('div', 'ui-mb'), ok = el('button', 'ui-btn' + (o.danger ? ' ui-red' : ''), o.ok || 'تمام'), cn = el('button', 'ui-btn ui-sec', o.cancel || 'رجوع');
      ok.type = cn.type = 'button'; mb.appendChild(ok); if (!o.one) mb.appendChild(cn); b.appendChild(mb);
      w.appendChild(b);
      var close = function (v) { w.remove(); d.removeEventListener('keydown', key, true); OPEN.splice(OPEN.indexOf(w), 1); done(v); };
      var go = function () {
        var v = {}, bad = null;
        ins.forEach(function (z) { var val = z.x.opts ? z.i.value : String(z.i.value).trim(); if (z.x.oneSpace) val = val.replace(/\s+/g, ' ');
          v[z.x.k] = val; var m = fieldErr(z.x, val); z.e.textContent = m || ''; z.i.classList.toggle('ui-bad-in', !!m); if (m && !bad) bad = z.i; });
        if (bad) { bad.focus(); return; }
        close(f.length ? v : true);
      };
      var key = function (e) {
        if (OPEN[OPEN.length - 1] !== w) return;
        if (e.key === 'Escape') { e.preventDefault(); close(null); }
        if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && e.target.tagName !== 'BUTTON') { e.preventDefault(); go(); }
      };
      ok.onclick = go; cn.onclick = function () { close(null); };
      w.addEventListener('click', function (e) { if (e.target === w && !o.one) close(null); });
      d.addEventListener('keydown', key, true);
      d.body.appendChild(w); OPEN.push(w);
      setTimeout(function () { var fi = ins[0] && ins[0].i; (fi || ok).focus(); if (fi && fi.select && !o.noSelect && fi.tagName !== 'SELECT') try { fi.select(); } catch (e) {} }, 60);
    });
  };
  function fieldErr(x, v) {
    v = String(v == null ? '' : v);
    var name = x.label ? '«' + String(x.label).split(' (')[0].split(' —')[0] + '» ' : '';
    if (x.req && !v) return x.msg || ('اكتب ' + (x.label ? String(x.label).split(' (')[0] : 'القيمة'));
    if (!v) return (x.min || 0) > 0 ? (x.msg || name + 'اكتب ' + x.min + ' حروف على الأقل') : '';
    if (x.min && v.length < x.min) return x.msg || name + 'اكتب ' + x.min + ' حروف على الأقل';
    if (x.type === 'number') { var n = Number(v); if (!isFinite(n)) return name + 'لازم يكون رقم';
      if (x.minv != null && n < x.minv || x.max != null && n > x.max) return x.msg || name + 'من ' + (x.minv != null ? x.minv : '') + ' لـ ' + x.max; }
    if (x.re && !(x.re instanceof RegExp ? x.re : new RegExp(x.re)).test(v)) return x.msg || name + 'مش مظبوط';
    if (x.fn) return x.fn(v) || '';
    return '';
  }
  U.confirm = function (title, msg, okText, o) { o = o || {};
    return U.ask({ title: title, msg: msg, ok: okText || 'تمام', danger: o.danger, facts: o.facts, link: o.link }).then(function (v) { return !!v; }); };
  U.prompt = function (title, value, o) { o = o || {};
    return U.ask({ title: title, msg: o.msg || '', ok: o.ok || 'حفظ', danger: o.danger, chips: o.chips, facts: o.facts,
      fields: [{ k: 'v', value: value, type: o.type, area: o.area, min: o.min || 0, req: o.req, re: o.re, msg: o.errMsg, ph: o.ph, label: o.label }] })
      .then(function (v) { return v ? v.v : null; }); };
  U.alert = function (title, msg, o) { o = o || {}; return U.ask({ title: title, msg: msg, ok: o.ok || 'تمام', one: true, danger: o.danger, facts: o.facts, link: o.link }); };

  /* ---------- رسالة صغيرة بتختفي لوحدها ---------- */
  var TT = null, TE = null;
  U.toast = function (t, kind, fix) {
    css();
    if (!TE) { TE = el('div', 'ui-toast'); TE.setAttribute('role', 'status'); TE.setAttribute('aria-live', 'polite'); TE.onclick = function () { TE.style.display = 'none'; }; }
    if (!TE.parentNode && d.body) d.body.appendChild(TE);
    TE.className = 'ui-toast' + (kind ? ' ' + kind : ''); TE.textContent = t || '';
    if (fix) TE.appendChild(el('small', '', fix));
    TE.style.display = '';
    clearTimeout(TT); TT = setTimeout(function () { TE.style.display = 'none'; }, kind === 'err' || fix ? 6000 : 3200);
  };
  U.err = function (why, fix) { U.toast(why || 'حصلت مشكلة', 'err', fix || ''); };
  U.netErr = function () { U.toast('مفيش نت أو النت ضعيف', 'err', 'اتأكد من النت وجرّب تاني'); };

  /* ---------- مؤشر التحميل وقفل الزرار ---------- */
  /* 31/12: أي زرار بيكلّم السيرفر: لحظة الضغط الزرار وجيرانه (الموافقة والرفض مثلاً) يتقفلوا على طول، والزرار اللي اتداس يتلوّن ويكتب «جاري …».
   * لما السيرفر يأكد: الزرار يكتب النتيجة («اتوافق ✓» / «اترفض ✗» / «اتحفظ ✓» …) ثانيتين وبعدها يرجع. لو حصل خطأ أو النت فصل: الزراير ترجع تشتغل ورسالة واضحة إن العملية ما اتمّتش.
   * الزرار اللي بيفتح نافذة (زي الرفض بسبب) هو اللي بيتقفل بعد ما تدوس تأكيد في النافذة. ومفيش دوسة تانية تتبعت والأولى لسه شغالة. */
  var LAST = { b: null, t: 0 }, OUT = { b: null, t: 0 };
  d.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('button, input[type=button], input[type=submit], .btn');
    if (!b) return;
    LAST.b = b; LAST.t = Date.now();
    if (!(b.closest && b.closest('.ui-mdl, .mdl'))) { OUT.b = b; OUT.t = LAST.t; }
  }, true);
  U.opener = function () { return Date.now() - OUT.t < 2500 ? OUT.b : null; };   // U.ask بيحفظه على النافذة
  U.pick = function () {
    if (Date.now() - LAST.t >= 700 || !LAST.b) return null;
    var m = LAST.b.closest && LAST.b.closest('.ui-mdl, .mdl');
    if (!m) return LAST.b;
    if (LAST.b.classList.contains('ui-sec') || LAST.b.classList.contains('cn')) return null;   // «رجوع» في النافذة
    return m._uiOp && m._uiOp.isConnected ? m._uiOp : null;
  };
  var KINDS = [
    [/رفض|ارفض/, 'جاري الرفض...', 'اترفض ✗', 'no', 1],
    [/موافق|وافق|اعتمد|قبول|اقبل/, 'جاري الموافقة...', 'اتوافق ✓', 'ok', 1],
    [/حذف|امسح|مسح نهائي|^\W*مسح/, 'جاري الحذف...', 'اتمسح ✓', 'no', 1],
    [/إخفاء|اخفي|شيل/, 'جاري الإخفاء...', 'اتشال ✓', 'ok', 1],
    [/إلغاء|الغ[يى]|ألغ/, 'جاري الإلغاء...', 'اتلغى ✓', 'no', 1],
    [/إرسال|ابعت|أرسل|ارسل|ابعتها|دعوة/, 'جاري الإرسال...', 'اتبعت ✓', 'ok', 1],
    [/إضافة|ضيف|أضف|اضف|سجّل|تسجيل|انضم/, 'جاري التسجيل...', 'اتسجل ✓', 'ok', 1],
    [/حفظ|احفظ|عدّل|تعديل|غيّر|تغيير|ثبّت/, 'جاري الحفظ...', 'اتحفظ ✓', 'ok', 1],
    [/حدّث كل|حدّث العميل|ارفع|رفع|نسخة|استرجع|فعّل|تفعيل|شغّل|وقّف|إيقاف|اقفل|افتح الشهر|فك|ربط|اربط|تمديد|مدّ|جدد|جدّد/, 'جاري التنفيذ...', 'تم ✓', 'ok', 1]
  ];
  function kindOf(b) {
    var t = (b.getAttribute('data-busy') || b.textContent || b.value || '').replace(/\s+/g, ' ').trim();
    if (b.hasAttribute('data-busy')) return [null, t, b.getAttribute('data-done') || 'تم ✓', 'ok', 1];
    for (var i = 0; i < KINDS.length; i++) if (KINDS[i][0].test(t)) return KINDS[i];
    return null;   // زرار عرض/تحديث: مؤشر التحميل بس
  }
  function grpOf(b) {
    var g = b.closest('[data-grp], .acts, .ui-mb, .mb, .row, td, li, .rq, .ai') || b.parentElement;
    if (!g || g === d.body) return [b];
    var l = [].filter.call(g.querySelectorAll('button, input[type=button], input[type=submit], .btn'), function (x) { return x.closest('.ui-mdl, .mdl') === b.closest('.ui-mdl, .mdl'); });
    return l.length && l.length <= 8 && l.indexOf(b) >= 0 ? l : [b];
  }
  function lockAll(l, on) {
    l.forEach(function (x) {
      if (on) { if (x._uiL) return; x._uiL = 1; x._uiLD = x.disabled; x.disabled = true; x.classList.add('ui-lock'); }
      else { if (!x._uiL) return; x._uiL = 0; x.disabled = !!x._uiLD; x.classList.remove('ui-lock'); }
    });
  }
  U.busy = function (b, on) {
    if (!b) return;
    if (on) { b._uiN = (b._uiN || 0) + 1; if (b._uiB) return; b._uiB = 1; b._uiD = b.disabled; b.disabled = true; b.classList.add('ui-busy'); b.setAttribute('aria-busy', 'true'); }
    else { b._uiN = Math.max(0, (b._uiN || 1) - 1); if (b._uiN || !b._uiB) return; b._uiB = 0; b.disabled = !!b._uiD; b.classList.remove('ui-busy'); b.removeAttribute('aria-busy'); }
  };
  function failOf(r) {
    if (!r || typeof r !== 'object') return '';
    if (r.ok !== false || r.needpw || r.wcode || r.auth === false || r.queued || r.prev_only || r.moved) return '';
    return r.error || r.msg || 'حصلت مشكلة';
  }
  U.track = function (p, btn, o) {
    o = o || {};
    var b = btn || U.pick();
    if (!b || !p || !p.then) return p;
    if (b.closest && b.closest('.ui-mdl')) return p;   // زرار نافذة اتقفلت خلاص
    if (!b._uiT) {   // أول طلب للزرار ده: قفل وتلوين
      var k = kindOf(b), l = k ? grpOf(b) : [b];   // زراير العرض/التابات: هي بس، علشان التنقل مايتقفلش
      b._uiT = { k: k, l: l, h: b.innerHTML, w: b.style.minWidth };
      if (b.offsetWidth) b.style.minWidth = b.offsetWidth + 'px';
      lockAll(l, true);
      if (k) { b.textContent = k[1]; b.classList.add('ui-press', 'ui-press-' + k[3]); }
    }
    b._uiTN = (b._uiTN || 0) + 1;
    U.busy(b, true);
    var end = function (r, net) {
      U.busy(b, false); b._uiTN--;
      if (b._uiTN > 0) return;
      var T = b._uiT; if (!T) return;
      var bad = net ? (o.quiet ? '' : 'net') : failOf(r);
      var back = function () { if (b._uiT !== T) return; b._uiT = null; b.innerHTML = T.h; b.style.minWidth = T.w; b.classList.remove('ui-press', 'ui-press-ok', 'ui-press-no', 'ui-done', 'ui-done-ok', 'ui-done-no'); lockAll(T.l, false); };
      if (net || bad) {
        back();
        if (o.quiet) return;
        if (bad === 'net') U.toast('العملية ما اتمّتش ✖ — مفيش نت أو النت ضعيف', 'err', 'مفيش حاجة اتعملت. اتأكد من النت ودوس تاني');
        else U.toast('العملية ما اتمّتش ✖ — ' + bad, 'err', r && r.busy ? 'جرّب تاني بعد دقيقة' : '');
        return;
      }
      if (!T.k || !b.isConnected || (r && r.ok === false)) { back(); return; }   // كلمة سر/كود مطلوب: يرجع على طول
      b.classList.remove('ui-press', 'ui-press-ok', 'ui-press-no'); b.classList.add('ui-done', 'ui-done-' + (r && r.ok === false ? 'no' : T.k[3]));
      b.textContent = T.k[2];
      var row = b.closest('tr, .rq, .ai, li, .card');
      if (row && T.k[4] && /رفض|موافق|وافق|اعتمد|حذف|امسح|إخفاء|إلغاء/.test(T.h)) row.classList.add('ui-row-' + T.k[3]);
      setTimeout(function () { if (row) row.classList.remove('ui-row-ok', 'ui-row-no'); back(); }, o.hold || 2000);
    };
    p.then(function (r) { end(r, false); }, function () { end(null, true); });
    return p;
  };

  /* ---------- شريط الخطوات ---------- */
  U.steps = function (host, names, cur) {
    if (!host) return; var ul = el('ol', 'ui-steps'); ul.setAttribute('aria-label', 'الخطوات');
    names.forEach(function (n, i) { var li = el('li', i < cur ? 'done' : i === cur ? 'cur' : '', n); if (i === cur) li.setAttribute('aria-current', 'step'); ul.appendChild(li); });
    host.innerHTML = ''; host.appendChild(ul);
  };

  /* ---------- «؟» شرح قصير ---------- */
  var POP = null;
  function popClose() { if (POP) { POP.remove(); POP = null; } }
  U.help = function (after, text) {
    css(); var q = el('button', 'ui-q', '؟'); q.type = 'button'; q.setAttribute('aria-label', 'شرح');
    q.onclick = function (e) {
      e.stopPropagation(); var same = POP && POP._q === q; popClose(); if (same) return;
      POP = el('div', 'ui-pop', text); POP._q = q; d.body.appendChild(POP);
      var r = q.getBoundingClientRect(), pw = Math.min(300, innerWidth - 20);
      POP.style.top = (r.bottom + scrollY + 6) + 'px';
      POP.style.left = Math.max(10 + scrollX, Math.min(r.left + scrollX - pw / 2, scrollX + innerWidth - pw - 10)) + 'px';
    };
    if (after && after.parentNode) after.parentNode.insertBefore(q, after.nextSibling);
    return q;
  };
  d.addEventListener('click', function (e) { if (POP && !POP.contains(e.target)) popClose(); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') popClose(); });
  U.helpAll = function (root) { [].forEach.call((root || d).querySelectorAll('[data-help]'), function (x) { if (x._uiH) return; x._uiH = 1; U.help(x, x.getAttribute('data-help')); }); };

  /* ---------- التحقق تحت الخانة مباشرة ---------- */
  U.check = function (i, fn, box) {
    if (!i) return;
    if (!box) { box = el('div', 'ui-ferr'); i.parentNode && i.parentNode.insertBefore(box, i.nextSibling); }
    var touched = false;
    var run = function () { var m = fn(i.value) || ''; box.textContent = touched ? m : ''; i.classList.toggle('ui-bad-in', touched && !!m); return !m; };
    i.addEventListener('blur', function () { if (String(i.value).trim()) touched = true; run(); });
    i.addEventListener('input', function () { if (touched) run(); });
    i._uiCheck = function () { touched = true; return run(); };
    return i._uiCheck;
  };
  U.valid = function (root) { var ok = true, first = null;
    [].forEach.call((root || d).querySelectorAll('input, textarea, select'), function (i) { if (i._uiCheck && !i._uiCheck() && ok) { ok = false; first = i; } });
    if (first) first.focus(); return ok; };

  /* ---------- تنبيه التعديلات اللي ماتحفظتش ---------- */
  var DIRTY = [];
  U.dirty = function (root) {
    if (!root || root._uiDirty) return; root._uiDirty = { on: false };
    var mark = function (e) { var t = e && e.target; if (t && (t.type === 'file' || t.closest && t.closest('[data-nodirty]'))) return; root._uiDirty.on = true; };
    root.addEventListener('input', mark); root.addEventListener('change', mark);
    DIRTY.push(root);
  };
  U.clean = function (root) { if (root && root._uiDirty) root._uiDirty.on = false; };
  U.isDirty = function (root) { return root ? !!(root._uiDirty && root._uiDirty.on) : DIRTY.some(function (r) { return r._uiDirty.on && r.isConnected; }); };
  window.addEventListener('beforeunload', function (e) { if (U.isDirty()) { e.preventDefault(); e.returnValue = ''; return ''; } });
  /* قبل ما تسيب جزء فيه تعديل جوه نفس الصفحة: UI.leave(root) ← true لو ينفع يمشي */
  U.leave = function (root) {
    if (!U.isDirty(root)) return Promise.resolve(true);
    return U.confirm('فيه تعديلات ماتحفظتش', 'لو خرجت دلوقتي التعديلات دي هتضيع.', 'اخرج من غير حفظ', { danger: true })
      .then(function (y) { if (y) U.clean(root); return y; });
  };

  /* ---------- الجداول الفاضية ---------- */
  U.empty = function (tb, cols, text) { if (!tb) return; tb.innerHTML = ''; var r = tb.insertRow(), c = r.insertCell(); c.colSpan = cols || 1; c.className = 'ui-empty'; c.textContent = text; };

  /* ---------- تأثير الضغط على كل زرار ---------- */
  if (!window.ISH_SHAKE) {
    window.ISH_SHAKE = 1;
    var SEL = 'button, [role="button"], input[type="button"], input[type="submit"], input[type="reset"], .btn, .ni';
    var shake = function (x) { if (!x || x.disabled) return; x.classList.remove('ish-shake'); void x.offsetWidth; x.classList.add('ish-shake'); };
    d.addEventListener('pointerdown', function (e) { shake(e.target.closest && e.target.closest(SEL)); }, true);
    d.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches(SEL)) shake(e.target); }, true);
    d.addEventListener('animationend', function (e) { if (e.animationName === 'ishShake') e.target.classList.remove('ish-shake'); }, true);
  }
  window.UI = U;
  if (d.head) css();
})();

/* 24/12: الكيبورد على الموبايل — بنعرف طوله ونطلّع النوافذ فوقه (كل الصفحات اللي بتستخدم المكتبة) */
(function(){
  var vv = window.visualViewport; if (!vv) return;
  var f = function(){ var kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop); document.documentElement.style.setProperty('--kb', (kb > 60 ? kb : 0) + 'px'); };
  vv.addEventListener('resize', f); vv.addEventListener('scroll', f);
  document.addEventListener('focusin', function(e){ var t = e.target; if (t && t.closest && t.closest('.ui-box,.mbox') && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) setTimeout(function(){ try { t.scrollIntoView({ block: 'center' }); } catch (x) {} }, 300); });
})();
