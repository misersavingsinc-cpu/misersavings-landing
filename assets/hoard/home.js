// Homepage: the picker, the fee slider, the turning coin and the app screens set into the phones.
{
  const $ = (i) => document.getElementById(i),
    all = (s) => [...document.querySelectorAll(s)];
  const QUAD = {
      desk: [0.39484, 0.14082, 0.60516, 0.14082, 0.59951, 0.89838, 0.40049, 0.89838],
      s0: [0.24981, 0.04047, 0.77443, 0.03104, 0.76384, 0.93765, 0.23517, 0.92304],
      s1: [0.22557, 0.03104, 0.75019, 0.04047, 0.76483, 0.92304, 0.23616, 0.93765],
      s2: [0.24981, 0.04047, 0.77443, 0.03104, 0.76384, 0.93765, 0.23517, 0.92304],
      s3: [0.22557, 0.03104, 0.75019, 0.04047, 0.76483, 0.92304, 0.23616, 0.93765],
      s4: [0.24981, 0.04047, 0.77443, 0.03104, 0.76384, 0.93765, 0.23517, 0.92304],
    };
  const COINS = [
    ['Latte', 5, 0],
    ['1am cart', 38, 1],
    ['Lunch out', 12.5, 2],
    ['Round of drinks', 18, 3],
    ['The jacket', 38, 4],
    ['Coffee', 6.5, 5],
  ];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const android = /Android/i.test(navigator.userAgent),
    phone = android || /iPhone|iPad/.test(navigator.userAgent);
  if (android) all('.cta .stores').forEach((s) => s.prepend(s.lastElementChild));
  const storeClick = (l) => {
    try {
      if (typeof gtag === 'function') gtag('event', 'store_click', { event_category: 'download', event_label: l });
    } catch (e) {}
  };
  all('.store').forEach((a) => a.addEventListener('click', () => storeClick(a.dataset.store)));
  if (phone) {
    $('get').href = android
      ? 'https://play.google.com/store/apps/details?id=com.misersavings.app'
      : 'https://apps.apple.com/us/app/id6763827599';
    $('get').rel = 'noopener';
    $('get').addEventListener('click', () => storeClick((android ? 'android' : 'ios') + '_nav'));
  }
  // fit a flat w by h element onto four corners (fractions of W, H)
  function fit(el, w, h, q, W, H) {
    const [x0, y0, x1, y1, x2, y2, x3, y3] = q.map((v, i) => v * (i % 2 ? H : W)),
      dx1 = x1 - x2,
      dx2 = x3 - x2,
      sx = x0 - x1 + x2 - x3,
      dy1 = y1 - y2,
      dy2 = y3 - y2,
      sy = y0 - y1 + y2 - y3,
      d = dx1 * dy2 - dx2 * dy1,
      a = (sx * dy2 - dx2 * sy) / d,
      b = (dx1 * sy - sx * dy1) / d;
    el.style.transform =
      'matrix3d(' +
      [
        (x1 - x0 + a * x1) / w,
        (y1 - y0 + a * y1) / w,
        0,
        a / w,
        (x3 - x0 + b * x3) / h,
        (y3 - y0 + b * y3) / h,
        0,
        b / h,
        0,
        0,
        1,
        0,
        x0,
        y0,
        0,
        1,
      ].join() +
      ')';
  }
  const screens = () =>
    all('.screen').forEach((s) => {
      const b = s.parentNode;
      fit(s, 640, 1392, QUAD[s.dataset.q], b.clientWidth, b.clientHeight);
    });
  // ---- fee slider
  const move = $('move'),
    feeUp = () => {
      const v = +move.value,
        f = v * 0.03,
        c = Math.min(5, f),
        m = (n) => '$' + n.toFixed(2);
      move.style.setProperty('--p', (v - 50) / 4.5 + '%');
      $('mv').textContent = '$' + v;
      move.setAttribute('aria-valuetext', '$' + v + ' skipped, fee ' + m(c));
      $('in').textContent = m(v);
      $('fe').textContent = m(c);
      $('why').textContent =
        f > 5
          ? '3% would be ' +
            m(f) +
            '. The cap stops it at $5, so you pay just ' +
            ((c / v) * 100).toFixed(1).replace('.0', '') +
            '%.'
          : '3% of $' + v + ', added on top. All $' + v + ' reaches your savings.';
    };
  move.addEventListener('input', feeUp);
  feeUp();
  // ---- turning coin and header
  const turn = () => {
    const r = $('spin').getBoundingClientRect();
    if (r.bottom > -900 && r.top < innerHeight + 900) {
      const f = still.matches ? 0 : ((Math.round((innerHeight / 2 - (r.top + r.height / 2)) / 26) % 24) + 24) % 24;
      $('spin').classList.add('on');
      $('spin').style.backgroundPosition = (f % 6) * 20 + '% ' + (Math.floor(f / 6) * 100) / 3 + '%';
    }
    $('head').classList.toggle('solid', scrollY > 24);
  };
  addEventListener('scroll', turn, { passive: true });
  addEventListener('resize', () => {
    screens();
    turn();
  });
  // ---- the picker: each tap sets one coin down in the next place
  let picked = [];
  function total() {
    const s = picked.reduce((t, a) => t + a, 0);
    $('sum').textContent = '$' + s.toFixed(2);
    const y = $('yr');
    y.textContent = '';
    if (!s) {
      y.textContent = 'Tap something you said no to.';
      return;
    }
    const b = document.createElement('b');
    b.textContent = '$' + Math.round(s * 52).toLocaleString('en-US');
    y.append('Every week, that\u2019s ', b, ' a year.');
  }
  all('.picks button').forEach((b) =>
    b.addEventListener('click', () => {
      if (picked.length >= 24) return;
      const [, a, f] = COINS[+b.dataset.i],
        m = new Image();
      m.src = 'assets/hoard/face' + f + '.webp';
      m.alt = '';
      $('toss').append(m);
      picked.push(a);
      total();
    }),
  );
  $('reset').addEventListener('click', () => {
    picked = [];
    $('toss').replaceChildren();
    total();
  });
  total();
  screens();
  turn();
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(screens);
}
