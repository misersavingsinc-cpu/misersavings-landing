// Homepage: the opening with falling coins, the coin tray, the fee slider and the interest example.
{
  const $ = (i) => document.getElementById(i),
    all = (s) => [...document.querySelectorAll(s)],
    track = $('track'),
    stage = $('stage'),
    scene = $('scene'),
    copy = $('copy'),
    lines = all('.line'),
    cv = $('rain'),
    g = cv.getContext('2d');
  const QUAD = {
      desk: [0.39484, 0.14082, 0.60516, 0.14082, 0.59951, 0.89838, 0.40049, 0.89838],
      mob: [0.24952, 0.26018, 0.75048, 0.26018, 0.73988, 0.85112, 0.26012, 0.85112],
      s0: [0.24981, 0.04047, 0.77443, 0.03104, 0.76384, 0.93765, 0.23517, 0.92304],
      s1: [0.22557, 0.03104, 0.75019, 0.04047, 0.76483, 0.92304, 0.23616, 0.93765],
      s2: [0.24981, 0.04047, 0.77443, 0.03104, 0.76384, 0.93765, 0.23517, 0.92304],
      s3: [0.22557, 0.03104, 0.75019, 0.04047, 0.76483, 0.92304, 0.23616, 0.93765],
      s4: [0.24981, 0.04047, 0.77443, 0.03104, 0.76384, 0.93765, 0.23517, 0.92304],
    },
    SIL = {
      desk: [
        [
          0.465, 0.475, 0.48, 0.485, 0.485, 0.47, 0.45, 0.405, 0.385, 0.36, 0.345, 0.34, 0.315, 0.295, 0.285, 0.29,
          0.29, 0.29, 0.295, 0.385, 0.42, 0.435, 0.45, 0.18, 0.14, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135,
          0.135, 0.135, 0.135, 0.14, 0.18, 0.425, 0.43, 0.43, 0.41, 0.395, 0.35, 0.34, 0.29, 0.27, 0.265, 0.265, 0.32,
          0.335, 0.39, 0.4, 0.405, 0.43, 0.455, 0.45, 0.45, 0.45, 0.465, 0.46,
        ],
        [
          0.465, 0.475, 0.48, 0.485, 0.485, 0.47, 0.45, 0.405, 0.385, 0.36, 0.345, 0.34, 0.315, 0.295, 0.285, 0.29,
          0.29, 0.29, 0.295, 0.385, 0.42, 0.435, 0.45, 0.18, 0.14, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135,
          0.135, 0.135, 0.135, 0.14, 0.18, 0.425, 0.43, 0.43, 0.41, 0.395, 0.35, 0.34, 0.29, 0.27, 0.265, 0.265, 0.32,
          0.335, 0.39, 0.4, 0.405, 0.43, 0.455, 0.45, 0.45, 0.45, 0.465, 0.46,
        ],
        [
          0.465, 0.475, 0.48, 0.485, 0.485, 0.47, 0.45, 0.405, 0.385, 0.36, 0.345, 0.34, 0.315, 0.295, 0.285, 0.29,
          0.29, 0.29, 0.295, 0.385, 0.42, 0.435, 0.45, 0.18, 0.14, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135,
          0.135, 0.135, 0.135, 0.14, 0.18, 0.425, 0.43, 0.43, 0.41, 0.395, 0.35, 0.34, 0.29, 0.27, 0.265, 0.265, 0.32,
          0.335, 0.39, 0.4, 0.405, 0.43, 0.455, 0.45, 0.45, 0.45, 0.465, 0.46,
        ],
        [
          0.435, 0.44, 0.455, 0.455, 0.45, 0.405, 0.375, 0.36, 0.33, 0.3, 0.28, 0.27, 0.275, 0.23, 0.22, 0.215, 0.22,
          0.275, 0.275, 0.38, 0.39, 0.41, 0.395, 0.18, 0.14, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135,
          0.135, 0.135, 0.14, 0.18, 0.365, 0.365, 0.37, 0.35, 0.33, 0.315, 0.245, 0.235, 0.23, 0.23, 0.245, 0.29, 0.335,
          0.355, 0.355, 0.365, 0.38, 0.455, 0.45, 0.45, 0.45, 0.46, 0.46,
        ],
        [
          0.39, 0.41, 0.41, 0.405, 0.4, 0.405, 0.35, 0.295, 0.245, 0.23, 0.225, 0.22, 0.21, 0.185, 0.175, 0.17, 0.175,
          0.215, 0.23, 0.32, 0.335, 0.34, 0.375, 0.18, 0.14, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135,
          0.135, 0.135, 0.14, 0.18, 0.35, 0.35, 0.315, 0.3, 0.285, 0.235, 0.225, 0.22, 0.215, 0.22, 0.245, 0.29, 0.28,
          0.28, 0.295, 0.325, 0.365, 0.365, 0.37, 0.405, 0.42, 0.43, 0.445,
        ],
        [
          0.345, 0.265, 0.245, 0.24, 0.24, 0.25, 0.27, 0.295, 0.215, 0.2, 0.19, 0.195, 0.205, 0.16, 0.15, 0.145, 0.14,
          0.135, 0.23, 0.28, 0.29, 0.32, 0.32, 0.18, 0.14, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135,
          0.135, 0.135, 0.14, 0.18, 0.35, 0.35, 0.295, 0.28, 0.25, 0.2, 0.18, 0.17, 0.165, 0.16, 0.2, 0.21, 0.22, 0.235,
          0.27, 0.275, 0.255, 0.225, 0.215, 0.215, 0.22, 0.235, 0.385,
        ],
        [
          0.345, 0.265, 0.245, 0.24, 0.24, 0.25, 0.27, 0.295, 0.175, 0.15, 0.14, 0.13, 0.13, 0.13, 0.135, 0.13, 0.125,
          0.135, 0.23, 0.265, 0.26, 0.27, 0.27, 0.18, 0.14, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135,
          0.135, 0.135, 0.14, 0.18, 0.275, 0.27, 0.245, 0.235, 0.23, 0.2, 0.125, 0.11, 0.095, 0.085, 0.125, 0.135, 0.15,
          0.18, 0.195, 0.255, 0.255, 0.225, 0.215, 0.215, 0.22, 0.235, 0.385,
        ],
        [
          0.33, 0.265, 0.245, 0.24, 0.24, 0.25, 0.265, 0.16, 0.1, 0.08, 0.045, 0.035, 0.03, 0.035, 0.075, 0.08, 0.1,
          0.12, 0.14, 0.18, 0.185, 0.195, 0.225, 0.18, 0.14, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135, 0.135,
          0.135, 0.135, 0.14, 0.18, 0.265, 0.245, 0.23, 0.205, 0.145, 0.135, 0.125, 0.05, 0.04, 0.03, 0.025, 0.12, 0.13,
          0.14, 0.155, 0.17, 0.185, 0.2, 0.215, 0.215, 0.22, 0.235, 0.35,
        ],
      ],
      mob: [
        [
          0.445, 0.445, 0.445, 0.455, 0.465, 0.47, 0.49, 0.49, 0.49, 0.495, 0.495, 0.5, 0.5, 0.5, 0.29, 0.27, 0.26,
          0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255,
          0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.26, 0.27, 0.29, 0.48, 0.48,
          0.48, 0.485, 0.49, 0.49, 0.495, 0.495, 0.49, 0.48, 0.475, 0.47, 0.465, 0.46,
        ],
        [
          0.445, 0.445, 0.445, 0.455, 0.465, 0.47, 0.49, 0.49, 0.49, 0.495, 0.495, 0.5, 0.5, 0.5, 0.29, 0.27, 0.26,
          0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255,
          0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.26, 0.27, 0.29, 0.48, 0.48,
          0.48, 0.485, 0.49, 0.49, 0.495, 0.495, 0.49, 0.48, 0.475, 0.47, 0.465, 0.46,
        ],
        [
          0.375, 0.375, 0.38, 0.41, 0.445, 0.45, 0.46, 0.475, 0.48, 0.49, 0.495, 0.5, 0.5, 0.475, 0.29, 0.27, 0.26,
          0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255,
          0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.26, 0.27, 0.29, 0.465, 0.48,
          0.48, 0.485, 0.485, 0.485, 0.485, 0.475, 0.47, 0.465, 0.46, 0.455, 0.44, 0.425,
        ],
        [
          0.36, 0.36, 0.365, 0.365, 0.425, 0.445, 0.45, 0.455, 0.46, 0.465, 0.465, 0.46, 0.455, 0.45, 0.29, 0.27, 0.26,
          0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255,
          0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.26, 0.27, 0.29, 0.435, 0.435,
          0.435, 0.435, 0.435, 0.445, 0.44, 0.43, 0.425, 0.42, 0.415, 0.41, 0.405, 0.4,
        ],
        [
          0.32, 0.325, 0.33, 0.35, 0.4, 0.405, 0.41, 0.41, 0.41, 0.415, 0.42, 0.44, 0.44, 0.445, 0.29, 0.27, 0.26,
          0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255,
          0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.26, 0.27, 0.29, 0.415, 0.42,
          0.42, 0.425, 0.42, 0.41, 0.395, 0.39, 0.385, 0.38, 0.375, 0.37, 0.365, 0.335,
        ],
        [
          0.26, 0.325, 0.33, 0.35, 0.365, 0.37, 0.37, 0.375, 0.38, 0.395, 0.4, 0.4, 0.4, 0.405, 0.29, 0.27, 0.26, 0.255,
          0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255,
          0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.26, 0.27, 0.29, 0.4, 0.42, 0.42,
          0.425, 0.42, 0.385, 0.38, 0.375, 0.37, 0.365, 0.355, 0.345, 0.34, 0.305,
        ],
        [
          0.26, 0.325, 0.33, 0.345, 0.35, 0.355, 0.35, 0.355, 0.355, 0.36, 0.36, 0.36, 0.36, 0.355, 0.29, 0.27, 0.26,
          0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255,
          0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.26, 0.27, 0.29, 0.365, 0.365,
          0.365, 0.36, 0.36, 0.345, 0.34, 0.34, 0.335, 0.335, 0.33, 0.33, 0.33, 0.305,
        ],
        [
          0.245, 0.25, 0.26, 0.295, 0.29, 0.29, 0.295, 0.295, 0.3, 0.3, 0.31, 0.325, 0.325, 0.32, 0.29, 0.27, 0.26,
          0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255,
          0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.255, 0.26, 0.27, 0.29, 0.365, 0.355,
          0.35, 0.345, 0.34, 0.335, 0.33, 0.325, 0.315, 0.3, 0.285, 0.265, 0.26, 0.255,
        ],
      ],
    };
  const CATS = [
    [
      'Coffee',
      "<path d='M5 10 L 18 10 L 17 18 C 17 19, 16 20, 15 20 L 8 20 C 7 20, 6 19, 6 18 Z' fill='none' stroke='#EDE8D0' stroke-width='1.6' stroke-linejoin='round'/> <path d='M18 12 L 21 12 L 21 16 L 18 16' fill='none' stroke='#EDE8D0' stroke-width='1.6' stroke-linejoin='round'/> <path d='M9 7 L 9 4 M12 7 L 12 4 M15 7 L 15 4' stroke='#C8A820' stroke-width='1.6' stroke-linecap='round'/>",
    ],
    [
      'Online shopping',
      "<path d='M4 8 L 12 4 L 20 8 L 20 18 L 12 22 L 4 18 Z' fill='none' stroke='#EDE8D0' stroke-width='1.6' stroke-linejoin='round'/> <path d='M4 8 L 12 12 L 20 8' fill='none' stroke='#EDE8D0' stroke-width='1.6' stroke-linejoin='round'/> <path d='M12 12 L 12 22' stroke='#EDE8D0' stroke-width='1.6'/> <path d='M8 6 L 16 10' stroke='#C8A820' stroke-width='1.8'/>",
    ],
    [
      'Lunch',
      "<path d='M3 12 L 21 12 C 21 17, 17 20, 12 20 C 7 20, 3 17, 3 12 Z' fill='none' stroke='#EDE8D0' stroke-width='1.6' stroke-linejoin='round'/> <path d='M3 12 L 21 12' stroke='#EDE8D0' stroke-width='1.6'/> <path d='M9 8 L 9 5 M12 8 L 12 4 M15 8 L 15 5' stroke='#C8A820' stroke-width='1.6' stroke-linecap='round'/>",
    ],
    ['Other', ''],
  ];
  // the 17 skips behind the real Home screen's $188.73, as [amount, category]
  const SKIPS = [
      [5, 0],
      [38, 1],
      [6.5, 0],
      [6, 0],
      [6.5, 0],
      [12.5, 2],
      [5, 0],
      [18, 3],
      [6.25, 0],
      [7.24, 3],
      [19.5, 2],
      [6.5, 0],
      [15.99, 3],
      [5.5, 0],
      [12.5, 3],
      [6.5, 0],
      [11.25, 3],
    ],
    FIRST = 4;
  const COINS = [
    ['Latte', 5, 0],
    ['1am cart', 38, 1],
    ['Lunch out', 12.5, 2],
    ['Round of drinks', 18, 3],
    ['The jacket', 38, 4],
    ['Coffee', 6.5, 5],
  ];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
    ease = (a, b, x) => {
      x = clamp((x - a) / (b - a));
      return x * x * (3 - 2 * x);
    };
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
  // ---- opening
  const sheet = new Image();
  sheet.onload = () => wake();
  const FR = 24;
  let CELL = 0;
  let W,
    H,
    dpr,
    mob,
    sw,
    sh,
    y0,
    y1,
    textEnd = 0,
    p = 0,
    shown = 0,
    coins = [],
    y = 0,
    jolt = 0,
    prev = 0,
    running = false,
    lv = -1;
  const pics = () => scene.children[mob ? 2 : 1].children,
    LV = () => (mob ? [1, 4, 7] : [2, 5, 7]);
  let warm = false;
  const fetchPile = () => {
    if (warm)
      [...pics()].forEach((im) => {
        if (im.dataset.src) {
          im.src = im.dataset.src;
          delete im.dataset.src;
        }
      });
  };
  const level = (s) => {
    const l = LV(),
      i = Math.min(1, Math.floor(s));
    return l[i] + (l[i + 1] - l[i]) * (s - i);
  };
  const goal = () => Math.round(2 * clamp(shown)),
    lvl = () => (lv < 0 ? goal() : lv);
  function size() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    mob = innerWidth <= 860;
    fetchPile();
    if (!CELL && !still.matches) {
      CELL = mob ? 132 : 176;
      sheet.src = 'assets/hoard/coins' + (mob ? '-m' : '') + '.webp';
    }
    dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr;
    cv.height = H * dpr;
    sw = mob ? Math.max(W, 0.5 * H) : Math.max(W, 1.4 * H);
    sh = sw * (mob ? 1722 / 960 : 1167 / 2000);
    const q = QUAD[mob ? 'mob' : 'desk'],
      pt = (q[1] - 0.012) * sh;
    scene.style.width = sw + 'px';
    scene.style.height = sh + 'px';
    scene.style.marginLeft = -sw / 2 + 'px';
    fit($('app'), 640, 1392, q, sw, sh);
    textEnd = lines[0].offsetTop + lines[0].offsetHeight;
    y0 = copy.offsetTop + copy.offsetHeight + (mob ? 4 : 18) - pt;
    y1 = Math.max(Math.min(y0, textEnd + 16 - pt), H - sh);
    all('.screen').forEach((s) => {
      const b = s.parentNode;
      fit(s, 640, 1392, QUAD[s.dataset.q], b.clientWidth, b.clientHeight);
    });
  }
  const yAt = (q) => y0 + (y1 - y0) * ease(0.02, 0.4, q);
  function surface(x, k) {
    const s = SIL[mob ? 'mob' : 'desk'],
      a = s[Math.floor(k)],
      b = s[Math.min(7, Math.floor(k) + 1)],
      i = Math.round(clamp((x - (W - sw) / 2) / sw) * 59),
      f = k % 1;
    return a[i] * (1 - f) + b[i] * f;
  }
  // Every coin has a fixed resting place and a scroll position that releases it. Where it is depends only on its own clock, so it lands, stays, and lifts off again if you scroll back.
  const REST = [18, 19, 19, 20, 20, 21, 9, 22];
  function plan() {
    const old = coins;
    coins = [];
    let seed = 7;
    const R = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const n = mob ? 25 : 43,
      first = mob ? 7 : 10,
      u = (sw / 27) * (mob ? 2.4 : 1),
      q = QUAD[mob ? 'mob' : 'desk'],
      half = ((q[2] - q[0]) / 2) * sw,
      G = H * 3.1,
      top = Array(60).fill(9),
      col = (x) => clamp(Math.round(((x - (W - sw) / 2) / sw) * 59), 0, 59);
    for (let i = 0; i < n; i++) {
      const at = i < first ? -1 : 0.04 + (0.84 * (i - first)) / (n - first),
        k = level(Math.round(2 * clamp(at))),
        low = Math.min(0.97, (H - yAt(clamp(at))) / sh),
        crest = i % 5 < 2;
      let best = null,
        bs = -1;
      for (let j = 0; j < (crest ? 5 : 9); j++) {
        const x = W * (0.01 + 0.98 * R()),
          base = Math.min(surface(x, k), top[col(x)]);
        let land = crest ? base + 0.012 : base + 0.05 + R() * Math.max(0, low - base - 0.05);
        const s = (1.7 + 2.1 * clamp(land, 0, 0.62)) * u;
        if (Math.abs(x - W / 2) < half + s * 0.47) {
          if (crest) continue;
          land = 0.76 + R() * 0.2;
          if (land > low + 0.06) continue;
        }
        let d = 9;
        for (const c of coins) d = Math.min(d, Math.hypot(c.x - x, (c.land - land) * sh * 1.4) / s);
        if (d > bs) {
          bs = d;
          best = { x, land, s };
        }
      }
      if (!best) continue;
      const { x, land, s } = best;
      if (crest)
        for (let c = col(x - s * 0.35); c <= col(x + s * 0.35); c++) top[c] = Math.min(top[c], land - (0.3 * s) / sh);
      const fall = Math.max(yAt(clamp(at)), 0) + land * sh + s,
        v = H * 0.25,
        T = (Math.sqrt(v * v + 2 * G * fall) - v) / G,
        spin = (R() < 0.5 ? -1 : 1) * (10 + R() * 12),
        c = {
          x,
          land,
          s,
          at,
          v,
          T,
          fall,
          spin,
          crest,
          drift: (R() - 0.5) * 50,
          rest: REST[Math.floor(R() * REST.length)],
          row: [0, 2, 3, 1, 2, 0, 3][i % 7],
          rot: (R() - 0.5) * 0.9,
          wait: i < first ? 0.05 + i * 0.07 : R() * 0.16,
        };
      c.end = T + 0.5;
      const o = old[coins.length];
      c.t = o && o.t >= o.end ? c.end : o ? Math.min(o.t, c.T) : -c.wait;
      coins.push(c);
    }
  }
  const G2 = () => H * 3.1,
    shade = document.createElement('canvas');
  shade.width = shade.height = 64;
  {
    const k = shade.getContext('2d'),
      r = k.createRadialGradient(32, 32, 8, 32, 32, 32);
    r.addColorStop(0, 'rgba(52,32,0,.62)');
    r.addColorStop(1, 'rgba(52,32,0,0)');
    k.fillStyle = r;
    k.fillRect(0, 0, 64, 64);
  }
  function draw(dt) {
    let busy = false;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    if (!sheet.naturalWidth) return false;
    for (const c of coins) {
      const go = p >= c.at,
        was = c.t;
      c.t = go ? Math.min(c.end, c.t + dt) : Math.max(-c.wait, c.t - dt * 1.5);
      if (go ? c.t < c.end : c.t > -c.wait) busy = true;
      if (was < c.T && c.t >= c.T) jolt = Math.min(6, jolt + c.s / 50);
    }
    for (const c of [...coins].sort((a, b) => a.land - b.land)) {
      if (c.t <= 0) continue;
      const l = c.T - c.t,
        down = l <= 0,
        b = -l;
      let up = 0,
        f = c.rest,
        rot = c.rot,
        x = c.x;
      if (!down) {
        up = c.fall - c.v * c.t - (G2() * c.t * c.t) / 2;
        f += c.spin * l;
        rot += l * 0.8 * Math.sign(c.spin);
        x += c.drift * l;
      } else if (b < 0.5) {
        up = b < 0.2 ? c.s * 0.13 * Math.sin((Math.PI * b) / 0.2) : 0;
        rot += 0.13 * Math.sign(c.spin) * Math.sin(b * 25) * Math.pow(1 - b / 0.5, 2);
      }
      const Y = y + jolt + c.land * sh - up;
      if (Y < -c.s || Y > H + c.s) continue;
      if (down && !c.crest) {
        g.globalAlpha = clamp(b / 0.12);
        g.drawImage(shade, x - c.s * 0.56, y + jolt + c.land * sh - c.s * 0.3, c.s * 1.12, c.s * 0.88);
      }
      g.globalAlpha = mob && !down && p > 0.1 ? 0.3 + 0.7 * ease(textEnd - 20, textEnd + 40, Y) : 1;
      const k = ((Math.floor(f) % FR) + FR) % FR;
      g.save();
      g.translate(x, Y);
      g.rotate(rot);
      g.drawImage(sheet, k * CELL, c.row * CELL, CELL, CELL, -c.s / 2, -c.s / 2, c.s, c.s);
      g.restore();
    }
    g.globalAlpha = 1;
    return busy;
  }
  const rows = CATS.map(([n, svg]) => {
    const d = document.createElement('div');
    d.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + svg + '</svg><span></span><em></em><span></span>';
    d.children[1].textContent = n;
    $('rows').append(d);
    return d;
  });
  function screen() {
    const t = clamp((shown - 0.12) / 0.72),
      n = FIRST + t * (SKIPS.length - FIRST),
      m = Math.floor(n + 1e-6),
      f = ease(0, 0.45, n - m),
      sum = [0, 0, 0, 0],
      num = [0, 0, 0, 0];
    let all = 0;
    SKIPS.forEach(([a, c], i) => {
      const k = i < m ? 1 : i === m ? f : 0;
      sum[c] += a * k;
      all += a * k;
      if (k > 0.5) num[c]++;
    });
    const up = ease(-3, 3, sum[0] - sum[1]),
      at = [1 - up, up, 2, 2 + clamp(sum[2] / 8)];
    rows.forEach((d, c) => {
      d.style.transform = 'translateY(' + at[c] * 56 + 'px)';
      d.style.opacity = clamp(sum[c] / 5);
      d.children[2].textContent = ' · ×' + num[c];
      d.children[3].textContent = '$' + sum[c].toFixed(2);
    });
    const [d, c] = all.toFixed(2).split('.');
    $('dol').textContent = d;
    $('cts').textContent = '.' + c;
    $('from').textContent = 'From ' + num.reduce((a, b) => a + b) + ' skips';
    $('now').style.opacity = 1 - ease(0.9, 1, t);
  }
  function paint() {
    const k = lvl();
    [...pics()].forEach((im, j) => {
      const o = clamp(k - j + 1);
      im.style.opacity = j ? o : 1;
      im.style.visibility = !j || o > 0 ? 'visible' : 'hidden';
    });
    y = yAt(shown);
    scene.style.transform = 'translate3d(0,' + (y + jolt) + 'px,0)';
    const out = ease(0.05, 0.15, p);
    copy.style.opacity = 1 - out;
    copy.style.transform = 'translateY(' + -60 * out + 'px)';
    copy.style.visibility = out >= 1 ? 'hidden' : 'visible';
    [
      [0.13, 0.2, 0.37, 0.42],
      [0.42, 0.47, 0.64, 0.69],
      [0.69, 0.74, 2, 3],
    ].forEach((t, i) => {
      const a = ease(t[0], t[1], p) * (1 - ease(t[2], t[3], p)),
        l = lines[i];
      l.style.opacity = a;
      l.style.visibility = a > 0 ? 'visible' : 'hidden';
      l.style.transform = 'translateY(' + (1 - ease(t[0], t[1], p)) * 40 + 'px)';
    });
    screen();
  }
  const progress = () => {
    const r = track.getBoundingClientRect(),
      room = r.height - H;
    return room > 10 ? clamp(-r.top / room) : 0;
  };
  function tick(now) {
    const dt = Math.min(0.04, (now - prev) / 1000);
    prev = now;
    p = progress();
    shown += (p - shown) * (1 - Math.exp(-dt * 6));
    if (Math.abs(p - shown) < 0.0005) shown = p;
    jolt *= Math.exp(-dt * 16);
    if (jolt < 0.05) jolt = 0;
    const t = goal();
    if (lv < 0) lv = t;
    lv += clamp(t - lv, -dt * 3.5, dt * 3.5);
    paint();
    const busy = draw(dt);
    if (busy || shown !== p || lv !== t || jolt) requestAnimationFrame(tick);
    else running = false;
  }
  function wake() {
    if (!running && !still.matches) {
      running = true;
      prev = performance.now();
      requestAnimationFrame(tick);
    }
  }
  function start(first) {
    size();
    p = still.matches ? 0 : progress();
    shown = p;
    lv = -1;
    paint();
    if (still.matches) {
      $('now').style.opacity = 0;
      return;
    }
    plan();
    if (first && p > 0.05) for (const c of coins) if (p >= c.at) c.t = c.end;
    wake();
  }
  // ---- turning coin and header
  const grow = (y, r) => {
      let t = 0;
      for (let i = 0; i < y * 52; i++) t += 50 * (Math.pow(1 + r, i / 52) - 1);
      return t;
    },
    usd = (n) => '$' + Math.round(n).toLocaleString('en-US'),
    race = (y) => {
      const a = grow(y, 0.004),
        b = grow(y, 0.04),
        top = grow(5, 0.04);
      $('lo').textContent = usd(a);
      $('hi').textContent = usd(b);
      $('lob').style.width = Math.max(1.5, (a / top) * 100) + '%';
      $('hib').style.width = (b / top) * 100 + '%';
      all('.yrs button').forEach((e) => e.setAttribute('aria-pressed', e.dataset.y == y));
    };
  all('.yrs button').forEach((e) => e.addEventListener('click', () => race(+e.dataset.y)));
  race(5);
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
  const turn = () => {
    const r = $('spin').getBoundingClientRect();
    if (r.bottom > -900 && r.top < innerHeight + 900) {
      const f = still.matches ? 0 : ((Math.round((innerHeight / 2 - (r.top + r.height / 2)) / 26) % 24) + 24) % 24;
      $('spin').classList.add('on');
      $('spin').style.backgroundPosition = (f % 6) * 20 + '% ' + (Math.floor(f / 6) * 100) / 3 + '%';
    }
    $('head').classList.toggle('solid', track.getBoundingClientRect().bottom < innerHeight - 24);
  };
  addEventListener(
    'scroll',
    () => {
      wake();
      turn();
    },
    { passive: true },
  );
  addEventListener('resize', () => {
    start();
    tray();
    turn();
  });
  still.addEventListener('change', () => {
    start();
  });
  // ---- the tray you can fill
  const tv = $('toss'),
    tg = tv.getContext('2d'),
    faces = [0, 1, 2, 3, 4, 5].map((i) => {
      const m = new Image();
      m.src = 'assets/hoard/face' + i + '.webp';
      m.onload = () => stir();
      return m;
    });
  let tw,
    th,
    td,
    pile = [],
    hold = null,
    tray_on = false,
    tprev = 0,
    calm = 0,
    seen = false,
    queue = [];
  function tray() {
    tw = tv.clientWidth;
    th = tv.clientHeight;
    td = Math.min(2, devicePixelRatio || 1);
    tv.width = tw * td;
    tv.height = th * td;
    for (const c of pile) {
      c.x = clamp(c.x, c.r, tw - c.r);
      c.y = Math.min(c.y, th - c.r);
    }
    fitPile();
    stir();
  }
  const rad = (a) => (tw < 480 ? 31 : 44) + Math.sqrt(a) * (tw < 480 ? 2.7 : 4);
  function total() {
    const s = pile.concat(queue).reduce((t, c) => t + c.a, 0);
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
  function add(i) {
    if (pile.length >= 30) {
      return;
    }
    const [, a, f] = COINS[i],
      r = rad(a);
    pile.push({
      a,
      f,
      r,
      r0: r,
      x: r + Math.random() * (tw - 2 * r),
      y: -r,
      vx: (Math.random() - 0.5) * 120,
      vy: 300,
      rot: (Math.random() - 0.5) * 2,
      w: (Math.random() - 0.5) * 4,
    });
    fitPile();
    total();
    stir();
  }
  function fitPile() {
    const head = tw < 480 ? 170 : 235,
      area = pile.reduce((t, c) => t + Math.PI * c.r0 * c.r0, 0),
      k = Math.min(1, Math.sqrt((0.66 * tw * (th - head)) / (area || 1)));
    for (const c of pile) c.to = c.r0 * k;
  }
  function stir() {
    calm = 0;
    if (!tray_on) {
      tray_on = true;
      tprev = performance.now();
      requestAnimationFrame(roll);
    }
  }
  function roll(now) {
    const dt = Math.min(0.03, (now - tprev) / 1000) / 4;
    tprev = now;
    let e = 0;
    for (const c of pile) c.r += (c.to - c.r) * 0.12;
    for (let s = 0; s < 4; s++) {
      for (const c of pile) {
        if (c === hold) {
          c.vx = (hx - c.x) * 14;
          c.vy = (hy - c.y) * 14;
        } else c.vy += 2600 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.rot += c.w * dt;
      }
      for (let i = 0; i < pile.length; i++)
        for (let j = i + 1; j < pile.length; j++) {
          const a = pile[i],
            b = pile[j],
            dx = b.x - a.x,
            dy = b.y - a.y,
            d = Math.hypot(dx, dy) || 1,
            o = a.r + b.r - d;
          if (o > 0) {
            const nx = dx / d,
              ny = dy / d,
              ma = a.r * a.r,
              mb = b.r * b.r,
              m = ma + mb;
            a.x -= ((nx * o * mb) / m) * 0.8;
            a.y -= ((ny * o * mb) / m) * 0.8;
            b.x += ((nx * o * ma) / m) * 0.8;
            b.y += ((ny * o * ma) / m) * 0.8;
            const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny,
              t = (b.vy - a.vy) * nx - (b.vx - a.vx) * ny - (a.w * a.r + b.w * b.r) * 0.5;
            if (v < 0) {
              const k = -v * 1.12;
              a.vx -= (nx * k * mb) / m;
              a.vy -= (ny * k * mb) / m;
              b.vx += (nx * k * ma) / m;
              b.vy += (ny * k * ma) / m;
            }
            a.w += (t / a.r) * 0.03;
            b.w += (t / b.r) * 0.03;
          }
        }
      for (const c of pile) {
        if (c.y > th - c.r) {
          c.y = th - c.r;
          if (c.vy > 0) c.vy *= -0.12;
          c.vx += (c.w * c.r - c.vx) * 0.08;
          c.w += (c.vx / c.r - c.w) * 0.12;
        }
        if (c.x < c.r) {
          c.x = c.r;
          c.vx = Math.abs(c.vx) * 0.2;
        }
        if (c.x > tw - c.r) {
          c.x = tw - c.r;
          c.vx = -Math.abs(c.vx) * 0.2;
        }
        c.vx *= 1 - 0.5 * dt;
        c.w *= 1 - 1.6 * dt;
      }
    }
    tg.setTransform(td, 0, 0, td, 0, 0);
    tg.clearRect(0, 0, tw, th);
    for (const c of pile) {
      e = Math.max(e, Math.hypot(c.vx, c.vy));
      tg.save();
      tg.translate(c.x, c.y);
      tg.shadowColor = 'rgba(0,0,0,.55)';
      tg.shadowBlur = 14 * td;
      tg.shadowOffsetY = 6 * td;
      tg.rotate(c.rot);
      const im = faces[c.f];
      if (im.naturalWidth) tg.drawImage(im, -c.r * 1.06, -c.r * 1.06, c.r * 2.12, c.r * 2.12);
      tg.restore();
    }
    calm = e < 26 && !hold ? calm + 1 : 0;
    if (calm > 40 && faces.every((f) => f.complete)) tray_on = false;
    else requestAnimationFrame(roll);
  }
  let hx = 0,
    hy = 0;
  const at = (e) => {
    const r = tv.getBoundingClientRect();
    hx = e.clientX - r.left;
    hy = e.clientY - r.top;
  };
  tv.addEventListener('pointerdown', (e) => {
    at(e);
    hold = pile.findLast((c) => Math.hypot(c.x - hx, c.y - hy) < c.r) || null;
    if (hold) {
      tv.setPointerCapture(e.pointerId);
      tv.style.cursor = 'grabbing';
      stir();
    }
  });
  tv.addEventListener('pointermove', (e) => {
    if (hold) at(e);
  });
  for (const t of ['pointerup', 'pointercancel'])
    tv.addEventListener(t, () => {
      hold = null;
      tv.style.cursor = '';
    });
  all('.picks button').forEach((b) => b.addEventListener('click', () => add(+b.dataset.i)));
  $('reset').addEventListener('click', () => {
    pile = [];
    total();
    stir();
  });
  const watch = new IntersectionObserver(
    (e) => {
      if (e[0].isIntersecting && !seen) {
        seen = true;
        [0, 2, 1, 3, 5].forEach((i, n) => setTimeout(() => add(i), n * 190));
        // Announce the total only once the opening coins have landed.
        setTimeout(() => $('sum').parentNode.setAttribute('aria-live', 'polite'), 1200);
      }
    },
    { threshold: 0.35 },
  );
  tray();
  total();
  watch.observe($('tray'));
  start(1);
  turn();
  const later = () => {
    warm = true;
    fetchPile();
  };
  document.readyState === 'complete' ? later() : addEventListener('load', later);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    start();
    turn();
  });
}
