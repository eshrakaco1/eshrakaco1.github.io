/* إشراقة — موديول المرتبات في صفحة المتحكم (12/18)
 * الملف ده واحد لكل العملاء على GitHub، بس مابيتحمّلش غير للشركة اللي الموديول مفعّل لها، ولما تفتح تاب من تابات المرتبات.
 * بيستخدم دوال صفحة المتحكم: $ esc api msg cairo xlsxLib coApp printTab showTab PRINT_TABS TAB_LOADERS ME CO — ومكتبة الواجهة UI. */
(function () {
  'use strict';
  var P = window.PAY = {};
  var ST = { draft: 'مسودة', rev: 'اتراجع', sent: 'اتبعت' };
  var STEPS = ['أساس الحساب', 'الخصومات', 'الإضافي والبدلات', 'التأمينات والضرايب', 'مرتبات الموظفين', 'مراجعة وحفظ'];
  var ALH = '', C = null, DEF = null, EMPS = [], STEP = 0, RUN = null, FILT = '', OPEN = {}, ADV = null, LOGS = [], PEND = { saved: 0, req: [] };
  var CUR = 'ج.م';

  /* ---------- شكل ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '.pyst{display:inline-block;padding:2px 9px;border-radius:999px;font-size:12px;font-weight:700;white-space:nowrap}',
    '.pyst.d{background:#eef1f5;color:#475467}.pyst.r{background:#e3f1ff;color:#1d5fa8}.pyst.s{background:#e0f5e9;color:#18794e}',
    '.pyk{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}.pyk div{background:var(--card,#fff);border:1px solid #e3e8ef;border-radius:9px;padding:4px 10px;display:flex;align-items:baseline;gap:6px}',
    '.pyk b{font-size:15px}.pyk span{font-size:12px;color:#475467}',
    '.pywarn{background:#fff7e6;border:1px solid #f5d08a;border-radius:10px;padding:8px 12px;margin:6px 0;font-size:14px}',
    '.pybad{color:#d64545;font-weight:700}.pyneg td{background:#fdecec}',
    /* 25/12: زرار التراجع — لون للتراجع عن المراجعة ولون للتراجع عن الإرسال */
    '.btn.pyu1{background:#fff4e0;color:#8a4b00;border:1px solid #f0c27a}.btn.pyu2{background:#fde8e8;color:#a61b1b;border:1px solid #f1a5a5}.btn.pyu1:active,.btn.pyu2:active{transform:scale(.96);filter:brightness(.93)}',
    '.pydet td{background:#fafbfc}.pydet .in{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:6px}',
    /* 25/12 المسا: ألوان الماركر على صفوف الكشف + اللوحة الصغيرة اللي بتطلع بالزرار اليمين أو الضغطة الطويلة */
    '@media screen{tr.pymk-r>td{background:#fde2e2!important}tr.pymk-g>td{background:#ddf5e3!important}tr.pymk-y>td{background:#fff3c4!important}tr.pymk-b>td{background:#dceafe!important}}',
    'tr.pymk-r>td:first-child{box-shadow:inset -5px 0 0 #dc2626}tr.pymk-g>td:first-child{box-shadow:inset -5px 0 0 #16a34a}tr.pymk-y>td:first-child{box-shadow:inset -5px 0 0 #eab308}tr.pymk-b>td:first-child{box-shadow:inset -5px 0 0 #2563eb}',
    '#pyRb>tr[data-c]{-webkit-touch-callout:none}',
    '.pymkp{position:fixed;z-index:9999;background:#fff;border:1px solid #cbd5e1;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.22);padding:10px;width:228px;direction:rtl}',
    '.pymkp .t{font-size:13px;color:#334155;margin-bottom:8px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.pymkp .cs{display:flex;gap:8px;justify-content:space-between;margin-bottom:8px}',
    '.pymkp .cs button{width:44px;height:44px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px #cbd5e1;cursor:pointer}.pymkp .cs button.on{box-shadow:0 0 0 3px #0f172a}',
    '.pyepb{display:inline-block;background:#dcfce7;color:#14532d;border:1px solid #86efac;border-radius:8px;padding:0 6px;font-size:11.5px;font-weight:700;margin-inline-start:4px}',
    '.pymkp .cs button:active,.pymkp .x:active{transform:scale(.88)}.pymkp .cs button:disabled{opacity:.3;cursor:not-allowed;transform:none}',
    '.pymkp .x{width:100%;border:1px solid #cbd5e1;background:#f8fafc;border-radius:10px;padding:8px;font:inherit;font-size:14px;cursor:pointer}',
    '.pymkp .n{font-size:12px;color:#64748b;margin-top:6px;line-height:1.5}',
    '.pyred{font-size:12px;color:#b91c1c;font-weight:700;white-space:nowrap}',
    '@media(max-width:700px){.pydet .in{grid-template-columns:1fr}}',
    '.pyl{width:100%;border-collapse:collapse}.pyl td{padding:3px 6px;border-bottom:1px dashed #e3e8ef;font-size:14px}.pyl td.v{text-align:left;white-space:nowrap}',
    '.pyl tr.t td{font-weight:700;border-top:2px solid #c9d2de}.pyl .n{color:#475467;font-size:12px}',
    '.pyx{border:0;background:none;color:#d64545;cursor:pointer;font-size:15px;padding:0 4px}',
    '.pyfs{display:grid;gap:10px;max-width:640px}.pyfs label{display:flex;flex-direction:column;align-items:flex-start;gap:6px;font-weight:600;color:#111827;background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;padding:9px 12px}.pyfs label .lt{display:flex;align-items:center;gap:0;flex-wrap:wrap}.pyfs label .ui-q{margin-inline-start:6px}.pyfs input[type=checkbox],.pyfs input[type=radio]{min-width:0!important;width:auto;flex:0 0 auto;margin:0}',
    '.pyfs label.ck{flex-direction:row;align-items:center;justify-content:flex-start;gap:8px;font-weight:600}.pyfs input[type=number]{max-width:160px}',
    '.pynav{display:flex;gap:10px;justify-content:flex-start;margin-top:14px;flex-wrap:wrap}',
    /* 12/20: عرض أعمدة بيانات العاملين — الخانات بقت على قد الرقم، والاسم واسع وثابت هو والكود لما الجدول يتسحب بالعرض */
    '#app .pyemp input,#app .pyemp select{min-width:0;padding:6px 8px;font-size:15px}#app .pyemp input[type=number]{width:110px}#app .pyemp input[type=date]{width:150px}#app .pyemp input.w{width:170px}#app .pyemp select{width:auto}',
    '#app .pyemp th{white-space:normal;min-width:70px;vertical-align:middle}#app .pyemp td:nth-child(2){white-space:nowrap;min-width:200px;font-weight:600}',
    '#app .pyemp th:nth-child(1),#app .pyemp td:nth-child(1){position:sticky;right:0;width:80px;min-width:80px;max-width:80px;z-index:1}#app .pyemp th:nth-child(2),#app .pyemp td:nth-child(2){position:sticky;right:80px;z-index:1}',
    '#app .pyemp td:nth-child(1),#app .pyemp td:nth-child(2){background:var(--card,#fff)}#app .pyemp thead th:nth-child(1),#app .pyemp thead th:nth-child(2){z-index:3}#app .pyemp td:nth-child(2){box-shadow:-2px 0 0 #e3e8ef}',
    '@media print{#app .pyemp th,#app .pyemp td{position:static!important;box-shadow:none!important}}',
    '.pysum{background:#f6f8fb;border-radius:10px;padding:10px 14px;line-height:1.9}',
    '.pydist tr.pdg td{background:#f1f4f8}.pydist tr.pdh{display:none}@media print{.pydist tr.pdh{display:table-row}}.pydt{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}.pytier td{padding:4px}',
    '.pydep.off{opacity:.6}.pysub{display:grid;gap:8px;margin-inline-start:10px;padding-inline-start:12px;border-inline-start:3px solid #e3e8ef}',
    '.pyst.w{background:#fff4dc;color:#9a6200}.pyst.x{background:#fdecec;color:#b42318}',
    '.pyld{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}.pyld span{border:1px solid #e3e8ef;border-radius:8px;padding:3px 8px;font-size:13px;display:inline-flex;gap:6px;align-items:center}',
    '.pyld span.w{background:#eefaf2;border-color:#b9e3c8}',
    /* 12/22 بند ٢٣: اختيارات شغل الموقع في الراحة/الإجازة — كل اختيار تحته سطر المعادلة */
    '.pyfs .pyrg{display:grid;gap:6px;width:100%}.pyfs .pyrg label.ck{background:#fff;padding:7px 10px;align-items:flex-start}.pyfs .pyrg label.ck input{margin-top:4px}',
    '.pyrg .fx{display:block;font-weight:500;font-size:14px;color:#1f2937;margin-top:3px;direction:rtl}.pyrg .fx b{color:#0b5cad;font-size:15px}',
    '.pyrg .pyex{background:#eef4fb;border:1px solid #cfe0f3;border-radius:8px;padding:6px 10px;font-size:14px;color:#1f2937}.pyrg .pyex b{color:#0b5cad}',
    '.pyrg .pywarn{background:#fff4dc;border:1px solid #f3d08a;border-radius:8px;padding:6px 10px;font-size:14px;color:#7a4b00;font-weight:600}.pyrg .pywarn[hidden]{display:none}',
    '@media print{.pydet{display:none}.pydet.on{display:table-row}.pyk div{border-color:#999}}',
    '.pyblks .pyb{break-inside:avoid;page-break-inside:avoid;margin-bottom:4px}.pyblks .pyb.pg2{break-after:page;page-break-after:always}.pyblks .pyb:last-of-type{break-after:auto;page-break-after:auto}.pyblks .pyrun{width:100%}.pyblks th,.pysep td,.pytot th{-webkit-print-color-adjust:exact;print-color-adjust:exact}.pysep td{background:#000!important;height:7px;padding:0!important;border:0!important;line-height:0;font-size:0}.pytot{margin-top:8px;width:100%}'+
    '.pydall .pydet.on td{padding-bottom:18px;border-bottom:3px solid #888}.pyalb{background:#c62828!important;color:#fff!important;border-color:#c62828!important}.pyalb.pyaloff,.pyalb.pyaloff:hover{background:#374151!important;color:#9ca3af!important;border-color:#374151!important;cursor:not-allowed;opacity:1}',
    /* 24/12: أعمدة الكشف — الترس بيخفي أعمدة (بيتفتكر على الجهاز ده)، وعمود «التوقيع» بيظهر في الطباعة بس */
    '.pyrun td,.pyrun th{white-space:nowrap}.pyrun .pcsign{display:none}@media print{.pyrun .pcsign{display:table-cell;min-width:110px}.pyrun .pcact{display:none}}',
    '.pygear{position:relative;display:inline-block}.pygear>button{border:0;background:none;cursor:pointer;font-size:18px;padding:0 4px}.pygear>button:active{transform:scale(.9)}',
    /* 27/12-ب: قايمة الترس — لوحة عريضة ثابتة جوه الشاشة، كل خانة جنب اسمها في سطر واحد، وبتسكرول جواها */
    '.pygm{position:fixed;z-index:60;background:#fff;border:1px solid #d0d7e2;border-radius:12px;box-shadow:0 10px 28px rgba(0,0,0,.18);padding:10px 12px;width:280px;max-width:calc(100vw - 16px);overflow-y:auto;overflow-x:hidden;font-weight:500;color:#111827;text-align:right;box-sizing:border-box}',
    '.pygm .muted{white-space:normal;margin-bottom:6px!important}.pygm label{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;gap:10px;align-items:center;justify-content:flex-start;padding:7px 4px;margin:0;border-radius:8px;cursor:pointer;white-space:normal;line-height:1.35;font-size:15px;width:100%;box-sizing:border-box}.pygm label:hover{background:#f1f5fb}.pygm label:active{background:#e3ecf8}.pygm label input{flex:0 0 18px!important;width:18px!important;height:18px!important;min-width:0!important;margin:0!important;display:inline-block!important}.pygm label span{flex:1 1 auto}',
    /* 27/12-ب: طباعة الكشف على قد عرض الورقة (scale to fit) — بيتظبط لوحده قبل الطباعة */
    'body.pyfit .pyrun{font-size:12px}body.pyfit .pyrun td,body.pyfit .pyrun th{padding:3px 4px!important}body.pyfit .pyrun th{white-space:normal;line-height:1.25}body.pyfit .tw{overflow:visible!important;max-height:none!important}'
  ].join('\n');
  document.head.appendChild(css);

  /* ---------- مساعدات ---------- */
  function host(id) { return document.querySelector('.tabp[data-tab="' + id + '"]'); }
  function n2(v) { v = Number(v) || 0; return v.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  function money(v) { return n2(v) + ' ' + esc(CUR); }
  function stCls(s) { return s === ST.sent ? 's' : s === ST.rev ? 'r' : 'd'; }
  function badge(s) { return '<span class="pyst ' + stCls(s) + '">' + esc(s) + '</span>'; }
  function ymNow() { return cairo(new Date()).slice(0, 7); }
  function ymPrev() { var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 1); return cairo(d).slice(0, 7); }
  function ymTxt(ym) { return ym ? ym.slice(5, 7) + '/' + ym.slice(0, 4) : ''; }
  function toast(t, k) { if (window.UI) UI.toast(t, k || 'ok'); }
  function off(r) { if (r && r.off) { if (ME) ME.pay_on = false; try { saveMe(); } catch (e) {} payNav(); toast(r.error, 'err'); return true; } return false; }
  function fail(r, box) { if (off(r)) return true; if (!r || !r.ok) { if (box) msg(box, (r && r.error) || 'حصلت مشكلة'); else if (window.UI) UI.err((r && r.error) || 'حصلت مشكلة'); return true; } return false; }
  function net() { if (window.UI) UI.netErr(); }
  function help(t) { return '<span class="pyh" data-help="' + esc(t) + '"></span>'; }
  function wire(el) { if (window.UI) UI.helpAll(el); }
  function monthPicker(id, val, fn) { return '<label>الشهر<input type="month" id="' + id + '" value="' + esc(val) + '" max="' + ymNow() + '" onchange="' + fn + '" style="min-width:0"></label>'; }
  function selMonth() { var m = $('pyMonth') && $('pyMonth').value; return m || (RUN && RUN.month) || ymNow(); }   // 26/12: الكشف بيفتح على الشهر الحالي

  var LOAD = { payrun: function () { return loadRun(null, 'payrun'); }, paybank: function () { return loadRun(null, 'paybank'); },
    payadv: function () { return loadAdv(); }, paydist: function () { return loadDist(); }, paylog: function () { return loadLog(); }, paycfg: function () { return loadCfg(); } };
  P.open = function (id) { return LOAD[id] ? LOAD[id]() : Promise.resolve(false); };
  P.goEmp = function () { STEP = 4; TAB_LOADED.paycfg = false; showTab('paycfg'); };
  P.printExtra = function (id) {
    if (id === 'payrun' || id === 'paybank') return ' — شهر ' + ymTxt(selMonth()) + (DPF ? ' — قسم ' + DPF : '');
    if (id === 'paydist' && DIST) return ' — شهر ' + ymTxt(DIST.month) + ' — حسب ' + (DIST.by === 'site' ? 'الموقع' : 'القسم');
    if (id === 'paylog') return $('plMonth') && $('plMonth').value ? ' — شهر ' + ymTxt($('plMonth').value) : '';
    return '';
  };

  /* =================== ضبط المرتبات (خطوات) =================== */
  function loadCfg() {
    var h = host('paycfg');
    if (!C) h.innerHTML = '<div class="card"><span class="muted">جاري التحميل…</span></div>';
    return api({ action: 'admin_pay_cfg' }).then(function (r) {
      if (fail(r)) return false;
      C = r.cfg; DEF = r.def; EMPS = r.emps; PEND = r.pend || PEND; CUR = C.cur || CUR;
      if (!C.done) STEP = Math.min(STEP, 5);
      renderCfg();
    }).catch(function () { net(); return false; });
  }
  function f(k) { return C[k]; }
  function num(k, label, hint, step) {
    return '<label><span class="lt">' + label + help(hint) + '</span><input type="number" step="' + (step || 'any') + '" min="0" data-k="' + k + '" value="' + esc(f(k)) + '"></label>';
  }
  function ck(k, label, hint) { return '<label class="ck"><input type="checkbox" data-k="' + k + '"' + (f(k) ? ' checked' : '') + '>' + label + (hint ? help(hint) : '') + '</label>'; }
  function sel(k, label, hint, opts) {
    return '<label><span class="lt">' + label + help(hint) + '</span><select data-k="' + k + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(f(k)) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>';
  }
  /* 12/19: الحقول التابعة بتتقفل لما الاختيار اللي فوقها يتشال — dep('ot_on' | 'late_mode=block' | 'tax_mode!=none' | 'ot_min_h>0', html) */
  function dep(cond, html) { return '<div class="pydep" data-dep="' + cond + '">' + html + '</div>'; }
  function cv(k) { var i = host('paycfg').querySelector('[data-k="' + k + '"]'); return i ? (i.type === 'checkbox' ? i.checked : i.value) : C[k]; }
  function condOk(c) {
    var m = /^(\w+)(!=|=|>)?(.*)$/.exec(c); if (!m) return true;
    var v = cv(m[1]);
    if (!m[2]) return !!v;
    if (m[2] === '=') return String(v) === m[3];
    if (m[2] === '!=') return String(v) !== m[3];
    return Number(v) > Number(m[3]);
  }
  function deps() {
    var h = host('paycfg');
    [].forEach.call(h.querySelectorAll('.pydep'), function (d) {
      var par = d.parentElement && d.parentElement.closest('.pydep');
      var off = !condOk(d.getAttribute('data-dep')) || !!(par && par.classList.contains('off'));
      d.classList.toggle('off', off);
    });
    [].forEach.call(h.querySelectorAll('.pydep input,.pydep select'), function (i) { i.disabled = !!i.closest('.pydep.off'); });
  }
  function grab() {   // اللي في الخطوة المفتوحة ← C
    var h = host('paycfg');
    [].forEach.call(h.querySelectorAll('[data-k]'), function (i) { C[i.getAttribute('data-k')] = i.type === 'checkbox' ? i.checked : i.value; });
    [].forEach.call(h.querySelectorAll('[data-r]:checked'), function (i) { C[i.getAttribute('data-r')] = i.value; });   // 12/22 بند ٢٣
    var dts = h.querySelectorAll('[data-dt]');
    if (dts.length) { var DT = {}; [].forEach.call(dts, function (i) { DT[i.getAttribute('data-dt')] = i.value; }); C.dept_type = DT; }
    var tb = h.querySelector('#pyTr');
    if (tb) {
      var T = [];
      [].forEach.call(tb.children, function (tr) {
        var d = tr.querySelector('[data-tr="d"]').value, a = tr.querySelector('[data-tr="a"]').value;
        if (Number(a) > 0) T.push({ d: Math.max(0, Math.min(31, Math.round(Number(d) || 0))), a: Number(a) });
      });
      T.sort(function (x, y) { return x.d - y.d; }); C.att_tiers = T;
      var z = T.filter(function (t) { return t.d === 0; })[0]; C.att_bonus = z ? z.a : 0;
    }
    var ab = h.querySelector('#pyAl');
    if (ab) {   // 25/12: البدلات بأنواعها
      var used = {}, A = [];
      [].forEach.call(ab.children, function (tr) { var id = tr.getAttribute('data-id'); if (id) used[id] = 1; });
      [].forEach.call(ab.children, function (tr) {
        var n = tr.querySelector('[data-al="n"]').value.trim(); if (!n) return;
        var id = tr.getAttribute('data-id'); if (!id) { var k = 1; while (used['a' + k]) k++; id = 'a' + k; used[id] = 1; tr.setAttribute('data-id', id); }
        var t = tr.querySelector('[data-al="t"]').value; A.push({ id: id, n: n, t: t, m: t === 'min' ? Math.round(Number(tr.querySelector('[data-al="m"]').value) || 0) : 0 });
      });
      C.alws = A;
    }
  }
  var S3 = [['both', 'الاتنين: علاوة الموقع + أجر اليوم'], ['site', 'علاوة الموقع بس'], ['rate', 'أجر اليوم بس (من غير علاوة الموقع)']];
  /* 12/22 بند ٢٣ (اتعدّل): 4 اختيارات، وجوه كل مربع الحسبة بالأرقام (يومية 200 وعلاوة 50% = 100، والمعامل اللي مكتوب فوق). «site» القديم يظهر بس للي محفوظ عنده */
  function fx(v) { return n2(v); }
  var S4 = [['day', 'علاوة الموقع بس', function (f) { return ['200 + 100', 300]; }],
    ['both', 'معامل العطلة على الأساسي + علاوة الموقع', function (f) { return ['200 × ' + fx(f) + ' + 100', 200 * f + 100]; }],
    ['mult', 'معامل العطلة على اليومية بعلاوتها', function (f) { return ['(200 + 100) × ' + fx(f), 300 * f]; }],
    ['rate', 'أجر الراحة بس', function (f) { return ['200 × ' + fx(f), 200 * f, 'من غير علاوة الموقع']; }]];
  var S4old = ['site', 'القديم: علاوة الموقع بس من غير أجر اليوم', function () { return ['', 100, 'من غير أجر اليوم']; }];
  var S4t = { day: 'علاوة الموقع بس', both: 'معامل العطلة على الأساسي + علاوة الموقع', mult: 'معامل العطلة على اليومية بعلاوتها', rate: 'أجر الراحة بس', site: 'القديم: علاوة الموقع بس من غير أجر اليوم' };
  function siteRow(o, fv) { var r = o[2](fv); if (!r[0]) return 'العلاوة بس = <b>' + n2(r[1]) + '</b>، ' + esc(r[2]); return '<bdi dir="ltr">' + esc(r[0]) + ' = <b>' + n2(r[1]) + '</b></bdi>' + (r[2] ? '، ' + esc(r[2]) : ''); }
  function siteHead(fv) { return 'المثال: يومية <b>200</b>، علاوة الموقع 50% = <b>100</b>، المعامل = <b>' + fx(fv) + '</b> (الرقم اللي مكتوب فوق)'; }
  function siteWarn(fk) { return fk === 'hol_rate' ? 'المعامل مكتوب 0، يعني يوم الإجازة الرسمية مش هياخد أجر يومه. لو مش مقصود اكتب 2 في «يوم الشغل في الإجازة الرسمية بكام يوم».'
    : 'المعامل مكتوب 0، يعني يوم الراحة الأسبوعية مش هياخد أجر يومه. لو مش مقصود اكتب الرقم في «يوم الشغل في الراحة الأسبوعية بكام يوم».'; }
  function siteSel(k, fk, label, hint) {
    if (!(C && C.site_v >= 2)) return sel(k, label, hint, S3);   // سيرفر لسه ماتحدّثش ← الاختيارات القديمة زي ما هي
    var cur = String(f(k) || 'both'), L = S4.slice(), fv = Number(f(fk)) || 0; if (cur === 'site') L.push(S4old);
    return '<div class="pyrg" data-fk="' + fk + '"><span class="lt" style="font-weight:600">' + label + help(hint) + '</span>' +
      '<div class="pyex" data-exh="1">' + siteHead(fv) + '</div>' + L.map(function (o) {
      return '<label class="ck"><input type="radio" name="pyr_' + k + '" data-r="' + k + '" value="' + o[0] + '"' + (cur === o[0] ? ' checked' : '') + '><span>' + esc(o[1]) +
        '<span class="fx" data-ex="' + o[0] + '">' + siteRow(o, fv) + '</span></span></label>';
    }).join('') + '<div class="pywarn" data-exw="1"' + (fv ? ' hidden' : '') + '>⚠️ ' + esc(siteWarn(fk)) + '</div></div>';
  }
  function siteEx() {   // الأرقام بتتغيّر لو المعامل اتغيّر في نفس الخطوة
    var h = host('paycfg'); if (!h) return;
    [].forEach.call(h.querySelectorAll('.pyrg[data-fk]'), function (g) {
      var fv = Number(cv(g.getAttribute('data-fk'))) || 0, hd = g.querySelector('[data-exh]'), w = g.querySelector('[data-exw]');
      if (hd) hd.innerHTML = siteHead(fv); if (w) w.hidden = !!fv;
      [].forEach.call(g.querySelectorAll('[data-ex]'), function (b) {
        var o = S4.concat([S4old]).filter(function (x) { return x[0] === b.getAttribute('data-ex'); })[0]; if (o) b.innerHTML = siteRow(o, fv);
      });
    });
  }
  /* 12/22 بند ٢١: نوع المرتب لكل قسم — الموظف بيورثه لو نوعه «حسب القسم» */
  function deptList() {
    var L = (window.DEPTS || []).slice();
    EMPS.forEach(function (e) { if (e.dept && L.indexOf(e.dept) < 0) L.push(e.dept); });
    return L;
  }
  function deptTypes() {
    var DT = C.dept_type || {}, L = deptList();
    return '<div class="pysub"><div style="font-weight:600">نوع المرتب لكل قسم' +
      help('اختار القسم شهري ولا يومي. كل موظف في القسم بياخد النوع ده، إلا لو اخترتله نوع تاني بنفسه في خطوة «مرتبات الموظفين».') + '</div>' +
      (L.length ? '<div class="pydt">' + L.map(function (d) {
        var v = DT[d] || 'monthly';
        return '<label><span class="lt">' + esc(d) + '</span><select data-dt="' + esc(d) + '"><option value="monthly"' + (v === 'monthly' ? ' selected' : '') + '>شهري</option><option value="daily"' + (v === 'daily' ? ' selected' : '') + '>يومي</option></select></label>';
      }).join('') + '</div>' : '<div class="muted">مفيش أقسام متسجلة لسه.</div>') +
      '<div class="muted">📌 <b>شهري:</b> مرتب ثابت في الشهر، والغياب بيتخصم منه. <b>يومي:</b> أجر اليوم × أيام الحضور والإجازات المعتمدة، ومفيش خصم غياب.</div></div>';
  }
  /* 12/22 بند ٢٤: حافز الانتظام بشرايح */
  function tiersBox() {
    var T = (C.att_tiers || []).slice(); if (!T.length) T = [{ d: 0, a: Number(C.att_bonus) || 0 }];
    var row = function (t) {
      return '<tr><td><input type="number" min="0" max="31" step="1" data-tr="d" value="' + esc(t.d) + '" style="min-width:0;width:90px"></td>' +
        '<td><input type="number" min="0" step="any" data-tr="a" value="' + esc(t.a) + '" style="min-width:0;width:120px"></td>' +
        '<td><button type="button" class="btn sec sm" onclick="PAY.tierDel(this)">🗑</button></td></tr>';
    };
    return '<div class="pysub"><div style="font-weight:600">حافز الانتظام' +
      help('كل شريحة: لو الموظف كمّل عدد أيام انتظام كذا ياخد المبلغ ده، وبياخد أعلى شريحة وصلها. 0 أيام = لازم الشهر كله من غير غياب ولا تأخير. سيب المبلغ فاضي أو امسح الشريحة لو مفيش حافز.') + '</div>' +
      '<table class="pytier"><thead><tr><th>أيام الانتظام (من)</th><th>المبلغ</th><th></th></tr></thead><tbody id="pyTr">' + T.map(row).join('') + '</tbody></table>' +
      '<div class="row" style="margin:6px 0"><button type="button" class="btn sec sm" onclick="PAY.tierAdd()">➕ شريحة</button></div>' +
      ck('att_late_breaks', 'التأخير بيكسر يوم الانتظام', 'لو متعلّم: اليوم اللي فيه تأخير مابيتحسبش يوم انتظام.') +
      ck('att_abs_cancel', 'الغياب بيلغي الحافز خالص', 'لو متعلّم: يوم غياب واحد في الشهر بيلغي الحافز كله مهما كانت الشريحة.') + '</div>';
  }
  P.tierAdd = function () {
    var b = $('pyTr'); if (!b || b.children.length >= 10) return;
    var tr = document.createElement('tr');
    tr.innerHTML = '<td><input type="number" min="0" max="31" step="1" data-tr="d" value="" style="min-width:0;width:90px"></td><td><input type="number" min="0" step="any" data-tr="a" value="" style="min-width:0;width:120px"></td><td><button type="button" class="btn sec sm" onclick="PAY.tierDel(this)">🗑</button></td>';
    b.appendChild(tr);
  };
  P.tierDel = function (btn) { var tr = btn.closest('tr'); if (tr) tr.remove(); };
  /* 25/12: البدلات بأنواعها — الاسم والنوع لكل الشركة، والمبلغ لكل موظف في «مرتبات الموظفين» */
  var ALT = [['fixed', 'ثابت — المبلغ كامل كل شهر'], ['days', 'بالأيام — على قد أيام الحضور'], ['min', 'بحد أدنى — كامل لو حضر عدد أيام، وإلا صفر']];
  function alwDefs() { return (C.alws || []).filter(function (a) { return a && a.n; }); }
  function alwBox() {
    var A = (C.alws || []).slice();
    var row = function (a) {
      return '<tr data-id="' + esc(a.id || '') + '"><td><input data-al="n" value="' + esc(a.n || '') + '" maxlength="40" placeholder="مثلاً بدل انتقال" style="min-width:0;width:170px"></td>' +
        '<td><select data-al="t" onchange="PAY.alwT(this)">' + ALT.map(function (o) { return '<option value="' + o[0] + '"' + ((a.t || 'fixed') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></td>' +
        '<td><input type="number" min="1" max="31" step="1" data-al="m" value="' + esc(a.m || '') + '" placeholder="أيام" style="min-width:0;width:80px"' + (a.t === 'min' ? '' : ' hidden') + '></td>' +
        '<td><button type="button" class="btn sec sm" onclick="PAY.tierDel(this)" title="شيل البدل">🗑</button></td></tr>';
    };
    return '<div class="pysub"><div style="font-weight:600">البدلات بأنواعها (اختياري)' +
      help('هنا بتعرّف البدلات اللي عندكم مرة واحدة لكل الشركة: اسم البدل ونوعه. المبلغ نفسه بتكتبه لكل موظف لوحده في خطوة «مرتبات الموظفين» (كل بدل ليه عمود). الغياب بيخصم من الأساسي زي ما هو، والبدلات دي بتتحسب حسب نوعها.') + '</div>' +
      '<div class="muted">📌 <b>ثابت:</b> الموظف بياخده كامل كل شهر (إلا لو اتعين أو ساب في نص الشهر).<br>' +
      '📌 <b>بالأيام:</b> المبلغ × أيام الحضور ÷ أيام الشغل في الشهر. الإجازات المعتمدة والإجازات الرسمية بتتحسب حضور في النوع ده بس. مثال: بدل 600، الشهر 26 يوم شغل، حضر 20 وخد إجازة معتمدة يومين ← 600 × 22 ÷ 26 = 507.69.<br>' +
      '📌 <b>بحد أدنى:</b> لو حضر العدد اللي تكتبه أو أكتر ياخده كامل، ولو أقل ياخد صفر. هنا الإجازات مش بتتحسب حضور.</div>' +
      '<table class="pytier"><thead><tr><th>اسم البدل</th><th>النوع</th><th>أقل عدد أيام</th><th></th></tr></thead><tbody id="pyAl">' + A.map(row).join('') + '</tbody></table>' +
      '<div class="row" style="margin:6px 0"><button type="button" class="btn sec sm" onclick="PAY.alwAdd()">➕ بدل</button></div>' +
      '<div class="muted">«بدلات ثابتة» القديمة اللي في جدول الموظفين بتفضل زي ما هي (بتتصرف كاملة). لو عايز تحوّلها لنوع تاني، اعمل بدل هنا واكتب مبلغه للموظفين وصفّر القديمة.</div></div>';
  }
  P.alwAdd = function () {
    var b = $('pyAl'); if (!b || b.children.length >= 20) return;
    var tr = document.createElement('tr'); tr.setAttribute('data-id', '');
    tr.innerHTML = '<td><input data-al="n" maxlength="40" placeholder="مثلاً بدل انتقال" style="min-width:0;width:170px"></td><td><select data-al="t" onchange="PAY.alwT(this)">' +
      ALT.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('') + '</select></td>' +
      '<td><input type="number" min="1" max="31" step="1" data-al="m" placeholder="أيام" style="min-width:0;width:80px" hidden></td><td><button type="button" class="btn sec sm" onclick="PAY.tierDel(this)" title="شيل البدل">🗑</button></td>';
    b.appendChild(tr); var i = tr.querySelector('input'); if (i) i.focus();
  };
  P.alwT = function (sel) { var m = sel.closest('tr').querySelector('[data-al="m"]'); if (m) m.hidden = sel.value !== 'min'; };
  function stepBody() {
    if (STEP === 0) return '<div class="pyfs">' +
      sel('div', 'قيمة اليوم = المرتب ÷', 'المرتب الشهري بيتقسم على الرقم ده علشان يطلع أجر اليوم، وأجر الساعة = أجر اليوم ÷ ساعات الوردية. أغلب الشركات في مصر بتقسم على 30.',
        [['30', '30 يوم ثابت'], ['month', 'عدد أيام الشهر (28 لـ 31)'], ['work', 'أيام الشغل في الشهر (من غير الراحة والإجازات الرسمية)'], ['fixed', 'عدد أيام ثابت تكتبه (زي 26)']]) +
      dep('div=fixed', num('div_n', 'عدد الأيام', 'مثلاً 26 = 30 يوم ناقص 4 جمع (متوسط عام). أجر اليوم = المرتب ÷ الرقم ده في كل الشهور، سواء الشهر 28 أو 31 يوم. من 20 لـ 31.', '1')) +
      ck('alw_in', 'البدلات الثابتة تدخل في حساب أجر اليوم', 'أجر اليوم وأجر الساعة هما اللي بيتحسب بيهم خصم الغياب والتأخير وفلوس الإضافي. لو متعلّم: أجر اليوم = (الأساسي + البدلات الثابتة) ÷ عدد الأيام. لو مش متعلّم: الأساسي بس ÷ عدد الأيام. في الحالتين البدلات نفسها بتتصرف كاملة في المرتب.') +
      '<label><span class="lt">العملة' + help('بتظهر جنب كل المبالغ في الكشوف وفي تطبيق العامل.') + '</span><input data-k="cur" value="' + esc(f('cur')) + '" maxlength="10" style="max-width:120px"></label>' +
      deptTypes() + '</div>';
    if (STEP === 1) return '<div class="pyfs">' +
      sel('late_mode', 'خصم التأخير', 'بالدقيقة: كل دقيقة بعد بداية الوردية بتتخصم. بالبلوكات: التأخير بيتقرّب لتحت لأقرب بلوك — مثلاً البلوك 30 والوردية بتبدأ 8:00: لحد 8:29 مفيش تأخير، من 8:30 لـ 8:59 = 30 دقيقة، من 9:00 لـ 9:29 = 60 دقيقة. البداية من «التأخير بيتحسب من» في وردية كل موظف. الخصم = الدقايق ÷ 60 × أجر الساعة × المعامل.',
        [['minute', 'بالدقيقة'], ['block', 'بالبلوكات (كل نص ساعة مثلاً)'], ['none', 'مفيش خصم تأخير']]) +
      dep('late_mode=block', num('late_block', 'طول البلوك (دقيقة)', 'كل يوم لوحده: دقايق التأخير بتتقرّب لتحت لمضاعفات الرقم ده. 30 = نص ساعة.', '1')) +
      dep('late_mode!=none', num('late_factor', 'معامل خصم التأخير', 'مثلاً 1 = الدقيقة بدقيقة، 2 = الدقيقة بدقيقتين.') +
        num('late_grace', 'دقايق سماح في الشهر', 'أول كام دقيقة تأخير في الشهر كله مابتتخصمش (بعد البلوكات لو مختارها). اكتب 0 لو مفيش سماح.', '1') +
        '<div class="muted">التصريح بيقبل البصمة بس، والتأخير بيتخصم برضه. لو عايز تشيل خصم يوم معيّن، اضغط «إعفاء» جنب اليوم ده في كشف المرتبات واكتب السبب.</div>') +
      num('abs_factor', 'معامل خصم يوم الغياب', 'يوم الغياب بيتخصم أجر يوم × المعامل. مثلاً 1 = يوم بيوم، 2 = اليوم بيومين.') +
      ck('rest_paid', 'أيام «الراحة» اللي الموظف بيطلبها مدفوعة', 'لو مش متعلّم: كل يوم راحة طلبه الموظف واتوافق عليه بيتخصم أجر يوم. الإجازات الاعتيادية والعارضة المعتمدة دايماً مدفوعة.') +
      ck('pen_on', 'جزاءات تلقائية (اختياري)', 'لو متعلّم: البرنامج بيقترح جزاءات من الحضور حسب الأرقام اللي تحت، وبتظهر في صفحة «الجزاءات» بحالة «مقترح». مابتدخلش كشف المرتبات غير لما توافق عليها، وده علشان تشوف الخصم العادي والجزاء جنب بعض وتختار، فماتتخصمش مرتين. اكتب 0 في أي قاعدة مش عايزها.') +
      dep('pen_on', '<div class="pysub">' +
        num('pen_late_n', 'كل كام مرة تأخير في الشهر', 'مثلاً 3 = كل 3 مرات تأخير جزاء واحد.', '1') +
        num('pen_late_v', 'جزاء التأخير (أيام)', 'عدد الأيام اللي بتتخصم كل مرة القاعدة تتحقق. مثلاً 0.5 = نص يوم.', '0.25') +
        num('pen_abs_v', 'جزاء يوم الغياب من غير إذن (أيام)', 'زيادة على خصم يوم الغياب العادي. مثلاً 1 = يوم جزاء لكل يوم غياب.', '0.25') +
        num('pen_noout_v', 'جزاء نسيان بصمة الانصراف (أيام)', 'لكل يوم حضور من غير انصراف في الشهر.', '0.25') +
        '<div class="muted">الجزاءات المقترحة لازم تتراجع (اعتمد أو ارفض) قبل اعتماد الشهر.</div></div>') + '</div>';
    if (STEP === 2) return '<div class="pyfs">' +
      ck('ot_on', 'احسب الإضافي', 'ساعات الإضافي هي اللي في التقرير الشهري (اللي فوق ساعات الوردية). لو شلت العلامة: الإضافي مش بيتدفع خالص، والحقول اللي تحتها بتتقفل.') +
      dep('ot_on', '<div class="pysub">' +
        num('ot_rate', 'معامل ساعة الإضافي', 'ساعة الإضافي = أجر الساعة × المعامل. قانون العمل المصري بيقول على الأقل 1.35 بالنهار و1.7 بالليل — اختار اللي في عقودكم.') +
        num('ot_min_h', 'المعامل بيبدأ بعد كام ساعة إضافي في اليوم', 'كل يوم لوحده: أول الساعات دي بتتحسب بـ «معامل الساعات اللي قبل الحد»، واللي بعدها بمعامل الإضافي. مثلاً 2 والموظف عمل 3 ساعات إضافي: ساعتين بالمعامل الأول + ساعة بـ 1.35. اكتب 0 لو المعامل من أول ساعة.') +
        dep('ot_min_h>0', num('ot_pre_rate', 'معامل الساعات اللي قبل الحد', '1 = أجر الساعة العادي، 0 = مش بتتدفع، أو أي رقم تاني.')) + '</div>') +
      num('wk_rate', 'يوم الشغل في الراحة الأسبوعية بكام يوم', 'لكل يوم حضره الموظف في يوم راحته الأسبوعية بياخد أجر يوم × الرقم ده زيادة على مرتبه. مثلاً 1 = يوم زيادة.') +
      num('hol_rate', 'يوم الشغل في الإجازة الرسمية بكام يوم', 'لكل يوم حضره في إجازة رسمية بياخد أجر يوم × الرقم ده زيادة على مرتبه. مثلاً 2 = يومين.') +
      num('brk_factor', 'معامل ساعة الراحة', 'لو الموظف اشتغل ساعة الراحة (والشركة بتسمح بكده من «ضبط»)، الساعة دي بتتحسب لوحدها في سطر «ساعة راحة» = أجر الساعة × المعامل، ومش داخلة في الإضافي. 1 = أجر الساعة العادي.') +   // 12/23 بند ١٧
      ck('site_on', 'ادفع علاوة المواقع', 'نسبة العلاوة اللي في كل موقع (من «الأماكن والمواقع») × أجر اليوم، لكل يوم اشتغله الموظف هناك. لو شلت العلامة: العلاوة مش بتتدفع.') +
      dep('site_on', '<div class="pysub">' +
        ck('site_no_ot', 'في أيام علاوة الموقع مايتدفعش إضافي', 'فيه شركات علاوة الموقع (الغربة) عندها بتغني عن الإضافي. باقي الأيام بتتحسب عادي.') +
        siteSel('site_wk', 'wk_rate', 'الشغل في الراحة الأسبوعية في موقع بعلاوة', 'إزاي يتحسب يوم الراحة الأسبوعية لو الموظف اشتغله في موقع عليه علاوة. المعامل هو «يوم الشغل في الراحة الأسبوعية بكام يوم» اللي فوق. المثال: يومية 200 وعلاوة الموقع 50%.') +
        siteSel('site_hol', 'hol_rate', 'الشغل في الإجازة الرسمية في موقع بعلاوة', 'إزاي يتحسب يوم الإجازة الرسمية لو الموظف اشتغله في موقع عليه علاوة. المعامل هو «يوم الشغل في الإجازة الرسمية بكام يوم» اللي فوق. المثال: يومية 200 وعلاوة الموقع 50%.') + '</div>') +
      tiersBox() + alwBox() + '</div>';
    if (STEP === 3) return '<div class="pyfs">' +
      ck('ins_on', 'احسب التأمينات الاجتماعية', 'نصيب الموظف بيتخصم من «أجر التأمينات» (الأجر التأميني) اللي بتكتبه لكل موظف في الخطوة الجاية — مش من المرتب كله. الموظف اللي أجر تأميناته فاضي يعني مش متأمن عليه ومابيتخصملوش.') +
      dep('ins_on', num('ins_emp', 'نسبة نصيب الموظف %', 'اللي بيتخصم من مرتبه. اكتب النسبة اللي بتطبقوها.') +
        num('ins_co', 'نسبة نصيب الشركة % (للعرض بس)', 'مابتتخصمش من الموظف — بتظهر في كشف المرتبات علشان تعرف تكلفة الشركة.')) +
      sel('tax_mode', 'ضريبة كسب العمل', 'الحساب الكامل للشرايح بيختلف من شركة لشركة، فعندك اختيارين بسيطين: مبلغ ثابت تكتبه لكل موظف، أو نسبة من «وعاء الضريبة» بتاع كل موظف (لو فاضي: الإجمالي − التأمينات).',
        [['none', 'مفيش'], ['fixed', 'مبلغ ثابت لكل موظف'], ['pct', 'نسبة من وعاء الضريبة']]) +
      dep('tax_mode=pct', num('tax_pct', 'نسبة الضريبة %', 'بتتحسب على «وعاء الضريبة» اللي بتكتبه لكل موظف، ولو فاضي على (الإجمالي − التأمينات).')) +
      dep('tax_mode!=none', sel('tax_by', 'الضريبة على (الافتراضي)', 'ده الافتراضي لكل الموظفين، وتقدر تغيّره لموظف لوحده من عمود «الضريبة على» في الخطوة الجاية. لو على الشركة: مابتتخصمش من الموظف، وبتظهر في الكشف التزام على الشركة.',
        [['emp', 'الموظف — بتتخصم من مرتبه'], ['co', 'الشركة — مابتتخصمش وبتظهر التزام على الشركة']])) +
      ck('stamp_on', 'الشركة بتخصم دمغات على العاملين', 'لو متعلّم: سطر «الدمغات» بيتخصم من كل موظف = النسبة × إجمالي مستحقاته (قبل الخصومات)، وبيظهر في عمود «الدمغات» في كشف المرتبات.') +
      dep('stamp_on', num('stamp_pct', 'نسبة الدمغات %', 'من إجمالي المستحقات. مثلاً 0.5 = نص في المية.')) +
      sel('round', 'تقريب الصافي', 'الصافي بيتقرّب لأقرب رقم من دول علشان الصرف الكاش يبقى أسهل.', [['0', 'من غير تقريب (قروش)'], ['1', 'لأقرب جنيه'], ['5', 'لأقرب 5'], ['10', 'لأقرب 10']]) + '</div>';
    if (STEP === 4) return empTable();
    return reviewBox();
  }
  var EF = ['type', 'base', 'allow', 'ins', 'tax', 'taxb', 'tax_by', 'method', 'acct', 'hire', 'left'];
  function pendBadge(e) {
    var q = e.pend; if (!q) return '';
    if (q.st === 'req') return '<span class="pyst r" title="اتطلب التصريح ' + esc(q.at || '') + '">مستني تصريح</span>';
    return q.dead ? '<span class="pyst x" title="الطلب اللي فات اترفض أو لينكه خلص">اترفض أو خلص — اطلبه تاني</span>' : '<span class="pyst w">محفوظ — لسه ماطلبتش التصريح</span>';
  }
  function empTable() {
    var ins = !!C.ins_on, tax = C.tax_mode === 'fixed', pct = C.tax_mode === 'pct', tby = C.tax_mode !== 'none';
    var miss = EMPS.filter(function (e) { return e.active && !(Number(e.ok_base) > 0); }).length;
    var o = function (v, cur, t) { return '<option value="' + v + '"' + (String(cur || '') === v ? ' selected' : '') + '>' + t + '</option>'; };
    return '<div class="pywarn">🔐 أي إضافة أو تعديل في المرتبات مش بيتطبق غير بعد موافقة ' + esc(APR()) + ': اكتب في الجدول ← «حفظ» ← «اطلب التصريح» (طلب واحد فيه جدول بكل التعديلات: القديم ← الجديد).' +
        help('الموظف الجديد بيتسجل الأول في «بيان الموظفين»، وبعدها بيظهر هنا سطر فاضي تملاه. تقدر تملا من الشاشة أو من ملف إكسيل، وفي الحالتين لازم تصريح. أي تعديل بعد ما تطلب التصريح بيبقى طلب جديد لوحده.') + '</div>' +
      (PEND.req && PEND.req.length ? '<div class="pywarn">⏳ ' + PEND.req.map(function (q) { return 'طلب مستني موافقة ' + esc(APR()) + ': ' + q.n + ' موظف — طلبه ' + esc(q.by) + ' ' + esc(q.at); }).join('<br>') + '</div>' : '') +
      '<div class="muted">' + (miss ? '<b class="pybad">' + miss + ' موظف لسه مالهمش مرتب متصرّح بيه</b> — مش هيدخلوا الكشف لحد ما يتكتب ويتوافق عليه.' : 'كل الموظفين ليهم مرتب ✔') + '</div>' +
      '<div class="row noprint" style="margin:8px 0"><button class="btn sec sm" onclick="PAY.empXls()">⬇️ تنزيل إكسيل للتعبئة</button>' +
      '<label class="btn sec sm" style="cursor:pointer">⬆️ رفع إكسيل متعبّي<input type="file" accept=".xlsx,.xls,.csv" id="pyImp" onchange="PAY.empImp(this)" hidden></label>' +
      '<input class="search" id="pyEq" placeholder="🔍 بحث بالاسم أو الكود" oninput="PAY.empFilter()"></div>' +
      '<div class="tw scrollbox"><table class="pyemp"><thead><tr><th>الكود</th><th>الاسم</th><th>نوع المرتب' + help('شهري: مرتب ثابت في الشهر. يومي: أجر لكل يوم حضور. «حسب القسم»: بياخد النوع المختار لقسمه في خطوة «الأساسيات».') + '</th><th>الأساسي' + help('للشهري: المرتب في الشهر. لليومي: أجر اليوم.') + '</th>' + alwDefs().map(function (a) { return '<th>' + esc(a.n) + help(ALT.filter(function (o) { return o[0] === a.t; }).map(function (o) { return o[1]; })[0] + (a.t === 'min' ? ' (' + a.m + ' يوم)' : '') + '. اكتب مبلغ البدل للموظف ده في الشهر، وسيبه فاضي لو مالوش.') + '</th>'; }).join('') + '<th>بدلات ثابتة' + help('مبلغ ثابت في الشهر (مواصلات، سكن…).') + '</th>' +
      (ins ? '<th>أجر التأمينات' + help('الأجر التأميني اللي بيتحسب عليه نصيب الموظف والشركة (مش لازم يساوي المرتب). فاضي = مش متأمن عليه.') + '</th>' : '') +
      (tax ? '<th>الضريبة' + help('مبلغ الضريبة الثابت في الشهر.') + '</th>' : '') +
      (pct ? '<th>وعاء الضريبة' + help('المبلغ اللي بتتحسب عليه نسبة الضريبة. فاضي = الإجمالي − التأمينات.') + '</th>' : '') +
      (tby ? '<th>الضريبة على' + help('الافتراضي من «التأمينات والضرايب». لو على الشركة: مابتتخصمش من الموظف وبتظهر التزام على الشركة.') + '</th>' : '') +
      '<th>الصرف</th><th>رقم الحساب أو المحفظة</th><th>تاريخ التعيين' + help('اختياري. لو اتعين في نص الشهر، المرتب بيتحسب من اليوم ده. لو فاضي، بيتحسب من أول بصمة ليه لو كانت في نص الشهر.') + '</th><th>آخر يوم شغل' + help('اختياري: لو ساب الشغل، الشهر بيتحسب لحد اليوم ده.') + '</th><th>الحالة</th></tr></thead><tbody id="pyEb">' +
      EMPS.map(function (e, i) {
        return '<tr data-i="' + i + '" data-q="' + esc(e.code + ' ' + e.name) + '"' + (e.active ? '' : ' style="opacity:.6"') + '><td>' + esc(e.code) + '</td><td>' + esc(e.name) + (e.active ? '' : ' <span class="muted">(متوقف)</span>') + '</td>' +
          '<td><select data-e="type">' + o('', e.type, 'حسب القسم (' + ((C.dept_type || {})[e.dept] === 'daily' ? 'يومي' : 'شهري') + ')') + o('monthly', e.type, 'شهري') + o('daily', e.type, 'يومي') + '</select></td>' +
          '<td><input type="number" min="0" step="any" data-e="base" value="' + esc(e.base) + '"></td>' + alwDefs().map(function (a) { var v = (e.alws || {})[a.id]; return '<td><input type="number" min="0" step="any" data-a="' + esc(a.id) + '" value="' + esc(v == null ? '' : v) + '"></td>'; }).join('') + '<td><input type="number" min="0" step="any" data-e="allow" value="' + esc(e.allow) + '"></td>' +
          (ins ? '<td><input type="number" min="0" step="any" data-e="ins" value="' + esc(e.ins) + '"></td>' : '') + (tax ? '<td><input type="number" min="0" step="any" data-e="tax" value="' + esc(e.tax) + '"></td>' : '') +
          (pct ? '<td><input type="number" min="0" step="any" data-e="taxb" value="' + esc(e.taxb) + '"></td>' : '') +
          (tby ? '<td><select data-e="tax_by">' + o('', e.tax_by, 'الافتراضي (' + (C.tax_by === 'co' ? 'الشركة' : 'الموظف') + ')') + o('emp', e.tax_by, 'الموظف') + o('co', e.tax_by, 'الشركة') + '</select></td>' : '') +
          '<td><select data-e="method">' + o('cash', e.method === 'bank' ? '' : 'cash', 'كاش') + o('bank', e.method, 'تحويل') + '</select></td>' +
          '<td><input class="w" data-e="acct" value="' + esc(e.acct) + '" maxlength="60" dir="ltr"></td>' +
          '<td><input type="date" data-e="hire" value="' + esc(e.hire) + '"></td><td><input type="date" data-e="left" value="' + esc(e.left) + '"></td><td>' + pendBadge(e) + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="msg" id="pyEmsg"></div><div class="row" style="margin-top:8px"><button class="btn sec" onclick="PAY.empSave()">💾 حفظ</button>' +
      '<button class="btn pri" onclick="PAY.empReq()"' + (PEND.saved ? '' : ' disabled title="مفيش تعديلات محفوظة لسه"') + '>📨 اطلب التصريح' + (PEND.saved ? ' (' + PEND.saved + ')' : '') + '</button>' +
      help('«حفظ» بيحفظ اللي كتبته من غير ما يتطبق. «اطلب التصريح» بيبعت كل المحفوظ في طلب واحد ' + aprTo() + '، وأول ما يوافق المرتبات بتتحسب بالبيانات الجديدة.') + '</div>';
  }
  function exampleCalc() {
    var base = 6000, allow = 0, D = C.div === 'month' ? 30 : C.div === 'work' ? 26 : C.div === 'fixed' ? (Number(C.div_n) || 26) : 30, H = 8;
    var day = (base + (C.alw_in ? allow : 0)) / D, hr = day / H, blk = Math.max(1, Number(C.late_block) || 30);
    var lm = C.late_mode === 'block' ? Math.floor(45 / blk) * blk : C.late_mode === 'minute' ? 45 : 0;
    var late = Math.max(0, lm - Number(C.late_grace || 0)) / 60 * hr * Number(C.late_factor || 0);
    var thr = Number(C.ot_min_h) || 0, pre = Math.min(3, thr), post = 3 - pre;
    var abs = day * Number(C.abs_factor || 0), ot = C.ot_on ? pre * hr * Number(C.ot_pre_rate || 0) + post * hr * Number(C.ot_rate || 0) : 0;
    return '<div class="pysum"><b>مثال:</b> موظف مرتبه ' + n2(base) + ' ' + esc(C.cur) + ' وورديته 8 ساعات بتبدأ 8:00' + (C.div === 'work' ? ' (والشهر فيه 26 يوم شغل)' : '') + ':<br>' +
      'أجر اليوم ' + n2(day.toFixed(2)) + ' — أجر الساعة ' + n2(hr.toFixed(2)) + '<br>' +
      'غاب يوم ← بيتخصم ' + n2(abs.toFixed(2)) + '<br>' +
      (C.late_mode === 'none' ? 'التأخير مابيتخصمش<br>' : 'جه 8:45 ← ' + (C.late_mode === 'block' ? 'بالبلوكات بيتحسب ' + lm + ' دقيقة' : '45 دقيقة') + ' ← بيتخصم ' + n2(late.toFixed(2)) + (Number(C.late_grace) ? ' (بعد ' + C.late_grace + ' دقيقة سماح في الشهر)' : '') + '<br>') +
      (C.ot_on ? 'اشتغل 3 ساعات إضافي في يوم ← بياخد ' + n2(ot.toFixed(2)) + (thr ? ' (' + pre + ' × ' + C.ot_pre_rate + ' + ' + post + ' × ' + C.ot_rate + ')' : '') + '<br>' : '') +
      (C.ins_on ? 'التأمينات: ' + C.ins_emp + '% من أجر التأمينات بتاعه<br>' : '') + '</div>';
  }
  function reviewBox() {
    var lab = { '30': '30 يوم', month: 'عدد أيام الشهر', work: 'أيام الشغل في الشهر', fixed: C.div_n + ' يوم ثابت' };
    var tx = { none: 'مفيش', fixed: 'مبلغ ثابت لكل موظف', pct: C.tax_pct + '% من وعاء الضريبة' };
    var S3t = C.site_v >= 2 ? S4t : { both: 'الاتنين', site: 'علاوة الموقع بس', rate: 'أجر اليوم بس' };
    var nx = [C.site_no_ot ? 'مفيش إضافي في أيامها' : '', 'الراحة في موقع بعلاوة: ' + (S3t[C.site_wk] || S3t.both), 'الإجازة الرسمية في موقع بعلاوة: ' + (S3t[C.site_hol] || S3t.both)].filter(function (x) { return x; });
    var T = C.att_tiers || [], tt = T.map(function (t) { return (t.d ? 'من ' + t.d + ' يوم' : 'الشهر كامل') + ' = ' + n2(t.a); }).join('، ');
    var DT = C.dept_type || {}, dl = deptList().map(function (d) { return esc(d) + ' ' + (DT[d] === 'daily' ? 'يومي' : 'شهري'); }).join('، ');
    var set = EMPS.filter(function (e) { return e.active && Number(e.ok_base) > 0; }).length, act = EMPS.filter(function (e) { return e.active; }).length;
    return (PEND.saved ? '<div class="pywarn">📨 فيه ' + PEND.saved + ' موظف بيانات مرتبهم محفوظة ولسه ماطلبتش التصريح — <a href="#" onclick="PAY.goEmp();return false">اطلب التصريح</a></div>' : '') +
      '<div class="pysum">' +
      (dl ? '• نوع المرتب: ' + dl + '<br>' : '') +
      '• أجر اليوم = المرتب ÷ ' + esc(lab[C.div]) + (C.alw_in ? ' (الأساسي + البدلات)' : ' (الأساسي بس)') + '<br>' +
      '• التأخير: ' + (C.late_mode === 'none' ? 'مابيتخصمش' : (C.late_mode === 'block' ? 'بالبلوكات (' + C.late_block + ' دقيقة)' : 'بالدقيقة') + ' × ' + C.late_factor + (Number(C.late_grace) ? '، أول ' + C.late_grace + ' دقيقة في الشهر سماح' : '') + '، والإعفاء لكل يوم من الكشف') + '<br>' +
      '• الغياب: اليوم × ' + C.abs_factor + ' — الراحة المطلوبة ' + (C.rest_paid ? 'مدفوعة' : 'بتتخصم') + '<br>' +
      '• الإضافي: ' + (C.ot_on ? (Number(C.ot_min_h) ? 'أول ' + C.ot_min_h + ' ساعة في اليوم × ' + C.ot_pre_rate + ' وبعدها × ' + C.ot_rate : 'الساعة × ' + C.ot_rate) : 'مش بيتحسب') + ' — الراحة الأسبوعية × ' + C.wk_rate + ' — الإجازة الرسمية × ' + C.hol_rate + '<br>' +
      '• البدلات بأنواعها: ' + (alwDefs().length ? alwDefs().map(function (a) { return esc(a.n) + ' (' + (a.t === 'days' ? 'بالأيام' : a.t === 'min' ? 'بحد أدنى ' + a.m + ' يوم' : 'ثابت') + ')'; }).join('، ') : 'مفيش') + '<br>' +
      '• علاوة المواقع: ' + (C.site_on ? 'بتتصرف — ' + nx.join('، ') : 'لأ') + '<br>' +
      '• حافز الانتظام: ' + (T.length ? tt + (C.att_late_breaks ? ' — التأخير بيكسر اليوم' : '') + (C.att_abs_cancel ? ' — الغياب بيلغيه' : '') : 'مفيش') + '<br>' +
      '• التأمينات: ' + (C.ins_on ? C.ins_emp + '% على الموظف و' + C.ins_co + '% على الشركة' : 'مش بتتحسب') + ' — الضرايب: ' + esc(tx[C.tax_mode]) + (C.tax_mode !== 'none' ? ' (على ' + (C.tax_by === 'co' ? 'الشركة' : 'الموظف') + ' إلا لو اتغيرت لموظف)' : '') + '<br>' +
      '• الدمغات: ' + (C.stamp_on ? C.stamp_pct + '% من الإجمالي' : 'لأ') + ' — الجزاءات التلقائية: ' + (C.pen_on ? 'شغالة (بتتراجع قبل الاعتماد)' : 'مقفولة') + '<br>' +
      '• تقريب الصافي: ' + (Number(C.round) ? 'لأقرب ' + C.round : 'من غير تقريب') + '<br>' +
      '• الموظفين اللي ليهم مرتب متصرّح بيه: <b' + (set < act ? ' class="pybad"' : '') + '>' + set + ' من ' + act + '</b></div>' + exampleCalc();
  }
  function renderCfg() {
    var h = host('paycfg');
    h.innerHTML = '<div class="card"><h2 style="margin:0 0 6px">ضبط المرتبات</h2>' +
      (C.done ? '<div class="muted">الضبط متحفظ. أي تغيير هنا بيأثر على الشهور اللي لسه مااتعتمدتش بس.</div>' : '<div class="pywarn">الخطوات دي بتتعمل مرة واحدة. بعد ما تحفظ، تقدر تحسب المرتبات من «كشف المرتبات» تحت التقارير.</div>') +
      '<div id="pySteps"></div><h3 style="margin:10px 0 8px">' + (STEP + 1) + '. ' + STEPS[STEP] + '</h3><div id="pyBody">' + stepBody() + '</div>' +
      '<div class="msg" id="pyCmsg"></div><div class="pynav noprint">' +
      '<button class="btn sec" onclick="PAY.step(-1)"' + (STEP ? '' : ' disabled') + '>→ السابق</button>' +
      (STEP < 5 ? '<button class="btn pri" onclick="PAY.step(1)">التالي ←</button>' : '<button class="btn pri" onclick="PAY.cfgSave()">💾 حفظ ضبط المرتبات</button>') + '</div></div>';
    if (window.UI) { UI.steps($('pySteps'), STEPS, STEP); UI.dirty(h); }
    [].forEach.call(h.querySelectorAll('#pySteps li'), function (li, i) { li.style.cursor = 'pointer'; li.onclick = function () { grab(); STEP = i; renderCfg(); }; });
    wire(h);
    if (!h._pyDep) { h._pyDep = 1; h.addEventListener('change', function (e) { if (e.target && e.target.getAttribute('data-k')) deps(); }); h.addEventListener('input', function (e) { var k = e.target && e.target.getAttribute('data-k'); if (k === 'ot_min_h') deps(); if (k === 'wk_rate' || k === 'hol_rate') siteEx(); }); }
    deps();
  }
  P.step = function (d) {
    grab();
    if (d > 0 && STEP === 4 && host('paycfg').querySelector('#pyEb') && empChanged().length) {
      UI.confirm('فيه مرتبات اتكتبت ولسه ماتحفظتش', 'تحب تحفظها قبل ما تكمل؟', '💾 حفظ وكمّل').then(function (y) { if (y) P.empSave(function () { STEP = 5; renderCfg(); }); });
      return;
    }
    STEP = Math.max(0, Math.min(5, STEP + d)); renderCfg();
  };
  P.cfgSave = function () {
    grab();
    var hasEmp = EMPS.some(function (e) { return e.active && Number(e.base) > 0; });
    var go = function () {
      msg('pyCmsg', 'جاري الحفظ…', true);
      api({ action: 'admin_pay_cfg_save', cfg: C }).then(function (r) {
        if (fail(r, 'pyCmsg')) return;
        C = r.cfg; CUR = C.cur; if (window.UI) UI.clean(host('paycfg'));
        TAB_LOADED.payrun = false; renderCfg();
        msg('pyCmsg', r.msg, true); toast(r.msg);
      }).catch(net);
    };
    if (hasEmp) return go();
    UI.confirm('مفيش ولا موظف ليه مرتب لسه', 'الضبط هيتحفظ، بس الكشف هيطلع فاضي لحد ما تكتب المرتبات في خطوة «مرتبات الموظفين».', '💾 حفظ برضه').then(function (y) { if (y) go(); });
  };
  function rowVals(tr) {
    var e = EMPS[Number(tr.getAttribute('data-i'))], o = { code: e.code };
    EF.forEach(function (k) { var i = tr.querySelector('[data-e="' + k + '"]'); o[k] = i ? i.value : e[k]; });
    var al = {}; Object.keys(e.alws || {}).forEach(function (k) { al[k] = e.alws[k]; });   // 25/12: البدلات بأنواعها
    [].forEach.call(tr.querySelectorAll('[data-a]'), function (i) { var k = i.getAttribute('data-a'); if (i.value !== '' && Number(i.value) > 0) al[k] = Number(i.value); else delete al[k]; });
    o.alws = al;
    return o;
  }
  function empChanged() {
    var out = [];
    [].forEach.call(document.querySelectorAll('#pyEb tr'), function (tr) {
      var e = EMPS[Number(tr.getAttribute('data-i'))], o = rowVals(tr);
      var ak = function (x) { x = x || {}; return Object.keys(x).sort().map(function (k) { return k + ':' + Number(x[k]); }).join(','); };
      if (EF.some(function (k) { return String(o[k] == null ? '' : o[k]) !== String(e[k] == null ? '' : e[k]); }) || ak(o.alws) !== ak(e.alws)) out.push(o);
    });
    return out;
  }
  P.empFilter = function () {
    var q = ($('pyEq').value || '').trim();
    [].forEach.call(document.querySelectorAll('#pyEb tr'), function (tr) { tr.classList.toggle('hide', !!q && tr.getAttribute('data-q').indexOf(q) < 0); });
  };
  P.empSave = function (then) {
    var ch = empChanged();
    if (!ch.length) { msg('pyEmsg', 'مفيش تغيير يتحفظ', true); if (then) then(); return; }
    var bad = ch.filter(function (o) { return [o.base, o.allow, o.ins, o.tax, o.taxb].concat(Object.keys(o.alws || {}).map(function (k) { return o.alws[k]; })).some(function (v) { return v !== '' && v != null && !(Number(v) >= 0); }); });
    if (bad.length) { msg('pyEmsg', 'فيه أرقام غلط عند: ' + bad.map(function (o) { return o.code; }).join('، ')); return; }
    msg('pyEmsg', 'جاري حفظ ' + ch.length + ' موظف…', true);
    api({ action: 'admin_pay_emp_save', rows: ch }).then(function (r) {
      if (off(r)) return;
      if (!r.ok) { msg('pyEmsg', r.error || 'حصلت مشكلة'); return; }
      var txt = r.msg + (r.errors && r.errors.length ? ' — مشاكل: ' + r.errors.join('، ') : ''), good = !(r.errors && r.errors.length);
      toast(r.msg, good ? 'ok' : 'warn'); TAB_LOADED.payrun = false;
      return api({ action: 'admin_pay_cfg' }).then(function (x) {
        if (x && x.ok) { EMPS = x.emps; PEND = x.pend || PEND; if (window.UI) UI.clean(host('paycfg')); if (then) return then(); renderCfg(); }
        msg('pyEmsg', txt, good);
      });
    }).catch(net);
  };
  /* 12/19: إيميل واحد لإيميل الشركة بكل التعديلات المحفوظة */
  P.empReq = function () {
    if (empChanged().length) {
      UI.confirm('فيه تعديلات لسه ماتحفظتش', 'هحفظها الأول وبعدين نطلب التصريح لكل المحفوظ.', '💾 حفظ واطلب التصريح').then(function (y) { if (y) P.empSave(function () { renderCfg(); P.empReq(); }); });
      return;
    }
    if (!PEND.saved) { msg('pyEmsg', 'مفيش تعديلات محفوظة تطلب لها تصريح'); return; }
    (window.aprSelf && aprSelf() ? UI.confirm('تطبّق التعديلات على ' + PEND.saved + ' موظف؟', 'انت صاحب الحساب، فالتعديلات هتتطبق على طول من غير طلب تصريح.', '✅ طبّق التعديلات',
      { facts: [['عدد الموظفين', PEND.saved]] }) : UI.confirm('اطلب التصريح لـ ' + PEND.saved + ' موظف؟', 'هيروح طلب واحد ' + aprTo() + ' فيه جدول بكل التعديلات (القديم ← الجديد). المرتبات مش هتتحسب بيها غير لما يوافق.', '📨 اطلب التصريح',
      { facts: [['عدد الموظفين', PEND.saved]] })).then(function (y) {
      if (!y) return;
      msg('pyEmsg', 'جاري إرسال الطلب…', true);
      api({ action: 'admin_pay_emp_req' }).then(function (r) {
        if (fail(r, 'pyEmsg')) return;
        toast(r.msg);
        return api({ action: 'admin_pay_cfg' }).then(function (x) { if (x && x.ok) { EMPS = x.emps; PEND = x.pend || PEND; renderCfg(); } msg('pyEmsg', r.msg, true); });
      }).catch(net);
    });
  };
  P.empXls = function () {
    xlsxLib().then(function (X) {
      var aoa = [['الكود', 'الاسم', 'نوع المرتب (شهري/يومي)', 'المرتب الأساسي', 'بدلات ثابتة', 'أجر التأمينات', 'ضريبة ثابتة', 'وعاء الضريبة', 'الضريبة على (الموظف/الشركة)', 'طريقة الصرف (كاش/تحويل)', 'رقم الحساب أو المحفظة', 'تاريخ التعيين', 'آخر يوم شغل']]
        .concat(EMPS.map(function (e) { return [e.code, e.name, e.type === 'daily' ? 'يومي' : e.type === 'monthly' ? 'شهري' : 'حسب القسم', e.base, e.allow, e.ins, e.tax, e.taxb, e.tax_by === 'co' ? 'الشركة' : e.tax_by === 'emp' ? 'الموظف' : '', e.method === 'bank' ? 'تحويل' : 'كاش', e.acct, e.hire, e.left]; }));
      var ws = X.utils.aoa_to_sheet(aoa); ws['!cols'] = aoa[0].map(function (h, i) { return { wch: i === 1 ? 26 : 16 }; }); ws['!views'] = [{ RTL: true }];
      var wb = X.utils.book_new(); wb.Workbook = { Views: [{ RTL: true }] }; X.utils.book_append_sheet(wb, ws, 'المرتبات');
      X.writeFile(wb, 'مرتبات الموظفين - ' + (CO.name || '') + '.xlsx');
    }).catch(function () { UI.err('مش قادر أحمّل أداة الإكسيل', 'اتأكد من النت'); });
  };
  P.empImp = function (inp) {
    var file = inp.files[0]; if (!file) return;
    xlsxLib().then(function (X) {
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var wb = X.read(new Uint8Array(rd.result), { type: 'array' }), aoa = X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: '' });
          var hi = aoa.findIndex(function (r) { return r.some(function (c) { return String(c).trim() === 'الكود'; }); });
          if (hi < 0) { msg('pyEmsg', 'مالقيتش عمود «الكود» في الملف'); return; }
          var col = function (name) { return aoa[hi].findIndex(function (c) { return String(c).indexOf(name) === 0; }); };
          var ci = { base: col('المرتب الأساسي'), allow: col('بدلات'), ins: col('أجر التأمينات'), tax: col('ضريبة'), taxb: col('وعاء الضريبة'), tby: col('الضريبة على'), type: col('نوع المرتب'), method: col('طريقة الصرف'), acct: col('رقم الحساب'), hire: col('تاريخ التعيين'), left: col('آخر يوم') };
          var by = {}; EMPS.forEach(function (e, i) { by[e.code] = i; });
          var n = 0, miss = [];
          aoa.slice(hi + 1).forEach(function (r) {
            var code = String(r[col('الكود')] || '').trim(); if (!code) return;
            var i = by[code]; if (i == null) { miss.push(code); return; }
            var tr = document.querySelector('#pyEb tr[data-i="' + i + '"]'); if (!tr) return;
            var put = function (k, v) { var el = tr.querySelector('[data-e="' + k + '"]'); if (el && v !== '' && v != null) el.value = v; };
            put('base', String(r[ci.base] || '').replace(/,/g, '')); put('allow', String(r[ci.allow] || '').replace(/,/g, ''));
            put('ins', String(r[ci.ins] || '').replace(/,/g, '')); put('tax', String(r[ci.tax] || '').replace(/,/g, ''));
            if (ci.taxb >= 0) put('taxb', String(r[ci.taxb] || '').replace(/,/g, ''));
            if (ci.tby >= 0 && r[ci.tby]) put('tax_by', /شرك/.test(r[ci.tby]) ? 'co' : /موظف/.test(r[ci.tby]) ? 'emp' : '');
            if (ci.type >= 0 && r[ci.type]) { if (/قسم/.test(r[ci.type])) { var te = tr.querySelector('[data-e="type"]'); if (te) te.value = ''; } else put('type', /يوم/.test(r[ci.type]) ? 'daily' : 'monthly'); }
            if (ci.method >= 0 && r[ci.method]) put('method', /تحويل|بنك/.test(r[ci.method]) ? 'bank' : 'cash');
            put('acct', r[ci.acct]);
            [['hire', ci.hire], ['left', ci.left]].forEach(function (d) { var v = String(r[d[1]] || '').trim(); if (/^\d{4}-\d{2}-\d{2}$/.test(v)) put(d[0], v); });
            n++;
          });
          if (window.UI) host('paycfg')._uiDirty && (host('paycfg')._uiDirty.on = true);
          msg('pyEmsg', 'اتملى ' + n + ' موظف من الملف' + (miss.length ? ' — أكواد مش موجودة: ' + miss.slice(0, 20).join('، ') : '') + '. راجع ودوس «حفظ» وبعدين «اطلب التصريح».', true);
        } catch (e) { msg('pyEmsg', 'مش قادر أقرا الملف ده'); }
        inp.value = '';
      };
      rd.readAsArrayBuffer(file);
    }).catch(function () { msg('pyEmsg', 'مش قادر أحمّل قارئ الإكسيل — اتأكد من النت'); });
  };

  /* =================== كشف المرتبات =================== */
  /* 25/12 المسا: فتح الكشف = آخر حساب متحفظ (من غير ما يتحسب تاني). الحساب بس من «احسب تاني» أو بعد أي تعديل،
     ومفيش حساب تاني بيتبعت وفيه حساب لسه شغال. السيرفر القديم (عميل لسه ماتحدّثش) مابيعرفش «admin_pay_view» ← بنحسب زي الأول */
  var CALC = 0;
  function loadRun(ym, view, force, tries) {
    var id = view || 'payrun', h = host(id);
    ym = ym || ($('pyMonth') && $('pyMonth').value) || (RUN && RUN.month) || ymNow();
    if (force && CALC) { toast('الكشف بيتحسب، استنى ثواني'); return Promise.resolve(false); }
    if (!h.querySelector('.card')) h.innerHTML = '<div class="card"><span class="muted">' + (force ? 'جاري حساب المرتبات…' : 'جاري فتح آخر حساب…') + '</span></div>';
    else { var m = h.querySelector('.msg'); if (m) msg(m.id, force ? 'جاري حساب الشهر…' : 'جاري فتح آخر حساب…', true); }
    var calcNow = function () {
      CALC = 1; P.calcBtn();
      return api({ action: 'admin_pay_run', month: ym }).then(function (r) { CALC = 0; P.calcBtn(); return r; }, function (e) { CALC = 0; P.calcBtn(); throw e; });
    };
    var first = force ? calcNow() : api({ action: 'admin_pay_view', month: ym }).then(function (r) {
      if (r && ((r.ok && r.empty) || (!r.ok && !r.setup && /طلب غلط/.test(r.error || '')))) return calcNow();   // شهر ماتحسبش قبل كده، أو سيرفر قديم
      return r;
    });
    return first.then(function (r) {
      if (off(r)) return false;
      if (r && r.calcing) {   // حد تاني (أو جهاز تاني) بيحسب نفس الشهر دلوقتي
        var mm = h.querySelector('.msg'); if (mm) msg(mm.id, 'الكشف بيتحسب، استنى ثواني…', true); else h.innerHTML = '<div class="card"><span class="muted">الكشف بيتحسب، استنى ثواني…</span></div>';
        tries = (tries || 0) + 1;
        if (tries > 8) { if (mm) msg(mm.id, 'الحساب لسه شغال على جهاز تاني. دوس «احسب تاني» بعد شوية'); return false; }
        return new Promise(function (ok) { setTimeout(ok, 6000); }).then(function () { return loadRun(ym, view, false, tries); });
      }
      if (r && r.setup) { h.innerHTML = '<div class="card"><div class="pywarn">لازم تخلّص «ضبط المرتبات» الأول (مرة واحدة بس).</div><button class="btn pri" onclick="showTab(\'paycfg\')">⚙️ افتح ضبط المرتبات</button></div>'; return false; }
      if (!r || !r.ok) { h.innerHTML = '<div class="card"><div class="msg err">' + esc((r && r.error) || 'حصلت مشكلة') + '</div></div>'; return false; }
      RUN = r; CUR = (r.cfg && r.cfg.cur) || CUR;
      if (id === 'paybank') renderBank(); else renderRun();
    }).catch(function () { net(); return false; });
  }
  P.month = function () { TAB_LOADED.payrun = false; TAB_LOADED.paybank = false; TAB_LOADED[CUR_TAB] = true; loadRun($('pyMonth').value, CUR_TAB === 'paybank' ? 'paybank' : 'payrun'); };
  function counts() {
    var c = { n: 0, d: 0, r: 0, s: 0, net: 0, gross: 0, ded: 0, co: 0, ctax: 0, red: 0 };
    RD().forEach(function (x) { c.n++; c.net += x.net || 0; if (isRed(x.code)) c.red++; if (x.calc) { c.gross += x.calc.gross; c.ded += x.calc.dsum; c.co += x.calc.co_ins || 0; c.ctax += x.calc.co_tax || 0; } c[stCls(x.status)]++; });
    return c;
  }
  /* 12/22 بند ١٨: فلتر القسم في كشوف المرتبات (الشاشة والطباعة والإكسيل) */
  var DPF = '';
  function dpOf(x) { return (x.calc && x.calc.dept) || x.dept || (typeof window.deptOf === 'function' ? window.deptOf(x.code) : '') || ''; }
  function RD() { return RUN.rows.filter(function (x) { return !DPF || dpOf(x) === DPF; }); }
  function dpSel() {
    var L = []; RUN.rows.forEach(function (x) { var d = dpOf(x); if (d && L.indexOf(d) < 0) L.push(d); });
    if (DPF && L.indexOf(DPF) < 0) DPF = '';
    return '<label>القسم<select id="pyDp" onchange="PAY.dept(this.value)" style="min-width:0"><option value="">كل الأقسام</option>' +
      L.map(function (d) { return '<option' + (d === DPF ? ' selected' : '') + '>' + esc(d) + '</option>'; }).join('') + '</select></label>';
  }
  P.dept = function (v) { DPF = v || ''; if (CUR_TAB === 'paybank') renderBank(); else renderRun(); };
  var RFB = '<button class="btn sec rfb noprint" onclick="refreshTab(this)" title="تحديث">🔄</button>';   // 14 بند (١–٤): زرار التحديث جوه الكارت بدل اللي فوق
  /* 25/12 بالليل: الشهر الجاري «تقدير لآخر الشهر» — بيتكتب في كل مكان الرقم ده بيظهر فيه */
  function dmy(d) { d = String(d || ''); return d.length === 10 ? d.slice(8) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4) : d; }
  function mEnd(ym) { var y = +ym.slice(0, 4), m = +ym.slice(5, 7); return ym + '-' + ('0' + new Date(y, m, 0).getDate()).slice(-2); }
  function isEst(k) { return !!(k && k.est && k.est.ep > 0); }   // السطر ده فيه أيام «قبض مبكر» ← تقدير
  function estTxt(o, ym) { return o && o.upto ? 'فيه أيام «قبض مبكر»: الرقم ده تقدير لحد ' + dmy(mEnd(ym)) + '، والحساب الفعلي لحد ' + dmy(o.upto) + '. الرقم الحقيقي هيظهر مع نهاية الشهر.' : ''; }
  function estBadge(o) { return o && o.upto ? ' <span class="pyst" style="background:#fff4dc;color:#7a4b00;border:1px solid #f3d08a">📊 تقدير</span>' : ''; }
  function estBox(o, ym) { return o && o.upto ? '<div class="pywarn" style="font-weight:700">📊 ' + esc(estTxt(o, ym)) + ' يوم «قبض مبكر» بيتحسب على الأساسي يوم عادي كامل (من غير تأخير ولا غياب ولا إضافي)، ومن غير البدلات بالأيام وعلاوة الموقع، ومش بيتعد في البدل اللي بحد أدنى ولا في حافز الانتظام. الأيام الجاية من غير علامة متحسوبة لحد النهارده بس. «قبض مبكر» بيتعمل من صفحة «سركي الموظف».' + (o.n ? ' (' + o.n + ' موظف عليهم قبض مبكر)' : '') + '</div>' : ''; }
  function partBox() {   // الشهر لسه ماخلصش ومفيش قبض مبكر
    var u = RUN.part && RUN.part.upto; if (!u || RUN.est) return '';
    return '<div class="pywarn">الشهر ده لسه ماخلصش: الحساب لحد ' + dmy(u) + ' بس، والأيام اللي لسه ما جتش بتتحسب لما تيجي.' + (RUN.epw && RUN.epw.open ? ' لو هتصرف قبل آخر الشهر، اعمل «📅 قبض مبكر» على الأيام الجاية من صفحة «سركي الموظف» (الزرار اللي جنب الفلاتر، أو كليك يمين على اليوم).' : RUN.epw && RUN.epw.days && RUN.epw.days.length ? ' «📅 قبض مبكر» بيتفتح يوم ' + dmy(RUN.epw.from) + ' (آخر 7 أيام في الشهر).' : '') + '</div>';
  }
  function epN(c) { return (RUN.ep && RUN.ep[c] && RUN.ep[c].length) || 0; }
  function swinBox() {
    var W = RUN.swin; if (!W || RUN.locked && false) return '';
    if (W.open) return '<div class="muted noprint" style="margin:2px 0">📤 الإرسال للعمال مفتوح من ' + dmy(W.from) + ' لحد ' + dmy(W.to) + '.</div>';
    return '<div class="pywarn noprint">📤 ' + (W.early ? 'الإرسال للعمال بيتفتح يوم ' + dmy(W.from) + ' (قبل آخر الشهر بـ7 أيام). المراجعة شغالة عادي من دلوقتي.' : 'الشهر ده بقى أرشيف: الإرسال للعمال اتقفل يوم ' + dmy(W.to) + ' (بعد آخر الشهر بـ7 أيام).') + '</div>';
  }
  function canSend() { return !RUN.swin || !!RUN.swin.open; }
  function runHead(title, extra) {
    var L = RUN.locked;
    return '<div class="row" style="justify-content:space-between;margin-bottom:6px"><h2 style="margin:0">' + title + ' <span class="muted">' + ymTxt(RUN.month) + '</span>' +
      (L ? ' <span class="pyst s">🔒 معتمد</span>' : '') + estBadge(RUN.est) + '</h2><div class="row noprint">' + monthPicker('pyMonth', RUN.month, 'PAY.month()') + dpSel() + (extra || '') + RFB + '</div></div>';
  }
  /* 24/12 (أ ب د): أعمدة الكشف — السلف والتأمينات والضرايب والدمغات والجزاءات لوحدها، والترس بيخفي اللي مش عايزه */
  function dv(k, key) { return ((k && k.ded) || []).filter(function (l) { return l.k === key; }).reduce(function (a, l) { return a + (Number(l.v) || 0); }, 0); }
  var COLS = [
    ['n', 'م', 0, function (x, i) { return i + 1; }], ['code', 'الكود', 0, function (x) { return esc(x.code); }],
    ['name', 'الاسم', 0, function (x) { return esc(x.name) + (x.calc && x.calc.type === 'daily' ? ' <span class="muted">(يومي)</span>' : ''); }],
    ['days', 'حضور', 1, function (x) { return (x.calc && x.calc.st && x.calc.st.days) || 0; }], ['abs', 'غياب', 1, function (x) { return (x.calc && x.calc.st && x.calc.st.absent) || 0; }],
    ['late', 'تأخير (دقيقة)', 1, function (x) { return (x.calc && x.calc.st && x.calc.st.late_min) || 0; }], ['ot', 'إضافي (ساعة)', 1, function (x) { return (x.calc && x.calc.st && x.calc.st.ot) || 0; }],
    ['gross', 'الإجمالي', 1, function (x) { return n2(x.calc && x.calc.gross); }, function (r) { return sum(r, 'gross'); }],
    ['adv', 'السلف', 1, function (x) { return n2(dv(x.calc, 'adv')); }, function (r) { return r.reduce(function (a, x) { return a + dv(x.calc, 'adv'); }, 0); }],
    ['ins', 'التأمينات (حصة العامل)', 1, function (x) { return n2(dv(x.calc, 'ins')); }, function (r) { return r.reduce(function (a, x) { return a + dv(x.calc, 'ins'); }, 0); }],
    ['tax', 'الضرايب المخصومة', 1, function (x) { return n2(dv(x.calc, 'tax')); }, function (r) { return r.reduce(function (a, x) { return a + dv(x.calc, 'tax'); }, 0); }],
    ['stamp', 'الدمغات', 1, function (x) { return n2(dv(x.calc, 'stamp')); }, function (r) { return r.reduce(function (a, x) { return a + dv(x.calc, 'stamp'); }, 0); }],
    ['pen', 'الجزاءات', 1, function (x) { return n2(dv(x.calc, 'pen')); }, function (r) { return r.reduce(function (a, x) { return a + dv(x.calc, 'pen'); }, 0); }],
    ['dsum', 'كل الخصومات', 1, function (x) { return n2(x.calc && x.calc.dsum); }, function (r) { return sum(r, 'dsum'); }],
    ['net', 'الصافي', 0, function (x) { return '<b>' + n2(x.net) + '</b>' + (isEst(x.calc) ? '<div class="muted" style="font-size:11px">تقدير</div>' : x.calc && x.calc.est && x.calc.est.upto ? '<div class="muted" style="font-size:11px">لحد ' + dmy(x.calc.est.upto).slice(0, 5) + '</div>' : ''); }, function (r) { return r.reduce(function (a, x) { return a + (x.net || 0); }, 0); }],
    ['st', 'الحالة', 1, function (x) { return badge(x.status) + (x.note ? '<div class="pybad" style="font-size:12px">' + esc(x.note) + '</div>' : ''); }],
    ['sign', 'التوقيع', 1, function () { return ''; }]
  ];
  function hidCols() { try { return JSON.parse(localStorage.getItem((window.KP || '') + 'pyhid') || '[]') || []; } catch (e) { return []; } }
  function visCols() { var H = hidCols(); return COLS.filter(function (c) { return !(c[2] && H.indexOf(c[0]) >= 0); }); }
  P.colTog = function (k, on) { var H = hidCols().filter(function (x) { return x !== k; }); if (!on) H.push(k); try { localStorage.setItem((window.KP || '') + 'pyhid', JSON.stringify(H)); } catch (e) {} var g0 = document.querySelector('.pygm:not(.hide)'), st = g0 ? g0.scrollTop : 0; if (GEAR_OFF) GEAR_OFF(); renderRun(); var b = document.querySelector('.pygear>button'); if (b) { P.gear({ currentTarget: b }, true); var g = b.nextElementSibling; if (g) g.scrollTop = st; } };
  /* 27/12-ب: مكان القايمة من مكان الترس، وما تطلعش برة الشاشة (لو مفيش مكان تحت تفتح لفوق) */
  function gearPlace(b, m) {
    var r = b.getBoundingClientRect(), W = window.innerWidth, Hh = window.innerHeight, w = Math.min(280, W - 16);
    m.style.width = w + 'px';
    var left = r.right - w; if (left < 8) left = 8; if (left + w > W - 8) left = W - 8 - w; m.style.left = left + 'px';
    var below = Hh - r.bottom - 12, above = r.top - 12, up = below < 220 && above > below, room = Math.max(160, up ? above : below);
    m.style.maxHeight = Math.min(room, Hh * 0.7) + 'px';
    m.style.top = ''; m.style.bottom = '';
    if (up) m.style.bottom = (Hh - r.top + 4) + 'px'; else m.style.top = (r.bottom + 4) + 'px';
  }
  var GEAR_OFF = null;
  P.gear = function (e, force) {
    if (e.stopPropagation) e.stopPropagation(); var b = e.currentTarget, m = b.nextElementSibling;
    var wasOpen = !m.classList.contains('hide');
    if (GEAR_OFF) GEAR_OFF();
    if (wasOpen && !force) return;
    m.classList.remove('hide'); gearPlace(b, m);
    var cl = function (ev) { if (!m.contains(ev.target) && ev.target !== b) off(); };
    var sc = function (ev) { if (!m.contains(ev.target)) off(); };
    var off = function () { m.classList.add('hide'); document.removeEventListener('click', cl); window.removeEventListener('scroll', sc, true); window.removeEventListener('resize', off); GEAR_OFF = null; };
    GEAR_OFF = off;
    setTimeout(function () { if (GEAR_OFF !== off) return; document.addEventListener('click', cl); window.addEventListener('scroll', sc, true); window.addEventListener('resize', off); }, 0);
  };
  function gearBox() {
    var H = hidCols();
    return '<span class="pygear noprint"><button type="button" title="اختار الأعمدة اللي تظهر" onclick="PAY.gear(event)">⚙️</button><div class="pygm hide"><div class="muted" style="margin-bottom:4px">الأعمدة اللي تظهر (على الجهاز ده):</div>' +
      COLS.filter(function (c) { return c[2]; }).map(function (c) { return '<label><input type="checkbox"' + (H.indexOf(c[0]) < 0 ? ' checked' : '') + ' onchange="PAY.colTog(\'' + c[0] + '\',this.checked)"><span>' + c[1] + (c[0] === 'sign' ? ' (في الطباعة بس)' : '') + '</span></label>'; }).join('') + '</div></span>';
  }
  function renderRun() {
    var h = host('payrun'), c = counts(), L = RUN.locked, cur = RUN.month === ymNow();
    var rows = RD().filter(function (x) { return !FILT || x.status === FILT; });
    var q = ($('pyQ') && $('pyQ').value) || '';
    if (q) rows = rows.filter(function (x) { return (x.code + ' ' + x.name).indexOf(q) >= 0; });
    var negs = RD().filter(function (x) { return x.calc && x.calc.neg; });
    var np = RD().filter(function (x) { return x.calc && x.calc.no_punch; });
    var sendN = RUN.rows.filter(function (x) { return x.status === ST.rev && !isRed(x.code); }).length;
    /* 26/12 بند ١٤: الملاحظات الصفرا بقت في نافذة بزرار أحمر «تنبيهات» قبل فلتر «الكل» */
    ALH = '' +
      (RUN.est ? estBox(RUN.est, RUN.month) : 'part' in RUN ? partBox() : cur && !('swin' in RUN) ? '<div class="pywarn">الشهر ده لسه ماخلصش — الحساب لحد النهارده بس، وهيتغير كل ما الحضور يزيد.</div>' : '') + swinBox() + epdBox() +
      (L ? '<div class="pywarn">🔒 الشهر اتعتمد يوم ' + esc(L.at) + ' بواسطة ' + esc(L.by) + '. أي تعديل في الحضور بعد كده بيظهر «تسوية» في الشهر الجاي، والإضافات اليدوية بتتعمل في الشهر الجاي.</div>' : '') +
      (RUN.missing.length ? '<div class="pywarn">' + RUN.missing.length + ' موظف مش في الكشف علشان مالهمش مرتب: ' + RUN.missing.slice(0, 12).map(function (m) { return esc(m.name); }).join('، ') + (RUN.missing.length > 12 ? '…' : '') + ' — <a href="#" onclick="PAY.goEmp();return false">اكتب مرتباتهم</a></div>' : '') +
      (negs.length ? '<div class="pywarn pybad">⚠️ ' + negs.length + ' موظف صافيهم بالسالب: ' + negs.map(function (x) { return esc(x.name); }).join('، ') + '</div>' : '') +
      (np.length ? '<div class="pywarn">⚠️ ' + np.length + ' موظف مالهمش ولا بصمة من أول الشهر (اتحسبوا غياب): ' + np.slice(0, 12).map(function (x) { return esc(x.name); }).join('، ') + '</div>' : '') +
      ((RUN.warn || []).length ? '<div class="pywarn">' + RUN.warn.map(esc).join('<br>') + '</div>' : '')  +
      (c.red ? '<div class="pywarn">🔴 ' + c.red + ' سطر متعلّم بالأحمر: مش هيتراجعوا ولا هيتبعتوا (ولا مع «مراجعة الكل» و«إرسال للكل») لحد ما تغيّر لونهم.</div>' : '') +
      (RUN.pen_prop ? '<div class="pywarn">⏳ فيه ' + RUN.pen_prop + ' جزاء تلقائي مقترح للشهر ده من قواعد الجزاءات — مش داخلين الكشف لحد ما تعتمدهم. <a href="#" onclick="showTab(\'pen\');return false">راجعهم في «الجزاءات»</a> قبل اعتماد الشهر.</div>' : '') ;
    var aln = (ALH.match(/class="pywarn/g) || []).length;
    var html = '<div class="card">' + runHead('كشف المرتبات',
        '<button class="btn pri" id="pyCalc" onclick="PAY.recalc()"' + (CALC ? ' disabled>⏳ بيتحسب…' : '>🔄 احسب تاني (تحديث)') + '</button><button class="btn sec" onclick="PAY.xls()">Excel</button><button class="btn sec" onclick="printTab()">طباعة / PDF</button>') +
      '<div class="muted noprint" style="margin:2px 0 6px">آخر حساب للكشف: <b>' + esc(RUN.at || '') + '</b>. الكشف مابيتحسبش لوحده: لو الحضور اتغير من ساعتها دوس «🔄 احسب تاني».' + (RUN.marks ? ' لتلوين سطر: زرار الماوس اليمين على السطر (أو ضغطة طويلة على الموبايل).' : '') + '</div>' +
      '<div class="pyk"><div><b>' + c.n + '</b><span>موظف في الكشف</span></div><div><b>' + money(c.net) + '</b><span>إجمالي الصافي</span></div>' +
      '<div><b>' + c.d + '</b><span>مسودة</span></div><div><b>' + c.r + '</b><span>اتراجع</span></div><div><b>' + c.s + '</b><span>اتبعت للعمال</span></div>' +
      (c.co ? '<div><b>' + money(c.co) + '</b><span>تأمينات على الشركة</span></div>' : '') +
      (c.ctax ? '<div><b>' + money(c.ctax) + '</b><span>ضرايب على الشركة</span></div>' : '') + '</div>' +
      '<div class="row noprint" style="margin:6px 0;gap:6px">' + (!cur ? '<button class="btn sm pyalb pyaloff" disabled title="التنبيهات بتشتغل في الشهر الحالي بس">⚠️ تنبيهات</button><span style="width:14px"></span>' : aln ? '<button class="btn sm danger pyalb" onclick="PAY.alerts()">⚠️ تنبيهات (' + aln + ')</button><span style="width:14px"></span>' : '') + ['', ST.draft, ST.rev, ST.sent].map(function (s) {
        return '<button class="btn sm ' + (FILT === s ? 'pri' : 'sec') + '" onclick="PAY.filt(\'' + s + '\')">' + (s || 'الكل') + '</button>'; }).join('') +
      '<input class="search" id="pyQ" placeholder="🔍 بحث" value="' + esc(q) + '" oninput="PAY.search()">' +
      '<span style="flex:1"></span>' +
      '<button class="btn sec" onclick="PAY.revAll()"' + (draftsOk().length ? '' : ' disabled') + '>✔ مراجعة كل المسودات</button>' +
      '<button class="btn pri" onclick="PAY.sendAll()"' + (sendN && canSend() ? '' : ' disabled') + (canSend() ? '' : ' title="شباك الإرسال مقفول"') + '>إرسال لكل اللي اتراجع' + (sendN ? ' (' + sendN + ')' : '') + '</button>' +
      (L ? '<button class="btn sec" onclick="PAY.lock(true)">🔓 فك الاعتماد</button>' : '<button class="btn sec" onclick="PAY.lock()"' + (cur ? ' disabled title="الشهر لسه ماخلصش"' : '') + '>🔒 اعتماد الشهر</button>') + '</div>' +
      '<div class="msg" id="pyRmsg"></div>' +
      (function () { var VC = visCols(), NC = VC.length + 1, fi = VC.findIndex(function (cc) { return cc[4]; });
        var TH = '<thead><tr>' + VC.map(function (cc, ci) { return '<th class="pc' + cc[0] + '">' + cc[1] + (ci === VC.length - 1 ? '' : '') + '</th>'; }).join('') + '<th class="pcact">إجراءات ' + gearBox() + '</th></tr></thead>';
        var TF = rows.length ? '<tfoot><tr>' + (fi > 0 ? '<th colspan="' + fi + '">الإجمالي (' + rows.length + ')</th>' : '') +
          VC.slice(Math.max(fi, 0)).map(function (cc) { return '<th class="pc' + cc[0] + '">' + (cc[4] ? n2(cc[4](rows)) : '') + '</th>'; }).join('') + '<th class="pcact"></th></tr></tfoot>' : '';
        /* 27/12 بند ١٣: الطباعة التفصيلية — كل موظف جدول لوحده برأس الأعمدة، موظفين في الصفحة، ما يتقسمش على صفحتين، وسطر أسود بينهم */
        if (document.body.classList.contains('pydall') && rows.length)
          return '<div class="tw pyblks">' + rows.map(function (x, i) {
            return '<div class="pyb' + (i % 2 ? ' pg2' : '') + '"><table class="pyrun pyblk">' + TH + '<tbody>' + runRow(x, i, VC) + (i < rows.length - 1 ? '<tr class="pysep"><td colspan="' + NC + '"></td></tr>' : '') + '</tbody></table></div>';
          }).join('') + '<table class="pyrun pytot">' + TF;
        return '<div class="tw scrollbox"><table class="pyrun">' + TH + '<tbody id="pyRb">' +
        (rows.length ? rows.map(function (x, i) { return runRow(x, i, VC); }).join('') : '<tr><td colspan="' + NC + '" class="ui-empty">' + (RUN.rows.length ? 'مفيش موظفين في الفلتر ده' : 'مفيش موظفين ليهم مرتب لسه — اكتب المرتبات من «ضبط المرتبات»') + '</td></tr>') +
        '</tbody>' + TF; })() +
      '</table></div><div class="muted" style="margin-top:6px">آخر حساب ' + esc(RUN.at) + '. العامل مابيشوفش أي حاجة عن مرتبه غير لما تدوس «إرسال» جنب سطره (بعد المراجعة)، والكشف بيختفي من تطبيقه بعد يوم ' + '7 من الشهر الجاي.</div></div>';
    h.innerHTML = html; wire(h); mkWire(h);
    if (q) { var e = $('pyQ'); e.focus(); e.setSelectionRange(q.length, q.length); }
  }
  /* ---- ماركر الألوان: زرار الماوس اليمين (أو ضغطة طويلة على الموبايل) على سطر ← لوحة صغيرة جنبه ---- */
  var MKC = [['r', 'أحمر', '#dc2626'], ['g', 'أخضر', '#16a34a'], ['y', 'أصفر', '#eab308'], ['b', 'أزرق', '#2563eb']], MKT = 0;
  function mkClose() { var o = document.querySelector('.pymkp'); if (o) o.remove(); document.removeEventListener('pointerdown', mkOut, true); document.removeEventListener('keydown', mkEsc, true); window.removeEventListener('scroll', mkClose, true); }
  function mkOut(e) { var o = document.querySelector('.pymkp'); if (o && !o.contains(e.target)) mkClose(); }
  function mkEsc(e) { if (e.key === 'Escape') mkClose(); }
  function mkOpen(code, X, Y) {
    var x = rowOf(code); if (!x || !RUN.marks) return;
    mkClose(); MKT = Date.now();
    var cur = RUN.marks[code] || '', sent = x.status === ST.sent || x.sent_net != null;
    var d = document.createElement('div'); d.className = 'pymkp noprint';
    d.innerHTML = '<div class="t">لون سطر ' + esc(x.name) + '</div><div class="cs">' + MKC.map(function (m) {
      var dis = m[0] === 'r' && sent;
      return '<button type="button" data-k="' + m[0] + '" class="' + (cur === m[0] ? 'on' : '') + '" style="background:' + m[2] + '" title="' + (dis ? 'السطر ده اتبعت للعامل، فما ينفعش يبقى أحمر' : m[1]) + '" aria-label="' + m[1] + '"' + (dis ? ' disabled' : '') + '></button>';
    }).join('') + '</div><button type="button" class="x" data-k=""' + (cur ? '' : ' disabled') + '>شيل اللون</button>' +
      '<div class="n">' + (sent ? 'السطر اتبعت قبل كده، فالأحمر مقفول عليه.' : 'الأحمر بيمنع مراجعة السطر وإرساله لحد ما تغيّر لونه.') + ' اللون بيظهر عند كل المتحكمين.</div>';
    document.body.appendChild(d);
    var w = d.offsetWidth, hh = d.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
    d.style.left = Math.max(6, Math.min(X - w / 2, vw - w - 6)) + 'px';
    d.style.top = Math.max(6, (Y + hh + 14 < vh ? Y + 10 : Y - hh - 10)) + 'px';
    d.onclick = function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      var col = b.getAttribute('data-k'); mkClose();
      api({ action: 'admin_pay_mark', month: RUN.month, code: code, color: col }).then(function (r) {
        if (fail(r, 'pyRmsg')) return;
        RUN.marks = r.marks || RUN.marks; renderRun(); if (r.msg) toast(r.msg);
      }).catch(net);
    };
    setTimeout(function () { document.addEventListener('pointerdown', mkOut, true); document.addEventListener('keydown', mkEsc, true); window.addEventListener('scroll', mkClose, true); }, 0);
  }
  function mkWire(h) {
    var tb = h.querySelector('#pyRb'); if (!tb || !RUN.marks) return;
    var rowAt = function (t) { var tr = t && t.closest && t.closest('tr[data-c]'); return tr && tb.contains(tr) ? tr : null; };
    tb.addEventListener('contextmenu', function (e) {
      var tr = rowAt(e.target); if (!tr) return;
      if (e.target.closest('input,textarea,select')) return;
      e.preventDefault(); if (Date.now() - MKT < 700) return;
      mkOpen(tr.getAttribute('data-c'), e.clientX, e.clientY);
    });
    var tm = 0, sx = 0, sy = 0;   // ضغطة طويلة (للموبايل اللي مابيبعتش contextmenu)
    tb.addEventListener('touchstart', function (e) {
      var tr = rowAt(e.target); if (!tr || e.touches.length > 1 || e.target.closest('button,a,input,select,textarea')) return;
      var t = e.touches[0]; sx = t.clientX; sy = t.clientY; clearTimeout(tm);
      tm = setTimeout(function () { if (Date.now() - MKT < 700) return; if (navigator.vibrate) try { navigator.vibrate(15); } catch (x) {} mkOpen(tr.getAttribute('data-c'), sx, sy); }, 600);
    }, { passive: true });
    tb.addEventListener('touchmove', function (e) { var t = e.touches[0]; if (Math.abs(t.clientX - sx) > 10 || Math.abs(t.clientY - sy) > 10) clearTimeout(tm); }, { passive: true });
    tb.addEventListener('touchend', function () { clearTimeout(tm); }, { passive: true });
    tb.addEventListener('touchcancel', function () { clearTimeout(tm); }, { passive: true });
  }
  function sum(rows, k) { return rows.reduce(function (a, x) { return a + (x.calc ? x.calc[k] || 0 : 0); }, 0); }
  function runRow(x, i, VC) {
    VC = VC || visCols();
    var k = x.calc || {}, o = !!OPEN[x.code], L = !!RUN.locked, code = esc(x.code);
    var acts = '<button class="btn sec sm" onclick="PAY.det(\'' + code + '\')">' + (o ? 'إخفاء' : 'تفاصيل') + '</button>';
    // 25/12: «راجعته» ← بعد المراجعة «📤 إرسال» + «↩ تراجع» (لون ١) ← بعد الإرسال الزرار بيتقفل و«↩ تراجع عن الإرسال» (لون ٢، بيمسح كارت المرتب من عند العامل)
    var sent = x.status === ST.sent || x.sent_net != null, red = isRed(x.code), mk = (RUN.marks && RUN.marks[x.code]) || '';
    if (red && x.status !== ST.sent) acts += '<span class="pyred" title="غيّر اللون الأول (زرار الماوس اليمين على السطر أو ضغطة طويلة)">🔴 متعلّم أحمر</span>';
    var epdW = !!(x.man && x.man.epd && !x.man.epd.ok);   // 25/12 بالليل: فروق قبض مبكر مستنية موافقة المحاسب
    if (epN(x.code)) acts = '<span class="pyepb" title="أيام «قبض مبكر» للموظف ده — بتتعدل من صفحة «سركي الموظف»">📅 ' + epN(x.code) + ' قبض مبكر</span>' + acts;
    if (epdW && x.status === ST.draft) acts += '<button class="btn sm pyu1" onclick="PAY.det(\'' + code + '\')" title="افتح التفاصيل ووافق على الفروق أو عدّلها">⚖️ فروق مستنية موافقتك</button>';
    if (x.status === ST.draft && !red && !epdW) acts += '<button class="btn sec sm" onclick="PAY.rev(\'' + code + '\')">✔ راجعته</button>';
    if (x.status === ST.rev && !red) acts += '<button class="btn pri sm" onclick="PAY.send(\'' + code + '\')">📤 إرسال</button>';
    if (x.status === ST.sent) acts += '<button class="btn pri sm" disabled title="الكشف اتبعت للعامل">📤 اتبعت</button>';
    if (x.status === ST.rev && !sent) acts += '<button class="btn sm pyu1" onclick="PAY.rev(\'' + code + '\',1)" title="يرجع السطر «مسودة» قبل الإرسال">↩ تراجع</button>';
    if (sent) acts += '<button class="btn sm pyu2" onclick="PAY.unsend(\'' + code + '\')" title="يمسح كارت المرتب من تطبيق العامل ويرجّع السطر «مسودة»">↩ تراجع عن الإرسال</button>';
    var cls = [k.neg ? 'pyneg' : '', mk ? 'pymk-' + mk : ''].filter(function (z) { return z; }).join(' ');
    var tr = '<tr data-c="' + code + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + VC.map(function (cc) { return '<td class="pc' + cc[0] + '">' + cc[3](x, i) + '</td>'; }).join('') +
      '<td class="pcact"><div class="row" style="gap:4px;flex-wrap:nowrap">' + acts + '</div></td></tr>';
    return tr + '<tr class="pydet' + (o ? ' on' : ' hide') + '"><td colspan="' + (VC.length + 1) + '">' + (o ? detail(x, L) : '') + '</td></tr>';
  }
  function lines(L, man) {
    return L.map(function (l) {
      return '<tr><td>' + esc(l.t) + (l.n ? ' <span class="n">' + esc(l.n) + '</span>' : '') + '</td><td class="v">' + n2(l.v) + '</td></tr>';
    }).join('');
  }
  function detail(x, locked) {
    var k = x.calc; if (!k) return '';
    var man = (x.man && x.man.items) || [], adv = RUN.adv && RUN.adv[x.code], code = esc(x.code);
    var h = '<div class="in"><div><b>الاستحقاقات</b><table class="pyl">' + lines(k.ear) + '<tr class="t"><td>الإجمالي</td><td class="v">' + n2(k.gross) + '</td></tr></table></div>' +
      '<div><b>الخصومات</b><table class="pyl">' + (k.ded.length ? lines(k.ded) : '<tr><td class="muted">مفيش</td><td></td></tr>') + '<tr class="t"><td>الإجمالي</td><td class="v">' + n2(k.dsum) + '</td></tr></table>' +
      '<div style="margin-top:6px;font-weight:700">الصافي: ' + money(k.net) + '</div></div></div>' +
      '<div class="muted" style="padding:0 6px">أجر اليوم ' + n2(k.day) + ' — أجر الساعة ' + n2(k.hour) + ' — أيام الشغل في الشهر ' + ((k.st && k.st.workdays) || '') +
      (k.co_ins ? ' — تأمينات على الشركة ' + n2(k.co_ins) : '') + (k.co_tax ? ' — ضرايب على الشركة ' + n2(k.co_tax) + ' (مش متخصمة من الموظف)' : '') + (x.rev_by ? ' — راجعه ' + esc(x.rev_by) + ' ' + esc(x.rev_at) : '') + (x.sent_by ? ' — بعته ' + esc(x.sent_by) + ' ' + esc(x.sent_at) : '') + '</div>';
    /* 27/12 بند ١٥: أيام الشغل في كل موقع ونسبة علاوته — علشان يبان العلاوة جت منين أو ليه ماجتش */
    if (k.sites) { var sk = Object.keys(k.sites).filter(function (z) { return k.sites[z] && k.sites[z].d > 0; });
      if (sk.length) { var hasA = k.ear.some(function (l) { return l.t === 'علاوة المواقع'; }), anyA = sk.some(function (z) { return k.sites[z].alw > 0; });
        h += '<div class="muted" style="padding:0 6px">أيام الشغل حسب الموقع: ' + sk.map(function (z) { var o = k.sites[z];
          return esc(z || 'من غير موقع') + ' ' + o.d + ' يوم' + (o.alw > 0 ? ' (علاوة ' + n2(o.alw / o.d) + '% في اليوم)' : ' (من غير علاوة)'); }).join('، ') +
          (!hasA ? '<br>مفيش «علاوة المواقع» في الكشف ده: ' + (anyA ? 'يا إما خانة «ادفع علاوة المواقع» في «ضبط المرتبات» مقفولة، يا إما أيام العلاوة كانت راحة أو إجازة رسمية ومستثناة من «ضبط المرتبات».' :
            'العلاوة بتتحسب بس على البصمات اللي جوه نطاق موقع ليه نسبة علاوة وقت البصمة (لو النسبة اتحطت للموقع بعد البصمة، البصمات القديمة مابتاخدهاش)، ولازم خانة «ادفع علاوة المواقع» في «ضبط المرتبات» تكون شغالة.') : '') + '</div>'; } }
    if (k.site_x) h += '<div class="muted" style="padding:0 6px">مااتدفعش علشان أيام فيها علاوة موقع: ' + [k.site_x.ot ? k.site_x.ot + ' ساعة إضافي' : '', k.site_x.wk ? k.site_x.wk + ' يوم شغل في الراحة' : '', k.site_x.hol ? k.site_x.hol + ' يوم شغل في إجازة رسمية' : ''].filter(function (t) { return t; }).join('، ') + '</div>';
    h += lateDays(x, locked) + epdDet(x, locked) + epDet(x);
    if (man.length) h += '<div style="padding:4px 6px"><b>الإضافات اليدوية:</b> ' + man.map(function (m) {
      return (m.k === 'bonus' ? 'مكافأة ' : 'خصم ') + n2(m.amt) + ' — ' + esc(m.why) + ' <span class="muted">(' + esc(m.by) + ')</span>' + (locked ? '' : '<button class="pyx noprint" title="مسح" onclick="PAY.itemDel(\'' + code + '\',\'' + esc(m.id) + '\')">✕</button>');
    }).join(' · ') + '</div>';
    h += '<div class="row noprint" style="padding:6px;gap:6px">' +
      (locked ? '' : '<button class="btn sec sm" onclick="PAY.item(\'' + code + '\',\'bonus\')">➕ مكافأة</button><button class="btn sec sm" onclick="PAY.item(\'' + code + '\',\'ded\')">➖ خصم</button>' +
        (adv && (adv.bal > 0 || (adv.by && adv.by[RUN.month])) ? '<button class="btn sec sm" onclick="PAY.advDed(\'' + code + '\')">💵 خصم من السلفة (الباقي ' + n2(adv.bal) + ')</button>' : '')) +
      '<button class="btn sec sm" onclick="PAY.slip(\'' + code + '\')">🖨️ كشف الموظف</button></div>';
    return h;
  }
  /* 12/19: أيام التأخير + «إعفاء» لكل يوم (بسبب، ومتسجل في السجل) */
  function dm(d) { return d.slice(8, 10) + '/' + d.slice(5, 7); }
  function lateDays(x, locked) {
    var L = (x.calc && x.calc.ld) || []; if (!L.length) return '';
    var W = {}; ((x.man && x.man.waive) || []).forEach(function (w) { W[w.d] = w; });
    var code = esc(x.code);
    return '<div style="padding:4px 6px"><b>أيام التأخير</b>' + help('«إعفاء» بيشيل يوم التأخير ده من الخصم (مثلاً مأمورية أو ظرف متفق عليه). لازم تكتب السبب، وبيتسجل في سجل المرتبات باسمك. تصريح الحضور لوحده مش بيعفي من الخصم.') +
      '<div class="pyld">' + L.map(function (l) {
        var w = W[l.d], t = dm(l.d) + ' — ' + l.raw + ' دقيقة' + (l.m !== l.raw ? ' (بتتحسب ' + l.m + ')' : '');
        if (w) return '<span class="w" title="' + esc(w.by + ' ' + w.at) + '">✔ ' + t + ' — متعفي: ' + esc(w.why) + (locked ? '' : ' <button class="btn sec sm noprint" onclick="PAY.unwaive(\'' + code + '\',\'' + l.d + '\')">إلغاء الإعفاء</button>') + '</span>';
        return '<span>' + t + (locked || !l.m ? '' : ' <button class="btn sec sm noprint" onclick="PAY.waive(\'' + code + '\',\'' + l.d + '\')">إعفاء</button>') + '</span>';
      }).join('') + '</div></div>';
  }
  P.waive = function (c, d) {
    var x = rowOf(c), l = ((x.calc && x.calc.ld) || []).filter(function (z) { return z.d === d; })[0] || {};
    UI.ask({ title: 'إعفاء ' + x.name + ' من تأخير يوم ' + dm(d), ok: 'إعفاء من الخصم', msg: 'اليوم ده مش هيتخصم منه تأخير. اسمك والسبب هيتسجلوا في سجل المرتبات.',
      facts: [['التأخير', (l.raw || 0) + ' دقيقة']], fields: [{ k: 'why', label: 'السبب', req: true, area: true, min: 3, msg: 'اكتب السبب (3 حروف على الأقل)' }] })
      .then(function (v) { if (v) api({ action: 'admin_pay_waive', month: RUN.month, code: c, d: d, why: v.why }).then(after).catch(net); });
  };
  P.unwaive = function (c, d) {
    UI.confirm('إلغاء إعفاء يوم ' + dm(d) + '؟', 'التأخير بتاع اليوم ده هيرجع يتخصم، والإلغاء هيتسجل في السجل.', 'إلغاء الإعفاء', { danger: true })
      .then(function (y) { if (y) api({ action: 'admin_pay_waive', month: RUN.month, code: c, d: d, del: true }).then(after).catch(net); });
  };
  P.filt = function (s) { FILT = s; renderRun(); };
  P.search = function () { clearTimeout(P._qt); P._qt = setTimeout(renderRun, 250); };
  P.det = function (c) { OPEN[c] = !OPEN[c]; renderRun(); };
  P.alerts = function () {
    var w = document.createElement('div'); w.className = 'mdl';
    w.innerHTML = '<div class="mbox" role="dialog" style="max-width:720px"><h3>⚠️ تنبيهات كشف ' + esc(ymTxt(RUN.month)) + '</h3><div style="max-height:65vh;overflow:auto">' + (ALH || '<div class="muted">مفيش تنبيهات</div>') + '</div><div class="mb"><button class="btn pri cn">تمام</button></div></div>';
    var close = function () { w.remove(); };
    w.querySelector('.cn').onclick = close; w.onclick = function (e) { if (e.target === w) close(); };
    document.body.appendChild(w);
  };
  /* 27/12-ب: قبل طباعة الكشف — بنصغّره على قد عرض الورقة (scale to fit) ونرجّعه بعدها */
  function pyFitOn() {
    var sec = document.querySelector('.tabp.on'); if (!sec) return; var T = sec.querySelectorAll('table.pyrun'); if (!T.length) return;
    document.body.classList.add('pyfit'); [].forEach.call(T, function (t) { t.style.zoom = ''; });
    var st = document.getElementById('pageDir'), land = !st || !st.textContent || /landscape/.test(st.textContent), avail = land ? 1030 : 705, w = 0;
    [].forEach.call(T, function (t) { var ow = t.style.width, om = t.style.minWidth; t.style.minWidth = '0'; t.style.width = 'min-content'; w = Math.max(w, t.scrollWidth); t.style.width = ow; t.style.minWidth = om; });   // أقل عرض الجدول يقدر يتلم فيه
    var z = w > avail ? Math.max(0.35, avail / w) : 1;
    if (z < 1) [].forEach.call(T, function (t) { t.style.zoom = z.toFixed(3); });
  }
  function pyFitOff() { document.body.classList.remove('pyfit'); [].forEach.call(document.querySelectorAll('table.pyrun'), function (t) { t.style.zoom = ''; }); }
  window.addEventListener('beforeprint', pyFitOn); window.addEventListener('afterprint', pyFitOff);
  /* 26/12 بند ١٣: الطباعة/PDF — إجماليات بس، ولا تفصيلي (تفاصيل كل موظف تحت سطره وبينهم مسافة) */
  var PR_OPEN = null;
  P.prMode = function (go) {
    var w = document.createElement('div'); w.className = 'mdl';
    w.innerHTML = '<div class="mbox" role="dialog" style="max-width:460px"><h3>تطبع إيه؟</h3><div class="mm">«إجماليات»: سطر لكل موظف. «تفصيلي»: كل موظف لوحده برأس الأعمدة فوقه وتحته استحقاقاته وخصوماته بالتفصيل، موظفين في كل صفحة، الموظف ما بيتقسمش على صفحتين، وبين كل موظف والتاني خط أسود.</div>' +
      '<div class="mb"><button class="btn pri t">إجماليات</button><button class="btn pri d">تفصيلي</button><button class="btn sec cn">رجوع</button></div></div>';
    var close = function () { w.remove(); };
    w.querySelector('.cn').onclick = close; w.onclick = function (e) { if (e.target === w) close(); };
    w.querySelector('.t').onclick = function () { close(); go(); };
    w.querySelector('.d').onclick = function () {
      close(); PR_OPEN = OPEN; OPEN = {}; RD().forEach(function (x) { OPEN[x.code] = true; }); document.body.classList.add('pydall'); renderRun();
      var back = function () { window.removeEventListener('afterprint', back); if (PR_OPEN) { OPEN = PR_OPEN; PR_OPEN = null; } document.body.classList.remove('pydall'); renderRun(); };
      window.addEventListener('afterprint', back); setTimeout(go, 50);
    };
    document.body.appendChild(w);
  };
  P.recalc = function () { loadRun(RUN && RUN.month, 'payrun', true); };
  P.calcBtn = function () { var b = $('pyCalc'); if (b) { b.disabled = !!CALC; b.textContent = CALC ? '⏳ بيتحسب…' : '🔄 احسب تاني'; } };
  function after(r) {
    if (fail(r, 'pyRmsg')) return;
    if (r.rows && r.month) RUN = r; else if (r.rows) RUN.rows = r.rows;
    if (r.marks && RUN !== r) RUN.marks = r.marks;
    renderRun(); if (r.msg) { msg('pyRmsg', r.msg, true); toast(r.msg); }
  }
  function rowOf(c) { return RUN.rows.filter(function (x) { return x.code === c; })[0]; }
  /* ---- 25/12 بالليل: «قبض مبكر» بيتعمل من «سركي الموظف»؛ هنا بيظهر بس، ومعاه «فروق قبض مبكر» ---- */
  function epDet(x) {
    var L = (RUN.ep && RUN.ep[x.code]) || []; if (!L.length) return '';
    return '<div style="padding:4px 6px"><b>📅 أيام «قبض مبكر»:</b> ' + L.map(function (d) { return d.slice(8) + '/' + d.slice(5, 7); }).join('، ') +
      ' <span class="muted">(تقديري لاحتساب أجر آخر الشهر — كل يوم بيتحول لحالته الحقيقية لما ييجي. بتتعدل من صفحة «سركي الموظف»)</span></div>';
  }
  function epdBox() {
    var w = RUN.rows.filter(function (x) { return x.man && x.man.epd && !x.man.epd.ok; });
    return w.length ? '<div class="pywarn" style="font-weight:700">⚖️ ' + w.length + ' موظف عندهم «فروق قبض مبكر» من الشهر اللي فات مستنية موافقتك: ' + w.slice(0, 10).map(function (x) { return esc(x.name); }).join('، ') + (w.length > 10 ? '…' : '') + '. افتح «تفاصيل» السطر ووافق أو عدّل، وبعدين راجعه.</div>' : '';
  }
  function epdDet(x, locked) {
    var e = x.man && x.man.epd; if (!e) return '';
    var code = esc(x.code), v = Number(e.v) || 0, sent = x.status === ST.sent || x.sent_net != null;
    var t = '<div class="pywarn" style="margin:6px"><b>⚖️ فروق قبض مبكر شهر ' + esc(ymTxt(e.ym)) + ':</b> ' + (v >= 0 ? 'زيادة ' : 'خصم ') + money(Math.abs(v)) +
      ' <span class="muted">(الحقيقي بعد آخر الشهر ناقص اللي اتبعت للعامل قبل آخره — تأخير أو غياب أو إضافي أو أيام اتغيرت)</span>';
    if (e.ok) t += '<br>✔ اتوافق' + (e.by ? ' — ' + esc(e.by) + ' ' + esc(e.at || '') : '') + (e.amt != null ? ' — المبلغ بعد التعديل ' + (e.amt >= 0 ? 'زيادة ' : 'خصم ') + money(Math.abs(e.amt)) : '') +
      (locked || sent ? '' : ' <button class="btn sec sm noprint" onclick="PAY.epd(\'' + code + '\',\'undo\')">↩ تراجع عن الموافقة</button>');
    else t += '<br>لسه مستني موافقتك، ومش داخل في الصافي.' + (locked || sent ? '' : ' <button class="btn pri sm noprint" onclick="PAY.epd(\'' + code + '\',\'ok\')">✔ موافق</button> <button class="btn sec sm noprint" onclick="PAY.epd(\'' + code + '\',\'edit\')">✏️ عدّل المبلغ</button>');
    return t + '</div>';
  }
  P.epd = function (c, how) {
    var x = rowOf(c), e = x && x.man && x.man.epd; if (!e) return;
    if (how === 'undo') return UI.confirm('ترجّع الفروق مستنية موافقتك؟', 'السطر هيترجع مسودة، والفروق مش هتدخل في الصافي لحد ما توافق تاني.', '↩ تراجع').then(function (y) { if (y) api({ action: 'admin_pay_epd', month: RUN.month, code: c, undo: 1 }).then(after).catch(net); });
    if (how === 'ok') return UI.confirm('توافق على فروق القبض المبكر؟', 'المبلغ هيدخل في كشف ' + x.name + ' الشهر ده كسطر «فروق قبض مبكر ' + e.ym + '»، والسطر هيرجع مسودة علشان تراجعه.', '✔ موافق', { facts: [[Number(e.v) >= 0 ? 'زيادة' : 'خصم', money(Math.abs(Number(e.v) || 0))]] })
      .then(function (y) { if (y) api({ action: 'admin_pay_epd', month: RUN.month, code: c }).then(after).catch(net); });
    UI.ask({ title: 'تعديل فروق القبض المبكر — ' + x.name, ok: '✔ موافق بالمبلغ ده', msg: 'المحسوب ' + (Number(e.v) >= 0 ? 'زيادة ' : 'خصم ') + money(Math.abs(Number(e.v) || 0)) + '. اكتب المبلغ اللي هيتصرف: رقم موجب = زيادة للعامل، ورقم بالسالب = خصم منه، و0 = مفيش فروق.',
      fields: [{ k: 'amt', label: 'المبلغ (' + CUR + ')', type: 'number', value: e.amt != null ? e.amt : e.v, req: true }] })
      .then(function (v) { if (v) api({ action: 'admin_pay_epd', month: RUN.month, code: c, amt: v.amt }).then(after).catch(net); });
  };
  P.rev = function (c, undo) { api({ action: 'admin_pay_review', month: RUN.month, codes: [c], undo: !!undo }).then(after).catch(net); };
  function isRed(c) { return !!(RUN && RUN.marks && RUN.marks[c] === 'r'); }
  function draftsOk() { return RUN.rows.filter(function (x) { return x.status === ST.draft && !isRed(x.code); }); }
  P.revAll = function () {
    var n = draftsOk().length;
    UI.confirm('مراجعة ' + n + ' مسودة مرة واحدة؟', 'كأنك راجعت كل سطر بنفسك — اسمك هيتسجل كمراجع. اتأكد إن الأرقام مظبوطة الأول.', '✔ مراجعة ' + n, { facts: [['إجمالي الصافي', money(draftsOk().reduce(function (a, x) { return a + x.net; }, 0))]] })
      .then(function (y) { if (y) api({ action: 'admin_pay_review', month: RUN.month, codes: draftsOk().map(function (x) { return x.code; }) }).then(after).catch(net); });
  };
  P.send = function (c) {
    var x = rowOf(c);
    if (!canSend()) { swinErr(); return; }
    UI.confirm('إرسال كشف ' + x.name + '؟', 'الكشف هيظهر في تطبيقه في تاب «مرتبي» لحد يوم 7 من الشهر الجاي.' + (isEst(x.calc) ? ' ⚠️ ' + estTxt(x.calc.est, RUN.month) + ' العامل هيشوف كلمة «تقدير» على الكارت.' : x.calc && x.calc.est && x.calc.est.upto ? ' ⚠️ الكشف محسوب لحد ' + dmy(x.calc.est.upto) + ' بس (من غير قبض مبكر).' : '') + (x.calc && x.calc.est ? ' بعد آخر الشهر الحقيقي بيتقارن باللي اتبعت، والفرق بيظهر في كشف الشهر الجاي كسطر «فروق قبض مبكر» مستني موافقتك.' : ''), '📤 إرسال', { facts: [['الصافي' + (isEst(x.calc) ? ' (تقدير)' : ''), money(x.net)]] })
      .then(function (y) { if (y) api({ action: 'admin_pay_send', month: RUN.month, codes: [c] }).then(after).catch(net); });
  };
  function swinErr() { var W = RUN.swin || {}; UI.err('شباك الإرسال مقفول', W.early ? 'الإرسال للعمال بيتفتح يوم ' + dmy(W.from) + ' (قبل آخر الشهر بـ7 أيام).' : 'الشهر ده بقى أرشيف: الإرسال اتقفل يوم ' + dmy(W.to) + '.'); }
  P.sendAll = function () {
    if (!canSend()) { swinErr(); return; }
    var L = RUN.rows.filter(function (x) { return x.status === ST.rev && !isRed(x.code); });
    UI.confirm('إرسال لكل اللي اتراجع؟', 'كل موظف هيشوف كشفه هو بس في تطبيقه. اللي لسه مسودة مش هيتبعتله.' + (RUN.est ? ' ⚠️ ' + estTxt(RUN.est, RUN.month) + ' اللي عليهم قبض مبكر هيشوفوا كلمة «تقدير» على الكارت.' : '') + (RUN.part ? ' الشهر لسه ماخلصش: بعد آخره الحقيقي بيتقارن باللي اتبعت، والفرق بيظهر في كشف الشهر الجاي كسطر «فروق قبض مبكر».' : ''), 'إرسال لكل اللي اتراجع',
      { facts: [['عدد الموظفين', L.length], ['إجمالي الصافي', money(L.reduce(function (a, x) { return a + x.net; }, 0))]] })
      .then(function (y) { if (y) api({ action: 'admin_pay_send', month: RUN.month, all: true }).then(after).catch(net); });
  };
  P.unsend = function (c) {
    var x = rowOf(c);
    UI.confirm('تراجع عن إرسال كشف ' + x.name + '؟', 'كارت المرتب هيتمسح من تطبيقه، وهيظهرله إن المحاسب بيراجع الكشف تاني. السطر هيرجع «مسودة»: راجعه وابعته من جديد.' + (RUN.locked ? ' (الشهر معتمد، والتراجع مسموح عادي وبيتسجل باسمك.)' : ''), '↩ تراجع عن الإرسال', { danger: true, facts: [['الصافي اللي اتبعت', money(x.sent_net != null ? x.sent_net : x.net)]] })
      .then(function (y) { if (y) api({ action: 'admin_pay_unsend', month: RUN.month, code: c }).then(after).catch(net); });
  };
  P.item = function (c, k) {
    var x = rowOf(c);
    UI.ask({ title: (k === 'bonus' ? 'مكافأة لـ ' : 'خصم من ') + x.name, ok: k === 'bonus' ? '➕ إضافة المكافأة' : '➖ إضافة الخصم',
      fields: [{ k: 'amt', label: 'المبلغ (' + CUR + ')', type: 'number', minv: 0.01, req: true }, { k: 'why', label: 'السبب (بيظهر في كشف الموظف)', req: true, area: true, min: 3, msg: 'اكتب السبب (3 حروف على الأقل)' }] })
      .then(function (v) { if (v) api({ action: 'admin_pay_item', month: RUN.month, code: c, k: k, amt: v.amt, why: v.why }).then(after).catch(net); });
  };
  P.itemDel = function (c, id) {
    UI.confirm('مسح الإضافة دي؟', 'الحساب هيتعمل تاني والسطر هيرجع مسودة لو اتغير الصافي.', '🗑️ مسح', { danger: true })
      .then(function (y) { if (y) api({ action: 'admin_pay_item', month: RUN.month, code: c, del: id }).then(after).catch(net); });
  };
  P.advDed = function (c) {
    var x = rowOf(c), a = RUN.adv[c] || { bal: 0, by: {} }, now = (a.by && a.by[RUN.month]) || 0, avail = Math.round((a.bal + now) * 100) / 100;
    UI.ask({ title: 'خصم من سلفة ' + x.name + ' الشهر ده', ok: '💵 حفظ الخصم', msg: 'السلفة بتفضل ظاهرة لحد ما تخلص. اكتب هتخصم كام الشهر ده (0 = مفيش خصم).',
      facts: [['الباقي من السلف', money(avail)]],
      fields: [{ k: 'amt', label: 'مبلغ الخصم الشهر ده', type: 'number', minv: 0, max: avail, value: now || '', req: true }] })
      .then(function (v) { if (v) api({ action: 'admin_pay_adv_save', op: 'ded', month: RUN.month, code: c, amt: v.amt }).then(after).catch(net); });
  };
  P.lock = function (un) {
    var c = counts();
    if (un) return UI.ask({ title: 'فك اعتماد شهر ' + ymTxt(RUN.month) + '؟', ok: '🔓 فك الاعتماد', danger: true, msg: 'الشهر هيتحسب تاني من الحضور الحالي، وأي تسوية اتعملت عليه في الشهر اللي بعده مش هتتلغي لوحدها.',
      fields: [{ k: 'why', label: 'السبب', req: true }] }).then(function (v) { if (v) api({ action: 'admin_pay_lock', month: RUN.month, unlock: true, why: v.why }).then(after).catch(net); });
    UI.confirm('اعتماد شهر ' + ymTxt(RUN.month) + '؟', 'الأرقام هتتثبت. أي تعديل في الحضور بعد كده مش هيغيّر المرتب بالسكات — هيظهر «تسوية» في الشهر الجاي.', '🔒 اعتماد الشهر',
      { facts: [['عدد الموظفين', c.n], ['إجمالي الصافي', money(c.net)], ['لسه مسودة', c.d]] })
      .then(function (y) { if (y) api({ action: 'admin_pay_lock', month: RUN.month }).then(after).catch(net); });
  };
  P.slip = function (c) {
    var x = rowOf(c), k = x.calc; if (!k) return;
    var w = window.open('', '_blank'); if (!w) { UI.err('المتصفح منع فتح الصفحة', 'اسمح بالنوافذ المنبثقة للموقع ده'); return; }
    var tbl = function (L) { return L.map(function (l) { return '<tr><td>' + esc(l.t) + (l.n ? '<small> ' + esc(l.n) + '</small>' : '') + '</td><td class="v">' + n2(l.v) + '</td></tr>'; }).join(''); };
    var s = k.st || {};
    w.document.write('<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>كشف مرتب ' + esc(x.name) + ' ' + ymTxt(RUN.month) + '</title><style>' +
      'body{font-family:Tahoma,Arial,sans-serif;margin:24px;color:#111}h1{font-size:20px;margin:0}h2{font-size:15px;margin:16px 0 6px}table{width:100%;border-collapse:collapse}' +
      'td{border-bottom:1px solid #ddd;padding:5px 6px;font-size:14px}td.v{text-align:left;white-space:nowrap}tr.t td{font-weight:700;border-top:2px solid #333}small{color:#444}' +
      '.g{display:grid;grid-template-columns:1fr 1fr;gap:18px}.net{font-size:20px;font-weight:700;margin-top:14px;padding:10px;border:2px solid #333;text-align:center}' +
      '.m{color:#333;font-size:13px}@page{size:A4 portrait;margin:12mm}</style></head><body>' +
      '<h1>' + esc(coApp()) + '</h1><div class="m">كشف مرتب شهر ' + ymTxt(RUN.month) + ' — طُبع ' + cairo(new Date()).split('-').reverse().join('/') + '</div>' +
      '<h2>' + esc(x.name) + ' — ' + esc(x.code) + (k.dept ? ' — ' + esc(k.dept) : '') + '</h2>' +
      (isEst(k) ? '<div style="border:2px solid #b7791f;background:#fff7e6;padding:8px;margin:8px 0;font-weight:700">📊 ' + esc(estTxt(k.est, RUN.month)) + '</div>' : k.est && k.est.upto ? '<div style="border:1px solid #cbd5e1;padding:6px;margin:8px 0">محسوب لحد ' + dmy(k.est.upto) + ' بس — الشهر لسه ماخلصش.</div>' : '') +
      '<div class="m">حضور ' + (s.days || 0) + ' يوم — غياب ' + (s.absent || 0) + ' — تأخير ' + (s.late_min || 0) + ' دقيقة — إضافي ' + (s.ot || 0) + ' ساعة' + (s.leave ? ' — إجازات ' + s.leave : '') + '</div>' +
      '<div class="g"><div><h2>الاستحقاقات</h2><table>' + tbl(k.ear) + '<tr class="t"><td>الإجمالي</td><td class="v">' + n2(k.gross) + '</td></tr></table></div>' +
      '<div><h2>الخصومات</h2><table>' + tbl(k.ded) + '<tr class="t"><td>الإجمالي</td><td class="v">' + n2(k.dsum) + '</td></tr></table></div></div>' +
      '<div class="net">الصافي المستحق' + (isEst(k) ? ' (تقدير)' : '') + ': ' + n2(k.net) + ' ' + esc(CUR) + '</div>' +
      '<div class="m" style="margin-top:30px">توقيع الموظف: ....................................</div></body></html>');
    w.document.close(); setTimeout(function () { try { w.focus(); w.print(); } catch (e) {} }, 300);
  };
  /* 27/12 بند ١٤: Excel الكشف — اختيار «إجماليات» أو «تفصيلي»، وبنفس ألوان وشكل الطباعة (رأس الأعمدة أزرق، خط أسود بين الموظفين) */
  function xjsLib() {
    if (window.ExcelJS) return Promise.resolve(window.ExcelJS);
    return new Promise(function (ok, bad) {
      var sc = document.createElement('script'); sc.src = '/ui/lib/exceljs.min.js?v=4.4.0';
      sc.onload = function () { window.ExcelJS ? ok(window.ExcelJS) : bad(); }; sc.onerror = function () { sc.remove(); bad(); }; document.head.appendChild(sc);
    });
  }
  P.xls = function () {
    if (!RUN || !RUN.rows.length) return;
    var w = document.createElement('div'); w.className = 'mdl';
    w.innerHTML = '<div class="mbox" role="dialog" style="max-width:460px"><h3>ملف Excel إيه؟</h3><div class="mm">«إجماليات»: سطر لكل موظف وسطر الإجمالي تحت. «تفصيلي»: كل موظف لوحده برأس الأعمدة وتحته استحقاقاته وخصوماته بالتفصيل، وبين كل موظف والتاني خط أسود — زي الطباعة التفصيلية بالظبط.</div>' +
      '<div class="mb"><button class="btn pri t">إجماليات</button><button class="btn pri d">تفصيلي</button><button class="btn sec cn">رجوع</button></div></div>';
    var close = function () { w.remove(); };
    w.querySelector('.cn').onclick = close; w.onclick = function (e) { if (e.target === w) close(); };
    w.querySelector('.t').onclick = function () { close(); xlsMake(false); };
    w.querySelector('.d').onclick = function () { close(); xlsMake(true); };
    document.body.appendChild(w);
  };
  function xlsMake(det) {
    toast('جاري تجهيز ملف الإكسيل…');
    xjsLib().then(function (X) {
      var rows = RD().filter(function (x) { return x.calc; });
      var ear = [], ded = [];
      rows.forEach(function (x) { x.calc.ear.forEach(function (l) { if (ear.indexOf(l.t) < 0) ear.push(l.t); }); x.calc.ded.forEach(function (l) { if (ded.indexOf(l.t) < 0) ded.push(l.t); }); });
      var v = function (L, t) { var z = L.filter(function (l) { return l.t === t; }); return z.length ? z.reduce(function (a, l) { return a + l.v; }, 0) : null; };
      var H = ['الكود', 'الاسم', 'القسم', 'حضور', 'غياب', 'تأخير (دقيقة)', 'إضافي (ساعة)'].concat(ear, ['الإجمالي'], ded, ['الخصومات', 'الصافي', 'الحالة', 'طريقة الصرف', 'رقم الحساب', 'تأمينات على الشركة', 'ضرايب على الشركة']);
      var NUM0 = 3, TXT = { 0: 1, 1: 1, 2: 1 }; TXT[H.length - 5] = 1; TXT[H.length - 4] = 1; TXT[H.length - 3] = 1;
      var line = function (x) { var k = x.calc, s = k.st || {};
        return [x.code, x.name, k.dept || '', s.days, s.absent, s.late_min, s.ot].concat(ear.map(function (t) { return v(k.ear, t); }), [k.gross], ded.map(function (t) { return v(k.ded, t); }),
          [k.dsum, x.net, x.status, k.method === 'bank' ? 'تحويل' : 'كاش', k.acct || '', k.co_ins || null, k.co_tax || null]); };
      var wb = new X.Workbook(), NC = H.length;
      var ws = wb.addWorksheet((det ? 'تفصيلي ' : 'كشف ') + RUN.month, { views: [{ rightToLeft: true, state: 'frozen', ySplit: det ? 2 : 3 }],
        pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, paperSize: 9, margins: { left: .3, right: .3, top: .4, bottom: .4, header: .2, footer: .2 } } });
      ws.columns = H.map(function (h, i) { return { width: i === 1 ? 26 : i === H.length - 3 ? 20 : Math.max(11, Math.min(18, String(h).length + 3)) }; });
      var BL = 'FF4A7AAB', thin = { style: 'thin', color: { argb: 'FFB8C4D2' } }, BOX = { top: thin, bottom: thin, left: thin, right: thin };
      var fill = function (c) { return { type: 'pattern', pattern: 'solid', fgColor: { argb: c } }; };
      var head = function (r) { var R = ws.getRow(r); R.values = H; R.height = 30;
        R.eachCell(function (c) { c.font = { bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = fill(BL); c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; c.border = BOX; }); };
      var body = function (r, vals, o) { o = o || {}; var R = ws.getRow(r); R.values = vals;
        for (var i = 1; i <= NC; i++) { var c = R.getCell(i); c.border = BOX; c.alignment = { horizontal: TXT[i - 1] ? 'right' : 'center', vertical: 'middle' };
          if (!TXT[i - 1] && i - 1 > NUM0 + 3) c.numFmt = '#,##0.00';
          if (o.b) c.font = { bold: true }; if (o.f) c.fill = fill(o.f); }
        var nc = R.getCell(H.indexOf('الصافي') + 1); if (typeof nc.value === 'number' && nc.value < 0) nc.font = { bold: true, color: { argb: 'FFC62828' } }; else nc.font = { bold: true };
        return R; };
      ws.mergeCells(1, 1, 1, Math.min(NC, 10));
      var t = ws.getCell(1, 1); t.value = 'كشف المرتبات — ' + (CO.name || '') + ' — شهر ' + RUN.month.slice(5) + '/' + RUN.month.slice(0, 4) + (det ? ' (تفصيلي)' : '') + (RUN.est ? ' — ' + estTxt(RUN.est, RUN.month) : '');
      t.font = { bold: true, size: 14, color: { argb: 'FF12365A' } }; ws.getRow(1).height = 24;
      var tot = function (r) { var vals = H.map(function (h, i) {
          if (i === 1) return 'الإجمالي (' + rows.length + ')'; if (TXT[i] || i < NUM0) return '';
          var s = 0, any = false; rows.forEach(function (x) { var z = line(x)[i]; if (typeof z === 'number') { s += z; any = true; } }); return any ? Math.round(s * 100) / 100 : null; });
        body(r, vals, { b: true, f: 'FFE5EAF1' }); };
      if (!det) {
        head(3); var r = 4;
        rows.forEach(function (x) { body(r++, line(x)); });
        tot(r);
      } else {
        var r = 3;
        rows.forEach(function (x, n) {
          var k = x.calc;
          head(r++); body(r++, line(x));
          var sub = ws.getRow(r++); sub.getCell(1).value = 'الاستحقاقات'; sub.getCell(4).value = 'الخصومات';
          [1, 2, 4, 5].forEach(function (i) { var c = sub.getCell(i); c.font = { bold: true, color: { argb: 'FF12365A' } }; c.fill = fill('FFDBE7F3'); c.border = BOX; });
          ws.mergeCells(sub.number, 1, sub.number, 2); ws.mergeCells(sub.number, 4, sub.number, 5);
          var m = Math.max(k.ear.length, k.ded.length, 1);
          for (var i = 0; i < m; i++) { var R = ws.getRow(r++), e = k.ear[i], d = k.ded[i];
            if (e) { R.getCell(1).value = e.t + (e.n ? ' (' + e.n + ')' : ''); R.getCell(2).value = e.v; }
            if (d) { R.getCell(4).value = d.t + (d.n ? ' (' + d.n + ')' : ''); R.getCell(5).value = d.v; }
            if (!i && !d && !k.ded.length) R.getCell(4).value = 'مفيش';
            [1, 2, 4, 5].forEach(function (j) { var c = R.getCell(j); c.border = BOX; if (j === 2 || j === 5) c.numFmt = '#,##0.00'; }); }
          var T = ws.getRow(r++); T.getCell(1).value = 'إجمالي الاستحقاقات'; T.getCell(2).value = k.gross; T.getCell(4).value = 'إجمالي الخصومات'; T.getCell(5).value = k.dsum;
          [1, 2, 4, 5].forEach(function (j) { var c = T.getCell(j); c.font = { bold: true }; c.fill = fill('FFF1F4F8'); c.border = BOX; if (j === 2 || j === 5) c.numFmt = '#,##0.00'; });
          var N = ws.getRow(r++); N.getCell(1).value = 'الصافي'; N.getCell(2).value = x.net; N.getCell(2).numFmt = '#,##0.00';
          N.getCell(1).font = N.getCell(2).font = { bold: true, size: 12, color: { argb: x.net < 0 ? 'FFC62828' : 'FF000000' } };
          var st = k.st || {}; N.getCell(4).value = 'أجر اليوم ' + n2(k.day) + ' — أجر الساعة ' + n2(k.hour) + (st.workdays ? ' — أيام الشغل ' + st.workdays : ''); N.getCell(4).font = { color: { argb: 'FF374151' } };
          if (n < rows.length - 1) {
            var S = ws.getRow(r++); S.height = 6; for (var j = 1; j <= NC; j++) S.getCell(j).fill = fill('FF000000');
            if (n % 2) S.addPageBreak();
          }
        });
        r++; head(r++); tot(r);
      }
      return wb.xlsx.writeBuffer().then(function (buf) {
        var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
        a.download = 'كشف المرتبات ' + (det ? 'تفصيلي ' : '') + RUN.month + ' - ' + (CO.name || '') + '.xlsx'; document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      });
    }).catch(function () { UI.err('مش قادر أعمل ملف الإكسيل', 'اتأكد من النت وجرّب تاني'); });
  }

  /* =================== كشف الصرف والتحويل =================== */
  function renderBank() {
    var h = host('paybank'), onlyRev = !$('pbAll') || !$('pbAll').checked;
    var rows = RD().filter(function (x) { return x.calc && (!onlyRev || x.status !== ST.draft); });
    var grp = { bank: [], cash: [] }; rows.forEach(function (x) { grp[x.calc.method === 'bank' ? 'bank' : 'cash'].push(x); });
    var pn = function (x) { return Math.max(0, x.net || 0); };   // 25/12: الصافي بالسالب بيتصرف صفر (والسالب بيتخصم الشهر الجاي)
    var tot = function (L) { return L.reduce(function (a, x) { return a + pn(x); }, 0); };
    var negN = rows.filter(function (x) { return (x.net || 0) < 0; }).length;
    var i = 0, part = function (t, L) {
      if (!L.length) return '';
      return '<tr><th colspan="6" style="text-align:right;background:#f1f4f8">' + t + ' — ' + L.length + ' موظف — ' + money(tot(L)) + '</th></tr>' +
        L.map(function (x) { i++; return '<tr><td>' + i + '</td><td>' + esc(x.code) + '</td><td>' + esc(x.name) + '</td><td>' + (x.calc.method === 'bank' ? 'تحويل' : 'كاش') + '</td><td dir="ltr" style="text-align:right">' + esc(x.calc.acct || '') + '</td><td><b>' + n2(pn(x)) + '</b>' + ((x.net || 0) < 0 ? ' <span class="muted">(بالسالب ' + n2(x.net) + ' — هيتخصم الشهر الجاي)</span>' : '') + '</td></tr>'; }).join('');
    };
    var drafts = RD().filter(function (x) { return x.status === ST.draft; }).length;
    h.innerHTML = '<div class="card">' + runHead('كشف الصرف والتحويل', '<label class="opt"><input type="checkbox" id="pbAll"' + (onlyRev ? '' : ' checked') + ' onchange="PAY.bank()"> ومعاهم المسودات</label><button class="btn sec" onclick="PAY.bankXls()">Excel</button><button class="btn sec" onclick="printTab()">طباعة / PDF</button>') +
      '<div class="pyk"><div><b>' + money(tot(grp.bank)) + '</b><span>تحويل (' + grp.bank.length + ')</span></div><div><b>' + money(tot(grp.cash)) + '</b><span>كاش (' + grp.cash.length + ')</span></div><div><b>' + money(tot(rows)) + '</b><span>الإجمالي</span></div></div>' +
      estBox(RUN.est, RUN.month) +
      (negN ? '<div class="pywarn">' + negN + ' موظف صافيهم بالسالب: بيتصرفلهم صفر، والمبلغ بيتخصم من مرتب الشهر الجاي لوحده.</div>' : '') +
      (onlyRev && drafts ? '<div class="pywarn">' + drafts + ' موظف لسه مسودة ومش ظاهرين هنا — راجعهم من «كشف المرتبات».</div>' : '') +
      '<div class="tw scrollbox"><table><thead><tr><th>م</th><th>الكود</th><th>الاسم</th><th>الصرف</th><th>رقم الحساب أو المحفظة</th><th>الصافي</th></tr></thead><tbody>' +
      (rows.length ? part('🏦 تحويل', grp.bank) + part('💵 كاش', grp.cash) : '<tr><td colspan="6" class="ui-empty">مفيش موظفين متراجعين في الشهر ده لسه</td></tr>') +
      '</tbody></table></div><div class="msg" id="pbMsg"></div></div>';
  }
  P.bank = renderBank;
  P.bankXls = function () {
    xlsxLib().then(function (X) {
      var onlyRev = !$('pbAll').checked, rows = RD().filter(function (x) { return x.calc && (!onlyRev || x.status !== ST.draft); })
        .sort(function (a, b) { return (a.calc.method === 'bank' ? 0 : 1) - (b.calc.method === 'bank' ? 0 : 1); });
      var aoa = [['الكود', 'الاسم', 'طريقة الصرف', 'رقم الحساب أو المحفظة', 'الصافي', 'الحالة']].concat(rows.map(function (x) { return [x.code, x.name, x.calc.method === 'bank' ? 'تحويل' : 'كاش', x.calc.acct || '', Math.max(0, x.net || 0), x.status]; }));
      if (RUN.est) aoa.unshift(['📊 ' + estTxt(RUN.est, RUN.month)], []);   // 25/12 بالليل
      var ws = X.utils.aoa_to_sheet(aoa); ws['!cols'] = [{ wch: 10 }, { wch: 26 }, { wch: 12 }, { wch: 26 }, { wch: 14 }, { wch: 10 }]; ws['!views'] = [{ RTL: true }];
      var wb = X.utils.book_new(); wb.Workbook = { Views: [{ RTL: true }] }; X.utils.book_append_sheet(wb, ws, 'الصرف ' + RUN.month);
      X.writeFile(wb, 'كشف الصرف والتحويل ' + RUN.month + ' - ' + (CO.name || '') + '.xlsx');
    }).catch(function () { UI.err('مش قادر أحمّل أداة الإكسيل', 'اتأكد من النت'); });
  };

  /* =================== 12/22 بند ٢٥: توزيع المرتبات حسب القسم أو الموقع =================== */
  var DIST = null, DBY = 'dept', DOPN = {};
  function loadDist(ym) {
    var h = host('paydist'); if (!DIST) h.innerHTML = '<div class="card"><span class="muted">جاري التحميل…</span></div>';
    return api({ action: 'admin_pay_dist', month: ym || (DIST && DIST.month) || selMonth(), by: DBY }).then(function (r) {
      if (fail(r)) return false; DIST = r; CUR = r.cur || CUR; DOPN = {}; renderDist();
    }).catch(function () { net(); return false; });
  }
  P.distMonth = function () { loadDist($('pdMonth').value); };
  P.distBy = function (v) { DBY = v; loadDist(DIST && DIST.month); };
  P.distOpen = function (i) { DOPN[i] = !DOPN[i]; renderDist(); };
  var DCOL = [['days', 'أيام'], ['gross', 'الإجمالي'], ['alw', 'منها علاوة مواقع'], ['ot', 'منها إضافي'], ['ded', 'الخصومات'], ['net', 'الصافي'], ['cost', 'تكلفة الشركة']];
  function renderDist() {
    var h = host('paydist'), D = DIST, tot = {}, site = D.by === 'site';
    DCOL.forEach(function (c) { tot[c[0]] = D.rows.reduce(function (a, r) { return a + (Number(r[c[0]]) || 0); }, 0); });
    var cell = function (k, v) { return '<td>' + (k === 'days' ? n2(v) : n2(v)) + '</td>'; };
    h.innerHTML = '<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:6px"><h2 style="margin:0">توزيع المرتبات <span class="muted">' + ymTxt(D.month) + '</span>' + (D.locked ? ' <span class="pyst s">🔒 معتمد</span>' : '') + '</h2>' +
      '<div class="row noprint">' + monthPicker('pdMonth', D.month, 'PAY.distMonth()') +
      '<label>حسب<select onchange="PAY.distBy(this.value)" style="min-width:0"><option value="dept"' + (site ? '' : ' selected') + '>القسم</option><option value="site"' + (site ? ' selected' : '') + '>الموقع</option></select></label>' +
      '<button class="btn sec" onclick="PAY.distXls()">Excel</button><button class="btn sec" onclick="printTab()">طباعة / PDF</button>' + RFB + '</div></div>' +
      estBox(D.est, D.month) +
      (D.has ? '' : '<div class="pywarn">مفيش كشف مرتبات محسوب للشهر ده — افتح «كشف المرتبات» للشهر ده الأول.</div>') +
      (site ? '<div class="muted">موقع اليوم = موقع بصمة الانصراف. علاوة الموقع وإضافي اليوم بيروحوا للموقع بتاعهم بالكامل، والباقي بيتقسم بنسبة الأيام.</div>' : '') +
      '<div class="pyk"><div><b>' + money(tot.cost) + '</b><span>تكلفة الشركة</span></div><div><b>' + money(tot.net) + '</b><span>إجمالي الصافي</span></div><div><b>' + D.rows.length + '</b><span>' + (site ? 'موقع' : 'قسم') + '</span></div></div>' +
      '<div class="tw scrollbox"><table class="pydist"><thead><tr><th>' + (site ? 'الموقع' : 'القسم') + '</th><th>موظفين</th>' + DCOL.map(function (c) { return '<th>' + c[1] + '</th>'; }).join('') + '</tr></thead><tbody>' +
      (D.rows.length ? D.rows.map(function (r, i) {
        var op = !!DOPN[i];
        return '<tr class="pdg" style="cursor:pointer" onclick="PAY.distOpen(' + i + ')"><td><b>' + (op ? '▼ ' : '◀ ') + esc(r.k) + '</b></td><td>' + r.n + '</td>' + DCOL.map(function (c) { return cell(c[0], r[c[0]]); }).join('') + '</tr>' +
          r.emps.map(function (e) { return '<tr class="pde' + (op ? '' : ' pdh') + '"><td style="padding-inline-start:22px">' + esc(e.code) + ' — ' + esc(e.name) + '</td><td></td>' + DCOL.map(function (c) { return cell(c[0], e[c[0]]); }).join('') + '</tr>'; }).join('');
      }).join('') : '<tr><td colspan="9" class="ui-empty">مفيش بيانات</td></tr>') +
      '</tbody>' + (D.rows.length ? '<tfoot><tr><th>الإجمالي</th><th></th>' + DCOL.map(function (c) { return '<th>' + n2(tot[c[0]]) + '</th>'; }).join('') + '</tr></tfoot>' : '') + '</table></div></div>';
  }
  P.distXls = function () {
    if (!DIST) return;
    xlsxLib().then(function (X) {
      var site = DIST.by === 'site', aoa = [[site ? 'الموقع' : 'القسم', 'الموظف', 'عدد الموظفين'].concat(DCOL.map(function (c) { return c[1]; }))];
      DIST.rows.forEach(function (r) {
        aoa.push([r.k, 'الإجمالي', r.n].concat(DCOL.map(function (c) { return r[c[0]]; })));
        r.emps.forEach(function (e) { aoa.push([r.k, e.code + ' — ' + e.name, ''].concat(DCOL.map(function (c) { return e[c[0]]; }))); });
      });
      var ws = X.utils.aoa_to_sheet(aoa); ws['!cols'] = aoa[0].map(function (h, i) { return { wch: i < 2 ? 26 : 13 }; }); ws['!views'] = [{ RTL: true }];
      var wb = X.utils.book_new(); wb.Workbook = { Views: [{ RTL: true }] }; X.utils.book_append_sheet(wb, ws, 'توزيع ' + DIST.month);
      X.writeFile(wb, 'توزيع المرتبات حسب ' + (site ? 'الموقع' : 'القسم') + ' ' + DIST.month + ' - ' + (CO.name || '') + '.xlsx');
    }).catch(function () { UI.err('مش قادر أحمّل أداة الإكسيل', 'اتأكد من النت'); });
  };

  /* =================== السلف =================== */
  function loadAdv() {
    var h = host('payadv'); if (!ADV) h.innerHTML = '<div class="card"><span class="muted">جاري التحميل…</span></div>';
    return api({ action: 'admin_pay_adv' }).then(function (r) { if (fail(r)) return false; ADV = r; CUR = r.cur || CUR; renderAdv(); }).catch(function () { net(); return false; });
  }
  function renderAdv() {
    var h = host('payadv'), nm = {}; ADV.emps.forEach(function (e) { nm[e.code] = e.name; });
    var codes = Object.keys(ADV.bal).filter(function (c) { return ADV.bal[c].adv > 0; });
    var open = codes.filter(function (c) { return ADV.bal[c].bal > 0; });
    h.innerHTML = '<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">السلف</h2><div class="row noprint">' +
      '<button class="btn pri" onclick="PAY.advAdd()">➕ سلفة جديدة</button><button class="btn sec" onclick="printTab()">طباعة / PDF</button>' + RFB + '</div></div>' +
      '<div class="muted">السلفة بتفضل ظاهرة لحد ما تخلص. كل شهر بتكتب هتخصم كام منها من «كشف المرتبات» ← تفاصيل الموظف ← «خصم من السلفة».</div>' +
      '<div class="msg" id="paMsg"></div><div class="accs">' +
      '<div class="acc' + (ADVO === 0 ? ' open' : '') + '"><button type="button" class="acch" onclick="PAY.advAcc(this,0)">الأرصدة (' + open.length + ' موظف عليهم سلف)</button><div class="accb">' +
      '<div class="tw scrollbox"><table><thead><tr><th>الكود</th><th>الاسم</th><th>إجمالي السلف</th><th>اتخصم</th><th>الباقي</th></tr></thead><tbody>' +
      (codes.length ? codes.map(function (c) { var b = ADV.bal[c]; return '<tr><td>' + esc(c) + '</td><td>' + esc(nm[c] || c) + '</td><td>' + n2(b.adv) + '</td><td>' + n2(b.paid) + '</td><td><b' + (b.bal > 0 ? '' : ' class="muted"') + '>' + n2(b.bal) + '</b></td></tr>'; }).join('')
        : '<tr><td colspan="5" class="ui-empty">مفيش سلف متسجلة</td></tr>') + '</tbody></table></div></div></div>' +
      '<div class="acc' + (ADVO === 1 ? ' open' : '') + '"><button type="button" class="acch" onclick="PAY.advAcc(this,1)">الحركات (' + ADV.rows.length + ')</button><div class="accb"><div class="tw scrollbox"><table><thead><tr><th>التاريخ أو الشهر</th><th>النوع</th><th>الموظف</th><th>المبلغ</th><th>السبب</th><th>بواسطة</th><th>إجراءات</th></tr></thead><tbody>' +
      (ADV.rows.length ? ADV.rows.map(function (r) {
        return '<tr' + (r.status === 'ملغية' ? ' style="opacity:.5;text-decoration:line-through"' : '') + '><td>' + esc(r.when) + '</td><td>' + esc(r.kind) + '</td><td>' + esc(r.name) + ' <span class="muted">' + esc(r.code) + '</span></td><td>' + n2(r.amt) + '</td><td>' + esc(r.why) + '</td><td>' + esc(r.by) + '</td>' +
          '<td>' + (r.kind === 'سلفة' && r.status !== 'ملغية' ? '<button class="btn sec sm" onclick="PAY.advCancel(\'' + esc(r.id) + '\')">إلغاء</button>' : '') + '</td></tr>';
      }).join('') : '<tr><td colspan="7" class="ui-empty">مفيش حركات</td></tr>') + '</tbody></table></div></div></div></div></div>';
  }
  var ADVO = 0;   // 14 بند (٥): أنهي جدول مفتوح في السلف (واحد بس)
  P.advAcc = function (b, i) { accTog(b); ADVO = b.parentNode.classList.contains('open') ? i : -1; };
  P.advAdd = function () {
    UI.ask({ title: 'سلفة جديدة', ok: '➕ تسجيل السلفة', fields: [
      { k: 'code', label: 'الموظف', opts: ADV.emps.map(function (e) { return { v: e.code, t: e.code + ' — ' + e.name }; }), req: true },
      { k: 'amt', label: 'المبلغ (' + CUR + ')', type: 'number', minv: 0.01, req: true },
      { k: 'date', label: 'التاريخ', type: 'date', value: cairo(new Date()) },
      { k: 'why', label: 'السبب', req: true, area: true, min: 3, msg: 'اكتب السبب (3 حروف على الأقل)' }] })
      .then(function (v) {
        if (!v) return;
        api({ action: 'admin_pay_adv_save', op: 'add', code: v.code, amt: v.amt, date: v.date, why: v.why }).then(function (r) {
          if (fail(r, 'paMsg')) return; ADV = r; renderAdv(); msg('paMsg', r.msg, true); toast(r.msg); TAB_LOADED.payrun = false;
        }).catch(net);
      });
  };
  P.advCancel = function (id) {
    UI.ask({ title: 'إلغاء السلفة؟', ok: 'إلغاء السلفة', danger: true, msg: 'بتفضل ظاهرة في الحركات متشطب عليها.', fields: [{ k: 'why', label: 'السبب', req: true }] })
      .then(function (v) {
        if (!v) return;
        api({ action: 'admin_pay_adv_save', op: 'cancel', id: id, why: v.why }).then(function (r) { if (fail(r, 'paMsg')) return; ADV = r; renderAdv(); toast(r.msg); TAB_LOADED.payrun = false; }).catch(net);
      });
  };

  /* =================== سجل مراجعة المرتبات =================== */
  function loadLog() {
    var h = host('paylog'), ym = ($('plMonth') && $('plMonth').value) || '';
    if (!h.querySelector('.card')) h.innerHTML = '<div class="card"><span class="muted">جاري التحميل…</span></div>';
    return api({ action: 'admin_pay_log', month: ym }).then(function (r) { if (fail(r)) return false; LOGS = r.rows; renderLog(ym); }).catch(function () { net(); return false; });
  }
  function renderLog(ym) {
    var h = host('paylog');
    h.innerHTML = '<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">سجل المرتبات</h2><div class="row noprint">' +
      '<label>الشهر<input type="month" id="plMonth" value="' + esc(ym) + '" onchange="PAY.log()" style="min-width:0"></label>' +
      '<button class="btn sec" onclick="tableCsv(\'plB\',\'سجل المرتبات\')">Excel</button><button class="btn sec" onclick="printTab()">طباعة / PDF</button>' + RFB + '</div></div>' +
      '<div class="muted">كل حاجة اتعملت في المرتبات: مين راجع، مين بعت، وإمتى. فاضي = كل الشهور.</div>' +
      '<div class="tw scrollbox"><table><thead><tr><th>الوقت</th><th>المستخدم</th><th>العملية</th><th>الشهر</th><th>الكود</th><th>التفاصيل</th></tr></thead><tbody id="plB">' +
      (LOGS.length ? LOGS.map(function (r) { return '<tr><td>' + esc(r.at) + '</td><td>' + esc(r.by) + '</td><td>' + esc(r.act) + '</td><td>' + esc(r.ym) + '</td><td>' + esc(r.code) + '</td><td>' + esc(r.det) + '</td></tr>'; }).join('')
        : '<tr><td colspan="6" class="ui-empty">مفيش حاجة متسجلة' + (ym ? ' في الشهر ده' : '') + '</td></tr>') + '</tbody></table></div></div>';
  }
  P.log = loadLog;
})();
