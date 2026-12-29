(function () {
  var g = document.getElementById('gallery'), track = document.getElementById('track'), flat = matchMedia('(max-width:860px),(prefers-reduced-motion:reduce)');
  if (g) {
    var x = 0, max = 0, bar = document.querySelector('.rail i');
    function size() { if (flat.matches) return; max = track.scrollWidth - innerWidth; g.style.height = max + innerHeight + 'px'; wake && wake(); }
    // Links jump sideways: turn a section's left edge into a scroll position.
    function jump(id) { var t = document.getElementById(id); if (!t || flat.matches) return false; scrollTo({ top: Math.min(max, t.offsetLeft) + g.offsetTop, behavior: D.still ? 'auto' : 'smooth' }); return true; }
    document.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#"]'); if (a && jump(a.getAttribute('href').slice(1))) { e.preventDefault(); history.replaceState(null, '', a.getAttribute('href')); } });
    // Tabbing to a link off screen brings its print into view.
    track.addEventListener('focusin', function (e) { if (flat.matches || !e.target.matches(':focus-visible')) return; document.querySelector('.view').scrollLeft = 0; var r = e.target.getBoundingClientRect(); if (r.left < 40 || r.right > innerWidth - 40) scrollTo({ top: scrollY + r.left - innerWidth / 2, behavior: 'auto' }); });
    var wake = D.loop(g, function (t, dt) { if (flat.matches) return; var y = D.clamp(scrollY - g.offsetTop, 0, max); x += (y - x) * (1 - Math.exp(-dt / 90)); if (Math.abs(y - x) < .3) x = y; track.style.transform = 'translate3d(' + -x + 'px,0,0)'; bar.style.transform = 'scaleX(' + (max ? x / max : 0) + ')'; });
    size(); addEventListener('resize', size); addEventListener('load', function () { size(); if (location.hash) jump(location.hash.slice(1)); });
  }
  var img = new Image(), need = document.querySelector('[data-art=portrait]');
  function ready() {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); setup(e.target); } }); }, { rootMargin: '0px 35% 0px 35%' });
    document.querySelectorAll('.print').forEach(function (c) { io.observe(c); });
  }
  function setup(c) {
    var pl = ART.plates(c.dataset.art, img.naturalWidth ? img : null), k = 0, to = 0, id = 0, t0 = 0;
    if (D.still) { ART.pull(c, pl, 0, 2); return; } ART.pull(c, pl, 0, 0);
    function ease(v) { return v < .5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2; }
    function frame(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 1500), q = p < .5 ? ease(p * 2) : 1 + ease(p * 2 - 1); k += (to - k) * .16; ART.pull(c, pl, k, q); id = p < 1 || Math.abs(to - k) > .004 ? requestAnimationFrame(frame) : 0; }
    new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); id = requestAnimationFrame(frame); } }, { threshold: .15 }).observe(c);
    c.addEventListener('pointerenter', function () { to = 1; if (!id) id = requestAnimationFrame(frame); }); c.addEventListener('pointerleave', function () { to = 0; if (!id) id = requestAnimationFrame(frame); });
  }
  var fonts = document.fonts ? document.fonts.load('100px "Dela Gothic One"', 'Spoiler') : Promise.resolve();
  var pic = need ? new Promise(function (r) { img.onload = img.onerror = r; img.src = window.PRINTFACE; }) : Promise.resolve();
  Promise.all([fonts, pic]).then(ready, ready);

  var pr = document.getElementById('proof'); if (pr) {
    var c = pr.getContext('2d'), n = 3, s = 3, run = 0;
    function draw() { c.globalCompositeOperation = 'source-over'; c.fillStyle = '#fbfcfa'; c.fillRect(0, 0, 1200, 1200); c.globalCompositeOperation = 'multiply'; for (var i = 0; i < 8; i++) for (var j = 0; j < 8; j++) { var X = 110 + j * 140, Y = 110 + i * 140, v = Math.sin(i * 1.3 + j * .8) * .5 + .5; c.fillStyle = '#ff5fa8'; var on = D.clamp(s - i, 0, 1); c.beginPath(); c.arc(X, Y, 28 + v * 40, 0, 7); c.fill(); if (on < 1) { c.globalCompositeOperation = 'source-over'; c.fillStyle = '#1f3fbf'; var w = 142 * (1 - on); c.fillRect(X + 71 - w, Y - 71, w, 142); c.globalCompositeOperation = 'multiply'; } else { c.fillStyle = '#1f3fbf'; c.beginPath(); c.arc(X + 8, Y - 6, 12 + (1 - v) * 34, 0, 7); c.fill(); } } }
    function step() { s += (n - s) * .16; if (Math.abs(n - s) < .01) s = n; draw(); run = s === n ? 0 : requestAnimationFrame(step); }
    document.addEventListener('episode', function (e) { n = e.detail; if (D.still) s = n; if (!run) run = requestAnimationFrame(step); }); draw();
  }
})();
