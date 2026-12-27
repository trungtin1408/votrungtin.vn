/* votrungtin.vn — hiện số lượt xem lấy từ GoatCounter (số trễ khoảng nửa giờ). Không lấy được số thì để ẩn. */
(function () {
  var ma = document.currentScript.dataset.ma, c = document.querySelector('link[rel="canonical"]');
  var duong = c ? new URL(c.href).pathname : location.pathname;
  /* GoatCounter giữ mỗi câu hỏi 4 giờ, nên số 0 đầu ngày kẹt tới trưa. Ngày kết thúc luôn nằm ở
     tương lai (không đổi kết quả) và đổi mỗi nửa giờ, nhờ vậy trang nhận được số mới. */
  var luc = Date.now(), den = new Date(luc + (2 + Math.floor(luc % 864e5 / 18e5)) * 864e5).toISOString().slice(0, 10);
  function lay(p, tu) {
    return fetch('https://' + ma + '.goatcounter.com/counter/' + encodeURIComponent(p) + '.json?start=' + tu + '&end=' + den)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { return d ? +String(d.count).replace(/\D/g, '') : 0; })
      .catch(function () { return 0; });
  }
  function so(n) { return n.toLocaleString('vi-VN'); }

  /* Đầu bài viết: lượt đọc của bài */
  var bai = document.querySelector('.dem-bai');
  if (bai) lay(duong, '2026-12-22').then(function (n) {
    if (n) { bai.querySelector('b').textContent = so(n); bai.hidden = false; }
  });

  /* Chân trang: hôm nay, tuần này (từ thứ Hai), tháng này, năm nay, tổng.
     GoatCounter chia ngày theo giờ quốc tế: ngày mới bắt đầu lúc 7 giờ sáng Việt Nam. */
  var o = document.querySelector('.dem-tong');
  if (!o) return;
  var nay = new Date(), ngay = nay.toISOString().slice(0, 10);
  var hai = new Date(nay - (nay.getUTCDay() + 6) % 7 * 864e5).toISOString().slice(0, 10);
  Promise.all([ngay, hai, ngay.slice(0, 8) + '01', ngay.slice(0, 5) + '01-01', '2026-12-22'].map(function (t) { return lay('TOTAL', t); }))
    .then(function (d) {
      /* Mỗi số được GoatCounter lưu đệm riêng, nên kỳ dài có thể cũ hơn kỳ ngắn: lấy số lớn hơn. */
      d[1] = Math.max(d[1], d[0]); d[2] = Math.max(d[2], d[0]); d[3] = Math.max(d[3], d[2]); d[4] = Math.max.apply(null, d);
      if (!d[4]) return;
      o.textContent = '';
      var o_so = [];
      [['Tổng lượt xem trang', 4], ['Hôm nay', 0], ['Tuần này', 1], ['Tháng này', 2], ['Năm nay', 3]].forEach(function (k) {
        var s = document.createElement('span'), b = document.createElement('b');
        if (k[1] === 4) s.className = 'tong';
        b.textContent = so(d[k[1]]); s.append(b, k[0]); o.append(s); o_so.push([b, d[k[1]]]);
      });
      o.classList.add('ky'); o.hidden = false;
      /* Đếm lên một lần khi cuộn tới; máy bật «giảm chuyển động» thì hiện ngay */
      if (!window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      var mat = new IntersectionObserver(function (e) {
        if (!e[0].isIntersecting) return;
        mat.disconnect();
        var dau;
        requestAnimationFrame(function chay(t) {
          dau = dau || t;
          var x = Math.min(1, (t - dau) / 1400), y = 1 - Math.pow(1 - x, 3);
          o_so.forEach(function (k) { k[0].textContent = so(Math.round(k[1] * y)); });
          if (x < 1) requestAnimationFrame(chay);
        });
      }, { threshold: .4 });
      mat.observe(o);
    });
})();
