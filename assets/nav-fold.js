/* Phones: fold the header's link row away after the first screen of
   scrolling, and bring it back near the top (2026-11-28). The homepage does
   the same in its own script. On phones the header wraps to two rows
   (~110px, fixed), which took a seventh of every screen. The header is
   position:fixed, so nothing below it jumps when the row folds. */
(function () {
  var nav = document.querySelector('nav');
  if (!nav || !nav.querySelector('.nav-links')) return;
  var css = document.createElement('style');
  css.textContent = '@media (max-width: 760px){nav.nav-folded .nav-links{display:none!important}}';
  document.head.appendChild(css);
  var mq = window.matchMedia('(max-width: 760px)'), folded = false;
  function update() {
    var want = mq.matches && window.scrollY > window.innerHeight * 0.6;
    if (want !== folded) { folded = want; nav.classList.toggle('nav-folded', folded); }
  }
  window.addEventListener('scroll', function () { window.requestAnimationFrame(update); }, { passive: true });
  if (mq.addEventListener) mq.addEventListener('change', update); else mq.addListener(update);
  update();
})();
