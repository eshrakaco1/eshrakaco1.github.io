/* 26/12: زرار «مشاركة» للصفحات العامة — بيفتح مشاركة الموبايل، أو بينسخ اللينك */
(function () {
  var b = document.createElement('button');
  b.type = 'button'; b.textContent = '🔗 شارك الصفحة';
  b.style.cssText = 'position:fixed;bottom:16px;left:16px;z-index:50;border:0;border-radius:999px;padding:10px 16px;min-height:40px;font:inherit;font-size:15px;font-weight:700;background:#13294b;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer;transition:transform .08s';
  b.onpointerdown = function () { b.style.transform = 'scale(.94)'; };
  b.onpointerup = b.onpointerleave = function () { b.style.transform = ''; };
  b.onclick = function () {
    var d = { title: document.title, text: 'نظام إشراقة لتتبع الحضور والانصراف والمرتبات', url: location.href.split('#')[0] };
    if (navigator.share) { navigator.share(d).catch(function () {}); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(d.url) : Promise.reject()).then(function () { b.textContent = '✔ اللينك اتنسخ'; },
      function () { prompt('انسخ اللينك:', d.url); }).then(function () { setTimeout(function () { b.textContent = '🔗 شارك الصفحة'; }, 2000); });
  };
  if (document.querySelector('.waf')) { b.style.left = 'auto'; b.style.right = '16px'; }   // صفحة البيع فيها زرار واتساب عايم شمال
  document.body.appendChild(b);
})();
