/* ─── Waitlist submit (Apps Script + Cloudflare Turnstile) ─────
   POST → Google Apps Script Web App (deployed for "Anyone").
   Content-Type: text/plain;charset=utf-8 to keep it a "simple" CORS
   request (no preflight). Apps Script replies with permissive CORS so
   we can read {ok, error}. Endpoint URL + Turnstile sitekey are public
   by design — secret-side check happens server-side in the Apps Script. */
(function(){
  const WAITLIST_URL = 'https://script.google.com/macros/s/AKfycbyjAkNb-4bMVOtXsKvDzIjuZVQOgQJOM9urhwtEnoDgBrHOK_d4JqKLNxrll4l3DGreqQ/exec';

  const form     = document.getElementById('wlForm');
  const emailEl  = document.getElementById('wlEmail');
  const button   = form ? form.querySelector('button') : null;
  const echo     = document.getElementById('wlEmailEcho');
  const formWrap = document.getElementById('wlFormWrap');
  const success  = document.getElementById('wlSuccess');
  const errorEl  = document.getElementById('wlError');
  if(!form) return;

  // ── Page-load metadata (captured once) ─────────────────────
  const PAGE_LOADED_AT = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  const URL_PARAMS = new URLSearchParams(location.search);
  const REFERRER = (document.referrer || '').slice(0, 500);
  const LANG = navigator.language || '';
  const TIMEZONE = (function(){
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) { return ''; }
  })();

  // ── Health check on page load ──────────────────────────────
  fetch(WAITLIST_URL, { method: 'GET', mode: 'cors' })
    .then(r => r.ok ? r.json().catch(()=>({ok:true})) : Promise.reject(new Error('HTTP '+r.status)))
    .then(j => { if (j && j.ok === false) throw new Error(j.error || 'health failed'); })
    .catch(err => { console.warn('[waitlist] health-check failed:', err); });

  function showError(msg){
    if(!errorEl) return;
    var _ea = 'support' + '\x40' + 'misersavings.com';
    errorEl.innerHTML = msg + ' <a href="mailto:' + _ea + '">Email us</a> if it keeps happening.';
    errorEl.classList.add('on');
  }
  function clearError(){
    if(errorEl){ errorEl.classList.remove('on'); errorEl.innerHTML = ''; }
  }

  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    clearError();

    const v = (emailEl.value || '').trim();
    if(!v || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)){
      emailEl.focus();
      form.style.animation = 'none';
      form.offsetHeight; // reflow
      form.style.animation = 'shake .4s cubic-bezier(.2,.7,.2,1)';
      return;
    }

    // Pull the Turnstile token if the widget is rendered.
    let turnstileToken = '';
    try {
      if (window.turnstile && typeof window.turnstile.getResponse === 'function') {
        turnstileToken = window.turnstile.getResponse() || '';
      } else {
        const tInput = document.querySelector('input[name="cf-turnstile-response"]');
        if (tInput) turnstileToken = tInput.value || '';
      }
    } catch (_) {}

    if(button){
      button.disabled = true;
      button.dataset.original = button.textContent;
      button.textContent = 'Subscribing…';
    }

    // The iOS / Android / Either picker was a waitlist question; both apps
    // are live, so the platform is read from the device instead.
    const UA = navigator.userAgent || '';
    const platform = /android/i.test(UA) ? 'android' : (/iphone|ipad|ipod/i.test(UA) ? 'ios' : 'either');

    const payload = {
      email: v,
      platform: platform,
      source: 'misersavings.com' + (location.pathname || '/'),
      user_agent: navigator.userAgent,
      lang: LANG,
      timezone: TIMEZONE,
      referrer: REFERRER,
      utm_source:   URL_PARAMS.get('utm_source')   || '',
      utm_medium:   URL_PARAMS.get('utm_medium')   || '',
      utm_campaign: URL_PARAMS.get('utm_campaign') || '',
      utm_content:  URL_PARAMS.get('utm_content')  || '',
      utm_term:     URL_PARAMS.get('utm_term')     || '',
      fbclid:       URL_PARAMS.get('fbclid')       || '',
      gclid:        URL_PARAMS.get('gclid')        || '',
      time_on_page_ms: Math.max(0, Math.round(((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now()) - PAGE_LOADED_AT)),
      'cf-turnstile-response': turnstileToken
    };

    try {
      const resp = await fetch(WAITLIST_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        redirect: 'follow'
      });
      if (!resp.ok) throw new Error('Server returned ' + resp.status);
      const json = await resp.json().catch(()=>({ ok:false, error:'bad_response' }));
      if (!json.ok) throw new Error(json.error || 'rejected');

      // Real success.
      echo.textContent = v;
      formWrap.classList.add('off');
      success.classList.add('on');
      if (typeof gtag === 'function') {
        gtag('event', 'waitlist_signup', { event_category:'engagement', event_label:'homepage' });
      }
    } catch (err) {
      console.error('[waitlist] submit failed:', err);
      if (button) {
        button.disabled = false;
        button.textContent = button.dataset.original || 'Subscribe';
      }
      try { if (window.turnstile) window.turnstile.reset(); } catch(_){}
      const msg = String(err && err.message || err);
      if (/captcha/i.test(msg)) {
        showError('We couldn\'t verify the bot-check. Please try the captcha again.');
      } else if (/invalid_email/i.test(msg)) {
        showError('That email looks off. Double-check it and resubmit.');
      } else if (/Server returned 5/.test(msg)) {
        showError('Our waitlist service hiccupped. We\'re likely already on it.');
      } else {
        showError('Something went wrong sending your email.');
      }
    }
  });

  // Turnstile callbacks
  window.onTurnstileSuccess = function(){ /* no-op */ };
  window.onTurnstileError = function(){ showError('Bot-check failed to load. Refresh and try again.'); };
  window.onTurnstileExpired = function(){ try { window.turnstile && window.turnstile.reset(); } catch(_){} };
})();

/* ─── Obfuscated footer email ───────────────────────────────── */
(function(){
  var el = document.getElementById('footEmail');
  if(!el) return;
  var e = 'support', d = 'misersavings.com';
  var a = document.createElement('a');
  a.href = 'mailto:' + e + '\x40' + d;
  a.textContent = e + '\x40' + d;
  el.appendChild(a);
})();

/* ─── Lazy-load Turnstile ─────────────────────────────────────
   Injects the Cloudflare script only when the waitlist section
   is ~400 px from entering the viewport (or on email-field focus).
   Keeps it off the critical rendering path entirely. ────────── */
(function(){
  var loaded = false;
  function loadTS(){
    if(loaded) return;
    loaded = true;
    var s = document.createElement('script');
    s.src  = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    s.async = true;
    s.defer = true;
    document.head.appendChild(s);
  }
  var wl = document.getElementById('waitlist');
  if(wl && 'IntersectionObserver' in window){
    var obs = new IntersectionObserver(function(entries){
      if(entries[0].isIntersecting){ loadTS(); obs.disconnect(); }
    },{rootMargin:'400px'});
    obs.observe(wl);
  } else {
    loadTS(); // fallback: no IO support
  }
  var email = document.getElementById('wlEmail');
  if(email) email.addEventListener('focus', loadTS, {once:true});
})();
