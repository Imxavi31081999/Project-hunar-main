/* Product page: nav + photo gallery (thumbnails, arrows, swipe). */
(function () {
  const siteNav = document.getElementById('siteNav');
  const navPill = document.getElementById('navPill');
  const navToggle = document.getElementById('navToggle');
  if (siteNav) {
    const onScroll = () => siteNav.classList.toggle('scrolled', window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
  if (navToggle) navToggle.addEventListener('click', () => {
    const open = navPill.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open);
  });

  const main = document.getElementById('pdpMain');
  const thumbs = [...document.querySelectorAll('.pdp-thumb')];
  if (!main || thumbs.length < 2) return;
  let cur = 0;
  function show(i) {
    cur = (i + thumbs.length) % thumbs.length;
    const t = thumbs[cur];
    main.src = t.dataset.full;
    main.alt = t.dataset.alt;
    thumbs.forEach((b, k) => b.classList.toggle('active', k === cur));
  }
  thumbs.forEach((b, k) => b.addEventListener('click', () => show(k)));
  const wrap = main.parentElement;
  [['prev', -1, '‹'], ['next', 1, '›']].forEach(([cls, d, ch]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pdp-arrow ' + cls; b.textContent = ch;
    b.setAttribute('aria-label', cls === 'next' ? 'Next photo' : 'Previous photo');
    b.addEventListener('click', () => show(cur + d));
    wrap.appendChild(b);
  });
  let x0 = null;
  wrap.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  wrap.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
    x0 = null;
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') show(cur + 1);
    else if (e.key === 'ArrowLeft') show(cur - 1);
  });
})();
