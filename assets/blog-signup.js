/* Blog email signup.
   Same endpoint and bot check as the homepage form (index.html #wlForm):
   POST to the Google Apps Script web app as text/plain (no CORS preflight),
   with a Cloudflare Turnstile token. The endpoint URL and the Turnstile
   sitekey are public by design; the secret check happens in Apps Script. */
(function () {
  var WAITLIST_URL = 'https://script.google.com/macros/s/AKfycbyjAkNb-4bMVOtXsKvDzIjuZVQOgQJOM9urhwtEnoDgBrHOK_d4JqKLNxrll4l3DGreqQ/exec';

  var box = document.getElementById('bsBox');
  var form = document.getElementById('bsForm');
  if (!box || !form) return;
  var emailEl = document.getElementById('bsEmail');
  var button = form.querySelector('button');
  var errorEl = document.getElementById('bsError');
  var success = document.getElementById('bsSuccess');
  var echo = document.getElementById('bsEmailEcho');
  var loadedAt = Date.now();
  var params = new URLSearchParams(location.search);

  /* Load Turnstile only when the box is near the screen, or on focus. */
  var tsLoaded = false;
  function loadTS() {
    if (tsLoaded) return;
    tsLoaded = true;
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    s.async = true; s.defer = true;
    document.head.appendChild(s);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { loadTS(); io.disconnect(); }
    }, { rootMargin: '400px' });
    io.observe(box);
  } else {
    loadTS();
  }
  emailEl.addEventListener('focus', loadTS);

  function showError(msg) {
    var addr = 'support' + '\x40' + 'misersavings.com';
    errorEl.innerHTML = msg + ' <a href="mailto:' + addr + '">Email us</a> if it keeps happening.';
    errorEl.classList.add('on');
  }
  function clearError() { errorEl.classList.remove('on'); errorEl.innerHTML = ''; }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    clearError();
    var v = (emailEl.value || '').trim();
    if (!v || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      emailEl.focus();
      showError('That email looks off. Check it and try again.');
      return;
    }

    var token = '';
    try {
      if (window.turnstile && typeof window.turnstile.getResponse === 'function') {
        token = window.turnstile.getResponse() || '';
      } else {
        var t = box.querySelector('input[name="cf-turnstile-response"]');
        if (t) token = t.value || '';
      }
    } catch (_) {}

    button.disabled = true;
    button.textContent = 'Subscribing…';

    var ua = navigator.userAgent || '';
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) {}
    var payload = {
      email: v,
      platform: /android/i.test(ua) ? 'android' : (/iphone|ipad|ipod/i.test(ua) ? 'ios' : 'either'),
      source: 'misersavings.com' + (location.pathname || '/blog/'),
      user_agent: ua,
      lang: navigator.language || '',
      timezone: tz,
      referrer: (document.referrer || '').slice(0, 500),
      utm_source: params.get('utm_source') || '',
      utm_medium: params.get('utm_medium') || '',
      utm_campaign: params.get('utm_campaign') || '',
      utm_content: params.get('utm_content') || '',
      utm_term: params.get('utm_term') || '',
      fbclid: params.get('fbclid') || '',
      gclid: params.get('gclid') || '',
      time_on_page_ms: Math.max(0, Date.now() - loadedAt),
      'cf-turnstile-response': token
    };

    try {
      var resp = await fetch(WAITLIST_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        redirect: 'follow'
      });
      if (!resp.ok) throw new Error('Server returned ' + resp.status);
      var json = await resp.json().catch(function () { return { ok: false, error: 'bad_response' }; });
      if (!json.ok) throw new Error(json.error || 'rejected');

      echo.textContent = v;
      form.classList.add('off');
      box.querySelector('.bs-foot').classList.add('off');
      success.classList.add('on');
      if (typeof gtag === 'function') {
        gtag('event', 'waitlist_signup', { event_category: 'engagement', event_label: 'blog' });
      }
    } catch (err) {
      button.disabled = false;
      button.textContent = 'Subscribe';
      try { if (window.turnstile) window.turnstile.reset(); } catch (_) {}
      var msg = String((err && err.message) || err);
      if (/captcha/i.test(msg)) showError('The bot check didn\'t go through. Try again.');
      else if (/invalid_email/i.test(msg)) showError('That email looks off. Check it and try again.');
      else showError('Something went wrong sending your email.');
    }
  });

  window.onTurnstileSuccess = function () {};
  window.onTurnstileError = function () { showError('The bot check didn\'t load. Refresh and try again.'); };
  window.onTurnstileExpired = function () { try { window.turnstile && window.turnstile.reset(); } catch (_) {} };
})();
