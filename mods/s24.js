/* إشراقة — مرحلة 24/12 (صفحة المتحكم): رسائل للعاملين · الجزاءات · سجل المتحكمين · اسأل إشراقة · اتصل بنا
   · جرس «رسائل من إشراقة» · شريط «حضور من غير انصراف» · شاشة تعديل البصمة الموحّدة · السيستم مشغول · الكيبورد
   بيشتغل بس لو السيرفر جديد (S24.srv) — العملاء اللي على نسخة قديمة مايشوفوش حاجة جديدة */
(function(){
  'use strict';
  var W = window;
  var S24 = W.S24 = { L: {}, on: false };
  var $$ = function(id){ return document.getElementById(id); };
  var E = function(v){ return W.esc ? W.esc(v) : String(v == null ? '' : v).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var kp = function(k){ return (W.KP || 'ish_') + k; };
  var ls = { get: function(k){ try { return localStorage.getItem(kp(k)); } catch (e) { return null; } }, set: function(k, v){ try { localStorage.setItem(kp(k), v); } catch (e) {} } };
  var today = function(){ return W.cairo ? W.cairo(new Date()) : new Date().toISOString().slice(0, 10); };
  var dmy = function(y){ y = String(y || ''); return /^\d{4}-\d\d-\d\d/.test(y) ? y.slice(8, 10) + '/' + y.slice(5, 7) + '/' + y.slice(0, 4) : y; };
  var addDay = function(y, n){ var d = new Date(y + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

  /* ---------- شكل عام: خط أكبر وأغمق · لوجو أكبر · الكيبورد ما يغطيش الأزرار ---------- */
  var css = document.createElement('style');
  css.textContent = [
    'body{font-size:16px} td{color:#111827} .muted{color:#4b5563} label{color:#1f2937} th{font-size:13.5px}',
    'header img{width:46px!important;height:46px!important;border-radius:10px;background:#fff;object-fit:contain;padding:2px}',
    'header .hlong,header .coApp{display:none!important} header .coAppS{display:inline!important;font-weight:800}',
    '@media (max-width:760px){header img{width:40px!important;height:40px!important}}',
    '.mdl{bottom:var(--kb,0px)!important;transition:bottom .12s} .mbox{max-height:calc(100% - 16px)!important;overflow:auto;display:flex;flex-direction:column}',
    '.mbox .mb{position:sticky;bottom:-16px;background:#fff;padding:10px 0 4px;margin-bottom:-4px;z-index:2;box-shadow:0 -6px 10px -8px rgba(0,0,0,.25)}',
    '#eshBell{position:relative;background:#fff2;border:0;color:#fff;border-radius:12px;width:46px;height:42px;display:flex;align-items:center;justify-content:center;cursor:pointer;margin-inline-start:auto}',
    '#eshBell:active{transform:scale(.92)} #eshBell svg{width:27px;height:27px}',
    '#eshBell b{position:absolute;top:-4px;left:-4px;background:#dc2626;color:#fff;font-size:13px;min-width:22px;height:22px;border-radius:11px;display:flex;align-items:center;justify-content:center;padding:0 5px;border:2px solid var(--brand);font-weight:800}',
    '#nooutBar{max-width:1400px;margin:8px auto 0;background:#b91c1c;color:#fff;border-radius:12px;padding:10px 14px;font-weight:700;cursor:pointer;display:flex;gap:10px;align-items:center;justify-content:space-between}',
    '#nooutBar:active{transform:scale(.99)} #nooutBar .bt{background:#fff;color:#b91c1c;border-radius:8px;padding:4px 12px;white-space:nowrap}',
    '#nooutBar .nx{background:#fff3;border:0;color:#fff;font-size:20px;line-height:1;width:34px;height:34px;border-radius:9px;cursor:pointer;flex:none} #nooutBar .nx:active{transform:scale(.88);background:#fff5}',
    '#nooutBar .nb{display:flex;gap:10px;align-items:center;flex:1;justify-content:space-between;flex-wrap:wrap}',
    '@media(min-width:900px){.hlp .hcolA>.card{min-height:calc(100vh - var(--hh,0px) - 34px);display:flex;flex-direction:column;margin:0} .hlp .hcolA #aiA{flex:1}}',
    '.s24l{list-style:none;margin:0;padding:0;max-height:60vh;overflow:auto} .s24l li{border:1px solid #e5e7eb;border-radius:12px;padding:10px 12px;margin:8px 0;background:#fff}',
    '.s24l li.un{border-color:#3b82f6;background:#eff6ff} .s24l li.un .tx{font-weight:800;color:#0f172a} .s24l .tx{white-space:pre-wrap;line-height:1.7;cursor:pointer}',
    '.s24l .mt{font-size:12.5px;color:#4b5563;display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;margin-top:6px}',
    '.kd{display:inline-block;border-radius:6px;padding:0 8px;font-size:12px;font-weight:700} .kd.k0{background:#dbeafe;color:#1e3a8a} .kd.k1{background:#fee2e2;color:#991b1b} .kd.k2{background:#dcfce7;color:#14532d}',
    '.s24f{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px;align-items:end}',
    '.s24f textarea{grid-column:1/-1;min-height:90px;font-family:inherit;font-size:16px;padding:10px;border:1px solid #c7ced8;border-radius:10px}',
    '.aiq{display:flex;gap:8px} .aiq textarea{flex:1;min-height:64px;font-family:inherit;font-size:18px;line-height:1.6;text-align:right;direction:rtl;padding:10px;border:1px solid #c7ced8;border-radius:10px}',
    '.aia{white-space:pre-wrap;line-height:1.9;font-size:17px;text-align:right;direction:rtl;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;margin-top:10px}',
    '.aiw{background:#fff7ed;border:1px solid #fdba74;color:#7c2d12;border-radius:10px;padding:8px 10px;font-size:13.5px;margin:8px 0}',
    '.ctc{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px} .ctc a{flex:1 1 180px;text-align:center;text-decoration:none}',
    '.pe-st{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0} .pe-g{display:grid;grid-template-columns:1fr 1fr;gap:8px} @media (max-width:520px){.pe-g{grid-template-columns:1fr}}',
    '.dtrow2{display:flex;gap:10px;align-items:center;flex-wrap:wrap}',
    '@media print{body.pgen::before{font-size:16px!important;min-height:54px!important;line-height:54px!important;padding-inline-start:62px!important;background-size:52px 52px!important}}'
  ].join('\n');
  document.head.appendChild(css);
  if (W.visualViewport) {   // الكيبورد على الموبايل: الشاشات المنبثقة بتطلع فوقه
    var vk = function(){ var vv = W.visualViewport, kb = Math.max(0, W.innerHeight - vv.height - vv.offsetTop); document.documentElement.style.setProperty('--kb', (kb > 60 ? kb : 0) + 'px'); };
    W.visualViewport.addEventListener('resize', vk); W.visualViewport.addEventListener('scroll', vk);
  }
  document.addEventListener('focusin', function(e){ var t = e.target; if (t && t.closest && t.closest('.mbox') && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) setTimeout(function(){ try { t.scrollIntoView({ block: 'center' }); } catch (x) {} }, 280); });

  /* ---------- اسم الشركة المختصر جنب اللوجو في الشريط الغامق ---------- */
  function hco(){   // الاسم المختصر «حضور …» بيظهر في الشريط على كل المقاسات (كان على الموبايل بس)
    var C = W.CO || {}, n = C.short || C.name || '';
    if (/^[A-Z0-9_.\-]{6,}$/.test(n)) n = C.title || '';
    [].forEach.call(document.querySelectorAll('header .coAppS'), function(e){ if (n) e.textContent = 'حضور ' + n; });
  }
  var coA = W.coApply; if (typeof coA === 'function') { W.coApply = function(){ var r = coA.apply(this, arguments); try { hco(); } catch (e) {} return r; }; }
  hco();

  /* ---------- «السيستم مشغول»: الموافقة والرفض بيعيدوا لوحدهم مرتين ---------- */
  var RETRY = /^admin_(req_decide|appr_decide|day_edit|noout_act|edit|manual_add|holsug|pen_act)$/;
  var api0 = W.api;
  W.api = function(body){
    var n = 0;
    var go = function(){ return api0(body).then(function(r){
      if (r && r.busy && RETRY.test(body.action || '') && n < 2) { n++; return new Promise(function(res){ setTimeout(res, 2500 * n); }).then(go); }
      if (r && r.busy && !r.error) r.error = 'السيستم مشغول، جرّب تاني بعد دقيقة';
      return r;
    }); };
    var bt = W.UI && UI.pick ? UI.pick() : null, P = go();   // 31/12: الزرار يفضل مقفول لحد آخر محاولة
    if (bt) UI.track(P, bt);
    return P;
  };

  /* ---------- كشف السيرفر الجديد ---------- */
  S24.srv = function(on){
    on = !!on; var was = S24.on; S24.on = W.S24ON = on; ls.set('s24', on ? '1' : '0');
    if (on !== was && typeof W.renderTabs === 'function' && $$('nav') && $$('nav').children.length) { W.renderTabs(); if (typeof W.showTab === 'function' && W.CUR_TAB) markNav(); }
    if (on) start(); else stop();
  };
  function markNav(){ document.querySelectorAll('#nav .ni').forEach(function(el){ el.classList.toggle('on', el.getAttribute('data-id') === W.CUR_TAB); }); }
  S24.on = ls.get('s24') === '1'; W.S24ON = S24.on;

  /* ---------- الأقسام (تابات جديدة) ---------- */
  var SEC = {
    wmsg: '<div class="card"><h2 style="margin:0 0 8px">✉️ رسائل للعاملين</h2>' +
      '<div class="s24f"><label>رايحة لمين<select id="wmTo" onchange="S24.wmTo()"><option value="all">كل العاملين</option><option value="dept">قسم</option><option value="site">موقع</option><option value="one">عامل واحد</option></select></label>' +
      '<label id="wmValL" class="hide"><span id="wmValT">القسم</span><select id="wmVal"></select></label>' +
      '<label>النوع<select id="wmKind"><option>تنبيه</option><option>إنذار</option><option>تعميم</option></select></label>' +
      '<textarea id="wmText" maxlength="1500" placeholder="نص الرسالة… (مثلاً: بكرة أجازة بمناسبة…)"></textarea></div>' +
      '<div class="row" style="margin-top:8px;gap:8px"><button class="btn pri" onclick="S24.wmSend(this)">📨 ابعت الرسالة</button><span class="muted">الرسالة بتظهر في الظرف ✉️ في تطبيق العامل. «موقع» = اللي بصموا فيه آخر ٣٠ يوم.</span></div>' +
      '<div class="msg" id="wmMsg"></div><div id="wmWa"></div></div>' +
      '<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">الرسائل اللي اتبعتت</h2><button class="btn sec rfb" onclick="S24.wmList()">🔄</button></div>' +
      '<div class="tw scrollbox"><table><thead><tr><th>التاريخ</th><th>النوع</th><th>لمين</th><th>الرسالة</th><th>قرأها</th><th></th></tr></thead><tbody id="wmRows"><tr><td colspan="6" class="muted">جاري التحميل…</td></tr></tbody></table></div></div>',
    pen: '<div class="card"><h2 style="margin:0 0 8px">⚠️ تسجيل جزاء</h2>' +
      '<div class="s24f"><label>العامل<select id="pnW"></select></label><label>التاريخ<input type="date" id="pnD"></label>' +
      '<label>النوع<select id="pnT" onchange="S24.pnT()"><option value="warn">إنذار</option><option value="days">خصم أيام</option><option value="hours">خصم ساعات</option><option value="amt">خصم مبلغ</option></select></label>' +
      '<label id="pnVL" class="hide"><span id="pnVT">عدد الأيام</span><input type="number" id="pnV" min="0" step="0.25" inputmode="decimal"></label>' +
      '<textarea id="pnWhy" maxlength="200" placeholder="السبب"></textarea></div>' +
      '<label class="opt" id="pnNL" style="margin-top:6px"><input type="checkbox" id="pnN"> ابعت للعامل رسالة بالجزاء</label>' +
      '<div class="row" style="margin-top:8px"><button class="btn pri" onclick="S24.pnAdd(this)">حفظ الجزاء</button><span class="muted">الإنذار بيوصل للعامل رسالة. الخصم بيظهر سطر «جزاء» في كشف المرتبات لو المرتبات شغالة.</span></div><div class="msg" id="pnMsg"></div></div>' +
      '<div class="card"><div class="row" style="justify-content:space-between;gap:8px"><h2 style="margin:0">سجل الجزاءات</h2><div class="row">' +
      '<label>الشهر<input type="month" id="pnM" onchange="S24.pnList()" style="min-width:0"></label><label>العامل<select id="pnF" onchange="S24.pnList()"></select></label>' +
      '<button class="btn sec" onclick="tableCsv(\'pnRows\',\'الجزاءات\')">Excel</button><button class="btn sec" onclick="printTab()">طباعة / PDF</button><button class="btn sec rfb" onclick="S24.pnList()">🔄</button></div></div>' +
      '<div class="msg" id="pnLMsg"></div><div class="tw scrollbox"><table><thead><tr><th>التاريخ</th><th>الكود</th><th>الاسم</th><th>النوع</th><th>القيمة</th><th>السبب</th><th>المصدر</th><th>الحالة</th><th class="phide"></th></tr></thead><tbody id="pnRows"><tr><td colspan="9" class="muted">جاري التحميل…</td></tr></tbody></table></div></div>',
    aud: '<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">🗂️ سجل المتحكمين</h2><div class="row"><label>المتحكم<select id="auBy" onchange="S24.auRender()"><option value="">الكل</option></select></label>' +
      '<button class="btn sec" onclick="tableCsv(\'auRows\',\'سجل المتحكمين\')">Excel</button><button class="btn sec" onclick="printTab()">طباعة / PDF</button><button class="btn sec rfb" onclick="S24.auLoad()">🔄</button></div></div>' +
      '<div class="muted" style="margin:4px 0">مين من المتحكمين عمل إيه وإمتى (إضافة وإيقاف موظفين، ربط موبايلات، تعديل بصمات، موافقات…). آخر ٢٠٠٠ حركة.</div>' +
      '<div class="tw scrollbox"><table><thead><tr><th>الوقت</th><th>المتحكم</th><th>عمل إيه</th><th>التفاصيل</th></tr></thead><tbody id="auRows"><tr><td colspan="4" class="muted">جاري التحميل…</td></tr></tbody></table></div></div>',
    askai: '<div class="card"><h2 style="margin:0 0 6px">✨ اسأل إشراقة <span class="muted" style="font-size:13px;font-weight:400">(إشراقة AI)</span></h2><div class="muted">اسأل عن أي حاجة في استخدام البرنامج: البصمة، التصاريح، التقارير، المرتبات، ضبط الموبايل… والرد من صفحة المساعدة.</div>' +
      '<div class="aiw">⚠️ ما تكتبش أسماء أو مرتبات أو أرقام تليفونات هنا</div>' +
      '<div class="aiq"><textarea id="aiQ" maxlength="600" placeholder="مثلاً: إزاي أوافق على موبايل جديد لعامل؟ (Enter يبعت — Alt+Enter سطر جديد)" onkeydown="S24.aiKey(event)"></textarea><button class="btn pri" id="aiGo" onclick="S24.aiAsk(this)">اسأل</button></div>' +
      '<div class="msg" id="aiMsg"></div><div id="aiA"></div></div>',
    contact: '<div class="card"><h2 style="margin:0 0 6px">📞 اتصل بنا</h2><div class="muted">لأي سؤال أو مشكلة أو طلب إضافة، كلّم فريق إشراقة:</div><div id="ctBox" class="ctc"></div></div>'
  };
  function sections(){
    var main = $$('main'); if (!main) return;
    Object.keys(SEC).forEach(function(id){
      if (document.querySelector('.tabp[data-tab="' + id + '"]')) return;
      var s = document.createElement('section'); s.className = 'tabp'; s.setAttribute('data-tab', id); s.innerHTML = SEC[id];
      var help = document.querySelector('.tabp[data-tab="help"]'); if (help) main.insertBefore(s, help); else main.appendChild(s);
    });
    if (W.PRINT_TABS) { W.PRINT_TABS.pen = ['landscape', 'الجزاءات']; W.PRINT_TABS.aud = ['landscape', 'سجل المتحكمين']; }
  }

  /* ---------- رسائل للعاملين ---------- */
  var WM = { depts: [], sites: [] };
  var kindC = function(k){ return k === 'إنذار' ? 'k1' : k === 'تعميم' ? 'k2' : 'k0'; };
  S24.wmTo = function(){
    var to = $$('wmTo').value, L = $$('wmValL'), v = $$('wmVal'); L.classList.toggle('hide', to === 'all');
    var ws = (W.workers || []).filter(function(w){ return w.active !== false; });
    var opts = to === 'dept' ? (WM.depts.length ? WM.depts : W.DEPTS || []).map(function(d){ return [d, d]; })
      : to === 'site' ? (WM.sites.length ? WM.sites : (W.sites || []).map(function(s){ return s.name; })).map(function(s){ return [s, s]; })
      : ws.map(function(w){ return [w.code, w.code + ' — ' + w.name]; });
    $$('wmValT').textContent = to === 'dept' ? 'القسم' : to === 'site' ? 'الموقع' : 'العامل';
    v.innerHTML = '<option value="">اختار…</option>' + opts.map(function(o){ return '<option value="' + E(o[0]) + '">' + E(o[1]) + '</option>'; }).join('');
  };
  S24.wmSend = function(btn){
    var b = { action: 'admin_msg_send', to: $$('wmTo').value, val: $$('wmVal').value, kind: $$('wmKind').value, text: $$('wmText').value.trim() };
    if (b.to !== 'all' && !b.val) return W.msg('wmMsg', 'اختار ' + $$('wmValT').textContent);
    if (b.text.length < 2) return W.msg('wmMsg', 'اكتب نص الرسالة');
    btn.disabled = true; W.msg('wmMsg', 'جاري الإرسال…', true);
    W.api(b).then(function(r){
      btn.disabled = false;
      if (!r || !r.ok) return W.msg('wmMsg', (r && r.error) || 'حصلت مشكلة');
      W.msg('wmMsg', r.msg, true); $$('wmText').value = '';
      var ph = String(r.phone || '').replace(/\D/g, ''); if (ph && ph[0] === '0') ph = '2' + ph;
      $$('wmWa').innerHTML = '<a class="btn wa" target="_blank" rel="noopener noreferrer" href="https://wa.me/' + E(ph) + '?text=' + encodeURIComponent(r.wa || b.text) + '">💬 ابعتها كمان على واتساب' + (ph ? '' : ' (اختار الجروب أو الشخص)') + '</a>';
      S24.wmList();
    }).catch(function(){ btn.disabled = false; W.msg('wmMsg', 'مفيش نت — جرّب تاني'); });
  };
  var toTxt = function(x){ return x.to === 'all' ? 'كل العاملين' : (x.to === 'dept' ? 'قسم ' : x.to === 'site' ? 'موقع ' : '') + x.val; };
  S24.wmList = function(){
    return W.api({ action: 'admin_msg_list' }).then(function(r){
      if (!r || !r.ok) { $$('wmRows').innerHTML = '<tr><td colspan="6" class="err">' + E((r && r.error) || 'حصلت مشكلة') + '</td></tr>'; return; }
      WM.depts = r.depts || []; WM.sites = r.sites || []; if ($$('wmTo').value !== 'all') S24.wmTo();
      $$('wmRows').innerHTML = (r.rows || []).length ? r.rows.map(function(x){
        return '<tr><td class="nw">' + E(x.at) + '<div class="muted">' + E(x.by) + '</div></td><td><span class="kd ' + kindC(x.kind) + '">' + E(x.kind) + '</span></td><td>' + E(toTxt(x)) + '</td>' +
          '<td style="white-space:pre-wrap;max-width:420px">' + E(x.text) + '</td><td class="nw"><b>' + E(x.read) + '</b> من ' + E(x.n) + '</td>' +
          '<td><button class="btn sec sm" onclick="S24.wmDet(' + Number(x.id) + ')">مين قرا</button></td></tr>';
      }).join('') : '<tr><td colspan="6" class="muted">لسه مابعتش رسائل.</td></tr>';
    }).catch(function(){ $$('wmRows').innerHTML = '<tr><td colspan="6" class="muted">مفيش نت — دوس 🔄</td></tr>'; });
  };
  S24.wmDet = function(id){
    W.api({ action: 'admin_msg_det', id: id }).then(function(r){
      if (!r || !r.ok) return W.toast((r && r.error) || 'حصلت مشكلة', 'bad');
      var rd = r.rows.filter(function(x){ return x.read; }).length;
      pop('مين قرا الرسالة (' + rd + ' من ' + r.rows.length + ')', '<div class="mm" style="white-space:pre-wrap">' + E(r.text) + '</div><div class="tw" style="max-height:50vh;overflow:auto"><table><tbody>' +
        r.rows.map(function(x){ return '<tr><td>' + E(x.code) + '</td><td>' + E(x.name) + '</td><td class="nw">' + (x.read ? '✅ ' + E(x.read) : '<span class="muted">لسه مافتحهاش</span>') + (x.del ? ' <span class="muted">(مسحها من عنده)</span>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>');
    });
  };
  S24.L.wmsg = function(){ S24.wmTo(); S24.wmList(); };

  /* ---------- الجزاءات ---------- */
  var PEN = [];
  var wOpts = function(all){ return (all ? '<option value="">كل العاملين</option>' : '<option value="">اختار العامل…</option>') + (W.workers || []).slice().sort(function(a, b){ return String(a.code).localeCompare(String(b.code), 'en', { numeric: true }); })
    .map(function(w){ return '<option value="' + E(w.code) + '">' + E(w.code + ' — ' + w.name) + (w.active === false ? ' (متوقف)' : '') + '</option>'; }).join(''); };
  S24.pnT = function(){ var t = $$('pnT').value; $$('pnVL').classList.toggle('hide', t === 'warn'); $$('pnNL').classList.toggle('hide', t === 'warn'); $$('pnVT').textContent = t === 'days' ? 'عدد الأيام' : t === 'hours' ? 'عدد الساعات' : 'المبلغ'; };
  S24.pnAdd = function(btn){
    var b = { action: 'admin_pen_add', code: $$('pnW').value, date: $$('pnD').value, type: $$('pnT').value, v: $$('pnV').value, why: $$('pnWhy').value.trim(), notify: $$('pnN').checked ? 1 : 0 };
    if (!b.code) return W.msg('pnMsg', 'اختار العامل'); if (!b.date) return W.msg('pnMsg', 'اختار التاريخ');
    if (b.type !== 'warn' && !(Number(b.v) > 0)) return W.msg('pnMsg', 'اكتب ' + $$('pnVT').textContent); if (!b.why) return W.msg('pnMsg', 'اكتب السبب');
    btn.disabled = true;
    W.api(b).then(function(r){ btn.disabled = false; if (!r || !r.ok) return W.msg('pnMsg', (r && r.error) || 'حصلت مشكلة'); W.msg('pnMsg', r.msg, true); $$('pnWhy').value = ''; $$('pnV').value = ''; S24.pnList(); })
      .catch(function(){ btn.disabled = false; W.msg('pnMsg', 'مفيش نت — جرّب تاني'); });
  };
  var stC = function(s){ return s === 'مقترح' ? 'background:#fff7d6;color:#7a4b00' : s === 'مرفوض' ? 'background:#f3f4f6;color:#6b7280' : 'background:#dcfce7;color:#14532d'; };
  S24.pnList = function(){
    return W.api({ action: 'admin_pen_list', ym: $$('pnM').value, code: $$('pnF').value }).then(function(r){
      if (!r || !r.ok) return W.msg('pnLMsg', (r && r.error) || 'حصلت مشكلة');
      W.msg('pnLMsg', ''); PEN = r.rows || [];
      var prop = PEN.filter(function(x){ return x.st === 'مقترح'; }).length;
      if (prop) W.msg('pnLMsg', '⏳ فيه ' + prop + ' جزاء تلقائي مقترح من قواعد المرتبات — راجعهم (اعتمد / ارفض) قبل اعتماد الشهر.');
      $$('pnRows').innerHTML = PEN.length ? PEN.map(function(x){
        var act = x.st === 'مقترح' ? '<button class="btn pri sm" onclick="S24.pnAct(' + x.id + ',\'ok\',this)">اعتمد</button> <button class="btn sec sm" onclick="S24.pnAct(' + x.id + ',\'no\',this)">ارفض</button>'
          : x.st === 'معتمد' ? '<button class="btn sec sm" onclick="S24.pnAct(' + x.id + ',\'del\',this)">إلغاء</button>' : '';
        var v = x.type === 'إنذار' ? '—' : x.v + (x.type === 'خصم أيام' ? ' يوم' : x.type === 'خصم ساعات' ? ' ساعة' : ' جنيه');
        return '<tr><td class="nw">' + dmy(x.date) + '</td><td>' + E(x.code) + '</td><td>' + E(x.name) + '</td><td>' + E(x.type) + '</td><td class="nw">' + E(v) + '</td><td>' + E(x.why) + '</td><td>' + E(x.src) + '</td>' +
          '<td><span class="kd" style="' + stC(x.st) + '">' + E(x.st) + '</span></td><td class="nw phide">' + act + '</td></tr>';
      }).join('') : '<tr><td colspan="9" class="muted">مفيش جزاءات في الاختيار ده.</td></tr>';
    }).catch(function(){ W.msg('pnLMsg', 'مفيش نت — دوس 🔄'); });
  };
  S24.pnAct = function(id, op, btn){
    var go = function(){ btn.disabled = true; W.api({ action: 'admin_pen_act', id: id, op: op }).then(function(r){ btn.disabled = false; if (!r || !r.ok) return W.toast((r && r.error) || 'حصلت مشكلة', 'bad'); W.toast(r.msg, 'ok'); S24.pnList(); }).catch(function(){ btn.disabled = false; W.toast('مفيش نت', 'bad'); }); };
    if (op === 'del') W.uiConfirm('إلغاء الجزاء ده؟\nلو كان خصم، هيتشال من كشف المرتبات.', 'إلغاء الجزاء', true).then(function(y){ if (y) go(); }); else go();
  };
  S24.L.pen = function(){
    $$('pnW').innerHTML = wOpts(false); $$('pnF').innerHTML = wOpts(true);
    if (!$$('pnD').value) $$('pnD').value = today(); if (!$$('pnM').value) $$('pnM').value = today().slice(0, 7);
    S24.pnT(); S24.pnList();
  };

  /* ---------- سجل المتحكمين ---------- */
  var AUD = [];
  S24.auLoad = function(){
    return W.api({ action: 'admin_audit' }).then(function(r){
      if (!r || !r.ok) { $$('auRows').innerHTML = '<tr><td colspan="4" class="err">' + E((r && r.error) || 'حصلت مشكلة') + '</td></tr>'; return; }
      AUD = r.rows || []; var by = {}; AUD.forEach(function(x){ by[x.by] = 1; });
      var cur = $$('auBy').value; $$('auBy').innerHTML = '<option value="">الكل</option>' + Object.keys(by).map(function(b){ return '<option' + (b === cur ? ' selected' : '') + '>' + E(b) + '</option>'; }).join('');
      S24.auRender();
    }).catch(function(){ $$('auRows').innerHTML = '<tr><td colspan="4" class="muted">مفيش نت — دوس 🔄</td></tr>'; });
  };
  S24.auRender = function(){
    var b = $$('auBy').value, L = AUD.filter(function(x){ return !b || x.by === b; });
    $$('auRows').innerHTML = L.length ? L.map(function(x){ return '<tr><td class="nw">' + E(x.at) + '</td><td>' + E(x.by) + '</td><td>' + E(x.what) + '</td><td>' + E(x.det) + '</td></tr>'; }).join('') : '<tr><td colspan="4" class="muted">لسه مفيش حركات متسجلة.</td></tr>';
  };
  S24.L.aud = S24.auLoad;

  /* ---------- اسأل إشراقة ---------- */
  S24.aiAsk = function(btn){
    var q = $$('aiQ').value.trim(); if (q.length < 3) return W.msg('aiMsg', 'اكتب سؤالك');
    btn.disabled = true; W.msg('aiMsg', 'بفكّر…', true);
    W.api({ action: 'admin_ai_ask', q: q }).then(function(r){
      btn.disabled = false;
      if (!r || !r.ok) return W.msg('aiMsg', (r && r.error) || 'المساعد مش متاح دلوقتي');
      W.msg('aiMsg', r.left != null ? 'فاضلك ' + r.left + ' سؤال النهارده' : '', true);
      var d = document.createElement('div'); d.className = 'aia'; d.innerHTML = '<b>س: ' + E(q) + '</b>\n\n' + E(r.a);
      $$('aiA').prepend(d); $$('aiQ').value = '';
    }).catch(function(){ btn.disabled = false; W.msg('aiMsg', 'مفيش نت — جرّب تاني'); });
  };
  S24.aiKey = function(e){   // 24/12: Enter يبعت السؤال، Alt+Enter (أو Shift+Enter) سطر جديد — زي اللوحة
    if (e.key !== 'Enter' || e.isComposing) return;
    var t = e.target;
    if (e.altKey || e.shiftKey) { e.preventDefault(); var a = t.selectionStart, b = t.selectionEnd; t.value = t.value.slice(0, a) + '\n' + t.value.slice(b); t.selectionStart = t.selectionEnd = a + 1; return; }
    e.preventDefault(); var g = $$('aiGo'); if (g && !g.disabled) S24.aiAsk(g);
  };
  S24.L.askai = function(){ setTimeout(function(){ var q = $$('aiQ'); if (q) q.focus(); }, 80); };
  /* 25/12: كارت «اسأل إشراقة» بيتنقل جوه صفحة المساعدة (النص الشمال) — نفس الكارت ونفس الإجابات اللي فاتت */
  S24.aiMount = function(el){
    var c = S24._aiC || document.querySelector('.tabp[data-tab="askai"] .card');
    if (!c || !el) return; S24._aiC = c; el.appendChild(c);
  };

  /* ---------- اتصل بنا (من إعدادات لوحة إشراقة) ---------- */
  var LIC = null; var lsh = W.licShow;
  if (typeof lsh === 'function') W.licShow = function(l){ LIC = l || LIC; try { ctRender(); } catch (e) {} return lsh.apply(this, arguments); };
  function ctRender(){
    var b = $$('ctBox'); if (!b) return;
    var c = String((LIC && LIC.contact) || ''), ph = (c.match(/(?:\+?20|0)?1[0125]\d{8}/) || [''])[0].replace(/\D/g, ''), em = (c.match(/[\w.+-]+@[\w-]+\.[\w.]+/) || [''])[0];
    var wa = ph ? (ph[0] === '0' ? '2' + ph : ph) : '';
    b.innerHTML = (wa ? '<a class="btn wa" target="_blank" rel="noopener noreferrer" href="https://wa.me/' + E(wa) + '?text=' + encodeURIComponent('أهلاً، أنا من ' + ((W.CO && (W.CO.short || W.CO.name)) || 'شركة') + ' على إشراقة: ') + '">💬 واتساب</a>' +
      '<a class="btn sec" href="tel:' + E(ph) + '">📞 اتصال ' + E(ph) + '</a>' : '') + (em ? '<a class="btn sec" href="mailto:' + E(em) + '">📧 ' + E(em) + '</a>' : '') ||
      '<span class="muted">بيانات التواصل لسه مش متاحة — جرّب بعد شوية.</span>';
  }
  S24.L.contact = ctRender;

  /* ---------- نافذة عامة ---------- */
  function pop(title, html, btns){
    var w = document.createElement('div'); w.className = 'mdl';
    w.innerHTML = '<div class="mbox" role="dialog"><h3>' + E(title) + '</h3><div class="pbd">' + html + '</div><div class="mb">' + (btns || '') + '<button class="btn sec cn">رجوع</button></div></div>';
    var close = function(){ w.remove(); document.removeEventListener('keydown', key); }, key = function(e){ if (e.key === 'Escape') close(); };
    w.querySelector('.cn').onclick = close; w.onclick = function(e){ if (e.target === w) close(); };
    document.addEventListener('keydown', key); document.body.appendChild(w); w.close = close; return w;
  }
  S24.pop = pop;

  /* ---------- جرس «رسائل من إشراقة» ---------- */
  var ESH = { rows: [], unread: 0 };
  function bell(){
    var h = document.querySelector('header'); if (!h) return;
    var b = $$('eshBell');
    if (!b) { b = document.createElement('button'); b.id = 'eshBell'; b.type = 'button'; b.title = 'رسائل من إشراقة'; b.setAttribute('aria-label', 'رسائل من إشراقة'); b.onclick = eshOpen;
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 1112 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 003.4 0"/></svg><b class="hide"></b>';
      var mb = $$('menuBtn'); if (mb) h.insertBefore(b, mb); else h.appendChild(b); }
    b.classList.toggle('hide', !S24.on || !document.body.classList.contains('in'));
    var c = b.querySelector('b'); c.textContent = ESH.unread > 99 ? '99+' : ESH.unread; c.classList.toggle('hide', !ESH.unread);
  }
  function eshLoad(){ return W.api({ action: 'admin_esh_msgs' }).then(function(r){ if (r && r.ok) { ESH.rows = r.rows || []; ESH.unread = r.unread || 0; bell(); eshDraw(); } return r; }).catch(function(){}); }
  var ESHW = null;
  function eshDraw(){
    if (!ESHW || !document.body.contains(ESHW)) return;
    var L = ESHW.querySelector('.s24l');
    L.innerHTML = ESH.rows.length ? ESH.rows.map(function(x){
      return '<li class="' + (x.read ? '' : 'un') + '" data-id="' + E(x.id) + '">' + (x.title ? '<div class="tx">' + E(x.title) + '</div>' : '') + '<div class="tx">' + E(x.text) + '</div>' +
        '<div class="mt"><span>' + E(x.at || '') + (x.read ? '' : ' · <b style="color:#1d4ed8">جديدة</b>') + '</span><button class="btn sec sm" data-del="' + E(x.id) + '">حذف</button></div></li>';
    }).join('') : '<li class="muted">مفيش رسائل من إشراقة.</li>';
    [].forEach.call(L.querySelectorAll('li[data-id]'), function(li){
      li.querySelector('.tx').onclick = function(){ var id = li.getAttribute('data-id'), x = ESH.rows.find(function(m){ return String(m.id) === id; }); if (x && !x.read) { li.classList.remove('un'); x.read = true; ESH.unread = Math.max(0, ESH.unread - 1); bell(); W.api({ action: 'admin_esh_read', mid: id }).then(function(r){ if (r && r.ok) { ESH.rows = r.rows || ESH.rows; ESH.unread = r.unread || 0; bell(); } }); } };
    });
    [].forEach.call(L.querySelectorAll('[data-del]'), function(btn){ btn.onclick = function(e){ e.stopPropagation(); var id = btn.getAttribute('data-del'); btn.disabled = true;
      W.api({ action: 'admin_esh_del', mid: id }).then(function(r){ if (r && r.ok) { ESH.rows = r.rows || []; ESH.unread = r.unread || 0; bell(); eshDraw(); } else { btn.disabled = false; W.toast((r && r.error) || 'جرّب تاني', 'bad'); } }); }; });
  }
  function eshOpen(){
    ESHW = pop('🔔 رسائل من إشراقة', '<div class="muted">الرسالة الجديدة بتظهر بخط تقيل، ولما تفتحها بتتعلم إنها اتقرت. «حذف» بيشيلها من عندك بس.</div><ul class="s24l"><li class="muted">جاري التحميل…</li></ul>');
    eshDraw(); eshLoad();
  }

  /* ---------- شريط «حضور من غير انصراف» ---------- */
  var NO = { rows: [], n: 0, hid: false };   // 25/12 المسا: hid = اتقفل بـ ✕ لحد ما الصفحة تتفتح تاني
  function nooutBar(){
    var b = $$('nooutBar');
    if (!b) { b = document.createElement('div'); b.id = 'nooutBar'; b.className = 'hide noprint'; var nb = $$('nbBar') || $$('licBar'); if (nb && nb.parentNode) nb.after(b); else document.body.prepend(b); }
    b.innerHTML = '<div class="nb"><span>⚠️ ' + NO.n + ' حضور من غير انصراف — لازم تتقفل</span><span class="bt">افتح القايمة</span></div><button type="button" class="nx" title="اقفل الشريط لحد ما تفتح الصفحة تاني" aria-label="اقفل الشريط">✕</button>';
    b.querySelector('.nb').onclick = nooutOpen;
    b.querySelector('.nx').onclick = function(e){ e.stopPropagation(); NO.hid = true; nooutBar(); if (W.toast) W.toast('الشريط اتقفل لحد ما تفتح الصفحة تاني، والسطور لسه مستنية تتقفل', 'ok'); };
    b.classList.toggle('hide', NO.hid || !S24.on || !NO.n || !document.body.classList.contains('in'));
  }
  function nooutLoad(){ return W.api({ action: 'admin_noout' }).then(function(r){ if (r && r.ok) { NO.rows = r.rows || []; NO.n = r.n || 0; nooutBar(); nooutDraw(); } return r; }).catch(function(){}); }
  var NOW_ = null;
  function nooutDraw(){
    if (!NOW_ || !document.body.contains(NOW_)) return;
    var L = NOW_.querySelector('.s24l');
    L.innerHTML = NO.rows.length ? NO.rows.map(function(x, i){
      return '<li><div><b>' + E(x.code + ' — ' + x.name) + '</b></div><div class="muted">' + dmy(x.day) + ' — حضور ' + E(x.time) + (x.site ? ' — ' + E(x.site) : '') + '</div>' +
        '<div class="pe-st"><button class="btn pri sm" data-i="' + i + '" data-op="out">سجّل انصراف</button><button class="btn sec sm" data-i="' + i + '" data-op="cancel">الغي الحضور</button><button class="btn sec sm" data-i="' + i + '" data-op="keep">سيبه بملاحظة</button></div></li>';
    }).join('') : '<li class="muted">✅ كله اتقفل.</li>';
    [].forEach.call(L.querySelectorAll('[data-op]'), function(b){ b.onclick = function(){ var x = NO.rows[Number(b.getAttribute('data-i'))]; if (x) S24.punchEdit({ noout: x, mode: b.getAttribute('data-op') }); }; });
  }
  function nooutOpen(){ NOW_ = pop('⚠️ حضور من غير انصراف (' + NO.n + ')', '<div class="muted">كل سطر: سجّل الانصراف بدل العامل، أو الغي الحضور، أو سيبه زي ما هو بملاحظة. الشريط بيختفي لما كله يتقفل.</div><ul class="s24l"></ul>'); nooutDraw(); nooutLoad(); }
  S24.nooutOpen = nooutOpen;

  /* ---------- شاشة تعديل البصمة الموحّدة (السركي + من غير انصراف + أي شاشة جاية) ----------
     o.day: يوم السركي {date, dm, day, ids, in_hm, out_hm, out_date, in_site} + o.code + o.name
     o.noout: سطر «من غير انصراف» {id, code, name, day, hm, site} + o.mode out/cancel/keep
     o.done: بعد الحفظ */
  var dstart = function(){ return 4 * 60; };
  var hm2 = function(t){ var m = String(t || '').match(/^(\d{1,2}):(\d{2})/); return m ? Number(m[1]) * 60 + Number(m[2]) : -1; };
  S24.punchEdit = function(o){
    var nx = o.noout, d = o.day || {}, code = nx ? nx.code : o.code, date = nx ? nx.day : d.date;
    var inHm = nx ? nx.hm : (d.in_hm || ''), outHm = nx ? '' : (d.out_hm || '');
    var outD = d.out_date || (outHm && hm2(outHm) < hm2(inHm) ? addDay(date, 1) : date);
    var has = nx ? true : (d.ids || []).length > 0;
    var mode = o.mode || 'edit';
    var siteOpts = '<option value="">— زي ما هو —</option>' + (W.sites || []).map(function(x){ return '<option' + (x.name === (nx ? nx.site : d.in_site) ? ' selected' : '') + '>' + E(x.name) + '</option>'; }).join('');
    var modes = nx ? [['out', 'سجّل انصراف'], ['cancel', 'الغي الحضور'], ['keep', 'سيبه بملاحظة']] : [['edit', 'عدّل الحضور والانصراف والمكان'], ['cancel', 'الغي اليوم']];
    var w = pop((nx ? 'حضور من غير انصراف — ' : 'تعديل يوم ') + dmy(date) + (d.day ? ' — ' + d.day : ''),
      '<div class="mm">' + E((nx ? nx.name : o.name || '') + ' (' + code + ')') + '. البصمة الأصلية بتفضل ظاهرة ومتلغية، والتعديل بيتسجل باسمك ووقته.</div>' +
      '<div class="pe-st">' + modes.map(function(m){ var off = !has && m[0] === 'cancel'; return '<label class="opt"><input type="radio" name="pem" value="' + m[0] + '"' + (m[0] === mode ? ' checked' : '') + (off ? ' disabled' : '') + '> ' + m[1] + '</label>'; }).join('') + '</div>' +
      '<div class="pe-g pe-t">' + (nx ? '<label>وقت الحضور<input type="time" value="' + E(inHm) + '" disabled></label>' : '<label>وقت الحضور<input type="time" data-x="in" value="' + E(inHm) + '"></label><label>&nbsp;<input type="text" value="' + dmy(date) + '" disabled></label>') +
      '<label>وقت الانصراف<input type="time" data-x="out" value="' + E(outHm) + '"></label><label>تاريخ الانصراف<input type="date" data-x="od" value="' + E(outD) + '" min="' + E(date) + '" max="' + E(addDay(date, 1)) + '"></label></div>' +
      '<div class="muted pe-t">لو الشغل عدّى نص الليل، خلّي تاريخ الانصراف اليوم اللي بعده.</div>' +
      (nx ? '' : '<label class="pe-t">المكان<select data-x="site">' + siteOpts + '</select></label>') +
      '<label><span class="pe-rl">السبب</span><textarea rows="2" maxlength="200" data-x="why" placeholder="مثلاً: نسي يبصم انصراف"></textarea></label><div class="merr hide"></div>',
      '<button class="btn pri ok">حفظ</button>');
    var q = function(c){ return w.querySelector(c); }, cur = function(){ var x = w.querySelector('input[name="pem"]:checked'); return x ? x.value : mode; };
    var sync = function(){ var m = cur(); [].forEach.call(w.querySelectorAll('.pe-t'), function(e){ e.classList.toggle('hide', m !== 'edit' && m !== 'out'); });
      q('.pe-rl').textContent = m === 'keep' ? 'الملاحظة' : 'السبب'; q('.ok').textContent = m === 'cancel' ? (nx ? 'الغي الحضور' : 'الغي اليوم') : 'حفظ'; q('.ok').classList.toggle('danger', m === 'cancel'); };
    [].forEach.call(w.querySelectorAll('input[name="pem"]'), function(x){ x.onchange = sync; }); sync();
    var tIn = q('[data-x="in"]'), tOut = q('[data-x="out"]'), tOd = q('[data-x="od"]');
    if (tOut) tOut.addEventListener('change', function(){ var a = hm2(tIn ? tIn.value : inHm), b = hm2(tOut.value); if (a >= 0 && b >= 0 && tOd) tOd.value = b <= a ? addDay(date, 1) : date; });
    var err = function(t){ q('.merr').textContent = t; q('.merr').classList.remove('hide'); };
    q('.ok').onclick = function(){
      var m = cur(), why = q('[data-x="why"]').value.trim(), b;
      if (!why) return err(m === 'keep' ? 'اكتب الملاحظة' : 'اكتب السبب');
      if (m === 'edit' || m === 'out') {
        var it = tIn ? tIn.value : inHm, ot = tOut.value, od = tOd.value || date;
        if (m === 'out' && !ot) return err('اكتب وقت الانصراف');
        if (od !== date && hm2(ot) >= dstart()) return err('الانصراف في اليوم اللي بعده لازم يكون قبل بداية اليوم (الصبح بدري)');
        if (it && ot && (od + ' ' + ('0' + ot).slice(-5)) <= (date + ' ' + ('0' + it).slice(-5))) return err('وقت الحضور لازم يكون قبل وقت الانصراف (بالتاريخ والساعة) — راجع الوقتين');
      }
      if (nx) b = { action: 'admin_noout_act', id: nx.id, op: m, why: why, time: tOut.value, out_date: tOd.value };
      else if (m === 'cancel') b = { action: 'admin_day_edit', code: code, date: date, op: 'cancel', ids: d.ids || [], reason: why };
      else b = { action: 'admin_day_edit', code: code, date: date, op: 'all', ids: d.ids || [], reason: why, in_time: tIn.value !== (d.in_hm || '') ? tIn.value : '', out_time: tOut.value !== (d.out_hm || '') || tOd.value !== outD ? tOut.value : '', out_date: tOd.value, site: q('[data-x="site"]').value };
      if (b.op === 'all' && !b.in_time && !b.out_time && !b.site) return err('مفيش تغيير');
      var btn = q('.ok'); btn.disabled = true;
      var fin = function(r){ btn.disabled = false; if (!r || !r.ok) return err((r && r.error) || 'حصلت مشكلة'); w.close(); W.toast(r.msg || (m === 'cancel' ? 'اتلغى ✔' : 'اتعدّل ✔'), 'ok');
        if (nx) { NO.rows = r.rows || NO.rows.filter(function(z){ return z.id !== nx.id; }); NO.n = r.n != null ? r.n : NO.rows.length; nooutBar(); nooutDraw(); } else nooutLoad();
        if (o.done) o.done(r); };
      W.api(b).then(function(r){
        if (r && !r.ok && b.op === 'all' && /طلب غلط|اختار نوع التعديل/.test(r.error || '')) return seqOld(b).then(fin);   // سيرفر قديم: واحد واحد
        fin(r);
      }).catch(function(){ btn.disabled = false; err('مفيش نت — جرّب تاني'); });
    };
    setTimeout(function(){ var t = q(nx ? '[data-x="out"]' : '[data-x="in"]'); if (t && mode !== 'cancel' && mode !== 'keep') t.focus(); }, 60);
    return w;
  };
  function seqOld(b){
    var steps = [];
    if (b.in_time) steps.push({ op: 'in', time: b.in_time }); if (b.out_time) steps.push({ op: 'out', time: b.out_time }); if (b.site) steps.push({ op: 'site', site: b.site });
    var p = Promise.resolve({ ok: true });
    steps.forEach(function(s){ p = p.then(function(r){ if (!r || !r.ok) return r; return W.api(Object.assign({ action: 'admin_day_edit', code: b.code, date: b.date, ids: b.ids, reason: b.reason }, s)); }); });
    return p;
  }
  /* السركي: الدبل كليك بيفتح الشاشة الموحّدة (السيرفر القديم بيفضل على الشاشة القديمة) */
  var skOld = W.skDay;
  if (typeof skOld === 'function') W.skDay = function(i){
    if (!S24.on) return skOld(i);
    var d = W.sarki && W.sarki.days && W.sarki.days[i], code = $$('skW') && $$('skW').value; if (!d || !code) return;
    S24.punchEdit({ day: d, code: code, name: W.sarki.name, done: function(){ if (W.loadSarki) W.loadSarki(true); } });
  };

  /* ---------- الحضور اليومي: الكروت والمفتاح على سطر الفلاتر ---------- */
  function tightDaily(){
    var sec = document.querySelector('.tabp[data-tab="daily"] .card'); if (!sec) return;
    var top = sec.querySelector('.row.noprint'), row = sec.querySelector('.dtrow'); if (!top || !row || row.dataset.s24) return;
    row.dataset.s24 = '1'; var h2 = top.querySelector('h2'), cards = row.querySelector('#dCards'), lg = row.querySelector('.legend');
    var fr = top.querySelector('.row') || top, box = document.createElement('div'); box.className = 'dtrow2'; fr.insertBefore(box, fr.firstChild); if (cards) box.appendChild(cards); if (lg) { lg.style.margin = '0'; box.appendChild(lg); }
    top.style.flexWrap = 'wrap'; top.style.gap = '8px'; row.style.display = 'none';
  }

  /* ---------- التشغيل ---------- */
  var T = null;
  function start(){
    if (!document.body.classList.contains('in')) return;
    bell(); nooutBar(); eshLoad(); nooutLoad();
    if (!T) T = setInterval(function(){ if (document.hidden || !S24.on || !document.body.classList.contains('in')) return; eshLoad(); nooutLoad(); }, 5 * 60 * 1000);
  }
  function stop(){ if (T) { clearInterval(T); T = null; } bell(); nooutBar(); }
  var afs = W.afterSave; if (typeof afs === 'function') W.afterSave = function(){ var r = afs.apply(this, arguments); if (S24.on) setTimeout(nooutLoad, 1500); return r; };
  var ent = W.enter; if (typeof ent === 'function') W.enter = function(){ var r = ent.apply(this, arguments); setTimeout(function(){ hco(); if (S24.on) start(); }, 50); return r; };

  sections(); tightDaily(); hco();
  if (typeof W.renderTabs === 'function' && $$('nav') && $$('nav').children.length) { W.renderTabs(); markNav(); }
  var cur = W.CUR_TAB; if (cur && S24.L[cur]) { W.TAB_LOADED[cur] = false; W.showTab(cur); }
  S24.helpFix = function(){   // 25/12 المسا: لو المساعدة اتفتحت قبل ما الملف ده يخلص تحميل، تتبني تاني بنص «اسأل إشراقة»
    if (W.CUR_TAB !== 'help' || !S24.on || document.querySelector('.hlp .hcolA') || !W.TAB_LOADED) return;
    W.TAB_LOADED.help = false; W.showTab('help');
  };
  if (cur === 'help') setTimeout(S24.helpFix, 0);
  if (W.MOBS) S24.srv(true); else if (S24.on) start();
})();
