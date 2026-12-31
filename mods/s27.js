/* إشراقة — مرحلة 27/12 (صفحة المتحكم): بحث بالكود أو الاسم في قوايم الموظفين · بصمة QR لكل موقع
   · نموذج السركي الفاضي ولصق السركي من إكسيل · تصفير الحضور / التصفير الكامل وأرشيف المرتبات */
(function(){
  'use strict';
  var W = window;
  var S27 = W.S27 = {};
  var $$ = function(id){ return document.getElementById(id); };
  var E = function(v){ return W.esc ? W.esc(v) : String(v == null ? '' : v).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var say = function(id, t, ok){ if (W.msg) W.msg(id, t, ok); };
  var AR = '٠١٢٣٤٥٦٧٨٩';
  var dig = function(s){ return String(s == null ? '' : s).replace(/[٠-٩]/g, function(d){ return AR.indexOf(d); }); };

  var css = document.createElement('style');
  css.textContent = [
    '.nlab{color:#1f2937;font-size:12.5px;font-weight:600;white-space:nowrap}',
    /* 27/12-ب بند ٨: خانتين «من غير موقع أو تصريح» نفس الحجم، على اليمين، وكل كلام جنب مربعه في سطر */
    'td.nlc{text-align:right!important;vertical-align:middle}.nlr{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;align-items:center!important;justify-content:flex-start!important;gap:8px;margin:4px 0;width:auto!important;cursor:pointer;white-space:nowrap}.nlr .nlab{display:inline!important;width:auto!important}.nlr input.chk,#app table.mc .nlr input.chk{width:20px!important;height:20px!important;min-width:0!important;margin:0!important;flex:0 0 20px}.nlr .nlab{font-size:13px}',
    /* البحث في القوايم */
    '.cbx{position:relative;display:inline-block;min-width:220px;vertical-align:middle}',
    '.cbx>select.cbs{display:none!important}',
    '.cbx>input.cbi{width:100%;min-width:0!important;padding-inline-end:30px;background:#fff url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%278%27%3E%3Cpath d=%27M1 1l5 5 5-5%27 fill=%27none%27 stroke=%27%23555%27 stroke-width=%271.8%27/%3E%3C/svg%3E") no-repeat left 10px center}',
    '.cbl{position:absolute;inset-inline:0;top:100%;z-index:60;background:#fff;border:1px solid #c7ced8;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.14);max-height:300px;overflow:auto;margin-top:3px}',
    '.cbl.hide{display:none}',
    '.cbl div{padding:8px 12px;cursor:pointer;color:#111827;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.cbl div.on,.cbl div:hover{background:#4a7aab;color:#fff}',
    '.cbl div.sel{font-weight:700}',
    '.cbl .cbn{color:#6b7280;cursor:default;background:none!important}',
    /* QR في المواقع */
    'th.qrth,td.qrc{text-align:center;white-space:nowrap;width:1%}td.qrc .qrl{margin:0;flex-direction:row!important;flex-wrap:nowrap!important;align-items:center!important;width:auto!important}td.qrc .qrl span{display:inline!important}',
    '.qrl{display:inline-flex;align-items:center;gap:6px;margin-inline-start:8px;font-size:13px;font-weight:700;color:#1f2937;cursor:pointer;white-space:nowrap;border:1px solid #c7ced8;border-radius:8px;padding:3px 8px;background:#fff}',
    '.qrl.on{background:#4a7aab;color:#fff;border-color:#4a7aab}',
    '.qrl input{width:18px!important;height:18px!important;min-width:0!important;margin:0!important;flex:0 0 18px}',
    /* لصق السركي */
    '.skpt{width:100%;min-height:140px;font:inherit;font-size:14px;direction:rtl;border:2px dashed #4a7aab;border-radius:10px;padding:10px;box-sizing:border-box}',
    '.skpv{max-height:46vh;overflow:auto;margin-top:8px;border:1px solid #e5e7eb;border-radius:8px}',
    '.skpv table{width:100%;border-collapse:collapse;font-size:13.5px}',
    '.skpv th{position:sticky;top:0;background:#4a7aab;color:#fff;padding:6px;white-space:nowrap}',
    '.skpv td{border-bottom:1px solid #eef1f5;padding:5px 6px;white-space:nowrap}',
    '.skpv tr.e td{background:#fdecec;color:#991b1b;font-weight:600}',
    '.skpv tr.k td{color:#6b7280}',
    '.skpv .a-add{color:#146c3c;font-weight:700}.skpv .a-replace,.skpv .a-brk{color:#92400e;font-weight:700}.skpv .a-clear{color:#b91c1c;font-weight:700}',
    '.sksum{margin-top:8px;font-weight:700;color:#111827}',
    '@media (max-width:640px){.cbx{min-width:0;width:100%}}'
  ].join('\n');
  document.head.appendChild(css);

  /* ---------- بند ٥ و١٨: قايمة موظفين بتدوّر فيها بالكود أو الاسم ---------- */
  function norm(s){
    return dig(s).toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .replace(/[^0-9a-z\u0600-\u06FF ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function hit(o, q){
    if (!q) return true;
    var t = norm(o.text + ' ' + o.value), c = t.replace(/ /g, ''), qc = q.replace(/ /g, '');
    if (/^\d+$/.test(qc)) { var n = Number(qc), m = String(o.value).match(/(\d+)\s*$/); if (m && Number(m[1]) === n) return true; }
    if (c.indexOf(qc) >= 0) return true;
    return q.split(' ').every(function(w){ return t.indexOf(w) >= 0; });
  }
  function combo(sel){
    if (!sel || sel._cb || !sel.parentNode) return;
    sel._cb = 1;
    var box = document.createElement('span'); box.className = 'cbx';
    var inp = document.createElement('input'); inp.type = 'text'; inp.className = 'cbi'; inp.autocomplete = 'off'; inp.spellcheck = false;
    inp.placeholder = '🔍 اكتب الكود أو الاسم'; inp.title = 'اكتب كود الموظف (زي E-005 أو 5) أو جزء من اسمه'; inp.setAttribute('role', 'combobox');
    var lst = document.createElement('div'); lst.className = 'cbl hide'; lst.setAttribute('role', 'listbox');
    sel.parentNode.insertBefore(box, sel); box.appendChild(inp); box.appendChild(sel); box.appendChild(lst);
    sel.classList.add('cbs');
    var cur = -1, shown = [], open = false;
    var label = function(){ var o = sel.options[sel.selectedIndex]; return o ? o.text : ''; };
    var sync = function(){ if (document.activeElement !== inp) inp.value = label(); inp.disabled = sel.disabled; };
    var draw = function(){
      var q = norm(inp.value === label() ? '' : inp.value);
      shown = [].filter.call(sel.options, function(o){ return !o.disabled && !o.hidden && hit(o, q); });
      cur = Math.max(0, shown.indexOf(sel.options[sel.selectedIndex]));
      lst.innerHTML = shown.length ? shown.map(function(o, i){ return '<div role="option" data-i="' + i + '" class="' + (i === cur ? 'on ' : '') + (o.selected ? 'sel' : '') + '">' + E(o.text) + '</div>'; }).join('')
        : '<div class="cbn">مفيش حد بالكود أو الاسم ده</div>';
      lst.classList.remove('hide'); open = true;
      var a = lst.querySelector('.on'); if (a) a.scrollIntoView({ block: 'nearest' });
    };
    var close = function(){ lst.classList.add('hide'); open = false; sync(); };
    var pick = function(o){
      if (!o) return;
      var ch = sel.value !== o.value; sel.value = o.value; inp.value = o.text; lst.classList.add('hide'); open = false;
      if (ch) sel.dispatchEvent(new Event('change', { bubbles: true }));
    };
    var mv = function(d){ if (!shown.length) return; cur = (cur + d + shown.length) % shown.length;
      [].forEach.call(lst.children, function(x, i){ x.classList.toggle('on', i === cur); }); var a = lst.children[cur]; if (a) a.scrollIntoView({ block: 'nearest' }); };
    inp.addEventListener('focus', function(){ inp.select(); draw(); });
    inp.addEventListener('click', function(){ if (!open) draw(); });
    inp.addEventListener('input', draw);
    inp.addEventListener('keydown', function(e){
      if (e.key === 'ArrowDown') { e.preventDefault(); if (!open) draw(); else mv(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (!open) draw(); else mv(-1); }
      else if (e.key === 'Enter') { e.preventDefault(); if (open) pick(shown[cur]); }
      else if (e.key === 'Escape') { close(); inp.blur(); }
      else if (e.key === 'Tab') close();
    });
    lst.addEventListener('mousedown', function(e){ e.preventDefault(); var d = e.target.closest('[data-i]'); if (d) pick(shown[Number(d.getAttribute('data-i'))]); });
    inp.addEventListener('blur', function(){ setTimeout(close, 120); });
    sel.addEventListener('change', sync);
    new MutationObserver(sync).observe(sel, { childList: true, subtree: true, attributes: true, characterData: true });
    var tk = setInterval(function(){ if (!document.body.contains(box)) { clearInterval(tk); return; } if (!open && inp.value !== label() && document.activeElement !== inp) sync(); }, 700);
    sync();
  }
  S27.combo = combo;
  var CB_IDS = ['pWorker', 'lvWorker', 'wmVal'];
  var scan = function(){ CB_IDS.forEach(function(id){ var s = $$(id); if (s && s.tagName === 'SELECT') combo(s); }); };
  var scanQ = 0;
  new MutationObserver(function(){ if (scanQ) return; scanQ = 1; requestAnimationFrame(function(){ scanQ = 0; scan(); }); }).observe(document.body, { childList: true, subtree: true });
  scan();

  /* ---------- بند ٧: بصمة QR لكل موقع (في «الأماكن والمواقع») ---------- */
  var QR = { st: 0, list: [] };   // st: 0 لسه، 1 بيحمّل، 2 شغال، 3 السيرفر قديم
  function qrLoad(){
    QR.st = 1;
    var bp = W.bootPart ? W.bootPart('qr') : null;   // 01/01: من admin_boot لو الصفحة لسه فاتحة
    return (bp ? bp.then(function(x){ return x || W.api({ action: 'admin_qr_list' }); }) : W.api({ action: 'admin_qr_list' })).then(function(r){
      if (r && r.ok) { QR.st = 2; QR.list = r.sites || []; }
      else if (r && r.auth === false) { QR.st = 0; return qrRetry(); }   // لسه بيدخل ← نجرّب تاني
      else QR.st = 3;   // سيرفر قديم مايعرفش الأمر
      qrDecor();
    }).catch(function(){ QR.st = 0; qrRetry(); });
  }
  var qrTries = 0;
  function qrRetry(){   // 27/12: أول تحميل للصفحة ممكن يفشل (نت/دخول) ← نجرّب تاني لوحدنا لحد 5 مرات
    if (++qrTries > 5) return;
    setTimeout(function(){ if (!QR.st) qrLoad(); }, 3000 * qrTries);
  }
  /* 27/12-ب بند ٤: «بصمة بالـQR» بقت في عمود لوحدها جنب اسم الموقع، تحت بعضها في نفس المكان في كل سطر */
  function qrDecor(){
    if (QR.st !== 2 || !$$('sites') || !W.sites) return;
    var tb = $$('sites'), tbl = tb.closest('table'), hr = tbl && tbl.tHead && tbl.tHead.rows[0];
    if (hr && !hr.querySelector('.qrth')) {
      var th = document.createElement('th'); th.className = 'qrth noprint'; th.textContent = 'بصمة QR';
      th.title = 'علّم الموقع اللي البصمة فيه تبقى بمسح كود QR بيتغيّر كل دقيقة على موبايل مصرح الموقع، بدل اللوكيشن (GPS)';
      hr.insertBefore(th, hr.cells[1] || null);
    }
    W.sites.forEach(function(s, i){
      var tr = tb.rows[i]; if (!tr || !tr.cells[0] || tr.cells[0].colSpan > 1) return;
      var on = QR.list.indexOf(s.name) >= 0, td = tr.querySelector('td.qrc'), lb = td && td.querySelector('.qrl');
      if (!td) {
        td = document.createElement('td'); td.className = 'qrc noprint';
        lb = document.createElement('label'); lb.className = 'qrl';
        lb.title = 'لما تعلّم هنا: البصمة في الموقع ده بتبقى بمسح كود QR بيتغيّر كل دقيقة على موبايل مصرح الموقع، بدل اللوكيشن (GPS). مصرح الموقع نفسه بيبصم باللوكيشن عادي';
        lb.innerHTML = '<input type="checkbox"><span>📱 بالـQR</span>';
        lb.querySelector('input').onchange = function(){ qrSet(s.name, this); };
        td.appendChild(lb); tr.insertBefore(td, tr.cells[1] || null);
      }
      lb.classList.toggle('on', on); lb.querySelector('input').checked = on;
    });
  }
  function qrSet(name, cb){
    var on = cb.checked;
    var txt = on ? 'موقع «' + name + '» هيبقى البصمة فيه بالـQR بس:\n• مصرح الموقع (أو المصرح العام) يفتح «اعرض QR الموقع» من تطبيقه ويسيب الشاشة مفتوحة — الكود بيتغيّر كل دقيقة.\n• مصرح الموقع نفسه بيبصم باللوكيشن (GPS) عادي، لأن موبايله هو اللي عارض الكود.\n• الموظف يضغط «📷 بصمة QR» ويمسح الكود.\n• البصمة باللوكيشن جوه الموقع ده مش هتتقبل.\nتكمّل؟'
      : 'موقع «' + name + '» هيرجع للبصمة باللوكيشن (GPS) زي الأول. تكمّل؟';
    var go = function(){
      cb.disabled = true; say('sitesMsg', 'جاري الحفظ…', true);
      W.api({ action: 'admin_site_qr', name: name, on: on }).then(function(r){
        cb.disabled = false;
        if (!r || !r.ok) { cb.checked = !on; say('sitesMsg', (r && r.error) || 'حصلت مشكلة'); return; }
        QR.list = r.sites || []; qrDecor(); say('sitesMsg', r.msg, true);
      }).catch(function(){ cb.disabled = false; cb.checked = !on; say('sitesMsg', 'مفيش نت — جرّب تاني'); });
    };
    var c = W.uiConfirm ? W.uiConfirm(txt) : Promise.resolve(confirm(txt));
    Promise.resolve(c).then(function(y){ if (y) go(); else cb.checked = !on; });
  }
  if (typeof W.renderSites === 'function') {
    var oRS = W.renderSites;
    W.renderSites = function(){ var r = oRS.apply(this, arguments); if (!QR.st) qrLoad(); else qrDecor(); return r; };
  }
  /* 27/12: جدول المواقع ممكن يكون اترسم قبل الملف ده ما يحمّل، أو يترسم من مكان تاني ← نراقب الجدول نفسه */
  (function qrWatch(){
    var tb = document.getElementById('sites');
    if (!tb) return setTimeout(qrWatch, 1000);
    new MutationObserver(function(){ if (!QR.st) qrLoad(); else qrDecor(); }).observe(tb, { childList: true });
    if (tb.rows.length) { if (!QR.st) qrLoad(); else qrDecor(); }
  })();

  /* ---------- بند ١٦: نموذج السركي الفاضي + لصق السركي من إكسيل ---------- */
  var DAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
  function xjs(){
    if (W.ExcelJS) return Promise.resolve(W.ExcelJS);
    return new Promise(function(ok, bad){
      var s = document.createElement('script'); s.src = '/ui/lib/exceljs.min.js?v=4.4.0';
      s.onload = function(){ W.ExcelJS ? ok(W.ExcelJS) : bad(); }; s.onerror = function(){ s.remove(); bad(); }; document.head.appendChild(s);
    });
  }
  S27.xjs = xjs;
  function save(blob, name){
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  S27.save = save;
  function skWho(){
    var code = ($$('skW') || {}).value || '', ym = ($$('skM') || {}).value || '';
    var w = (W.workers || []).find(function(x){ return x.code === code; });
    return { code: code, ym: ym, name: w ? w.name : '', ok: !!(code && /^\d{4}-\d\d$/.test(ym)) };
  }
  function nDays(ym){ return new Date(Number(ym.slice(0, 4)), Number(ym.slice(5)), 0).getDate(); }
  function skTemplate(btn){
    var k = skWho(); if (!/^\d{4}-\d\d$/.test(k.ym)) { say('skMsg', 'اختار الشهر الأول'); return; }   // 28/12: النموذج عام من غير اسم أو كود موظف
    if (btn) btn.disabled = true; say('skMsg', 'جاري تجهيز النموذج…', true);
    xjs().then(function(X){
      var wb = new X.Workbook(), ws = wb.addWorksheet('السركي', { views: [{ rightToLeft: true, state: 'frozen', ySplit: 3 }] });
      var sl = wb.addWorksheet('المواقع'); sl.state = 'hidden';
      var st = (W.sites || []).filter(function(s){ return s.active; }).map(function(s){ return s.name; });
      if (!st.length) st = (W.sites || []).map(function(s){ return s.name; });
      st.forEach(function(n, i){ sl.getCell(i + 1, 1).value = n; });
      ws.columns = [{ width: 13 }, { width: 10 }, { width: 11 }, { width: 11 }, { width: 24 }, { width: 13 }];
      ws.mergeCells('A1:F1');
      var t = ws.getCell('A1'); t.value = 'سركي موظف — شهر ' + k.ym.slice(5) + '/' + k.ym.slice(0, 4);
      t.font = { bold: true, size: 14, color: { argb: 'FF12365A' } }; t.alignment = { horizontal: 'center' };
      ws.mergeCells('A2:F2');
      var n2 = ws.getCell('A2'); n2.value = 'اكتب الساعة بالشكل 08:30 أو 17:15 · اليوم الفاضي معناه «مفيش شغل» وبصماته هتتمسح · بعد ما تخلّص: حدد من «التاريخ» لآخر يوم، انسخ (Ctrl+C)، والصق في «📋 لصق من إكسيل» في السركي';
      n2.font = { size: 10, color: { argb: 'FF374151' } }; n2.alignment = { wrapText: true }; ws.getRow(2).height = 32;
      var hd = ws.getRow(3); hd.values = ['التاريخ', 'اليوم', 'الحضور', 'الانصراف', 'الموقع', 'ساعة الراحة'];
      hd.eachCell(function(c){ c.font = { bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4A7AAB' } };
        c.alignment = { horizontal: 'center', vertical: 'middle' }; c.border = { top: { style: 'thin' }, bottom: { style: 'thin' }, left: { style: 'thin' }, right: { style: 'thin' } }; });
      hd.height = 22;
      var N = nDays(k.ym);
      for (var i = 1; i <= N; i++) {
        var d = new Date(Number(k.ym.slice(0, 4)), Number(k.ym.slice(5)) - 1, i), r = ws.getRow(3 + i);
        r.values = [('0' + i).slice(-2) + '/' + k.ym.slice(5) + '/' + k.ym.slice(0, 4), DAYS[d.getDay()], '', '', '', ''];
        for (var c = 1; c <= 6; c++) { var cl = r.getCell(c); cl.numFmt = '@'; cl.alignment = { horizontal: 'center' };
          cl.border = { top: { style: 'thin', color: { argb: 'FFD1D5DB' } }, bottom: { style: 'thin', color: { argb: 'FFD1D5DB' } }, left: { style: 'thin', color: { argb: 'FFD1D5DB' } }, right: { style: 'thin', color: { argb: 'FFD1D5DB' } } };
          if (d.getDay() === 5) cl.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEEF1F5' } }; }
        if (st.length) r.getCell(5).dataValidation = { type: 'list', allowBlank: true, formulae: ['المواقع!$A$1:$A$' + st.length], showErrorMessage: true, errorTitle: 'موقع مش متسجل', error: 'اختار الموقع من القايمة' };
        r.getCell(6).dataValidation = { type: 'list', allowBlank: true, formulae: ['"نعم,لا"'], showErrorMessage: true, errorTitle: 'ساعة الراحة', error: 'اكتب نعم أو لا' };
      }
      return wb.xlsx.writeBuffer().then(function(buf){
        save(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'نموذج سركي ' + k.ym + '.xlsx');
        say('skMsg', 'اتنزّل النموذج ✔ — املاه وانسخه والصقه في «📋 لصق من إكسيل»', true);
      });
    }).catch(function(){ say('skMsg', 'معرفتش أجهّز الملف — اتأكد من النت وجرّب تاني'); })
      .then(function(){ if (btn) btn.disabled = false; });
  }
  S27.skTemplate = skTemplate;

  function dfix(v, ym){
    var s = dig(v).trim().replace(/[\u200f\u200e]/g, ''); if (!s) return '';
    var y = ym.slice(0, 4), m = Number(ym.slice(5)), p = function(n){ return ('0' + n).slice(-2); }, ok = function(dd){ return dd >= 1 && dd <= nDays(ym) ? ym + '-' + p(dd) : ''; };
    var a = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/);
    if (a) return a[1] + '-' + p(a[2]) + '-' + p(a[3]);
    a = s.match(/^(\d{1,2})[-\/.](\d{1,2})(?:[-\/.](\d{2,4}))?/);
    if (a) { var x = Number(a[1]), z = Number(a[2]), yy = a[3] ? (a[3].length === 2 ? '20' + a[3] : a[3]) : y;
      if (z === m) return yy === y ? ok(x) : yy + '-' + p(z) + '-' + p(x);
      if (x === m) return yy === y ? ok(z) : yy + '-' + p(x) + '-' + p(z);
      return yy + '-' + p(z) + '-' + p(x); }
    if (/^\d{1,2}$/.test(s)) return ok(Number(s));
    return '';
  }
  var DAYRX = /(سبت|احد|أحد|اتنين|اثنين|إثنين|تلات|ثلاثاء|اربع|أربع|خميس|جمع)/;
  function parse(txt, ym){
    var map = null, rows = [], other = 0;
    String(txt || '').replace(/\r/g, '').split('\n').forEach(function(l){
      if (!l.trim()) return;
      var c = l.split('\t').map(function(x){ return x.replace(/^"|"$/g, '').trim(); });
      if (!map && c.some(function(x){ return /التاريخ/.test(x); })) {
        map = {}; c.forEach(function(h, i){
          if (/التاريخ/.test(h)) map.date = i; else if (/حضور/.test(h)) map['in'] = i; else if (/انصراف/.test(h)) map.out = i;
          else if (/موقع|مكان/.test(h)) map.site = i; else if (/راح|بريك/.test(h)) map.brk = i; });
        return;
      }
      var m = map || (c.length > 1 && DAYRX.test(c[1]) ? { date: 0, 'in': 2, out: 3, site: 4, brk: 5 } : { date: 0, 'in': 1, out: 2, site: 3, brk: 4 });
      var d = dfix(c[m.date], ym); if (!d) return;
      if (d.slice(0, 7) !== ym) { other++; return; }
      var g = function(k){ return m[k] == null ? '' : (c[m[k]] || ''); };
      rows.push({ date: d, 'in': g('in'), out: g('out'), site: g('site'), brk: g('brk') });
    });
    var seen = {}; rows = rows.filter(function(r){ if (seen[r.date]) return false; seen[r.date] = 1; return true; });
    return { rows: rows, other: other };
  }
  S27.parse = parse;
  var ACT = { none: '—', keep: 'زي ما هو', brk: '✏️ ساعة الراحة', add: '➕ إضافة', replace: '✏️ تغيير', clear: '🗑️ مسح' };
  function skPaste(){
    var k = skWho(); if (!k.ok) { say('skMsg', 'اختار الموظف والشهر الأول'); return; }
    if (!W.S24 || !W.S24.pop) { say('skMsg', 'حدّث الصفحة وجرّب تاني'); return; }
    var P = null;
    var w = W.S24.pop('📋 لصق السركي من إكسيل — ' + k.code + ' ' + k.name + ' — ' + k.ym.slice(5) + '/' + k.ym.slice(0, 4),
      '<div class="muted" style="margin-bottom:8px">افتح النموذج في إكسيل، حدد الصفوف من «التاريخ» لآخر يوم في الشهر، اعمل نسخ (Ctrl+C) والصق هنا (Ctrl+V). ' +
      '<b>الشهر كله بيتبدّل باللي لصقته:</b> اليوم الفاضي بصماته بتتمسح، واليوم المكتوب بيتسجل «يدوي» باسمك وبيظهر في سجل التعديلات. الشهر المقفول في المرتبات مبيتعدلش.</div>' +
      '<textarea class="skpt" id="skpT" placeholder="الصق هنا…"></textarea>' +
      '<label style="display:block;margin-top:8px">السبب (اختياري)<input id="skpR" maxlength="120" placeholder="مثلاً: سركي الموقع الورقي" style="width:100%"></label>' +
      '<div class="msg" id="skpM"></div><div id="skpV"></div>',
      '<button class="btn sec" id="skpP">👀 معاينة</button><button class="btn pri" id="skpG" disabled>✅ نفّذ التعديل</button>');
    var T = w.querySelector('#skpT'), M = 'skpM', V = w.querySelector('#skpV'), G = w.querySelector('#skpG'), Pb = w.querySelector('#skpP');
    var rs = function(){ P = null; G.disabled = true; };
    T.addEventListener('input', rs);
    T.addEventListener('paste', function(){ setTimeout(prev, 30); });
    function prev(){
      rs(); var p = parse(T.value, k.ym);
      if (!p.rows.length) { say(M, p.other ? 'اللي لصقته تواريخه مش في شهر ' + k.ym.slice(5) + '/' + k.ym.slice(0, 4) + ' — اختار الشهر الصح في السركي' : 'مش لاقي أيام في اللي لصقته — انسخ من عمود «التاريخ»'); V.innerHTML = ''; return; }
      Pb.disabled = true; say(M, 'جاري المراجعة…', true);
      W.api({ action: 'admin_sarki_paste', code: k.code, ym: k.ym, rows: p.rows, reason: w.querySelector('#skpR').value.trim(), dry: true }).then(function(r){
        Pb.disabled = false;
        if (!r || !r.rows) { say(M, (r && r.error) || 'حصلت مشكلة'); V.innerHTML = ''; return; }
        var cnt = { add: 0, replace: 0, clear: 0, brk: 0 };
        r.rows.forEach(function(x){ if (cnt[x.act] != null) cnt[x.act]++; });
        var miss = nDays(k.ym) - p.rows.length;
        V.innerHTML = '<div class="sksum">' + (r.errs ? '❌ فيه ' + r.errs + ' يوم فيهم غلط (باللون الأحمر) — صلّحهم في الإكسيل والصق تاني' :
            'إضافة ' + cnt.add + ' · تغيير ' + (cnt.replace + cnt.brk) + ' · مسح ' + cnt.clear) + '</div>' +
          (miss > 0 ? '<div class="msg" style="display:block;color:#92400e">⚠️ لصقت ' + p.rows.length + ' يوم بس من ' + nDays(k.ym) + ' — الأيام اللي مش في اللصق بتتعامل كأنها فاضية (بصماتها بتتمسح)</div>' : '') +
          (p.other ? '<div class="muted">اتجاهل ' + p.other + ' سطر تاريخهم في شهر تاني</div>' : '') +
          '<div class="skpv"><table><thead><tr><th>التاريخ</th><th>دلوقتي</th><th>بعد اللصق</th><th>العملية</th></tr></thead><tbody>' +
          r.rows.map(function(x){
            var cls = x.err ? 'e' : (x.act === 'none' || x.act === 'keep' ? 'k' : '');
            return '<tr class="' + cls + '"><td>' + E(x.date.slice(8) + '/' + x.date.slice(5, 7)) + '</td><td>' + E(x.now || '—') + '</td><td>' + E(x.nw || '—') + '</td><td class="a-' + E(x.act) + '">' +
              (x.err ? '❌ ' + E(x.err) : E(ACT[x.act] || x.act)) + '</td></tr>';
          }).join('') + '</tbody></table></div>';
        if (r.errs) { say(M, r.error || 'فيه أيام فيها غلط'); return; }
        var ch = cnt.add + cnt.replace + cnt.clear + cnt.brk;
        if (!ch) { say(M, 'مفيش أي تغيير — السركي زي اللي لصقته بالظبط', true); return; }
        P = p; G.disabled = false; say(M, 'راجع الجدول، ولو تمام اضغط «✅ نفّذ التعديل»', true);
      }).catch(function(){ Pb.disabled = false; say(M, 'مفيش نت — جرّب تاني'); });
    }
    Pb.onclick = prev;
    G.onclick = function(){
      if (!P) return;
      G.disabled = true; Pb.disabled = true; say(M, 'جاري التنفيذ… (ممكن ياخد دقيقة)', true);
      W.api({ action: 'admin_sarki_paste', code: k.code, ym: k.ym, rows: P.rows, reason: w.querySelector('#skpR').value.trim(), dry: false }).then(function(r){
        Pb.disabled = false;
        if (!r || r.dry) { say(M, (r && r.error) || 'حصلت مشكلة'); return; }
        say(M, r.msg || r.error, !!r.ok); P = null;
        if (W.loadSarki) W.loadSarki();
        if (r.ok) setTimeout(function(){ w.close(); say('skMsg', r.msg, true); }, 1500);
      }).catch(function(){ Pb.disabled = false; say(M, 'النت قطع — افتح السركي واتأكد اتعدّل ولا لأ قبل ما تعيد'); });
    };
    setTimeout(function(){ T.focus(); }, 50);
  }
  S27.skPaste = skPaste;
  (function skBtns(){
    var ref = document.querySelector('section[data-tab="sarki"] button[onclick="printSarki()"]');
    if (!ref || $$('skTplB')) return;
    var a = document.createElement('button'); a.className = 'btn sec'; a.id = 'skTplB'; a.type = 'button'; a.textContent = '⬇️ نموذج فاضي';
    a.title = 'ملف إكسيل فاضي عام (من غير اسم موظف) للشهر اللي مختاره: التواريخ مكتوبة، وانت تملا الحضور والانصراف والموقع وساعة الراحة';
    a.onclick = function(){ skTemplate(a); };
    var b = document.createElement('button'); b.className = 'btn sec'; b.id = 'skPasteB'; b.type = 'button'; b.textContent = '📋 لصق من إكسيل';
    b.title = 'الصق السركي من إكسيل: الشهر كله بيتبدّل باللي لصقته، وبتشوف معاينة قبل التنفيذ';
    b.onclick = skPaste;
    ref.parentNode.insertBefore(a, ref); ref.parentNode.insertBefore(b, ref);
  })();

  /* ---------- بند ١٧: التصفير — أرشيف المرتبات حسب الاختيار ---------- */
  (function rsPay(){
    var sc = $$('rsScope'); if (!sc || $$('rsPay')) return;
    var box = document.createElement('div'); box.id = 'rsPay'; box.className = 'hide'; box.style.marginTop = '10px';
    box.innerHTML = '<label class="opt"><input type="checkbox" id="rsPayArc"> امسح كمان أرشيف كشوف المرتبات القديمة (الكشوف والسلف وقفل الشهور)</label>' +
      '<div class="muted" id="rsPayN" style="margin-top:4px"></div>';
    var note = $$('rsNote'); note.parentNode.insertBefore(box, note.nextSibling);
    var pay = function(){ try { return typeof W.payOn === 'function' && W.payOn(); } catch (e) { return false; } };
    var upd = function(){
      var v = sc.value, p = pay();
      box.classList.toggle('hide', !p || !v || v === 'sites');
      var t = { log: 'بيانات الموظفين وأجورهم وإعدادات المرتبات بيفضلوا زي ما هم.', workers: 'أجور الموظفين في المرتبات بتتمسح معاهم، وإعدادات المرتبات بتفضل.',
                all: 'بيانات المرتبات كلها (الأجور والإعدادات) بتتمسح.' }[v] || '';
      $$('rsPayN').textContent = t + ' أرشيف الكشوف القديمة بيفضل إلا لو علّمت على الخانة. وقبل أي مسح بتتاخد نسخة من ملف المرتبات في فولدر النسخ.';
    };
    sc.addEventListener('change', upd); upd();
    S27.payArc = function(){ var c = $$('rsPayArc'); return !!(c && c.checked && !box.classList.contains('hide')); };
  })();
})();
