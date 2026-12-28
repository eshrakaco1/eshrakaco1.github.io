/* مرحلة 28-12 ب — صفحة المتحكم بس (بيتحمّل من القالب app/ctl/admin.html)
   ١) خط أكبر وأغمق في كل الشاشات (بيعدّل مقاسات الخطوط والألوان الرمادي في كل الستايلات، حتى اللي الموديولات بتحطها بعدين)
   ٢) منتقي موظف واحد بالبحث (بالاسم أو الرقم) + فلتر القسم — على كل خانة بتختار فيها موظف
   ٣) البحث على اليمين جنب العنوان + كلام البحث موحّد
   ٤) الجزاءات: فلتر قسم + مسافة بين التاريخ والنوع */
(function(){
  var W = window, D = document;
  if (W.S28) return; var S28 = W.S28 = {};
  var $$ = function(id){ return D.getElementById(id); };
  var PH = 'ابحث بالاسم أو رقم الموظف';

  /* ================= ١) الخط ================= */
  function fs(px){
    if (!(px > 0)) return px;
    var n = px < 11 ? px + 2.5 : px < 14 ? px + 2 : px < 16 ? px + 1.5 : px <= 22 ? px + 1 : px;
    return Math.round(n * 2) / 2;
  }
  function rgb(c){
    c = String(c || '').trim().toLowerCase();
    var m = c.match(/^#([0-9a-f]{3,8})$/), r, g, b, a = 1;
    if (m) { var h = m[1]; if (h.length <= 4) h = h.split('').map(function(x){ return x + x; }).join('');
      r = parseInt(h.slice(0, 2), 16); g = parseInt(h.slice(2, 4), 16); b = parseInt(h.slice(4, 6), 16); if (h.length === 8) a = parseInt(h.slice(6, 8), 16) / 255; }
    else if ((m = c.match(/^rgba?\(([^)]+)\)$/))) { var p = m[1].split(/[ ,/]+/).filter(Boolean).map(parseFloat); r = p[0]; g = p[1]; b = p[2]; if (p.length > 3) a = p[3]; }
    else return null;
    return [r, g, b, a];
  }
  /* رمادي متوسط (نص باهت) ← أسود تقريباً. الألوان (أحمر/أخضر/أزرق) والأبيض والفاتح مابيتغيروش */
  function ink(c){
    var v = rgb(c); if (!v || v[3] < .5) return null;
    var mx = Math.max(v[0], v[1], v[2]), mn = Math.min(v[0], v[1], v[2]);
    if (mx - mn > 40) return null;
    var L = (0.299 * v[0] + 0.587 * v[1] + 0.114 * v[2]) / 255;
    if (L > 0.72 || L < 0.02) return null;
    return L < 0.3 ? '#000' : '#262626';
  }
  var DONE = new WeakSet();
  function fixDecl(st){
    var f = st.getPropertyValue('font-size'), m = f && f.match(/^([\d.]+)px$/);
    if (m) st.setProperty('font-size', fs(parseFloat(m[1])) + 'px', st.getPropertyPriority('font-size'));
    var c = st.getPropertyValue('color'), k = c && ink(c);
    if (k) st.setProperty('color', k, st.getPropertyPriority('color'));
    var w = st.getPropertyValue('font-weight');
    if (w === 'normal' || w === '400' || w === 'lighter' || w === '300') st.setProperty('font-weight', '600', st.getPropertyPriority('font-weight'));
  }
  function walk(rules){
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      if (r.media && /print/.test(r.media.mediaText) && !/screen/.test(r.media.mediaText)) continue;
      if (r.style && !DONE.has(r)) { DONE.add(r); try { fixDecl(r.style); } catch (e) {} }
      if (r.cssRules) walk(r.cssRules);
    }
  }
  function sheets(){
    [].forEach.call(D.styleSheets, function(s){
      if (s.ownerNode && s.ownerNode.id === 's28css') return;
      var rr; try { rr = s.cssRules; } catch (e) { return; }
      if (rr) walk(rr);
    });
  }
  function inl(root){
    var L = root.querySelectorAll ? root.querySelectorAll('[style*="font-size"],[style*="color"],[style*="font-weight"]') : [];
    if (root.getAttribute && root.getAttribute('style')) L = [root].concat([].slice.call(L));
    [].forEach.call(L, function(el){ if (el.__s28f || el.closest('#s28x,.epl')) return; el.__s28f = 1; try { fixDecl(el.style); } catch (e) {} });
  }
  S28.fs = fs;

  /* ================= ٢) منتقي الموظف ================= */
  var A2L = function(s){ return String(s || '').replace(/[٠-٩]/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[۰-۹]/g, function(d){ return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); }); };
  var norm = function(s){ return A2L(s).toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/\s+/g, ' ').trim(); };
  var cnum = function(c){ var m = String(c || '').match(/(\d+)\s*$/); return m ? Number(m[1]) : NaN; };
  function wk(code){ var L = W.workers || []; for (var i = 0; i < L.length; i++) if (L[i].code === code) return L[i]; return null; }
  var PROTO = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
  var PIDX = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'selectedIndex');
  var esc = function(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* cfg: { dept: id خانة القسم (اختياري), when: function → true لو المنتقي شغال (غير كده بيظهر الـselect العادي) } */
  function pick(sel, cfg){
    if (!sel || sel.__ep) return; sel.__ep = cfg = cfg || {};
    sel._cb = 1;   // s27 مايعملش خانة بحث تانية عليها
    var cb0 = sel.closest('.cbx'); if (cb0) cb0.classList.add('s28h');   // خانة s27 القديمة تستخبى (الخانة دي مكانها)
    var wrap = D.createElement('span'); wrap.className = 'epk';
    var inp = D.createElement('input'); inp.type = 'text'; inp.className = 'epi'; inp.placeholder = PH; inp.autocomplete = 'off';
    inp.setAttribute('enterkeyhint', 'search'); inp.setAttribute('role', 'combobox'); inp.setAttribute('aria-label', 'الموظف — ' + PH);
    var clr = D.createElement('button'); clr.type = 'button'; clr.className = 'epc'; clr.title = 'امسح البحث'; clr.textContent = '✕';
    var list = D.createElement('div'); list.className = 'epl hide'; list.setAttribute('role', 'listbox');
    sel.parentNode.insertBefore(wrap, sel); wrap.appendChild(inp); wrap.appendChild(clr); wrap.appendChild(list); wrap.appendChild(sel);
    sel.classList.add('eph'); sel.tabIndex = -1;
    var items = [], hi = -1, open = false;
    var on = function(){ return !cfg.when || cfg.when(); };
    function txt(){ var o = sel.options[sel.selectedIndex]; return o ? o.text : ''; }
    function show(){ if (D.activeElement !== inp) inp.value = sel.value || (sel.options[0] && sel.options[0].value === '' && sel.options[0].text.indexOf('اختار') < 0) ? txt() : ''; }
    function sync(){
      var a = on(); wrap.classList.toggle('epoff', !a); sel.classList.toggle('eph', a); sel.tabIndex = a ? -1 : 0;
      inp.disabled = sel.disabled; show();
    }
    S28.syncs.push(sync);
    Object.defineProperty(sel, 'value', { configurable: true, get: function(){ return PROTO.get.call(sel); }, set: function(v){ PROTO.set.call(sel, v); sync(); } });
    Object.defineProperty(sel, 'selectedIndex', { configurable: true, get: function(){ return PIDX.get.call(sel); }, set: function(v){ PIDX.set.call(sel, v); sync(); } });
    new MutationObserver(sync).observe(sel, { childList: true, attributes: true, attributeFilter: ['disabled'] });
    sel.addEventListener('change', sync);
    function dept(){ var d = cfg.dept && $$(cfg.dept); return d ? d.value : ''; }
    function build(q){
      var dk = dept(), nq = norm(q), num = /^\s*[a-z]?-?\s*[\d٠-٩]+\s*$/i.test(q) ? cnum(A2L(q)) : NaN;
      items = [];
      [].forEach.call(sel.options, function(o){
        if (o.value === '' ) { if (!nq) items.push({ v: '', t: o.text, s: 0 }); return; }
        if (dk) { var w = wk(o.value); if (w && (w.dept || '') !== dk) return; }
        var s = 0, t = norm(o.text);
        if (!nq) s = 1;
        else if (!isNaN(num) && cnum(o.value) === num) s = 3;
        else if (norm(o.value) === nq) s = 3;
        else if (t.indexOf(nq) >= 0) s = (t.indexOf(nq) === 0 || t.indexOf(' — ' + nq) >= 0) ? 2 : 1;
        if (s) items.push({ v: o.value, t: o.text, s: s });
      });
      if (nq) items.sort(function(a, b){ return b.s - a.s; });
      hi = items.length ? (nq ? 0 : Math.max(0, items.findIndex(function(x){ return x.v === sel.value; }))) : -1;
      list.innerHTML = items.length ? items.map(function(x, i){
        return '<div class="epo' + (i === hi ? ' on' : '') + (x.v === sel.value ? ' cur' : '') + (x.v === '' ? ' all' : '') + '" role="option" data-i="' + i + '">' + esc(x.t) + '</div>'; }).join('')
        : '<div class="epn">مفيش موظف بالاسم أو الرقم ده' + (dk ? ' في قسم «' + esc(dk) + '»' : '') + (sel.options.length > 1 ? '' : '') + '</div>';
      var h = list.querySelector('.on'); if (h && h.scrollIntoView) try { h.scrollIntoView({ block: 'nearest' }); } catch (e) {}
    }
    function openL(){ if (!on() || inp.disabled) return; open = true; list.classList.remove('hide'); wrap.classList.add('open'); build(inp.value === txt() ? '' : inp.value); }
    function closeL(){ open = false; list.classList.add('hide'); wrap.classList.remove('open'); show(); }
    function choose(i){
      var x = items[i]; if (!x) return;
      var ch = x.v !== sel.value; PROTO.set.call(sel, x.v); closeL(); inp.blur(); show();
      if (ch) sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
    inp.addEventListener('focus', function(){ openL(); setTimeout(function(){ try { inp.select(); } catch (e) {} }, 0); });
    inp.addEventListener('input', function(){ if (!open) openL(); build(inp.value); });
    inp.addEventListener('keydown', function(e){
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!open) openL(); if (!items.length) return;
        hi = (hi + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        [].forEach.call(list.querySelectorAll('.epo'), function(el, i){ el.classList.toggle('on', i === hi); if (i === hi) try { el.scrollIntoView({ block: 'nearest' }); } catch (x) {} }); }
      else if (e.key === 'Enter') { if (open && hi >= 0) { e.preventDefault(); e.stopPropagation(); choose(hi); } }
      else if (e.key === 'Escape') { if (open) { e.stopPropagation(); closeL(); inp.blur(); } }
      else if (e.key === 'Tab') closeL();
    });
    list.addEventListener('mousedown', function(e){ e.preventDefault(); });
    list.addEventListener('click', function(e){ var o = e.target.closest('.epo'); if (o) choose(+o.getAttribute('data-i')); });
    inp.addEventListener('blur', function(){ setTimeout(function(){ if (D.activeElement !== inp) closeL(); }, 120); });
    clr.addEventListener('mousedown', function(e){ e.preventDefault(); });
    clr.addEventListener('click', function(){ inp.value = ''; if (D.activeElement !== inp) inp.focus(); else { openL(); build(''); } });
    if (cfg.dept && $$(cfg.dept) && !$$(cfg.dept).__epd) { $$(cfg.dept).__epd = 1; $$(cfg.dept).addEventListener('change', function(){
      var dk = $$(cfg.dept).value, w = sel.value && wk(sel.value);
      if (dk && w && (w.dept || '') !== dk && cfg.clearOnDept) { PROTO.set.call(sel, ''); sel.dispatchEvent(new Event('change', { bubbles: true })); }
      sync(); }); }
    sync();
  }
  S28.syncs = []; S28.pick = pick;

  /* قسم جديد جنب منتقي في موديول (الجزاءات) */
  function deptSel(id, after, onch){
    if ($$(id)) return $$(id);
    var ds = {}; (W.workers || []).forEach(function(w){ if (w.dept) ds[w.dept] = 1; });
    var dl = (W.DEPTS || []).concat(Object.keys(ds).filter(function(x){ return (W.DEPTS || []).indexOf(x) < 0; }));
    var lb = D.createElement('label'); lb.innerHTML = 'القسم<select id="' + id + '" class="dfsel" style="min-width:0"><option value="">كل الأقسام</option>' + dl.map(function(x){ return '<option>' + esc(x) + '</option>'; }).join('') + '</select>';
    after.parentNode.insertBefore(lb, after.nextSibling);
    if (onch) lb.querySelector('select').addEventListener('change', onch);
    return lb.querySelector('select');
  }
  function lab(el){ return el && el.closest('label'); }

  /* فلترة سجل الجزاءات بالقسم (الصفوف فيها الكود في العمود التاني) */
  function pnDept(){
    var dk = $$('pnFD') ? $$('pnFD').value : '', rows = $$('pnRows'); if (!rows) return;
    var n = 0;
    [].forEach.call(rows.querySelectorAll('tr'), function(tr){
      var td = tr.children[1]; if (!td || tr.children.length < 3) return;
      var w = wk(td.textContent.trim()), ok = !dk || (w && (w.dept || '') === dk);
      tr.classList.toggle('hide', !ok); if (ok) n++;
    });
    var e = $$('pnDN'); if (dk && !n && rows.querySelector('tr')) { if (!e) { e = D.createElement('tr'); e.id = 'pnDN'; e.innerHTML = '<td colspan="9" class="muted">مفيش جزاءات لقسم «' + esc(dk) + '» في الشهر ده.</td>'; rows.appendChild(e); } }
    else if (e) e.remove();
  }

  /* ================= ٣) البحث على اليمين + الكلام الموحّد ================= */
  function searches(){
    [].forEach.call(D.querySelectorAll('#app input.search'), function(s){
      if (s.placeholder !== '🔍 ' + PH) s.placeholder = '🔍 ' + PH;
      if (s.__s28m) return;
      if (s.id === 'pyQ') {   // كشف المرتبات: البحث أول الصف (يمين) والقسم بعده على طول
        var row = s.parentNode; if (row.firstChild !== s) row.insertBefore(s, row.firstChild);
        var dp = lab($$('pyDp')); if (dp && dp.previousElementSibling !== s) row.insertBefore(dp, s.nextSibling);
        s.__s28m = 1; return;   // بيتعمل من أول وجديد مع كل رسم للكشف
      }
      s.__s28m = 1;
      var card = s.closest('.card'); if (!card) return;
      var h = card.querySelector('h2'); if (!h || h.contains(s)) return;
      var hr = h.parentNode;   // صف العنوان
      if (hr === card) return;
      if (s.parentNode !== hr) hr.insertBefore(s, h.nextSibling);
      s.classList.add('s28r');
    });
  }

  /* ================= تطبيق على الشاشات ================= */
  function apply(){
    sheets(); searches();
    pick($$('pWorker'), { dept: 'df_punches' });
    pick($$('fWorker'), { dept: 'fDept' });
    pick($$('skW'), { dept: 'skD' });
    pick($$('lvWorker'), { dept: 'df_logv' });
    if ($$('pnW')) { var dw = deptSel('pnWD', lab($$('pnW'))); if (lab(dw) && lab(dw).nextSibling !== lab($$('pnW'))) lab($$('pnW')).parentNode.insertBefore(lab(dw), lab($$('pnW'))); pick($$('pnW'), { dept: 'pnWD', clearOnDept: true }); }
    if ($$('pnF')) {
      var df = deptSel('pnFD', lab($$('pnF')), function(){ var w = $$('pnF').value && wk($$('pnF').value); if (w && $$('pnFD').value && w.dept !== $$('pnFD').value) { $$('pnF').value = ''; W.S24 && W.S24.pnList(); } else pnDept(); });
      if (lab(df) && lab(df).nextSibling !== lab($$('pnF'))) lab($$('pnF')).parentNode.insertBefore(lab(df), lab($$('pnF')));
      pick($$('pnF'), { dept: 'pnFD' });
    }
    if ($$('wmVal')) pick($$('wmVal'), { when: function(){ return $$('wmTo') && $$('wmTo').value === 'one'; } });
    if ($$('pnRows') && !$$('pnRows').__s28o) { $$('pnRows').__s28o = 1; new MutationObserver(function(){ if (!$$('pnRows').__busy) { $$('pnRows').__busy = 1; pnDept(); $$('pnRows').__busy = 0; } }).observe($$('pnRows'), { childList: true }); }
    skQs();
    if ($$('wmTo') && !$$('wmTo').__s28) { $$('wmTo').__s28 = 1; $$('wmTo').addEventListener('change', function(){ S28.syncs.forEach(function(f){ f(); }); }); }
  }

  /* ---------- سركي الموظف: دليل الألوان وكل الشرح جوه «؟» (الجدول يطلع لفوق) ---------- */
  function modal(title, html){
    var w = D.createElement('div'); w.className = 'mdl';
    w.innerHTML = '<div class="mbox rpbox s28m" role="dialog"><h3>' + title + '</h3><div class="mm" style="white-space:normal">' + html + '</div><div class="mb"><button type="button" class="btn pri ok">تمام</button></div></div>';
    var key = function(e){ if (e.key === 'Escape') close(); };
    var close = function(){ if (w.parentNode) w.parentNode.removeChild(w); D.removeEventListener('keydown', key); };
    w.querySelector('.ok').onclick = close; w.onclick = function(e){ if (e.target === w) close(); };
    D.addEventListener('keydown', key); D.body.appendChild(w); w.querySelector('.ok').focus();
  }
  S28.modal = modal;
  W.skLegend = function(){
    var lg = $$('skLg'), ep = $$('skEpN'), epTxt = ep && !ep.classList.contains('hide') && ep.textContent.trim() ? '<h4>📅 قبض مبكر</h4><p>' + ep.innerHTML + '</p>' : '';
    modal('؟ سركي الموظف — دليل الألوان وطريقة الاستخدام',
      '<h4>🎨 دليل الألوان</h4><div class="legend s28lg">' + (lg ? lg.innerHTML : '') + '</div>' +
      '<p>لون الصف بيقولك حالة اليوم: الرمادي الفاتح = الإجازة الأسبوعية، الأزرق الفاتح = يوم راحة طلبه الموظف، الأحمر الفاتح = بصمة من موقع مش متسجل، الأسود والكتابة بيضا = إجازة رسمية، الأصفر = في تصريح لسه مستني أو اترفض، البنفسجي = تعديل يدوي من المتحكم (ومكتوب نوعه)، الأخضر = أيام «قبض مبكر» متحسبة تقدير.</p>' +
      '<h4>👤 اختيار الموظف</h4><ol><li>اختار «القسم» الأول لو عايز تضيّق القايمة (أو سيبه «كل الأقسام»).</li><li>في خانة «الموظف» اكتب جزء من الاسم أو رقم الموظف (مثلاً 7 أو E-007) وهتظهر قايمة، دوس على الموظف أو اختاره بالأسهم وEnter.</li><li>زرار ✕ جوه الخانة بيفضّيها عشان تكتب من الأول.</li><li>زراير ▲▼ (أو PageUp / PageDown من الكيبورد) بتنقلك للموظف اللي قبله أو بعده في القايمة بعد فلتر القسم.</li><li>اختار «الشهر» والسركي بيتحمّل لوحده.</li></ol>' +
      '<h4>✏️ تعديل بصمة</h4><p>دوس دبل كليك على أي يوم في الجدول يفتحلك شباك تعديل واحد فيه وقت الحضور والانصراف وتاريخ الانصراف (لو الشغل عدّى نص الليل) والموقع، وتقدر تسجّل انصراف أو تلغي البصمة أو تسيبها بملاحظة. لو الحضور بعد الانصراف السيستم بيرفض الحفظ ويقولك.</p>' +
      '<h4>📥 إكسيل</h4><p>«⬇️ نموذج فاضي» بينزّل ملف عام للشهر من غير اسم موظف، و«📋 لصق من إكسيل» بيلصق على الموظف اللي مختاره في الشاشة. جنب كل زرار علامة «؟» فيها الخطوات بالتفصيل. زرار «Excel» بينزّل السركي زي ما هو قدامك، و«طباعة / PDF» بيطبعه (ودليل الألوان بيطلع في الطباعة).</p>' +
      epTxt + '<p>الشرح الكامل في «مساعدة»، وتقدر تسأل «اسأل إشراقة».</p>');
  };
  var TPL_HOW = '<ol><li>اختار «الشهر» فوق (مش لازم تختار موظف).</li><li>دوس «⬇️ نموذج فاضي» وهينزل ملف إكسيل عام للشهر ده: التواريخ مكتوبة، ومن غير اسم أو رقم موظف، فتقدر تستخدمه لأي موظف.</li><li>افتحه واملا لكل يوم: وقت الحضور، وقت الانصراف، الموقع، وساعة الراحة (لو فيه). اليوم اللي الموظف ماجاش فيه سيبه فاضي.</li><li>بعد ما تخلّص روح لـ«📋 لصق من إكسيل» (دوس على «؟» اللي جنبه للخطوات).</li></ol>';
  var PASTE_HOW = '<ol><li>في الشاشة اختار «القسم» و«الموظف» اللي عايز تلصق عليه، و«الشهر».</li><li>افتح ملف الإكسيل وظلّل الصفوف (من أول يوم لآخر يوم) واعمل نسخ Ctrl+C.</li><li>دوس «📋 لصق من إكسيل» والصق في الخانة Ctrl+V.</li><li>اكتب السبب ودوس «معاينة»: هتشوف كل يوم قبل وبعد ونوع التغيير (إضافة / تغيير / مسح)، والأيام الغلط بالأحمر مع السبب. لسه مفيش حاجة اتنفذت.</li><li>لو المعاينة مظبوطة دوس «✅ نفّذ التعديل»: الشهر كله للموظف ده بيتبدّل باللي لصقته، واليوم اللي سايبه فاضي في الإكسيل بصمته القديمة بتتلغي.</li></ol>';
  function skQs(){
    [['skTplB', '⬇️ نموذج فاضي — الخطوات', TPL_HOW], ['skPasteB', '📋 لصق من إكسيل — الخطوات', PASTE_HOW]].forEach(function(x){
      var b = $$(x[0]); if (!b || $$(x[0] + 'Q')) return;
      var q = D.createElement('button'); q.type = 'button'; q.className = 'qbtn noprint'; q.id = x[0] + 'Q'; q.textContent = '؟'; q.title = 'الخطوات'; q.setAttribute('aria-label', x[1]);
      q.onclick = function(){ modal(x[1], x[2]); };
      var g = D.createElement('span'); g.className = 's28g noprint'; b.parentNode.insertBefore(g, b); g.appendChild(b); g.appendChild(q);   // الزرار وعلامته ؟ مع بعض دايمًا
    });
  }
  var T = 0;
  function soon(){ if (T) return; T = setTimeout(function(){ T = 0; try { apply(); } catch (e) { if (W.console) console.warn('s28', e); } }, 60); }
  function start(){
    var st = D.createElement('style'); st.id = 's28css'; st.textContent = CSS; D.head.appendChild(st);
    apply();
    new MutationObserver(function(ms){
      var hs = false;
      ms.forEach(function(m){ if (m.target === D.head || (m.target.closest && m.target.closest('head'))) hs = true; else [].forEach.call(m.addedNodes, function(n){ if (n.nodeType === 1) inl(n); }); });
      soon();
    }).observe(D.documentElement, { childList: true, subtree: true });
    inl(D.body);
    setInterval(sheets, 2000);
  }
  var CSS =
    /* الأساس: أسود وتقيل شوية — والجداول ١٦ */
    ':root{--ink:#000 !important;--mut:#262626 !important;--ui-ink:#000}' +
    'html body{font-weight:600;color:#000}' +
    'html body #app td{font-size:16px}html body #app th{font-size:15.5px}' +
    'html body #nav .ni,html body #nav .nh{font-size:16.5px;color:#000}html body #nav .nsub .ni{font-size:16px}html body #nav .ni.on{color:#fff}' +
    'html body .pghead h1{font-size:24px;font-weight:800}html body #app h2{font-size:18.5px;font-weight:800}html body header h1{font-size:19px}' +
    'html body label{color:#111}html body .muted{color:#262626}html body input,html body select,html body textarea{font-weight:600;color:#000}' +
    'html body input::placeholder,html body textarea::placeholder{color:#555;font-weight:500}' +
    /* المنتقي */
    '.epk{position:relative;display:inline-flex;align-items:center;min-width:240px;max-width:100%}' +
    '.epk .epi{width:100%;min-width:0;padding-inline-end:30px !important;font-size:16px}' +
    '.epk .epc{position:absolute;inset-inline-end:4px;top:50%;transform:translateY(-50%);border:0;background:none;color:#444;font-size:14px;width:26px;height:26px;border-radius:50%;cursor:pointer;padding:0;line-height:1}' +
    '.epk .epc:hover{background:#eef1f5}.epk .epc:active{transform:translateY(-50%) scale(.85);background:#dfe5ec}' +
    '.epk select.eph{position:absolute !important;opacity:0 !important;pointer-events:none !important;width:1px !important;height:1px !important;min-width:0 !important;padding:0 !important;border:0 !important;inset-inline-start:0;bottom:0}' +
    '.epk.epoff .epi,.epk.epoff .epc,.epk.epoff .epl{display:none !important}.epk.epoff{min-width:0}' +
    '.epl{position:absolute;top:calc(100% + 4px);inset-inline-start:0;z-index:120;background:#fff;border:1px solid #b8c3d1;border-radius:10px;box-shadow:0 10px 28px rgba(0,0,0,.18);min-width:100%;width:max-content;max-width:min(420px,92vw);max-height:300px;overflow:auto;padding:4px}' +
    '.epo{padding:9px 12px;border-radius:8px;cursor:pointer;font-size:16px;color:#000;white-space:nowrap;font-weight:600}' +
    '.epo.on{background:#4a7aab;color:#fff}.epo.cur:not(.on){background:#eef4ff}.epo.all{color:#12365a;border-bottom:1px solid #eef1f5}.epo:active{filter:brightness(.92)}' +
    '.epn{padding:10px 12px;color:#7a2a12;font-size:15px}' +
    '.s28g{display:inline-flex;align-items:center;gap:4px;flex:0 0 auto}.s28g>.btn{flex:1 1 auto}' +
    '.cbx.s28h > .cbi,.cbx.s28h > .cbl,.cbx.s28h > .cbc{display:none !important}.cbx.s28h{display:inline-flex;min-width:0;width:auto}' +
    /* سركي: الدليل جوه «؟» */
    '@media screen{#skLg,#skEpN{display:none !important}}@media print{#skLg{display:flex !important}}' +
    '.s28m{max-width:min(620px,94vw)}.s28m h4{margin:12px 0 6px;font-size:17px}.s28m ol{margin:0;padding-inline-start:20px}.s28m li{margin:4px 0;line-height:1.7}.s28m p{line-height:1.8;margin:6px 0}.s28lg{display:flex;flex-wrap:wrap;gap:8px 14px}' +
    /* إطار البصمة اليدوي: زرار ✕ */
    '.pfttl{display:flex;align-items:center;justify-content:space-between;gap:8px}.pfx{border:1px solid #c9d2dd;background:#fff;color:#000;width:34px;height:34px;border-radius:50%;font-size:17px;cursor:pointer;line-height:1;padding:0;flex:none}.pfx:hover{background:#fdecec;border-color:#e6a1a1}.pfx:active{transform:scale(.88);background:#f9d4d4}' +
    /* البحث جنب العنوان */
    'input.search.s28r{margin-inline-start:14px;margin-inline-end:auto}' +
    /* الجزاءات: مسافة والتاريخ يبان كامل */
    '#pnD{min-width:170px}.s24f{column-gap:14px !important;row-gap:10px !important}.s24f > label{margin-inline-end:4px}' +
    '@media (max-width:640px){.epk{min-width:0;width:100%}.epl{max-width:94vw}input.search.s28r{margin-inline-start:0;width:100%;order:9}.s24f > label{flex:1 1 100% !important;margin:0}#pnD{min-width:0;width:100%}}';
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();
