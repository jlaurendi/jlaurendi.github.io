/* ========================================
   §4 Advent of Code — draws the calendar from aoc.json, which a GitHub
   Action in the advent-of-code repo regenerates on every push.
   Exposes the data as window.AOC for the REPL.
   ======================================== */

(function () {
  'use strict';

  var cal = document.getElementById('aoc-cal');
  if (!cal || !window.SITE || !window.SITE.aocUrl) return;

  var LANGS = { python: 'Python', ruby: 'Ruby', rust: 'Rust' };

  // Puzzles unlock at midnight US Eastern (UTC-5 in December).
  function eastern() {
    var d = new Date(Date.now() - 5 * 3600 * 1000);
    return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
  }

  function summarize(data) {
    var solved = 0, complete = 0;
    data.years.forEach(function (y) {
      solved += y.solved.length;
      if (y.solved.length === y.days) complete++;
    });
    return { solved: solved, years: data.years.length, complete: complete };
  }

  function render(data) {
    var base = 'https://github.com/' + data.repo + '/tree/' + data.branch + '/';
    var now = eastern();
    var used = {};
    var frag = document.createDocumentFragment();

    data.years.forEach(function (y) {
      var label = document.createElement('span');
      label.className = 'aoc-year';
      label.textContent = y.year;
      frag.appendChild(label);

      var byDay = {};
      y.solved.forEach(function (s) { byDay[s.day] = s; });
      var live = now.year === y.year && now.month === 12;

      for (var day = 1; day <= y.days; day++) {
        var s = byDay[day];
        var cell;
        if (s) {
          var lang = s.langs[0];
          used[lang] = true;
          cell = document.createElement('a');
          cell.href = base + s.path;
          cell.target = '_blank';
          cell.rel = 'noopener noreferrer';
          cell.className = 'aoc-day lang-' + lang;
          cell.title = y.year + ' day ' + day + ' · ' + s.langs.map(function (l) { return LANGS[l] || l; }).join(', ');
          cell.setAttribute('aria-label', cell.title);
        } else {
          cell = document.createElement('span');
          cell.className = 'aoc-day' + (live && day === now.day ? ' next' : '');
          if (live && day === now.day) cell.title = 'Today’s puzzle — in progress';
        }
        cell.style.gridColumn = String(day + 1);
        frag.appendChild(cell);
      }
    });
    cal.appendChild(frag);

    var legend = document.getElementById('aoc-legend');
    if (legend) {
      Object.keys(LANGS).forEach(function (lang) {
        if (!used[lang]) return;
        var li = document.createElement('li');
        li.className = 'lang-' + lang;
        li.textContent = LANGS[lang];
        legend.appendChild(li);
      });
    }

    var totals = summarize(data);
    document.querySelectorAll('[data-aoc]').forEach(function (node) {
      var key = node.getAttribute('data-aoc');
      if (key in totals) node.textContent = totals[key];
    });
  }

  function fail() {
    var p = document.createElement('p');
    p.className = 'aoc-error';
    p.textContent = 'Couldn’t load the calendar right now. The solutions are on GitHub.';
    cal.parentNode.insertBefore(p, cal);
    var stats = document.querySelector('.aoc-stats');
    if (stats) stats.style.display = 'none';
  }

  window.AOC = fetch(window.SITE.aocUrl)
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (data) {
      render(data);
      return data;
    })
    .catch(function () {
      fail();
      return null;
    });
})();
