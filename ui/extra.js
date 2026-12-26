/* 26/12: أدوات مشتركة لكل الصفحات — الوضع الليلي + الجولة التعريفية + بحث من غير همزات */
(function () {
  var K = 'esh_dark';
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  if (get(K) === '1') document.documentElement.classList.add('dark');
  var ESX = window.ESX = {
    dark: function (on) {
      on = on == null ? !document.documentElement.classList.contains('dark') : !!on;
      document.documentElement.classList.toggle('dark', on); set(K, on ? '1' : '0'); return on;
    },
    isDark: function () { return document.documentElement.classList.contains('dark'); },
    /** بحث عربي: من غير همزات/تشكيل، والتاء المربوطة = الهاء، والألف المقصورة = الياء */
    norm: function (s) {
      return String(s == null ? '' : s).toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
        .replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim();
    },
    match: function (hay, q) { q = ESX.norm(q); return !q || ESX.norm(hay).indexOf(q) >= 0; },
    /** steps: [{ el: '#id' أو عنصر, t: 'العنوان', m: 'الشرح' }] — key: لو اتحط، الجولة تظهر مرة واحدة بس */
    tour: function (steps, key, force) {
      if (key && !force && get('esh_tour_' + key)) return;
      steps = (steps || []).filter(function (s) { var e = typeof s.el === 'string' ? document.querySelector(s.el) : s.el; return !s.el || (e && e.offsetParent !== null); });
      if (!steps.length) return;
      var i = 0, bk = document.createElement('div'), hl = document.createElement('div'), tip = document.createElement('div');
      bk.className = 'esx-tour-bk'; hl.className = 'esx-tour-hl'; tip.className = 'esx-tour-tip';
      document.body.appendChild(bk); document.body.appendChild(hl); document.body.appendChild(tip);
      function end() { bk.remove(); hl.remove(); tip.remove(); if (key) set('esh_tour_' + key, '1'); }
      function draw() {
        var s = steps[i], e = s.el ? (typeof s.el === 'string' ? document.querySelector(s.el) : s.el) : null;
        if (e) { e.scrollIntoView({ block: 'center', behavior: 'instant' }); var r = e.getBoundingClientRect();
          hl.style.display = ''; bk.style.display = 'none';
          hl.style.top = (r.top - 6) + 'px'; hl.style.left = (r.left - 6) + 'px'; hl.style.width = (r.width + 12) + 'px'; hl.style.height = (r.height + 12) + 'px';
          var below = r.bottom + 180 < innerHeight; tip.style.top = below ? (r.bottom + 14) + 'px' : ''; tip.style.bottom = below ? '' : (innerHeight - r.top + 14) + 'px';
        } else { hl.style.display = 'none'; bk.style.display = ''; tip.style.top = '30%'; tip.style.bottom = ''; }
        tip.innerHTML = '<b></b><div class="m"></div><div class="r"><button class="n"></button><button class="s">تخطي الجولة</button><span class="c"></span></div>';
        tip.querySelector('b').textContent = s.t || ''; tip.querySelector('.m').textContent = s.m || '';
        tip.querySelector('.n').textContent = i < steps.length - 1 ? 'التالي' : 'خلاص، فهمت';
        tip.querySelector('.c').textContent = (i + 1) + ' من ' + steps.length;
        tip.querySelector('.n').onclick = function () { i++; if (i >= steps.length) end(); else draw(); };
        tip.querySelector('.s').onclick = end;
      }
      draw();
    }
  };
})();
