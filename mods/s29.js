/* مرحلة 29-12 — صفحة المتحكم بس (بيتحمّل من القالب app/ctl/admin.html، فبيوصل العميل مع «حدّث العميل» بس، مع السيرفر الجديد)
   بند ٣: شاشة تعديل يوم السركي (الدبل كليك) فيها اختيار «نوع اليوم»: راحة / إجازة (اعتيادي أو عارضة، من الرصيد — لما نظام الإجازات شغال) / مرضي.
          لو اليوم فيه بصمات، بتتلغي وبتفضل ظاهرة متلغية، والتعديل بيتسجل باسم المتحكم. */
(function(){
  var W = window, D = document;
  if (W.S29) return; var S29 = W.S29 = {};
  var E = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var css = D.createElement('style');
  css.textContent = '.pe-dt{border:1px solid var(--line,#ddd);border-radius:10px;padding:8px 10px;margin:6px 0;background:var(--soft,#f7f9fb)}' +
    '.pe-dt .opt{cursor:pointer;border-radius:8px;padding:4px 6px;transition:background .12s,transform .08s}' +
    '.pe-dt .opt:active{transform:scale(.97);background:rgba(0,0,0,.07)} .pe-st .opt:active{transform:scale(.97)}' +
    '.pe-dt .pe-lvk{margin:4px 26px 2px 0} .pe-dt .pe-lvk select{width:auto;min-width:160px}';
  D.head.appendChild(css);
  var lvOn = function(){ try { return typeof W.lvOnW === 'function' ? !!W.lvOnW() : false; } catch (e) { return false; } };

  function hook(){
    var S24 = W.S24; if (!S24 || typeof S24.punchEdit !== 'function' || S24.punchEdit.s29) return false;
    var orig = S24.punchEdit;
    S24.punchEdit = function(o){
      var w = orig.apply(this, arguments);
      try { if (w && !(o && o.noout)) add(w, o || {}); } catch (e) {}
      return w;
    };
    S24.punchEdit.s29 = true;
    return true;
  }

  function add(w, o){
    var q = function(c){ return w.querySelector(c); }, st = q('.pe-st'), ok = q('.ok'); if (!st || !ok) return;
    var d = o.day || {}, has = (d.ids || []).length > 0, lv = lvOn(), date = d.date, code = o.code;
    var lab = D.createElement('label'); lab.className = 'opt';
    lab.innerHTML = '<input type="radio" name="pem" value="dtype"> خلّي اليوم راحة / إجازة / مرضي';
    st.appendChild(lab);
    var box = D.createElement('div'); box.className = 'pe-dt hide';
    box.innerHTML = '<div style="font-weight:600;margin-bottom:4px">نوع اليوم' + (d.leave ? ' <span class="muted">(دلوقتي: ' + E(d.leave) + ')</span>' : '') + '</div>' +
      '<label class="opt"><input type="radio" name="pedt" value="rest" checked> 🌴 راحة — زي طلب راحة متوافق عليه</label>' +
      (lv ? '<label class="opt"><input type="radio" name="pedt" value="lv"> 🏖️ إجازة — بتتخصم يوم من رصيد الموظف</label>' +
            '<label class="pe-lvk hide">نوع الإجازة <select data-x="lvk"><option value="annual">اعتيادي</option><option value="casual">عارضة</option></select></label>' : '') +
      '<label class="opt"><input type="radio" name="pedt" value="sick"> 🤒 مرضي — أجره أساسي كامل من غير أي بدلات</label>' +
      (has ? '<div class="muted" style="margin-top:4px">اليوم ده فيه بصمات — هتتلغي وتفضل ظاهرة متلغية في السجل، والتعديل بيتسجل باسمك.</div>' : '');
    st.parentNode.insertBefore(box, st.nextSibling);
    var cur = function(){ var x = w.querySelector('input[name="pem"]:checked'); return x ? x.value : ''; };
    var kind = function(){ var x = w.querySelector('input[name="pedt"]:checked'), v = x ? x.value : 'rest'; return v === 'lv' ? (q('[data-x="lvk"]') || {}).value || 'annual' : v; };
    var sync = function(){
      var on = cur() === 'dtype'; box.classList.toggle('hide', !on);
      var k = w.querySelector('input[name="pedt"]:checked'), lk = q('.pe-lvk'); if (lk) lk.classList.toggle('hide', !(k && k.value === 'lv'));
      if (on) { ok.textContent = 'حفظ نوع اليوم'; ok.classList.remove('danger'); var rl = q('.pe-rl'); if (rl) rl.textContent = 'السبب'; }
    };
    // الراديو الجديد لازم يمشي على «sync» الأصلي كمان (بيخفي خانات الوقت) — قبل بتاعنا علشان نص الزرار
    var first = w.querySelector('input[name="pem"]'); if (first && first.onchange) lab.querySelector('input').onchange = first.onchange;
    [].forEach.call(w.querySelectorAll('input[name="pem"], input[name="pedt"]'), function(x){ x.addEventListener('change', sync); });
    var old = ok.onclick;
    ok.onclick = function(){
      if (cur() !== 'dtype') return old && old.apply(this, arguments);
      var why = (q('[data-x="why"]') || {}).value, er = q('.merr'); why = String(why || '').trim();
      var err = function(t){ if (er) { er.textContent = t; er.classList.remove('hide'); } };
      if (!why) return err('اكتب السبب');
      ok.disabled = true;
      W.api({ action: 'admin_day_edit', op: 'dtype', kind: kind(), code: code, date: date, ids: d.ids || [], reason: why }).then(function(r){
        ok.disabled = false;
        if (!r || !r.ok) return err((r && r.error) || 'حصلت مشكلة');
        w.close(); if (W.toast) W.toast(r.msg || 'اتعدّل ✔', 'ok');
        if (o.done) o.done(r);
      }).catch(function(){ ok.disabled = false; err('مفيش نت — جرّب تاني'); });
    };
    sync();
  }

  if (!hook()) { var n = 0, t = setInterval(function(){ if (hook() || ++n > 80) clearInterval(t); }, 250); }
})();
