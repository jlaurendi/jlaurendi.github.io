/* ========================================
   Easter Eggs
   ======================================== */

(function () {
  'use strict';

  // Respect reduced motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ===== 1. Console Message =====
  console.log(
    '%c Hey there! 👀 %c\n' +
    '%c Try the Konami Code... ↑↑↓↓←→←→BA %c',
    'background: #0ea5e9; color: #0f172a; font-size: 16px; font-weight: bold; padding: 4px 8px; border-radius: 4px;',
    '',
    'color: #8b5cf6; font-size: 12px;',
    ''
  );

  // ===== 2. Konami Code =====
  const konamiSequence = [
    'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
    'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
    'KeyB', 'KeyA'
  ];
  let konamiIndex = 0;

  const overlay = document.getElementById('konami-overlay');
  const flash = document.getElementById('konami-flash');
  const responseEl = document.getElementById('konami-response');
  const closeBtn = document.getElementById('konami-close');

  const responses = {
    fight: "JOE used MARATHON. It's super effective! (but his knees hurt...)",
    catch: "You threw a Pok\u00e9 Ball! JOE broke free. He's too caffeinated to catch.",
    run: "Can't escape! JOE runs a 3:01 marathon\u2014he's faster than you."
  };

  document.addEventListener('keydown', (e) => {
    if (e.code === konamiSequence[konamiIndex]) {
      konamiIndex++;
      if (konamiIndex === konamiSequence.length) {
        konamiIndex = 0;
        showKonami();
      }
    } else {
      konamiIndex = 0;
    }
  });

  function showKonami() {
    overlay.classList.add('active');
    flash.classList.add('flash');
    responseEl.textContent = '';
    document.body.style.overflow = 'hidden';

    setTimeout(() => flash.classList.remove('flash'), 600);
  }

  function hideKonami() {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', hideKonami);
  }

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) hideKonami();
  });

  document.querySelectorAll('.konami-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.action;
      responseEl.style.opacity = '0';
      setTimeout(() => {
        responseEl.textContent = responses[action] || '';
        responseEl.style.opacity = '1';
      }, 150);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('active')) {
      hideKonami();
    }
  });

  // ===== 3. Running Figure =====
  if (!prefersReducedMotion) {
    const runner = document.getElementById('runner-sprite');

    function sendRunner() {
      runner.classList.remove('running');
      // Force reflow
      void runner.offsetWidth;
      runner.classList.add('running');

      setTimeout(() => {
        runner.classList.remove('running');
      }, 8200);

      scheduleNextRun();
    }

    function scheduleNextRun() {
      const delay = 45000 + Math.random() * 45000; // 45-90 seconds
      setTimeout(sendRunner, delay);
    }

    // First run after 10-20 seconds
    setTimeout(sendRunner, 10000 + Math.random() * 10000);
  }

  // ===== 4. Tall Grass =====
  const tallGrass = document.getElementById('tall-grass');
  const pikachuPopup = document.getElementById('pikachu-popup');
  let grassClicks = 0;

  if (tallGrass && pikachuPopup) {
    tallGrass.addEventListener('click', () => {
      grassClicks++;
      if (grassClicks === 3) {
        grassClicks = 0;
        pikachuPopup.classList.add('active');
        setTimeout(() => {
          pikachuPopup.classList.remove('active');
        }, 2500);
      }
    });
  }

  // ===== 5. PR Counter =====
  const prTime = document.getElementById('pr-time');
  let counting = false;

  if (prTime) {
    prTime.addEventListener('click', () => {
      if (counting) return;
      counting = true;
      prTime.classList.add('counting');

      const targetSeconds = 3 * 3600 + 1 * 60 + 4; // 3:01:04 = 10864 seconds
      const duration = 3000; // 3 seconds for the whole animation
      const startTime = performance.now();

      function updateCounter(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Ease-out curve
        const eased = 1 - Math.pow(1 - progress, 3);
        const currentSeconds = Math.round(eased * targetSeconds);

        const h = Math.floor(currentSeconds / 3600);
        const m = Math.floor((currentSeconds % 3600) / 60);
        const s = currentSeconds % 60;

        prTime.textContent =
          h + ':' +
          String(m).padStart(2, '0') + ':' +
          String(s).padStart(2, '0');

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        } else {
          prTime.textContent = '3:01:04';
          setTimeout(() => {
            prTime.classList.remove('counting');
            counting = false;
          }, 1000);
        }
      }

      prTime.textContent = '0:00:00';
      requestAnimationFrame(updateCounter);
    });
  }
})();
