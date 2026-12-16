/* votrungtin.vn — nút «Nghe nhạc» ở góc trang (15/12/2026). Mặc định tắt, khách bấm mới phát; nhớ lựa chọn, bài và đoạn đang nghe khi chuyển trang.
   Tệp này do build_pages.py dựng từ nguon_bai/nghe-nhac_mau.js và nguon_bai/nhac.json: sửa ở nguồn, đừng sửa ở site/. */
(function () {
  var DS = [{"slug": "den-con-sang-luc-nua-dem", "ten": "Đèn còn sáng lúc nửa đêm"}, {"slug": "sang-thu-hai", "ten": "Sáng thứ Hai"}, {"slug": "nguoi-o-lai-tu-hoi-con-nho", "ten": "Người ở lại từ hồi còn nhỏ"}, {"slug": "trao-mot-chiec-chia-khoa", "ten": "Trao một chiếc chìa khoá"}, {"slug": "hen-ngay-em-bao", "ten": "Hẹn ngày em báo"}, {"slug": "loi-xin-loi-sau-cuoc-hop", "ten": "Lời xin lỗi sau cuộc họp"}, {"slug": "hai-ca-mot-quay", "ten": "Hai ca, một quầy"}, {"slug": "ngay-dau-cua-nguoi-moi", "ten": "Ngày đầu của người mới"}], K = 'nghe-nhac', goc = new URL('../../', document.currentScript.src);
  var st = { bat: false, i: 0, t: 0 };
  try { var o = JSON.parse(localStorage.getItem(K)); if (o && typeof o.i === 'number') st = o; } catch (e) {}
  if (!(st.i >= 0 && st.i < DS.length)) st.i = 0;
  function luu() { try { localStorage.setItem(K, JSON.stringify(st)); } catch (e) {} }
  var a = null, b = document.createElement('div');
  b.className = 'nn'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Nghe nhạc');
  b.innerHTML = '<button type="button" class="nn-nut" aria-pressed="false"><span class="nn-ic" aria-hidden="true"><i></i><i></i><i></i></span><span class="nn-chu">Nghe nhạc</span></button>' +
    '<a class="nn-ten" hidden></a><button type="button" class="nn-sau" aria-label="Bài tiếp theo" hidden><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l7 5-7 5zM11 3h2v10h-2z" fill="currentColor"/></svg></button>';
  document.body.appendChild(b);
  var nut = b.querySelector('.nn-nut'), chu = b.querySelector('.nn-chu'), ten = b.querySelector('.nn-ten'), sau = b.querySelector('.nn-sau');
  function ve(dangPhat) {
    var s = DS[st.i];
    b.classList.toggle('nn-phat', dangPhat); b.classList.toggle('nn-bat', st.bat);
    nut.setAttribute('aria-pressed', dangPhat ? 'true' : 'false');
    nut.setAttribute('aria-label', dangPhat ? 'Tạm dừng nhạc' : (st.bat ? 'Nghe tiếp ' + s.ten : 'Nghe nhạc'));
    chu.textContent = dangPhat ? 'Tạm dừng' : (st.bat ? 'Nghe tiếp' : 'Nghe nhạc');
    ten.hidden = sau.hidden = !st.bat; ten.textContent = s.ten; ten.href = new URL('nhac/' + s.slug + '.html', goc).href; ten.title = 'Lời bài hát: ' + s.ten;
  }
  function tao() {
    if (a) return a;
    a = new Audio(); a.preload = 'none';
    a.addEventListener('play', function () { ve(true); });
    a.addEventListener('pause', function () { ve(false); });
    a.addEventListener('ended', function () { chon((st.i + 1) % DS.length, 0); });
    a.addEventListener('timeupdate', function () { if (a.src.indexOf('/' + DS[st.i].slug + '.mp3') < 0) return; var t = Math.floor(a.currentTime); if (t !== st.t && t % 3 === 0) { st.t = t; luu(); } });
    return a;
  }
  function nap(t) { tao(); var u = new URL('nhac/' + DS[st.i].slug + '.mp3', goc).href; if (a.src !== u) a.src = u; if (t) { var d = function () { a.currentTime = t; a.removeEventListener('loadedmetadata', d); }; a.addEventListener('loadedmetadata', d); } }
  function phat() { var p = a.play(); if (p && p.catch) p.catch(function () { ve(false); }); }
  function chon(i, t) { st.i = i; st.t = t || 0; st.bat = true; luu(); nap(st.t); a.currentTime = 0; phat(); ve(true); }
  nut.addEventListener('click', function () {
    if (a && !a.paused) { a.pause(); st.bat = false; st.t = Math.floor(a.currentTime); luu(); ve(false); return; }
    st.bat = true; luu(); nap(st.t); phat();
  });
  sau.addEventListener('click', function () { chon((st.i + 1) % DS.length, 0); });
  /* Không chồng tiếng: video hay trình phát khác trên trang chạy thì nhạc góc dừng, và ngược lại. */
  document.addEventListener('play', function (e) { if (a && e.target !== a && !a.paused) { a.pause(); st.bat = false; luu(); } }, true);
  document.addEventListener('click', function (e) {
    var n = e.target.closest && e.target.closest('[data-nghe]');
    if (n) { e.preventDefault(); chon(+n.getAttribute('data-nghe'), 0); return; }
    if (a && !a.paused && e.target.closest && e.target.closest('.yt-nut')) { a.pause(); st.bat = false; luu(); }
  });
  addEventListener('pagehide', function () { if (a) { st.t = Math.floor(a.currentTime); luu(); } });
  function gon() { b.classList.toggle('gon', scrollY > 240); } addEventListener('scroll', gon, { passive: true }); gon();
  ve(false);
  if (st.bat) { nap(st.t); phat(); }
  window.ngheNhac = function (i) { chon(i, 0); };
})();
