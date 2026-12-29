/* Analytics cookies require an explicit choice. */
(function () {
  var CFG = window.WSOD_CONSENT || {};
  var KEY = 'dorian_cookie_consent_v3';
  var lang = (document.documentElement.getAttribute('lang') || 'ro').toLowerCase().slice(0, 2);
  if (lang !== 'ru' && lang !== 'en') lang = 'ro';

  var COPY = {
  "ro": {
    "title": "Cookie-uri și confidențialitate",
    "text": "Cu acordul dumneavoastră, folosim cookie-uri pentru analiza traficului și înregistrarea interacțiunilor cu paginile site-ului.",
    "accept": "Accept",
    "reject": "Refuz",
    "policy": "Politica privind cookie-urile"
  },
  "en": {
    "title": "Cookies and privacy",
    "text": "With your consent, we use cookies to analyse traffic and record how visitors interact with the website.",
    "accept": "Accept",
    "reject": "Decline",
    "policy": "Cookie policy"
  },
  "ru": {
    "title": "Файлы cookie и конфиденциальность",
    "text": "С вашего согласия мы используем файлы cookie для анализа посещаемости и записи действий на страницах сайта.",
    "accept": "Принять",
    "reject": "Отклонить",
    "policy": "Политика использования файлов cookie"
  }
}[lang];

  function safePath(raw, fallback) {
    var v = String(raw || '').trim();
    if (v.charAt(0) === '/' && v.charAt(1) !== '/' && v.indexOf('"') === -1 && v.indexOf('<') === -1) return v;
    return fallback;
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  window.gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    functionality_storage: 'granted',
    security_storage: 'granted',
    wait_for_update: 500
  });

  var DOMAIN = location.hostname.replace(/^www\./, '');
  function clearOptionalCookies() {
    var names = ['_ga', '_gid', '_gat', '_gcl_au', '_gcl_aw', '_fbp', '_fbc', '_ttp', '_clck', '_clsk'];
    names.forEach(function (n) {
      document.cookie = n + '=; Max-Age=0; path=/; SameSite=Lax';
      document.cookie = n + '=; Max-Age=0; path=/; domain=' + location.hostname + '; SameSite=Lax';
      document.cookie = n + '=; Max-Age=0; path=/; domain=.' + DOMAIN + '; SameSite=Lax';
    });
  }

  function loadGA() {
    var gid = CFG.ga4Id || CFG.googleAdsId || '';
    if (!gid || window.__wsodGaLoaded) return;
    window.__wsodGaLoaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(gid);
    document.head.appendChild(s);
    window.gtag('js', new Date());
    if (CFG.ga4Id) window.gtag('config', CFG.ga4Id, { anonymize_ip: true });
    if (CFG.googleAdsId) window.gtag('config', CFG.googleAdsId);
  }

  function loadMeta() {
    if (!CFG.metaPixelId || window.__wsodMetaLoaded) return;
    window.__wsodMetaLoaded = true;
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n;
      n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; if (s && s.parentNode) s.parentNode.insertBefore(t, s); else b.head.appendChild(t);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('consent', 'grant');
    window.fbq('init', CFG.metaPixelId);
    window.fbq('track', 'PageView');
  }

  // Zero-lag Microsoft Clarity loader: exclusiv după „Acceptă”, amânat, formulare mascate
  function loadClarity() {
    if (!CFG.clarityId || window.__wsodClarityLoaded) return;
    window.__wsodClarityLoaded = true;
    var launch = function () {
      try {
        document.querySelectorAll('form, input, textarea, select, [data-sensitive]').forEach(function (el) {
          el.setAttribute('data-clarity-mask', 'true');
        });
      } catch (e) {}
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r); t.id = 'wsod-clarity-tag'; t.async = 1;
        t.src = 'https://www.clarity.ms/tag/' + encodeURIComponent(i);
        y = l.getElementsByTagName(r)[0];
        if (y && y.parentNode) y.parentNode.insertBefore(t, y); else l.head.appendChild(t);
      })(window, document, 'clarity', 'script', CFG.clarityId);
      try { window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' }); } catch (e) {}
    };
    setTimeout(function () {
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(launch, { timeout: 2500 });
      } else {
        launch();
      }
    }, 2400);
  }

  function addWithdrawal() {
    const links = document.querySelector('.footer-legal');
    if (!links || links.querySelector('[data-withdraw]')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('data-withdraw', '');
    button.textContent = ({ ro: 'Retrag acordul', en: 'Withdraw consent', ru: 'Отозвать согласие' })[lang.slice(0, 2)] || 'Withdraw consent';
    button.style.cssText = 'background:none;border:0;color:inherit;font:inherit;text-decoration:underline;cursor:pointer;padding:4px 0';
    button.addEventListener('click', () => window.wsodResetConsent(true));
    links.append(' · ', button);
  }

  function bootConsent() {
    addWithdrawal();
    window.dispatchEvent(new Event('dorian:statistics-accepted'));
    window.gtag('consent', 'update', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'granted'
    });
    loadGA();
    loadMeta();
    loadClarity();
  }

  function denyConsent() {
    window.gtag('consent', 'update', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied'
    });
    if (window.fbq) { try { window.fbq('consent', 'revoke'); } catch (e) {} }
    clearOptionalCookies();
  }

  function persist(choice) {
    try { localStorage.setItem(KEY, choice); } catch (e) {}
  }

  function showBanner() {
    var existing = document.getElementById('wsod-consent-banner');
    if (existing) existing.remove();
    var cookiesUrl = safePath(CFG.cookiesUrl, lang === 'ru' ? '/ru/politika-cookie.html' : (lang === 'en' ? '/en/cookie-policy.html' : '/politica-de-cookies.html'));
    var bar = document.createElement('aside');
    bar.id = 'wsod-consent-banner';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-live', 'polite');
    bar.setAttribute('aria-label', COPY.title);
    bar.style.cssText = 'position:fixed;bottom:14px;left:50%;transform:translateX(-50%);width:min(1000px,calc(100vw - 24px));box-sizing:border-box;max-height:calc(100dvh - 110px);overflow:auto;z-index:99999;padding:15px 18px;border-radius:18px;background:rgba(9,15,28,0.96);color:#f5f7ff;border:1px solid rgba(255,255,255,0.18);box-shadow:0 16px 40px rgba(0,0,0,0.42);font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:14px;line-height:1.5;backdrop-filter:blur(12px)';
    bar.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between">' +
      '<div style="flex:1 1 425px"><strong style="display:block;margin-bottom:5px;font-size:16px;color:#fff">' + COPY.title + '</strong> ' + COPY.text +
      ' <a href="' + cookiesUrl + '" style="color:#7dd3fc;text-decoration:underline;font-weight:700">' + COPY.policy + '</a>.</div>' +
      '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-inline:auto">' +
      '<button type="button" data-consent="rejected" style="padding:8px 14px;border-radius:999px;border:1px solid rgba(255,255,255,0.28);background:transparent;color:#fff;min-height:44px;min-width:108px;font-size:14px;font-weight:600;cursor:pointer">' + COPY.reject + '</button>' +
      '<button type="button" data-consent="accepted" style="padding:8px 18px;border-radius:999px;border:none;background:#38bdf8;color:#03121e;min-height:44px;min-width:108px;font-size:14px;font-weight:800;cursor:pointer">' + COPY.accept + '</button>' +
      '</div></div>';
    bar.addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('button[data-consent]') : null;
      if (!btn) return;
      var choice = btn.getAttribute('data-consent');
      persist(choice);
      bar.remove();
      if (choice === 'accepted') bootConsent(); else denyConsent();
    });
    document.body.appendChild(bar);
  }

  function init() {
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (!saved) {
      try {
        if (localStorage.getItem('dorian_cookie_consent_v2') === 'rejected') {
          saved = 'rejected';
          persist(saved);
        }
      } catch (_) {}
    }
    if (saved === 'accepted') { bootConsent(); return; }
    if (saved === 'rejected') { return; }
    showBanner();
  }

  window.addEventListener('storage', function (e) {
    if ((e.key === KEY || e.key === null) && e.newValue !== 'accepted') location.reload();
  });
  window.wsodOpenConsent = showBanner;
  window.wsodResetConsent = function (withdraw) {
    try { localStorage.removeItem('dorian_cookie_consent_v2'); localStorage.removeItem(KEY);
      if (withdraw === true) localStorage.setItem(KEY, 'rejected'); } catch (e) {}
    clearOptionalCookies();
    location.reload();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
