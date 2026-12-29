/* ==========================================================================
   Avocat Pîcălău Dorian — Shared Frontend Logic (RO / EN / RU)
   All Services, Practice Areas & Case Law are static SSR HTML pages for SEO.
   JS handles sticky header, mobile drawer, testimonials slider & review modal.
   ========================================================================== */

(function () {
  const lang = (document.documentElement.getAttribute('lang') || 'ro').toLowerCase();

  const UI = {
    ro: { readFull: 'Citește recenzia completă', dataSuffix: '' },
    en: { readFull: 'Read full review', dataSuffix: '_en' },
    ru: { readFull: 'Читать полностью', dataSuffix: '_ru' }
  }[lang] || { readFull: 'Citește recenzia completă', dataSuffix: '' };

  function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = html || '';
    return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
  }

  // Sticky Header + Active Section Highlight (homepage only)
  const header = document.getElementById('siteHeader');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const sections = Array.from(document.querySelectorAll('section[id], footer[id]'));

  function onScroll() {
    if (header) {
      header.classList.toggle('scrolled', window.scrollY > 24);
    }
    if (!sections.length) return;
    const scrollPos = window.scrollY + 150;
    let activeId = sections[0].id;
    for (const sec of sections) {
      if (sec.offsetTop <= scrollPos) {
        activeId = sec.id;
      }
    }
    navLinks.forEach((a) => {
      const href = a.getAttribute('href') || '';
      if (href.startsWith('#')) {
        a.classList.toggle('active', href === '#' + activeId);
      }
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile Menu Drawer
  const menuToggle = document.getElementById('menuToggle');
  const navRight = document.getElementById('navRight');
  if (menuToggle && navRight) {
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navRight.classList.contains('open')) {
        navRight.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.focus();
      }
    });
    menuToggle.addEventListener('click', () => {
      const open = navRight.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });
    navRight.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navRight.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('click', (e) => {
      if (navRight.classList.contains('open') && !navRight.contains(e.target) && !menuToggle.contains(e.target)) {
        navRight.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Modal for long testimonials
  const modalBackdrop = document.getElementById('siteModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalClose = document.getElementById('modalClose');

  function openModal(title, html) {
    if (!modalBackdrop) return;
    modalTitle.textContent = stripHtml(title);
    modalBody.innerHTML = `<p>${html}</p>`;
    modalBackdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // Load Testimonials (3-Card Carousel on Desktop, 1 on Mobile)
  async function loadTestimonials() {
    const grid = document.getElementById('testimonialsGrid');
    const counterEl = document.getElementById('testimonialCounter');
    const prevBtn = document.getElementById('testimonialPrev');
    const nextBtn = document.getElementById('testimonialNext');
    if (!grid) return;

    try {
      const res = await fetch(`/data/testimonials${UI.dataSuffix}.json`);
      const items = await res.json();
      if (!items.length) return;

      let page = 0;
      let timer = null;

      function perPage() {
        return window.innerWidth <= 860 ? 1 : 3;
      }

      function render() {
        const size = perPage();
        const totalPages = Math.ceil(items.length / size);
        if (page >= totalPages) page = 0;
        const slice = items.slice(page * size, page * size + size);

        grid.innerHTML = '';
        slice.forEach((item) => {
          const cleanQuote = stripHtml(item.quote);
          const isLong = cleanQuote.length > 210;
          const card = document.createElement('article');
          card.className = 'testimonial-card';
          card.innerHTML = `
            <div>

              <p class="testimonial-quote">${isLong ? `„${cleanQuote.slice(0, 210).trim()}…”` : `„${cleanQuote}”`}</p>
            </div>
            <div>
              <div class="testimonial-author">${item.author || ''}</div>
              ${isLong ? `<button type="button" class="btn-read-more-link">${UI.readFull}</button>` : ''}
            </div>
          `;
          const btn = card.querySelector('.btn-read-more-link');
          if (btn) {
            btn.addEventListener('click', () => openModal(item.author, item.quote));
          }
          grid.appendChild(card);
        });

        if (counterEl) counterEl.textContent = `${page + 1} / ${totalPages}`;
      }

      function next() {
        const totalPages = Math.ceil(items.length / perPage());
        page = (page + 1) % totalPages;
        render();
      }
      function prev() {
        const totalPages = Math.ceil(items.length / perPage());
        page = (page - 1 + totalPages) % totalPages;
        render();
      }
      function resetTimer() {
        if (timer) clearInterval(timer);
        timer = setInterval(next, 8500);
      }

      if (prevBtn) prevBtn.addEventListener('click', () => { prev(); resetTimer(); });
      if (nextBtn) nextBtn.addEventListener('click', () => { next(); resetTimer(); });
      window.addEventListener('resize', render);

      render();
      resetTimer();
    } catch (err) {
      console.error('Failed to load testimonials:', err);
    }
  }

  loadTestimonials();

  // =========================================================================
  // GDPR Cookie Consent Banner (RO / EN / RU)
  // =========================================================================
  const CONSENT_KEY = 'dp_cookie_consent_v1';
  const COOKIE_COPY = {
    ro: {
      text: 'Acest site folosește cookie-uri esențiale pentru funcționare corectă și opționale pentru îmbunătățirea experienței. Puteți alege ce acceptați.',
      accept: 'Acceptă',
      essential: 'Doar Esențiale'
    },
    en: {
      text: 'This website uses essential cookies for proper operation and optional cookies to improve your experience. You can choose your preference.',
      accept: 'Accept',
      essential: 'Essential Only'
    },
    ru: {
      text: 'Этот сайт использует необходимые файлы cookie для корректной работы и дополнительные для улучшения удобства. Вы можете выбрать настройки.',
      accept: 'Принять',
      essential: 'Только необходимые'
    }
  }[lang] || {
    text: 'Acest site folosește cookie-uri esențiale pentru funcționare corectă și opționale pentru îmbunătățirea experienței.',
    accept: 'Acceptă',
    essential: 'Doar Esențiale'
  };

  function renderCookieBanner() {
    if (document.getElementById('cookieBanner')) return;
    const el = document.createElement('div');
    el.id = 'cookieBanner';
    el.className = 'cookie-banner';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Cookie preferences');
    el.innerHTML = `
      <p>${COOKIE_COPY.text}</p>
      <div class="cookie-actions">
        <button type="button" class="cookie-btn-accept" id="cookieAccept">${COOKIE_COPY.accept}</button>
        <button type="button" class="cookie-btn-essential" id="cookieEssential">${COOKIE_COPY.essential}</button>
      </div>
    `;
    document.body.appendChild(el);
    const save = (val) => {
      try { localStorage.setItem(CONSENT_KEY, val); } catch {}
      el.remove();
    };
    document.getElementById('cookieAccept').addEventListener('click', () => save('accepted'));
    document.getElementById('cookieEssential').addEventListener('click', () => save('rejected'));
  }

  let savedConsent = null;
  try { savedConsent = localStorage.getItem(CONSENT_KEY); } catch {}
  if (savedConsent !== 'accepted' && savedConsent !== 'rejected') {
    renderCookieBanner();
  }

  // =========================================================================
  // WSOD Marketing Hub — Cookieless Pulse v2 Analytics (s: 'dorian')
  // =========================================================================
  const _t0 = Date.now();
  const _sid = Math.random().toString(36).slice(2, 10);
  const _qs = new URLSearchParams(location.search);
  const _utm = [_qs.get('utm_source'), _qs.get('utm_campaign'), _qs.get('utm_content')].filter(Boolean).join(' / ').slice(0, 60);
  const _vw = (screen.width || innerWidth) + 'x' + (screen.height || innerHeight);
  const _lg = navigator.language || '';
  let _maxScroll = 0;

  const _measureScroll = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    if (h > 0) {
      const pct = Math.min(100, Math.round((scrollY / h) * 100));
      if (pct > _maxScroll) _maxScroll = pct;
    }
  };

  const _sendPulse = (ev, dur, lb) => {
    try {
      const body = JSON.stringify({
        s: 'dorian',
        e: ev,
        p: location.pathname || '/',
        r: ev === 'view' ? (document.referrer || '') : '',
        d: dur || 0,
        sc: ev === 'leave' ? _maxScroll : 0,
        lg: _lg,
        vw: _vw,
        utm: ev === 'view' ? _utm : '',
        lb: lb || '',
        sid: _sid
      });
      if (navigator.sendBeacon) {
        navigator.sendBeacon('https://wsod.cloud/api/public/pulse-hit', new Blob([body], { type: 'text/plain' }));
      } else {
        fetch('https://wsod.cloud/api/public/pulse-hit', { method: 'POST', body, keepalive: true, mode: 'cors' });
      }
    } catch {}
  };

  _sendPulse('view', 0, '');
  addEventListener('scroll', _measureScroll, { passive: true });
  let _left = false;
  const _onLeave = () => {
    if (_left) return;
    _left = true;
    _measureScroll();
    const sec = Math.round((Date.now() - _t0) / 1000);
    if (sec >= 1) _sendPulse('leave', sec, '');
  };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') _onLeave(); });
  window.addEventListener('pagehide', _onLeave);

  document.addEventListener('click', (e) => {
    const el = e.target.closest && e.target.closest('a,button');
    if (!el) return;
    const h = el.getAttribute('href') || '';
    const txt = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 36);
    if (h.startsWith('tel:')) _sendPulse('call', 0, 'Telefon');
    else if (h.includes('wa.me')) _sendPulse('lead', 0, 'WhatsApp');
    else if (h.includes('t.me')) _sendPulse('lead', 0, 'Telegram');
    else if (h.includes('maps.google.com')) _sendPulse('lead', 0, 'Google Maps');
    else if (h.startsWith('mailto:')) _sendPulse('lead', 0, 'Email');
    else if (txt && el.tagName === 'BUTTON') _sendPulse('click', 0, txt);
  }, { passive: true });
})();
