/* votrungtin.vn — chuyển động. Quy tắc: xem 10_Website/DESIGN.md
   Một khoảnh khắc mở trang + một «thước xưởng» chạy theo cuộn. Không có hiệu ứng nào lặp lại. */
(function () {
  var html = document.documentElement;
  html.classList.add('js');
  function san() { html.classList.add('san'); }      // «sẵn»: cho phần đầu trang hiện ra
  setTimeout(san, 2500);                              // chốt an toàn nếu có gì trục trặc

  /* ---------- Menu ---------- */
  var dt = document.getElementById('dt'), mq = window.matchMedia('(min-width:901px)');
  function dat() { dt.open = mq.matches; }
  dat(); mq.addEventListener('change', dat);
  dt.addEventListener('click', function (e) { if (e.target.tagName === 'A' && !mq.matches) dt.open = false; });

  /* ---------- Form đăng ký: CHƯA nối dịch vụ gửi thư ---------- */
  var f = document.getElementById('form-dk'), bao = document.getElementById('bao');
  if (f) f.addEventListener('submit', function (e) {
    e.preventDefault();
    var em = f.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { bao.textContent = 'Bạn kiểm tra lại địa chỉ email giúp tôi.'; f.email.focus(); return; }
    if (!f.dongy.checked) { bao.textContent = 'Bạn cần đánh dấu đồng ý trước khi đăng ký.'; return; }
    bao.textContent = 'Bản thiết kế: form chưa nối với hệ thống gửi thư, email của bạn chưa được lưu.';
  });

  /* ---------- Thước xưởng bên lề trái: vạch theo từng mục của trang ---------- */
  var thuoc = document.getElementById('thuoc'), muc = [].slice.call(document.querySelectorAll('[data-muc]')), vach = [];
  function dungThuoc() {
    var cao = document.documentElement.scrollHeight - window.innerHeight;
    thuoc.querySelectorAll('a').forEach(function (a) { a.remove(); });
    vach = muc.map(function (s) {
      var a = document.createElement('a'), p = cao > 0 ? Math.min(1, Math.max(0, (s.offsetTop - 90) / cao)) : 0;
      a.href = '#' + s.id; a.textContent = s.dataset.muc;
      thuoc.appendChild(a); return { a: a, p: p, y: s.offsetTop };
    });
    // vạch đặt theo vị trí thật của mục; hai vạch quá sát thì đẩy vạch sau xuống cho khỏi chồng chữ
    var truoc = -1;
    vach.forEach(function (v) { var q = Math.max(v.p, truoc + 0.034); truoc = q; v.a.style.top = (Math.min(q, 1) * 100).toFixed(2) + '%'; });
  }
  function danhDau() {
    var cao = document.documentElement.scrollHeight - window.innerHeight, p = cao > 0 ? window.scrollY / cao : 0, hien = 0;
    var giua = window.scrollY + window.innerHeight * 0.45;      // mục nào đã lên tới gần giữa màn hình thì là mục đang xem
    vach.forEach(function (v, i) { if (giua >= v.y) hien = i; });
    if (p > 0.995) hien = vach.length - 1;
    vach.forEach(function (v, i) { v.a.classList.toggle('dang', i === hien); v.a.classList.toggle('qua', i < hien); });
    document.getElementById('dau').classList.toggle('gon', window.scrollY > 40);
    if (!window.gsap) document.getElementById('thuoc-day').style.transform = 'scaleY(' + Math.min(1, p) + ')';
  }
  var cho = false;
  window.addEventListener('scroll', function () { if (!cho) { cho = true; requestAnimationFrame(function () { cho = false; danhDau(); }); } }, { passive: true });
  window.addEventListener('resize', function () { dungThuoc(); danhDau(); });
  window.addEventListener('load', function () { dungThuoc(); danhDau(); });
  dungThuoc(); danhDau();

  /* ---------- Chuyển động (GSAP) ---------- */
  if (!window.gsap || !window.ScrollTrigger) { san(); return; }
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);
  var mm = gsap.matchMedia();

  // Máy bật «giảm chuyển động»: hiện ngay, chỉ giữ thước chạy theo cuộn
  mm.add('(prefers-reduced-motion: reduce)', function () { san(); });

  mm.add('(prefers-reduced-motion: no-preference)', function () {
    var E = 'power3.out';

    // Thước đầy dần theo cuộn
    gsap.to('#thuoc-day', { scaleY: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.4 } });

    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
      /* 1. KHOẢNH KHẮC MỞ TRANG — chạy đúng một lần */
      var dong = window.SplitText ? SplitText.create('.hero h1', { type: 'lines', mask: 'lines' }).lines : ['.hero h1'];
      var tl = gsap.timeline({ defaults: { ease: E }, onStart: san });
      tl.from('.dau .logo img', { clipPath: 'inset(0 100% 0 0)', duration: 1.2, ease: 'power2.inOut' }, 0.05)   // chữ ký được «viết» ra
        .from('.khung-anh .khuon', { clipPath: 'inset(0 0 100% 0)', duration: 1.25, ease: 'power4.inOut' }, 0.15) // ảnh mở như lật trang sổ
        .from('#anh-hero', { scale: 1.28, duration: 1.9, ease: 'power2.out' }, 0.15)
        .from(dong, { yPercent: 108, duration: 0.95, stagger: 0.13 }, 0.3)                                       // tiêu đề trồi lên từng dòng
        .from('.hero .nhan', { autoAlpha: 0, duration: 0.6 }, 0.3)
        .from('.hero .phu-de', { autoAlpha: 0, x: -18, duration: 0.8 }, 0.85)
        .from('.hero .dan, .hero .hang-nut', { autoAlpha: 0, y: 14, duration: 0.7, stagger: 0.12 }, 1.0)
        .from('.hero .ky-ke', { scaleX: 0, transformOrigin: '0 50%', duration: 0.7 }, 1.3)
        .from('.hero .ky span', { autoAlpha: 0, duration: 0.6 }, 1.4)
        .from('.khung-anh .vien', { autoAlpha: 0, scale: 0.94, duration: 0.9 }, 1.15)                             // khung vàng đồng nở ra quanh ảnh
        .from('.khung-anh .nhan-ai', { autoAlpha: 0, duration: 0.4 }, 1.6);

      /* 2. Tiêu đề từng mục trồi lên từ dưới đường kẻ — một lần */
      if (window.SplitText) {
        gsap.utils.toArray('main section:not(.hero) h2').forEach(function (h) {
          var l = SplitText.create(h, { type: 'lines', mask: 'lines' }).lines;
          gsap.from(l, { yPercent: 108, duration: 0.9, stagger: 0.1, ease: E, scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
        });
      }
      ScrollTrigger.refresh();
    });

    /* 3. Ảnh trôi chậm hơn trang (chiều sâu) */
    gsap.to('#anh-hero', { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.fromTo('#anh-xuong', { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '.gt', start: 'top bottom', end: 'bottom top', scrub: true } });

    /* 4. Ba con số đếm lên khi tới nơi — một lần */
    gsap.utils.toArray('[data-dem]').forEach(function (el) {
      var o = { v: +(el.dataset.tu || 0) }, dich = +el.dataset.dem;
      gsap.to(o, { v: dich, duration: 1.4, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        onStart: function () { el.textContent = Math.round(o.v); }, onUpdate: function () { el.textContent = Math.round(o.v); } });
    });

    /* 5. Khối đăng ký mở ra từ trái như kéo ngăn kéo — một lần */
    if (document.querySelector('.dang-ky')) gsap.from('.dang-ky', { clipPath: 'inset(0 100% 0 0)', duration: 1.1, ease: 'power3.inOut', scrollTrigger: { trigger: '.dang-ky', start: 'top 85%', once: true } });
    if (document.querySelector('.dang-ky')) gsap.from('.dang-ky > *', { autoAlpha: 0, y: 12, duration: 0.7, stagger: 0.15, delay: 0.55, ease: E, scrollTrigger: { trigger: '.dang-ky', start: 'top 85%', once: true } });

    /* 7. Lộ trình: trục vàng đồng chạy xuống theo cuộn, 12 bước hiện lần lượt theo đúng thứ tự */
    gsap.from('#lt-day', { scaleY: 0, ease: 'none', scrollTrigger: { trigger: '.lt-ds', start: 'top 75%', end: 'bottom 55%', scrub: 0.5 } });
    gsap.utils.toArray('.chang').forEach(function (ch) {
      gsap.from(ch.querySelectorAll('.buoc-ds li'), { autoAlpha: 0, x: -14, duration: 0.5, stagger: 0.09, ease: E, scrollTrigger: { trigger: ch, start: 'top 78%', once: true } });
    });

    /* 6. Đường kẻ trên ba mảng nội dung vẽ dần */
    gsap.from('.tru .ke', { scaleX: 0, transformOrigin: '0 50%', duration: 1, stagger: 0.15, ease: 'power2.inOut', scrollTrigger: { trigger: '.tru', start: 'top 85%', once: true } });
  });
})();
