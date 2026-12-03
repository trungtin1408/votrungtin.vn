/* votrungtin.vn — trang trong: menu, đầu trang gọn, tiêu đề trồi theo dòng (một lần), form đăng ký */
(function () {
  var html = document.documentElement; html.classList.add('js');
  function san() { html.classList.add('san'); }
  setTimeout(san, 2000);
  var dt = document.getElementById('dt'), mq = window.matchMedia('(min-width:901px)');
  function dat() { dt.open = mq.matches; }
  dat(); mq.addEventListener('change', dat);
  var dau = document.getElementById('dau');
  window.addEventListener('scroll', function () { dau.classList.toggle('gon', window.scrollY > 40); }, { passive: true });

  var f = document.getElementById('form-dk'), bao = document.getElementById('bao');
  if (f) f.addEventListener('submit', function (e) {
    e.preventDefault();
    var em = f.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { bao.textContent = 'Bạn kiểm tra lại địa chỉ email giúp tôi.'; f.email.focus(); return; }
    if (!f.dongy.checked) { bao.textContent = 'Bạn cần đánh dấu đồng ý trước khi đăng ký.'; return; }
    bao.textContent = 'Bản thiết kế: form chưa nối với hệ thống gửi thư, email của bạn chưa được lưu.';
  });

  var h1 = document.querySelector('.tt-dau h1, .bv h1');
  if (!window.gsap || !window.SplitText || !h1 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { san(); return; }
  gsap.registerPlugin(SplitText);
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
    var l = SplitText.create(h1, { type: 'lines', mask: 'lines' }).lines;
    gsap.timeline({ defaults: { ease: 'power3.out' }, onStart: san })
      .from(l, { yPercent: 108, duration: 0.9, stagger: 0.12 }, 0.05)
      .from('.tt-dau .nhan, .tt-dau .tt-dan, .bv header .nhan, .bv .phu-de, .bv .tac-gia', { autoAlpha: 0, y: 10, duration: 0.6, stagger: 0.1 }, 0.45)
      .from('.tt-dau .wrap, .bv header', { '--ke': 0, duration: 0.9, ease: 'power2.inOut' }, 0.3);
  });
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
