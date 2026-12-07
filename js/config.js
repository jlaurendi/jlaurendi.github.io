/* ========================================
   Site config — the one place to update numbers that appear across the page.
   Elements marked data-site="<key>" are filled in from here on load.
   ======================================== */

window.SITE = {
  statesDone: 28,
  statesTotal: 50,
  // Written by a GitHub Action in the advent-of-code repo on every push.
  aocUrl: 'https://raw.githubusercontent.com/jlaurendi/advent-of-code/main/aoc.json'
};

(function () {
  'use strict';
  var s = window.SITE;
  var values = {
    statesDone: s.statesDone,
    statesTotal: s.statesTotal,
    statesLeft: s.statesTotal - s.statesDone
  };
  document.querySelectorAll('[data-site]').forEach(function (node) {
    var key = node.getAttribute('data-site');
    if (key in values) node.textContent = values[key];
  });
})();
