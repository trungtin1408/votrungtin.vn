/* votrungtin.vn — hiện số lượt xem lấy từ GoatCounter (số trễ tối đa 4 giờ). Không lấy được số thì để ẩn. */
(function () {
  var ma = document.currentScript.dataset.ma, c = document.querySelector('link[rel="canonical"]');
  var duong = c ? new URL(c.href).pathname : location.pathname;
  function lay(p, tu) {
    return fetch('https://' + ma + '.goatcounter.com/counter/' + encodeURIComponent(p) + '.json?start=' + tu)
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
      ['Hôm nay', 'Tuần này', 'Tháng này', 'Năm nay', 'Tổng lượt xem'].forEach(function (ten, i) {
        var s = document.createElement('span'), b = document.createElement('b');
        b.textContent = so(d[i]); s.append(b, ten); o.append(s);
      });
      o.classList.add('ky'); o.hidden = false;
    });
})();
