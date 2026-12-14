/* votrungtin.vn — giao diện mới v1.0.0: menu, đầu trang gọn khi cuộn, vạch đọc tới đâu, nút lên đầu trang. Video và mục lục do song.js lo. */
(function () {
  document.documentElement.classList.add('js', 'san');
  var dt = document.getElementById('dt'), mq = matchMedia('(min-width:901px)'), dau = document.getElementById('dau'), doc = document.querySelector('.doc');
  function dat() { dt.open = mq.matches; } dat(); mq.addEventListener('change', dat);
  dt.addEventListener('click', function (e) { if (e.target.tagName === 'A' && !mq.matches) dt.open = false; });
  function cuon() {
    dau.classList.toggle('gon', scrollY > 40);
    if (doc) { var a = document.querySelector('.bv'), h = a.offsetTop + a.offsetHeight - innerHeight; doc.style.transform = 'scaleX(' + Math.max(0, Math.min(1, scrollY / h)) + ')'; }
  }
  addEventListener('scroll', cuon, { passive: true }); cuon();
})();
/* v0.9.0: nút lên đầu trang */
(function () {
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'len-dau'; b.setAttribute('aria-label', 'Lên đầu trang'); b.hidden = true;
  b.innerHTML = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 16V4M4.5 9.5L10 4l5.5 5.5"/></svg>';
  document.body.appendChild(b);
  var hien = false;
  function cap() {
    var h = window.scrollY > 600;
    if (h !== hien) { hien = h; b.hidden = false; b.classList.toggle('hien', h); if (!h) setTimeout(function () { if (!hien) b.hidden = true; }, 220); }
  }
  window.addEventListener('scroll', cap, { passive: true });
  b.addEventListener('click', function () {
    var r = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: r ? 'auto' : 'smooth' });
  });
  cap();
})();
