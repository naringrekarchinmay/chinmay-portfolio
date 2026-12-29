// Shared helpers: motion preference, one scroll loop, in-view classes, the episode filter.
window.D = (function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  document.querySelectorAll('[data-filter]').forEach(function (f) {
    var r = f.querySelector('input'), o = f.querySelector('output'), li = f.querySelectorAll('li');
    r.addEventListener('input', function () {
      o.textContent = r.value;
      li.forEach(function (l, i) {
        var later = i >= +r.value; l.classList.toggle('later', later);
        var s = l.querySelector('span'); later ? s.setAttribute('aria-hidden', 'true') : s.removeAttribute('aria-hidden');
      });
      f.dispatchEvent(new CustomEvent('episode', { detail: +r.value, bubbles: true }));
    });
  });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('[data-see]').forEach(function (e) { io.observe(e); });
  // Runs fn every frame only while el is on screen and the tab is visible.
  function loop(el, fn) {
    var on = false, id = 0, last = 0;
    function tick(t) { id = 0; var dt = Math.min(50, t - last || 16); last = t; if (fn(t, dt) !== false && on && !document.hidden) id = requestAnimationFrame(tick); }
    function wake() { if (on && !id && !document.hidden) { last = performance.now(); id = requestAnimationFrame(tick); } }
    new IntersectionObserver(function (e) { on = e[e.length - 1].isIntersecting; wake(); }).observe(el);
    document.addEventListener('visibilitychange', wake);
    return wake;
  }
  // 0 to 1 progress of an element taller than the screen.
  function progress(el) { var r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1); }
  function rng(seed) { return function () { seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  return { still: still, clamp: clamp, loop: loop, progress: progress, rng: rng };
})();
