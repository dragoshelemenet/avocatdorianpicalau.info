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
})();

/* Interactive Case Selector & Subtle Scroll Reveal (v9) */
(function initCaseSelector() {
  const tabs = document.querySelectorAll('.case-tab');
  const panels = document.querySelectorAll('.case-panel');
  if (tabs.length && panels.length) {
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-case');
        tabs.forEach(t => {
          const active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        panels.forEach(p => {
          const match = p.getAttribute('data-panel') === target;
          p.classList.toggle('active', match);
          p.hidden = !match;
        });
      });
    });
  }
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    const els = document.querySelectorAll('.service-card, .domain-chip, .guides-card, .faq-cta-card');
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in-view');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.08 });
    els.forEach(el => {
      el.classList.add('reveal-ready');
      io.observe(el);
    });
  }
})();
