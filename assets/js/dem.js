/* votrungtin.vn — hiện số lượt xem lấy từ GoatCounter. Không lấy được số thì để ẩn. */
(function () {
  var ma = document.currentScript.dataset.ma, c = document.querySelector('link[rel="canonical"]');
  var duong = c ? new URL(c.href).pathname : location.pathname;
  [].forEach.call(document.querySelectorAll('.dem-tong,.dem-bai'), function (o) {
    var p = o.dataset.dem || duong;
    fetch('https://' + ma + '.goatcounter.com/counter/' + encodeURIComponent(p) + '.json?start=2026-12-22')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        var n = d ? +String(d.count).replace(/\D/g, '') : 0;
        if (!n) return;
        o.querySelector('b').textContent = n.toLocaleString('vi-VN');
        o.hidden = false;
      }).catch(function () {});
  });
})();
