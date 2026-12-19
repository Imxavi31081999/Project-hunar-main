/* Craft touches: a stitched divider that "sews" itself in when it scrolls into view. */
(function () {
  var ids = ['about', 'latest', 'faq'];
  var lines = [];
  ids.forEach(function (id) {
    var sec = document.getElementById(id);
    if (!sec || !sec.parentNode) return;
    var wrap = document.createElement('div');
    wrap.className = 'stitch-wrap'; wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = '<div class="stitch-line"><i></i></div>';
    sec.parentNode.insertBefore(wrap, sec);
    lines.push(wrap.firstChild);
  });
  if (!('IntersectionObserver' in window)) { lines.forEach(function (l) { l.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.6 });
  lines.forEach(function (l) { io.observe(l); });
})();

/* ---- Scroll reveals: headings rise word by word, copy and buttons fade up ---- */
(function () {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var skip = '#hero, #processStage, .hero, .lightbox, .enq-card, nav, footer';
  function skipped(el) { return el.closest(skip); }
  var targets = [];

  document.querySelectorAll('h2.headline').forEach(function (h) {
    if (skipped(h) || h.hasAttribute('data-split-words') || h.closest('.reveal')) return;
    var plain = [].every.call(h.childNodes, function (n) { return n.nodeType === 3; });
    if (!plain) { h.classList.add('rv'); targets.push(h); return; }
    var words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', words.join(' '));
    h.innerHTML = words.map(function (w, i) { return '<span class="w" aria-hidden="true" style="--i:' + Math.min(i, 24) + '">' + w.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>'; }).join(' ');
    h.classList.add('rv-words');
    targets.push(h);
  });
  document.querySelectorAll('.eyebrow, p.lede, p.body-text, .cta-row, .stat-strip li').forEach(function (el, i) {
    if (skipped(el) || el.closest('.reveal') || el.classList.contains('reveal')) return;
    el.classList.add('rv'); targets.push(el);
  });

  document.documentElement.classList.add('js-rv');
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
  targets.forEach(function (t) { io.observe(t); });
  // safety net: anything at or above the viewport is shown (handles menu jumps and fast scrolling)
  var tick = false;
  function sweep() {
    tick = false;
    targets.forEach(function (t) {
      if (t.classList.contains('in')) return;
      if (t.getBoundingClientRect().top < window.innerHeight * 0.95) { t.classList.add('in'); io.unobserve(t); }
    });
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(sweep); } }, { passive: true });
  setTimeout(sweep, 1500);
})();

/* ---- Videos: play only while visible; if autoplay is blocked, show controls ---- */
(function () {
  var vids = [].slice.call(document.querySelectorAll('video[autoplay]'));
  if (!vids.length) return;
  vids.forEach(function (v) {
    v.muted = true; v.setAttribute('playsinline', '');
    var p = v.play(); if (p && p.catch) p.catch(function (err) { if (err.name === 'NotAllowedError') v.setAttribute('controls', ''); });
  });
  if (!('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function (err) { if (err.name === 'NotAllowedError') v.setAttribute('controls', ''); }); }
      else if (!v.hasAttribute('data-keep')) v.pause();
    });
  }, { threshold: 0.25 });
  vids.forEach(function (v) { io.observe(v); });
})();
