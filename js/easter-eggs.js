/* ========================================
   Easter Eggs
   ======================================== */

(function () {
  'use strict';

  // Respect reduced motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ===== 1. Console Message — Tao Te Ching Ch.9 + Konami =====
  console.log(
    '功成身退，天之道也。\n' +
    'Do your work, then step back — the only path to serenity.\n' +
    '\n' +
    '⇧⇧⇩⇩⇦⇨⇦⇨ＢＡ'
  );

  // ===== 2. Konami Code =====
  var konamiSequence = [
    'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
    'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
    'KeyB', 'KeyA'
  ];
  var konamiIndex = 0;

  var overlay = document.getElementById('konami-overlay');
  var flash = document.getElementById('konami-flash');
  var pokemonDisplay = document.getElementById('konami-pokemon');
  var pokemonNameEl = document.getElementById('konami-pokemon-name');
  var pokemonArtEl = document.getElementById('konami-pokemon-art');
  var closeBtn = document.getElementById('konami-close');

  var PIXEL_SIZE = 10;

  // Pixel art sprites — each char maps to a palette color, '.' = transparent
  var family = {
    joe: {
      name: 'Charizard',
      palette: { o: '#F08030', r: '#E04028', c: '#F8D878', d: '#705028' },
      grid: [
        '..d..........d..',
        '..dd........dd..',
        '...oooooooooo...',
        '..oooooooooooo..',
        '..oodoooooodoo..',
        '...oooooooooo...',
        '....ooocccoo....',
        '.r..oooooooo..r.',
        'rr..oooooooo..rr',
        'rrr.oooooooo.rrr',
        '.r...oooooo...r.',
        '.....oooooo.....',
        '....oo....oo....',
        '....oo....oo....',
        '....dd....dd....',
        '..........rrc...'
      ]
    },
    diana: {
      name: 'Eevee',
      palette: { b: '#C09050', c: '#F8E8C0', d: '#705028' },
      grid: [
        'dd..........dd',
        'dbd........dbd',
        '.bbb......bbb.',
        '..bbb....bbb..',
        '...bbbbbbbb...',
        '..bbbbbbbbbb..',
        '..bbdbbbbdbb..',
        '..bbbbbbbbbb..',
        '...bbbbbbbb...',
        '..cccccccccc..',
        '.cccccccccccc.',
        '..cccccccccc..',
        '...bbbbbbbb...',
        '...bb....bb...'
      ]
    },
    basil: {
      name: 'Pikachu',
      palette: { y: '#F8D030', d: '#282828', r: '#E04038' },
      grid: [
        '.dd........dd.',
        '.dyd......dyd.',
        '..yy......yy..',
        '..yyy....yyy..',
        '...yyyyyyyy...',
        '..yyyyyyyyyy..',
        '..yydyyyydyy..',
        '..yyyyyyyyyy..',
        '..yryyyyyyry..',
        '...yyyyyyyy...',
        '..yyyyyyyyyy..',
        '..yyyyyyyyyy..',
        '...yy....yy...',
        '...yy....yy...'
      ]
    },
    gio: {
      name: 'Squirtle',
      palette: { b: '#68B8D8', c: '#F0D8A0', d: '#384048' },
      grid: [
        '.....bbbb.....',
        '...bbbbbbbb...',
        '..bbbbbbbbbb..',
        '..bbdbbbbdbb..',
        '..bbbbbbbbbb..',
        '...bccccccb...',
        '....cccccc....',
        '...cccccccc...',
        '..bbccccccbb..',
        '..bb.cccc.bb..',
        '...bb....bb...',
        '...bb....bb...',
        '...dd....dd...',
        '..............'
      ]
    }
  };

  function renderPixelArt(grid, palette, size) {
    var shadows = [];
    for (var r = 0; r < grid.length; r++) {
      for (var c = 0; c < grid[r].length; c++) {
        var ch = grid[r][c];
        if (ch !== '.' && palette[ch]) {
          shadows.push((c * size) + 'px ' + (r * size) + 'px 0 0 ' + palette[ch]);
        }
      }
    }
    var pixel = document.createElement('div');
    pixel.style.width = size + 'px';
    pixel.style.height = size + 'px';
    pixel.style.boxShadow = shadows.join(',');
    var wrap = document.createElement('div');
    wrap.style.width = (grid[0].length * size) + 'px';
    wrap.style.height = (grid.length * size) + 'px';
    wrap.appendChild(pixel);
    return wrap;
  }

  document.addEventListener('keydown', function (e) {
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
    overlay.inert = false;
    overlay.classList.add('active');
    flash.classList.add('flash');
    pokemonDisplay.style.display = 'none';
    pokemonNameEl.textContent = '';
    pokemonArtEl.innerHTML = '';
    document.body.style.overflow = 'hidden';

    setTimeout(function () { flash.classList.remove('flash'); }, 600);
  }

  function hideKonami() {
    overlay.classList.remove('active');
    overlay.inert = true;
    document.body.style.overflow = '';
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', hideKonami);
  }

  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) hideKonami();
  });

  function selectMember(key) {
    var pokemon = family[key];
    if (!pokemon) return;
    pokemonNameEl.textContent = key.toUpperCase() + ' chose ' + pokemon.name + '!';
    pokemonArtEl.innerHTML = '';
    pokemonArtEl.appendChild(renderPixelArt(pokemon.grid, pokemon.palette, PIXEL_SIZE));
    pokemonDisplay.style.display = 'block';
  }

  document.querySelectorAll('.konami-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      selectMember(btn.dataset.member);
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && overlay.classList.contains('active')) {
      hideKonami();
    }
  });

  // ===== 3. Tall Grass =====
  var tallGrass = document.getElementById('tall-grass');
  var memberKeys = Object.keys(family);

  var firstGrassClick = true;

  function randomEncounter() {
    var key = memberKeys[Math.floor(Math.random() * memberKeys.length)];
    showKonami();
    selectMember(key);
  }

  // Used by the hero REPL's `touch grass` command.
  window.jlEncounter = randomEncounter;

  if (tallGrass) {
    tallGrass.addEventListener('click', function () {
      if (firstGrassClick || Math.random() < 0.33) {
        firstGrassClick = false;
        randomEncounter();
      }
    });
  }

  // ===== 4. PR Counter =====
  var prTime = document.getElementById('pr-time');
  var counting = false;

  if (prTime) {
    prTime.addEventListener('click', function () {
      if (counting) return;
      counting = true;
      prTime.classList.add('counting');

      var targetSeconds = 3 * 3600 + 1 * 60 + 4; // 3:01:04 = 10864 seconds
      var duration = 3000;
      var startTime = performance.now();

      function updateCounter(now) {
        var elapsed = now - startTime;
        var progress = Math.min(elapsed / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        var currentSeconds = Math.round(eased * targetSeconds);

        var h = Math.floor(currentSeconds / 3600);
        var m = Math.floor((currentSeconds % 3600) / 60);
        var s = currentSeconds % 60;

        prTime.textContent =
          h + ':' +
          String(m).padStart(2, '0') + ':' +
          String(s).padStart(2, '0');

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        } else {
          prTime.textContent = '3:01:04';
          setTimeout(function () {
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
