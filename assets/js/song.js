/* votrungtin.vn — lớp «sống»: hiệu ứng theo con trỏ và dải 12 bước chạy. Quy tắc: 10_Website/DESIGN.md
   Tất cả tắt khi máy bật «giảm chuyển động»; hiệu ứng theo con trỏ chỉ chạy trên máy có chuột. */
(function () {
  /* 0. Sao chép đoạn dài thì tự kèm dòng nguồn (không chặn người đọc bôi chọn hay trích dẫn) */
  document.addEventListener('copy', function (e) {
    var c = String(window.getSelection ? window.getSelection() : '');
    if (c.length < 200 || !e.clipboardData) return;
    e.clipboardData.setData('text/plain', c + '\n\nNguồn: Võ Trung Tín — https://votrungtin.vn' + location.pathname.replace(/^.*\/site\//, '/'));
    e.preventDefault();
  });

  /* 0a. Video YouTube: chỉ tải khung phát khi người đọc bấm */
  [].forEach.call(document.querySelectorAll('.yt[data-yt]'), function (f) {
    f.querySelector('.yt-nut').addEventListener('click', function () {
      var i = document.createElement('iframe');
      i.src = 'https://www.youtube-nocookie.com/embed/' + f.dataset.yt + '?autoplay=1&rel=0';
      i.title = this.getAttribute('aria-label'); i.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; i.allowFullscreen = true; i.referrerPolicy = 'strict-origin-when-cross-origin';
      this.replaceWith(i);
    });
  });

  /* 0b. Mục lục bên lề: đánh dấu mục đang đọc */
  var mls = [].slice.call(document.querySelectorAll('.bv .ml a'));
  if (mls.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) mls.forEach(function (l) { l.classList.toggle('dang', l.getAttribute('href') === '#' + en.target.id); }); });
    }, { rootMargin: '-15% 0px -70% 0px' });
    mls.forEach(function (l) { var h = document.getElementById(l.getAttribute('href').slice(1)); if (h) io.observe(h); });
  }

  /* 0c. Điện thoại, máy tính bảng: mục lục thành thanh dính ngay dưới đầu trang, chạm để mở danh sách */
  var dau = document.querySelector('.dau');
  if (dau) {
    var doDau = function () { document.documentElement.style.setProperty('--dau-h', dau.offsetHeight + 'px'); };
    doDau();
    if ('ResizeObserver' in window) new ResizeObserver(doDau).observe(dau); else window.addEventListener('resize', doDau);
  }
  var ml = document.querySelector('.bv > .ml');
  if (ml && mls.length) {
    var mlNut = document.createElement('button');
    mlNut.type = 'button'; mlNut.className = 'ml-nut'; mlNut.setAttribute('aria-expanded', 'false');
    mlNut.innerHTML = '<span class="ml-nut-td">Mục lục</span><span class="ml-nut-muc"></span><span class="ml-nut-so"></span><i aria-hidden="true"></i>';
    ml.insertBefore(mlNut, ml.firstChild);
    ml.classList.add('co-nut');
    var mlMuc = mlNut.querySelector('.ml-nut-muc'), mlSo = mlNut.querySelector('.ml-nut-so');
    var mlCap = function () {
      var i = -1;
      for (var k = 0; k < mls.length; k++) if (mls[k].classList.contains('dang')) i = k;
      mlMuc.textContent = i < 0 ? mls.length + ' phần · chạm để chọn' : mls[i].textContent;
      mlSo.textContent = i < 0 ? '' : (i + 1) + '/' + mls.length;
    };
    var mlDong = function () { ml.classList.remove('mo'); mlNut.setAttribute('aria-expanded', 'false'); };
    mlNut.addEventListener('click', function () { mlNut.setAttribute('aria-expanded', String(ml.classList.toggle('mo'))); });
    mls.forEach(function (l) { l.addEventListener('click', mlDong); });
    document.addEventListener('click', function (e) { if (!ml.contains(e.target)) mlDong(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') mlDong(); });
    if ('MutationObserver' in window) mls.forEach(function (l) { new MutationObserver(mlCap).observe(l, { attributes: true, attributeFilter: ['class'] }); });
    mlCap();
  }

  var giam = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var chuot = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (giam) return;

  /* 1. Dải 12 bước chạy ngang, cuộn nhanh thì chạy nhanh, cuộn ngược thì đổi chiều */
  var day = document.querySelector('.chay-day');
  if (day && window.gsap) {
    day.classList.add('gsap');
    var chay = gsap.to(day, { xPercent: -50, repeat: -1, duration: 46, ease: 'none' }), ve;
    if (window.ScrollTrigger) ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) {
      var v = s.getVelocity(), t = (v < 0 ? -1 : 1) * (1 + Math.min(Math.abs(v) / 350, 5));
      gsap.to(chay, { timeScale: t, duration: 0.2, overwrite: true });
      clearTimeout(ve); ve = setTimeout(function () { gsap.to(chay, { timeScale: t < 0 ? -1 : 1, duration: 0.9, overwrite: true }); }, 140);
    } });
  }

  /* 2. Lưới chấm «bản vẽ xưởng» sau phần mở đầu: gợn sóng chậm, chấm gần con trỏ sáng màu vàng đồng */
  var hero = document.querySelector('.hero'), cv = document.getElementById('luoi');
  if (hero && cv && cv.getContext) {
    var c = cv.getContext('2d'), W = 0, H = 0, dpr = 1, O = 30, px = -999, py = -999, thay = false, t0 = performance.now();
    function co() {
      dpr = Math.min(window.devicePixelRatio || 1, 2); W = hero.clientWidth; H = hero.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function ve2(now) {
      if (!thay) return;
      var t = (now - t0) / 1000; c.clearRect(0, 0, W, H);
      for (var y = O / 2; y < H; y += O) for (var x = O / 2; x < W; x += O) {
        var song = Math.sin((x + y) * 0.012 - t * 0.9) * 0.5 + 0.5;            // sóng chéo trôi chậm
        var dx = x - px, dy = y - py, d = Math.sqrt(dx * dx + dy * dy), g = d < 170 ? 1 - d / 170 : 0;
        var r = 1.1 + song * 0.7 + g * 2.2, ox = 0, oy = 0;
        if (g) { ox = dx / (d || 1) * g * 7; oy = dy / (d || 1) * g * 7; }     // chấm né nhẹ khỏi con trỏ
        c.fillStyle = g > 0.02 ? 'rgba(176,141,87,' + (0.25 + g * 0.75) + ')' : 'rgba(122,92,62,' + (0.16 + song * 0.24) + ')';
        c.beginPath(); c.arc(x + ox, y + oy, r, 0, 6.2832); c.fill();
      }
      requestAnimationFrame(ve2);
    }
    co(); window.addEventListener('resize', co);
    new IntersectionObserver(function (e) { var truoc = thay; thay = e[0].isIntersecting; if (thay && !truoc) requestAnimationFrame(ve2); }).observe(hero);
    if (chuot) {
      hero.addEventListener('pointermove', function (e) { var b = hero.getBoundingClientRect(); px = e.clientX - b.left; py = e.clientY - b.top; });
      hero.addEventListener('pointerleave', function () { px = py = -999; });
    }
  }

  if (!chuot) return;

  /* 3. Ảnh mở đầu nghiêng theo con trỏ, có vệt sáng lướt qua */
  var khung = document.querySelector('.hero .khung-anh');
  if (khung && window.gsap) {
    gsap.set(khung, { transformPerspective: 900 });
    var rx = gsap.quickTo(khung, 'rotationX', { duration: 0.6, ease: 'power3.out' }), ry = gsap.quickTo(khung, 'rotationY', { duration: 0.6, ease: 'power3.out' });
    khung.addEventListener('pointermove', function (e) {
      var b = khung.getBoundingClientRect(), u = (e.clientX - b.left) / b.width - 0.5, v = (e.clientY - b.top) / b.height - 0.5;
      ry(u * 9); rx(-v * 7); khung.style.setProperty('--sx', (u * 160) + '%');
    });
    khung.addEventListener('pointerleave', function () { rx(0); ry(0); khung.style.setProperty('--sx', '-160%'); });
  }

  /* 4. Nút «hút» nhẹ về phía con trỏ */
  if (window.gsap) [].forEach.call(document.querySelectorAll('.hang-nut .nut, .menu .nut'), function (n) {
    var x = gsap.quickTo(n, 'x', { duration: 0.4, ease: 'power3.out' }), y = gsap.quickTo(n, 'y', { duration: 0.4, ease: 'power3.out' });
    n.addEventListener('pointermove', function (e) { var b = n.getBoundingClientRect(); x((e.clientX - b.left - b.width / 2) * 0.22); y((e.clientY - b.top - b.height / 2) * 0.3); });
    n.addEventListener('pointerleave', function () { x(0); y(0); });
  });

  /* 5. Quầng sáng vàng đồng đi theo con trỏ trên các thẻ */
  [].forEach.call(document.querySelectorAll('.tl, .bo, .bai article, .loi'), function (el) {
    el.classList.add('quang');
    el.addEventListener('pointermove', function (e) { var b = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - b.left) + 'px'); el.style.setProperty('--my', (e.clientY - b.top) + 'px'); });
  });
})();
