(function () {
  var hero = document.getElementById('hero');
  if (!D.still) {
    // The lamp: pointer position moves the warm light, the glow and the portrait by different amounts.
    var tx = .62, ty = .2, x = .62, y = .2, moved = false, pic = document.querySelector('.me-pic');
    hero.addEventListener('pointermove', function (e) { moved = true; tx = e.clientX / innerWidth; ty = e.clientY / innerHeight; }, { passive: true });
    D.loop(hero, function (t) {
      if (!moved) { tx = .66 + Math.sin(t / 2600) * .16; ty = .3 + Math.cos(t / 3300) * .12; }
      x += (tx - x) * .07; y += (ty - y) * .07; var s = hero.style;
      if (pic) { var w = innerWidth, r = pic.offsetLeft, n = pic.offsetWidth; s.setProperty('--mx', (x * w - r) / n * 100 + '%'); s.setProperty('--my', (y * hero.offsetHeight - pic.offsetTop) / n * 100 + '%'); }
      s.setProperty('--gx', (x - .6) * 90 + 'px'); s.setProperty('--gy', (y - .3) * 60 + 'px'); s.setProperty('--px', (x - .6) * -22 + 'px');
      s.setProperty('--s', D.clamp(scrollY / innerHeight, 0, 1));
    });
    // Corrections: scroll draws the strike, then uncovers the honest line.
    document.querySelectorAll('[data-fix]').forEach(function (f) {
      f.style.setProperty('--a', 0); f.style.setProperty('--b', 0); f.style.setProperty('--c', 0);
      D.loop(f, function () { var p = D.progress(f), k = function (a, b) { var v = D.clamp((p - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }; f.style.setProperty('--a', k(.08, .34)); f.style.setProperty('--b', k(.36, .66)); f.style.setProperty('--c', k(.62, .8)); });
    });
    if (matchMedia('(hover:hover)').matches) document.querySelectorAll('.card').forEach(function (c) {
      c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); c.style.transform = 'perspective(1100px) rotateY(' + ((e.clientX - r.left) / r.width - .5) * 5 + 'deg) rotateX(' + (.5 - (e.clientY - r.top) / r.height) * 5 + 'deg)'; });
      c.addEventListener('pointerleave', function () { c.style.transform = ''; });
    });
  }
})();
