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
  // Consent choices are managed once by wsod-consent.js on every page.
  // WSOD Marketing Hub — Cookieless Pulse v2 Analytics (s: 'dorian')
  // =========================================================================
  let pulseStarted = false;
  function startPulse() {
    if (pulseStarted || !['avocatdorianpicalau.info', 'www.avocatdorianpicalau.info'].includes(location.hostname)) return;
    pulseStarted = true;
    const _t0 = Date.now();
    const _sid = Math.random().toString(36).slice(2, 10);
    let source = '';
    try {
      const referrer = new URL(document.referrer);
      if (['http:', 'https:'].includes(referrer.protocol)) source = referrer.origin;
    } catch {}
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
      try { if (localStorage.getItem('dorian_cookie_consent_v3') !== 'accepted') return; } catch { return; }
      try {
        const body = JSON.stringify({
          s: 'dorian',
          e: ev,
          p: new URL(document.querySelector('link[rel=canonical]')?.href || location.origin).pathname,
          r: ev === 'view' ? source : '',
          d: dur || 0,
          sc: ev === 'leave' ? _maxScroll : 0,
          lg: _lg,
          lb: lb || '',
          sid: _sid
        });
        fetch('https://wsod.cloud/api/public/pulse-hit', {
          method: 'POST', body, keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer'
        }).catch(() => {});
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
      if (h.startsWith('tel:')) _sendPulse('call', 0, 'Telefon');
      else if (h.includes('wa.me')) _sendPulse('lead', 0, 'WhatsApp');
      else if (h.includes('t.me')) _sendPulse('lead', 0, 'Telegram');
      else if (h.includes('maps.google.com')) _sendPulse('lead', 0, 'Google Maps');
      else if (h.startsWith('mailto:')) _sendPulse('lead', 0, 'Email');
    }, { passive: true });
  }
  window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
  window.addEventListener('dorian:statistics-accepted', startPulse);
  try { if (localStorage.getItem('dorian_cookie_consent_v3') === 'accepted') startPulse(); } catch {}
})();
