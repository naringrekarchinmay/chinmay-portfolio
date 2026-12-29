(function () {
  // Everything marked .ev can be picked up, thrown, and settles back with a little spring in its tilt.
  var top = 10, all = [].slice.call(document.querySelectorAll('.ev')), R = D.rng(5), live = new Set(), id = 0;
  function put(s) { s.el.style.transform = 'translate3d(' + s.x + 'px,' + s.y + 'px,0) rotate(' + s.r + 'deg) scale(' + s.k + ')'; }
  // A thrown piece stops at the edge of its page or folder, so it can always be picked up again.
  function limit(s) { var a = s.el.closest('.hero,.in,.phero').getBoundingClientRect(), b = s.el.getBoundingClientRect(), k = 50; s.box = [s.x + a.left + k - b.right, s.x + a.right - k - b.left, s.y + a.top + k - b.bottom, s.y + a.bottom - k - b.top]; }
  function run() { if (!id) id = requestAnimationFrame(tick); }
  function tick() {
    id = 0; live.forEach(function (s) {
      if (s.fall) { s.vy += 1.5; s.y += s.vy; s.r += s.vr; if (s.y >= 0) { s.y = 0; s.vy *= -.34; s.vr *= -.5; s.r += (s.home - s.r) * .5; if (Math.abs(s.vy) < 2) { s.fall = false; s.vy = 0; } } }
      else if (!s.held) { s.x += s.vx; s.y += s.vy; if (s.box) { s.x = D.clamp(s.x, s.box[0], s.box[1]); s.y = D.clamp(s.y, s.box[2], s.box[3]); } s.vx *= .9; s.vy *= .9; }
      var want = s.held ? s.home + D.clamp(s.vx * .7, -14, 14) : s.home; if (!s.fall) { s.vr += (want - s.r) * .12; s.vr *= .74; s.r += s.vr; } s.k += ((s.held ? 1.06 : 1) - s.k) * .25; put(s);
      if (!s.held && !s.fall && Math.abs(s.vx) + Math.abs(s.vy) + Math.abs(s.vr) + Math.abs(s.k - 1) < .03) live.delete(s);
    }); if (live.size) run();
  }
  all.forEach(function (el, i) {
    var r = parseFloat(getComputedStyle(el).getPropertyValue('--r')) || (el.classList.contains('cut') ? [-5, 4, -2, 6, -4, 3, -6][i % 7] : el.classList.contains('sticker') ? 3 : -4), s = { el: el, x: 0, y: 0, r: r, home: r, vx: 0, vy: 0, vr: 0, k: 1, held: false }; put(s); el._s = s;
    var lx, ly;
    el.addEventListener('pointerdown', function (e) { if (e.button) return; el.setPointerCapture(e.pointerId); s.held = true; s.fall = false; lx = e.clientX; ly = e.clientY; s.vx = s.vy = 0; el.classList.add('held'); el.style.zIndex = ++top; live.add(s); run(); });
    el.addEventListener('pointermove', function (e) { if (!s.held) return; var dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; s.x += dx; s.y += dy; s.vx = s.vx * .5 + dx * .5; s.vy = s.vy * .5 + dy * .5; live.add(s); run(); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { el.addEventListener(n, function () { if (!s.held) return; s.held = false; s.vx = D.clamp(s.vx, -26, 26); s.vy = D.clamp(s.vy, -26, 26); limit(s); el.classList.remove('held'); if (D.still) s.vx = s.vy = 0; live.add(s); run(); }); });
  });
  if (!D.still) {
    // Opening: the letters are dropped onto the desk one by one.
    all.filter(function (e) { return e.closest('.hero') && !e.classList.contains('tip'); }).forEach(function (el, i) { var s = el._s; s.y = -innerHeight * 1.1; s.r = s.home + (R() - .5) * 60; put(s); setTimeout(function () { if (s.held) return; s.fall = true; s.vy = 8; s.vr = (R() - .5) * 3; live.add(s); run(); }, 150 + i * 95); });
    // Evidence lands on each folder the first time it opens.
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.querySelectorAll('.ev').forEach(function (el, i) { var s = el._s; if (s.held) return; s.x = 220 + i * 60; s.y = -160; s.r = s.home + 22; put(s); setTimeout(function () { s.vx = -s.x * .1; s.vy = 16; live.add(s); run(); }, i * 110); }); }); }, { threshold: .3 });
    document.querySelectorAll('.desk').forEach(function (d) { io.observe(d); });
  }
  // Folders buried under the next one are not drawn at all. Only their tabs stay.
  var fs = [].slice.call(document.querySelectorAll('.folder')), was = -1;
  function bury() { var on = -1; if (innerWidth > 860) for (var i = 0; i < fs.length - 1; i++) if (fs[i + 1].getBoundingClientRect().top <= parseFloat(fs[i + 1].dataset.top) + 2) on = i; if (on === was) return; was = on; fs.forEach(function (f, i) { f.classList.toggle('under', i <= on); }); }
  if (fs.length) { var tops = function () { fs.forEach(function (f) { f.dataset.top = parseFloat(getComputedStyle(f).top) || 0; }); bury(); }; tops(); addEventListener('resize', tops); addEventListener('scroll', bury, { passive: true }); }
  // Sticky folders overlap, so plain anchors land wrong. Work out the real position.
  function go(h, smooth) { var t = h && document.getElementById(h); if (!t || !t.classList.contains('folder') || innerWidth <= 860) return false; var y = 0, st = t.parentElement; y = st.getBoundingClientRect().top + scrollY; for (var n = st.querySelector('.folder'); n && n !== t; n = n.nextElementSibling) y += n.offsetHeight + parseFloat(getComputedStyle(n).marginTop); y += parseFloat(getComputedStyle(t).marginTop) - parseFloat(getComputedStyle(t).top); scrollTo({ top: y, behavior: smooth && !D.still ? 'smooth' : 'auto' }); return true; }
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#f-"]'); if (a && go(a.getAttribute('href').slice(1), true)) { e.preventDefault(); history.replaceState(null, '', a.getAttribute('href')); } });
  addEventListener('load', function () { go(location.hash.slice(1)); });
})();
