/* =============================================
   KANT — Main JavaScript
   Sliders · Reveal · Particles · Nav · Tabs
============================================= */

document.addEventListener('DOMContentLoaded', () => {

  // ── NAVBAR SCROLL ─────────────────────────────────────
  const navbar = document.getElementById('navbar');
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  // ── MOBILE NAV TOGGLE ─────────────────────────────────
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.querySelector('.nav-links');
  navToggle?.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    const spans = navToggle.querySelectorAll('span');
    const open  = navLinks.classList.contains('open');
    spans[0].style.transform = open ? 'rotate(45deg) translate(5px,5px)' : '';
    spans[1].style.opacity   = open ? '0' : '1';
    spans[2].style.transform = open ? 'rotate(-45deg) translate(5px,-5px)' : '';
  });
  // Close on link click
  navLinks?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => navLinks.classList.remove('open'));
  });

  // ── REVEAL ON SCROLL ──────────────────────────────────
  const revealEls = document.querySelectorAll('.reveal');
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        // stagger siblings
        const siblings = Array.from(e.target.parentElement.querySelectorAll('.reveal'));
        const idx = siblings.indexOf(e.target);
        setTimeout(() => {
          e.target.classList.add('visible');
        }, idx * 80);
        revealObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => revealObs.observe(el));

  // ── SLIDER SYSTEM ─────────────────────────────────────
  const sliders = {};

  function initSlider(trackId) {
    const track = document.getElementById(trackId);
    if (!track) return;

    const items = track.children;
    const count = items.length;
    let current = 0;

    // Build dots
    const dotsContainers = document.querySelectorAll(`[data-slider="${trackId}"] ~ .slider-controls .slider-dots,
      .slider-controls [data-slider="${trackId}"]`);

    // Find controls for this slider
    const allControls  = document.querySelectorAll(`.slider-controls`);
    let myControls = null;
    allControls.forEach(ctrl => {
      const btns = ctrl.querySelectorAll('[data-slider]');
      if (btns.length && btns[0].dataset.slider === trackId) myControls = ctrl;
    });

    const dotsContainer = myControls?.querySelector('.slider-dots');
    const dots = [];
    if (dotsContainer) {
      for (let i = 0; i < count; i++) {
        const dot = document.createElement('div');
        dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
        dot.addEventListener('click', () => goTo(i));
        dotsContainer.appendChild(dot);
        dots.push(dot);
      }
    }

    function goTo(idx) {
      current = Math.max(0, Math.min(count - 1, idx));
      // Responsive: how many visible?
      const visibleCount = getVisibleCount();
      const maxOffset    = count - visibleCount;
      const safeIdx      = Math.min(current, maxOffset);
      const itemW        = items[0].offsetWidth + 24; // gap = 24px
      track.style.transform = `translateX(-${safeIdx * itemW}px)`;
      dots.forEach((d, i) => d.classList.toggle('active', i === current));
    }

    function getVisibleCount() {
      if (window.innerWidth < 700) return 1;
      if (window.innerWidth < 900) return 1;
      return 3;
    }

    function prev() { goTo(current - 1); }
    function next() { goTo(current + 1); }

    // Buttons
    myControls?.querySelectorAll('.slider-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const dir = parseInt(btn.dataset.dir);
        dir === -1 ? prev() : next();
      });
    });

    // Touch / drag
    let startX = 0, isDragging = false;
    track.addEventListener('touchstart', e => {
      startX = e.touches[0].clientX;
      isDragging = true;
    }, { passive: true });
    track.addEventListener('touchend', e => {
      if (!isDragging) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) dx < 0 ? next() : prev();
      isDragging = false;
    });

    // Mouse drag
    let mouseStartX = 0;
    track.addEventListener('mousedown', e => {
      mouseStartX = e.clientX;
    });
    track.addEventListener('mouseup', e => {
      const dx = e.clientX - mouseStartX;
      if (Math.abs(dx) > 40) dx < 0 ? next() : prev();
    });

    // Recalc on resize
    window.addEventListener('resize', () => goTo(current));

    // Auto-play
    let timer = setInterval(() => next(), 5000);
    track.addEventListener('mouseenter', () => clearInterval(timer));
    track.addEventListener('mouseleave', () => {
      clearInterval(timer);
      timer = setInterval(() => next(), 5000);
    });

    sliders[trackId] = { goTo, prev, next };
  }

  initSlider('contextSlider');
  initSlider('metaSlider');

  // ── TABS ──────────────────────────────────────────────
  const tabBtns   = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      tabBtns.forEach(b => b.classList.remove('active'));
      tabPanels.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(target)?.classList.add('active');
    });
  });

  // ── HERO PARTICLES ────────────────────────────────────
  const particleContainer = document.getElementById('particles');
  if (particleContainer && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (let i = 0; i < 28; i++) {
      const p    = document.createElement('div');
      const size = Math.random() * 2.5 + 1;
      p.className = 'particle';
      Object.assign(p.style, {
        width:            `${size}px`,
        height:           `${size}px`,
        left:             `${Math.random() * 100}%`,
        bottom:           `-${size}px`,
        animationDuration:`${Math.random() * 18 + 12}s`,
        animationDelay:   `${Math.random() * 10}s`,
        opacity:          '0',
      });
      particleContainer.appendChild(p);
    }
  }

  // ── TIMELINE ANIMATE ──────────────────────────────────
  const timelineItems = document.querySelectorAll('.timeline-item');
  const tlObs = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => {
          e.target.style.opacity = '1';
          e.target.style.transform = 'translateX(0)';
        }, i * 120);
        tlObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });

  timelineItems.forEach(item => {
    item.style.opacity  = '0';
    item.style.transform = 'translateX(-24px)';
    item.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    tlObs.observe(item);
  });

  // ── SMOOTH ANCHOR LINKS ───────────────────────────────
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = 70;
      const top    = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  // ── HERO TITLE WORD-BY-WORD ANIMATE ───────────────────
  const heroTitle = document.querySelector('.hero-title-line');
  if (heroTitle) {
    heroTitle.style.opacity    = '0';
    heroTitle.style.transform  = 'translateY(20px)';
    heroTitle.style.transition = 'opacity 1s ease 0.3s, transform 1s ease 0.3s';
    setTimeout(() => {
      heroTitle.style.opacity   = '1';
      heroTitle.style.transform = 'none';
    }, 100);
  }
  const heroSub = document.querySelector('.hero-title-sub');
  if (heroSub) {
    heroSub.style.opacity    = '0';
    heroSub.style.transform  = 'translateY(20px)';
    heroSub.style.transition = 'opacity 1s ease 0.55s, transform 1s ease 0.55s';
    setTimeout(() => {
      heroSub.style.opacity   = '1';
      heroSub.style.transform = 'none';
    }, 100);
  }
  const heroDesc = document.querySelector('.hero-desc');
  if (heroDesc) {
    heroDesc.style.opacity    = '0';
    heroDesc.style.transition = 'opacity 1s ease 0.85s';
    setTimeout(() => { heroDesc.style.opacity = '1'; }, 100);
  }
  const heroActions = document.querySelector('.hero-actions');
  if (heroActions) {
    heroActions.style.opacity    = '0';
    heroActions.style.transition = 'opacity 1s ease 1.1s';
    setTimeout(() => { heroActions.style.opacity = '1'; }, 100);
  }

  // ── ACTIVE NAV LINK HIGHLIGHT ─────────────────────────
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a');

  const activeObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        navAnchors.forEach(a => {
          a.style.color = '';
          if (a.getAttribute('href') === `#${e.target.id}`) {
            a.style.color = 'var(--gold)';
          }
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => activeObs.observe(s));

});