/* 30/12 مساءً: تجهيز جوجل بلاي — ملف مشترك لصفحة الموظف والمتحكم وصفحة البداية.
   1) يعرف إن الصفحة فاتحة جوه تطبيق جوجل بلاي (TWA) ويحط علامة in-play على الصفحة.
   2) جوه تطبيق جوجل بلاي: مفيش أي زرار اشتراك أو دفع أو سعر (سياسة الدفع في جوجل بلاي).
   3) بيحفظ على الموبايل آخر صفحات اتفتحت (اسم الشركة + مسار الصفحة بس، من غير أكواد) علشان صفحة البداية تعرضها.
   4) disc(): شرح واضح قبل ما الموبايل يطلب إذن المكان أو الكاميرا، بزرارين «موافق» و«مش دلوقتي». */
(function(){
  var K = 'esh_play', R = 'esh_recent';
  function ls(k, v){ try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var ref = String(document.referrer || ''), on = false;
  if (/^android-app:\/\//.test(ref) || /[?&]src=play(&|$)/.test(location.search)) ls(K, '1');
  on = ls(K) === '1';
  if (on) document.documentElement.classList.add('in-play');
  var st = document.createElement('style');
  st.textContent = '.in-play .no-play{display:none!important}.eshlegal{margin:14px 0 4px;text-align:center;font-size:13px;line-height:2}.eshlegal a{color:inherit;margin:0 6px;text-decoration:underline}';
  (document.head || document.documentElement).appendChild(st);

  function recent(){ try { return JSON.parse(ls(R) || '[]') || []; } catch (e) { return []; } }
  function remember(kind){
    var p = location.pathname; if (!/^\/c\/[a-z0-9-]+\//.test(p)) return;   // صفحات العملاء بس
    var n = (self.ISH && (self.ISH.title || self.ISH.name)) || '';
    var a = recent().filter(function(x){ return x && x.p !== p; });
    a.unshift({ p: p, n: String(n).slice(0, 60), k: kind, at: Date.now() });
    ls(R, JSON.stringify(a.slice(0, 6)));
  }
  function legal(){
    return '<div class="eshlegal"><a href="/privacy/" target="_blank" rel="noopener">سياسة الخصوصية</a>·<a href="/terms/" target="_blank" rel="noopener">شروط الاستخدام</a>·<a href="/delete-account/" target="_blank" rel="noopener">حذف الحساب والبيانات</a></div>';
  }
  /* شرح قبل الإذن. what: 'loc' أو 'cam'. who: 'self' (الموظف نفسه) أو 'proxy' (مسؤول بيبصم لموظف). بيرجع true لو وافق */
  function disc(what, who){
    var key = 'esh_disc_' + what + (who === 'proxy' ? '_px' : '');
    if (ls(key) === '1') return Promise.resolve(true);
    var loc = what === 'loc', px = who === 'proxy';
    var msg = loc
      ? (px ? 'علشان تسجّل بصمة لموظف، إشراقة هتاخد المكان الدقيق لموبايلك إنت (GPS) لحظة ما تدوس البصمة بس.' : 'علشان تسجّل حضورك أو انصرافك، إشراقة هتاخد المكان الدقيق لموبايلك (GPS) لحظة ما تدوس البصمة أو تطلب تصريح بس.') +
        '\n\n• المكان بيتبعت لشركتك وبيتحفظ في سجل الحضور بتاعها، علشان تتأكد إن البصمة من موقع الشغل وتحسب البدلات.' +
        '\n• مش بنتابع مكانك في الخلفية ولا والتطبيق مقفول، ومش بنبيعه ولا بنديه لأي حد تاني.' +
        '\n• الشركة بس هي اللي بتشوفه، ومدة الاحتفاظ بيه حسب سياسة الخصوصية.' +
        '\n\nلما الموبايل يسألك عن إذن المكان دوس «سماح» (Allow). لو اخترت «مش دلوقتي» مش هتقدر تبصم بالمكان.'
      : (px ? 'شركتك طالبة صورة للموظف ده مع البصمة. الكاميرا هتفتح علشان تصوّر وشّه لحظة البصمة بس.' : 'شركتك طالبة صورة لوشّك مع البصمة. الكاميرا الأمامية هتفتح لحظة ما تدوس البصمة بس.') +
        '\n\n• الصورة بتتصغّر وبتتبعت لشركتك وبتتحفظ في فولدرها، علشان تتأكد إن صاحب البصمة هو الموظف نفسه.' +
        '\n• بتتمسح لوحدها بعد المدة اللي الشركة محدداها (الافتراضي 30 يوم).' +
        '\n• مش بنستخدمها في أي حاجة تانية ولا بنديها لحد.' +
        '\n\nلما الموبايل يسألك عن إذن الكاميرا دوس «سماح» (Allow). لو اخترت «مش دلوقتي» البصمة مش هتتسجل.';
    var f = window.UI && UI.ask;
    if (!f) return Promise.resolve(confirm(msg)).then(function(y){ if (y) ls(key, '1'); return !!y; });
    return Promise.resolve(f({ title: loc ? '📍 إشراقة هتستخدم مكانك' : '📸 إشراقة هتستخدم الكاميرا', msg: msg, noInput: true,
      ok: 'موافق، كمّل', cancel: 'مش دلوقتي', link: { href: '/privacy/', text: 'اقرا سياسة الخصوصية كاملة' } }))
      .then(function(v){ var y = v != null && v !== false; if (y) ls(key, '1'); return y; });
  }
  function ok(what, who){ return ls('esh_disc_' + what + (who === 'proxy' ? '_px' : '')) === '1'; }
  self.ESHP = { on: on, recent: recent, remember: remember, legal: legal, disc: disc, ok: ok };
})();
