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

  // --- 50-State Progress Grid ---
  const grid = document.getElementById('state-grid');
  if (grid) {
    const { statesDone: done, statesTotal: total } = window.SITE;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < total; i++) {
      const cell = document.createElement('span');
      cell.className = 'state-cell' + (i < done ? ' done' : i === done ? ' next' : '');
      frag.appendChild(cell);
    }
    grid.appendChild(frag);
  }
})();
