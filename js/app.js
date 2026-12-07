/* ========================================
   App — Scroll Observer, Nav, Smooth Scroll
   ======================================== */

(function () {
  'use strict';

  // --- Scroll Reveal ---
  const sections = document.querySelectorAll('.fade-in-section');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    sections.forEach((section) => observer.observe(section));
  } else {
    sections.forEach((s) => s.classList.add('visible'));
  }

  // --- Sticky Nav ---
  const nav = document.getElementById('nav');
  let lastScrollY = 0;

  function onScroll() {
    const scrollY = window.scrollY;
    if (scrollY > 50) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
    lastScrollY = scrollY;
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // --- Smooth Scroll for Nav Links ---
  document.querySelectorAll('.nav-links a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- 50-State Progress Grid ---
  const grid = document.getElementById('state-grid');
  if (grid) {
    const done = Number(grid.dataset.done) || 0;
    const total = Number(grid.dataset.total) || 50;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < total; i++) {
      const cell = document.createElement('span');
      cell.className = 'state-cell' + (i < done ? ' done' : i === done ? ' next' : '');
      frag.appendChild(cell);
    }
    grid.appendChild(frag);
  }

  // --- Hero Lissajous Curve (x = sin(3t + φ), y = sin(4t)) ---
  const scopePath = document.getElementById('hero-scope-path');
  if (scopePath) {
    const STEPS = 600;
    const draw = (phase) => {
      let d = '';
      for (let i = 0; i <= STEPS; i++) {
        const t = (i / STEPS) * Math.PI * 2;
        const x = Math.sin(3 * t + phase).toFixed(4);
        const y = (-Math.sin(4 * t)).toFixed(4);
        d += (i === 0 ? 'M' : 'L') + x + ' ' + y;
      }
      scopePath.setAttribute('d', d);
    };

    draw(Math.PI / 4);

    if (!reduceMotion) {
      const hero = document.getElementById('hero');
      let visible = true;
      if ('IntersectionObserver' in window && hero) {
        new IntersectionObserver((entries) => {
          visible = entries[0].isIntersecting;
        }).observe(hero);
      }
      const start = performance.now();
      const tick = (now) => {
        if (visible && !document.hidden) {
          draw(Math.PI / 4 + (now - start) / 6000);
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }
})();
