/* ========================================
   Hero REPL — a tiny fake shell
   ======================================== */

(function () {
  'use strict';

  var form = document.getElementById('repl-form');
  var input = document.getElementById('repl-input');
  var log = document.getElementById('repl-log');
  var repl = document.getElementById('repl');
  if (!form || !input || !log) return;

  var PROMPT_HOST = 'guest@laurendi';
  var cwd = ['jl'];        // path segments below ~ (the site lives in ~/jl)
  var history = [];
  var histIndex = 0;

  var LINKS = {
    github: 'https://github.com/jlaurendi',
    linkedin: 'https://linkedin.com/in/jlaurendi',
    map: 'https://jlaurendi.github.io/jl-50-states/',
    parks: 'https://jlaurendi.github.io/national-park-tracker/',
    ultras: 'https://jlaurendi.github.io/50-states-100-miler/',
    aoc: 'https://github.com/jlaurendi/advent-of-code'
  };

  // Top-level directories that correspond to a section of the page.
  var SECTIONS = { about: '#about', experience: '#experience', projects: '#projects', aoc: '#aoc', running: '#running' };

  // --- Output helpers ---------------------------------------------------

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function link(label, href) {
    var a = el('a', null, label);
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  }

  function cwdString() {
    return '~' + (cwd.length ? '/' + cwd.join('/') : '');
  }

  function promptLabel() {
    var frag = document.createDocumentFragment();
    frag.appendChild(el('span', 'prompt-host', PROMPT_HOST));
    frag.appendChild(document.createTextNode(':'));
    frag.appendChild(el('span', 'prompt-dir', cwdString()));
    frag.appendChild(document.createTextNode('$ '));
    return frag;
  }

  function echoCommand(cmd) {
    var p = el('p', 'prompt');
    p.appendChild(promptLabel());
    p.appendChild(document.createTextNode(cmd));
    log.appendChild(p);
  }

  // `parts` is a string or an array of strings / nodes.
  function print(parts, className) {
    var p = el('p', 'repl-out' + (className ? ' ' + className : ''));
    [].concat(parts).forEach(function (part) {
      p.appendChild(typeof part === 'string' ? document.createTextNode(part) : part);
    });
    log.appendChild(p);
    return p;
  }

  function printErr(text) { return print(text, 'repl-err'); }

  function listing(names) {
    var p = el('p', 'repl-out repl-cols');
    names.forEach(function (name) {
      p.appendChild(el('span', /\/$/.test(name) ? 'repl-dir' : null, name));
    });
    log.appendChild(p);
  }

  function scrollTo(selector) {
    var target = document.querySelector(selector);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // --- Virtual filesystem (built from the page, so it stays in sync) ----

  function dir(children) { return { type: 'dir', children: children }; }
  function file(read, url) { return { type: 'file', read: read, url: url }; }

  function slugify(text) {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  // Text of a node, rendering <sup>n</sup> as ^n.
  function plainText(node) {
    if (!node) return '';
    var clone = node.cloneNode(true);
    clone.querySelectorAll('sup').forEach(function (s) { s.textContent = '^' + s.textContent; });
    return clone.textContent.replace(/\s+/g, ' ').trim();
  }

  function buildExperience() {
    var entries = {};
    document.querySelectorAll('.log-item').forEach(function (item) {
      var companyEl = item.querySelector('.log-company');
      var roleEl = item.querySelector('.log-role');
      if (!companyEl || !roleEl) return;
      var company = plainText(companyEl);
      var role = (roleEl.firstChild ? roleEl.firstChild.textContent : '').trim();
      var dates = plainText(item.querySelector('.log-date'));
      var desc = plainText(item.querySelector('.log-desc'));
      entries[slugify(company)] = file(function () {
        return role + ' @ ' + company + '\n' + dates + '\n' + desc;
      });
    });
    return entries;
  }

  function buildProjects() {
    var entries = {};
    document.querySelectorAll('.project-card').forEach(function (card) {
      var title = plainText(card.querySelector('.project-title'));
      var desc = plainText(card.querySelector('.project-desc'));
      var url = card.href;
      entries[slugify(title)] = file(function () {
        return [title + '\n' + desc + '\n', link(url.replace(/^https?:\/\//, ''), url)];
      }, url);
    });
    return entries;
  }

  var aboutTxt = file(function () { return plainText(document.querySelector('#about .prose')); });
  var prTxt = file(function () { return 'Berlin Marathon — 3:01:04. 65 seconds from sub-3. Working on it.'; });
  var statesTxt = file(function () {
    var done = window.SITE.statesDone;
    var total = window.SITE.statesTotal;
    return done + '/' + total + ' states run. ' + (total - done) + ' to go.';
  });

  // Filled in by js/aoc.js once aoc.json loads.
  var aocData = null;
  if (window.AOC) window.AOC.then(function (data) { aocData = data; });

  var aocTxt = file(function () {
    if (!aocData) return ['Calendar unavailable right now. Solutions: ', link('github.com/jlaurendi/advent-of-code', LINKS.aoc)];
    return aocData.years.map(function (y) {
      var have = {};
      y.solved.forEach(function (s) { have[s.day] = true; });
      var row = '';
      for (var d = 1; d <= y.days; d++) row += have[d] ? '*' : '.';
      return y.year + ' ' + row + Array(26 - y.days).join(' ') + ' ' + y.solved.length + '/' + y.days;
    }).join('\n');
  }, LINKS.aoc);

  var experience = buildExperience();
  function pick(names) {
    var out = {};
    names.forEach(function (n) { if (experience[n]) out[n] = experience[n]; });
    return out;
  }

  var SITE_DIR = dir({
    about: dir({ 'about.txt': aboutTxt }),
    experience: dir(experience),
    projects: dir(buildProjects()),
    aoc: dir({ 'stars.txt': aocTxt }),
    running: dir({ 'pr.txt': prTxt, 'states.txt': statesTxt }),
    roles: dir({
      'software-engineer': dir(pick(['airtable', 'superagent', 'onesignal', 'pushpage'])),
      founder: dir(pick(['bright-cellars'])),
      'marathon-runner': dir({ 'pr.txt': prTxt, 'states.txt': statesTxt })
    })
  });

  // ~ is /home/guest; the site itself is ~/jl, matching the nav logo.
  var ROOT = dir({ jl: SITE_DIR });

  // Resolve a path relative to cwd. Returns { node, segs } or null.
  function resolve(path) {
    path = path || '.';
    var segs = /^[~/]/.test(path) ? [] : cwd.slice();
    var parts = path.replace(/^~/, '').split('/');
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i];
      if (!part || part === '.') continue;
      if (part === '..') { segs.pop(); continue; }
      segs.push(part);
    }
    var node = ROOT;
    for (var j = 0; j < segs.length; j++) {
      if (node.type !== 'dir' || !Object.prototype.hasOwnProperty.call(node.children, segs[j])) return null;
      node = node.children[segs[j]];
    }
    // "foo/" on a file is an error, as in a real shell
    if (/\/$/.test(path) && node.type !== 'dir') return null;
    return { node: node, segs: segs };
  }

  function entryName(name, node) {
    return name + (node.type === 'dir' ? '/' : '');
  }

  function dirListing(node) {
    return Object.keys(node.children).map(function (name) {
      return entryName(name, node.children[name]);
    });
  }

  function operands(args) {
    return args.filter(function (a) { return a.charAt(0) !== '-'; });
  }

  // --- Commands ---------------------------------------------------------

  var COMMANDS = {
    help: {
      desc: 'list commands',
      run: function () {
        Object.keys(COMMANDS).forEach(function (name) {
          var c = COMMANDS[name];
          if (c.hidden) return;
          var row = print([el('span', 'repl-cmd', name.padEnd(10)), el('span', 'repl-dim', c.desc)]);
          row.style.marginBottom = '0';
        });
        print('');
      }
    },
    whoami: {
      desc: 'print the current user',
      run: function () { print('Joe Laurendi'); }
    },
    neofetch: {
      desc: 'show system info',
      run: function () {
        var body = document.getElementById('neofetch-body');
        if (!body) return printErr('neofetch: command not found');
        var copy = body.cloneNode(true);
        copy.removeAttribute('id');
        print(copy);
      }
    },
    ls: {
      desc: 'list directory contents',
      run: function (args) {
        var paths = operands(args);
        if (!paths.length) paths = ['.'];
        paths.forEach(function (path) {
          var r = resolve(path);
          if (!r) return printErr('ls: ' + path + ': No such file or directory');
          if (paths.length > 1) print(path + ':', 'repl-dim').style.marginBottom = '0';
          if (r.node.type === 'dir') listing(dirListing(r.node));
          else print(path);
        });
      }
    },
    cd: {
      desc: 'change directory (scrolls to that section)',
      run: function (args) {
        var path = operands(args)[0] || '~';
        var r = resolve(path);
        if (!r) return printErr('cd: no such file or directory: ' + path);
        if (r.node.type !== 'dir') return printErr('cd: not a directory: ' + path);
        cwd = r.segs;
        updateLabel();
        scrollTo((cwd[0] === 'jl' && SECTIONS[cwd[1]]) || '#hero');
      }
    },
    cat: {
      desc: 'print a file',
      run: function (args) {
        var paths = operands(args);
        if (!paths.length) return printErr('cat: missing file operand');
        paths.forEach(function (path) {
          var r = resolve(path);
          if (!r) return printErr('cat: ' + path + ': No such file or directory');
          if (r.node.type === 'dir') return printErr('cat: ' + path + ': Is a directory');
          print(r.node.read());
        });
      }
    },
    open: {
      desc: 'open a link or project (github, linkedin, map, parks, ultras, aoc)',
      run: function (args) {
        var target = operands(args)[0] || '';
        var url = LINKS[target.toLowerCase()];
        if (!url) {
          var r = resolve(target);
          if (target && r && r.node.url) url = r.node.url;
        }
        if (!url) return printErr('open: try one of: ' + Object.keys(LINKS).join(', ') + ', or a file in ~/jl/projects');
        print(['opening ', link(url.replace(/^https?:\/\//, ''), url), ' …']);
        window.open(url, '_blank', 'noopener');
      }
    },
    pwd: {
      desc: 'print working directory',
      run: function () { print('/home/guest' + (cwd.length ? '/' + cwd.join('/') : '')); }
    },
    echo: {
      desc: 'print arguments',
      run: function (args) { print(args.join(' ')); }
    },
    date: {
      desc: 'print the date',
      run: function () { print(new Date().toString()); }
    },
    history: {
      desc: 'show command history',
      run: function () {
        history.forEach(function (cmd, i) {
          print(String(i + 1).padStart(4) + '  ' + cmd).style.marginBottom = '0';
        });
        print('');
      }
    },
    clear: {
      desc: 'clear the screen',
      run: function () { log.innerHTML = ''; }
    },
    touch: {
      desc: 'touch grass',
      run: function (args) {
        if (args[0] !== 'grass') {
          return args[0]
            ? print('touched ' + args[0] + '. it felt like nothing.', 'repl-dim')
            : printErr('touch: missing file operand');
        }
        print('A wild encounter appeared!', 'repl-dim');
        if (typeof window.jlEncounter === 'function') window.jlEncounter();
      }
    },
    sudo: {
      hidden: true,
      run: function () { printErr('guest is not in the sudoers file. This incident will be reported.'); }
    },
    rm: {
      hidden: true,
      run: function () { printErr('rm: nice try.'); }
    },
    exit: {
      hidden: true,
      run: function () { print('There is no escape. Try `cd experience` instead.', 'repl-dim'); }
    },
    vim: {
      hidden: true,
      run: function () { print('You are now trapped in vim. (Just kidding. Try :q anyway.)', 'repl-dim'); }
    },
    ':q': { hidden: true, run: function () { print('Freedom.', 'repl-dim'); } },
    emacs: {
      hidden: true,
      run: function () { print('A fine operating system, lacking only a decent editor.', 'repl-dim'); }
    },
    make: {
      hidden: true,
      run: function (args) {
        if (args.join(' ') === 'me a sandwich') return printErr('What? Make it yourself.');
        printErr('make: *** No targets specified and no makefile found.  Stop.');
      }
    }
  };

  // --- Input handling ---------------------------------------------------

  function updateLabel() {
    var label = form.querySelector('label');
    label.textContent = '';
    label.appendChild(promptLabel());
    // promptLabel ends with "$ "; the form's gap supplies the space here
    label.lastChild.textContent = '$';
  }

  function execute(line) {
    echoCommand(line);
    var tokens = line.trim().split(/\s+/).filter(Boolean);
    if (!tokens.length) return;

    history.push(line);
    histIndex = history.length;

    var cmd = COMMANDS[tokens[0].toLowerCase()];
    if (!cmd) {
      printErr('command not found: ' + tokens[0] + '. Type \'help\' for a list.');
      return;
    }
    cmd.run(tokens.slice(1));
  }

  function scrollLog() {
    log.scrollTop = log.scrollHeight;
    log.classList.toggle('is-overflowing', log.scrollHeight > log.clientHeight);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var line = input.value;
    input.value = '';
    execute(line);
    scrollLog();
  });

  // --- Tab completion -----------------------------------------------------
  // Returns { candidates: [{ value, label }], partial } for the last token.

  function completions(value) {
    var tokens = value.split(' ');
    var partial = tokens[tokens.length - 1];

    if (tokens.length === 1) {
      return {
        partial: partial,
        candidates: Object.keys(COMMANDS)
          .filter(function (n) { return !COMMANDS[n].hidden && n.indexOf(partial) === 0; })
          .map(function (n) { return { value: n + ' ', label: n }; })
      };
    }

    var cmd = tokens[0].toLowerCase();
    var candidates = [];

    if (cmd === 'touch') {
      candidates = ['grass'].filter(function (n) { return n.indexOf(partial) === 0; })
        .map(function (n) { return { value: n + ' ', label: n }; });
    } else if (cmd === 'cd' || cmd === 'ls' || cmd === 'cat' || cmd === 'open') {
      var slash = partial.lastIndexOf('/');
      var dirPart = partial.slice(0, slash + 1);
      var namePart = partial.slice(slash + 1);
      var base = resolve(dirPart || '.');

      if (cmd === 'open' && !dirPart) {
        Object.keys(LINKS).forEach(function (n) {
          if (n.indexOf(namePart) === 0) candidates.push({ value: n + ' ', label: n });
        });
      }

      if (base && base.node.type === 'dir') {
        Object.keys(base.node.children).forEach(function (name) {
          var node = base.node.children[name];
          if (name.indexOf(namePart) !== 0) return;
          if (cmd === 'cd' && node.type !== 'dir') return;
          candidates.push({
            value: dirPart + name + (node.type === 'dir' ? '/' : ' '),
            label: entryName(name, node)
          });
        });
      }
    }

    return { partial: partial, candidates: candidates };
  }

  function commonPrefix(strings) {
    return strings.reduce(function (a, b) {
      var i = 0;
      while (i < a.length && i < b.length && a[i] === b[i]) i++;
      return a.slice(0, i);
    });
  }

  function replaceLastToken(value, replacement) {
    var i = value.lastIndexOf(' ');
    return value.slice(0, i + 1) + replacement;
  }

  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowUp') {
      if (!history.length) return;
      e.preventDefault();
      histIndex = Math.max(0, histIndex - 1);
      input.value = history[histIndex];
      requestAnimationFrame(function () { input.setSelectionRange(input.value.length, input.value.length); });
    } else if (e.key === 'ArrowDown') {
      if (!history.length) return;
      e.preventDefault();
      histIndex = Math.min(history.length, histIndex + 1);
      input.value = history[histIndex] || '';
    } else if (e.key === 'Tab') {
      if (!input.value) return; // let Tab move focus when empty
      e.preventDefault();
      var result = completions(input.value);
      var cands = result.candidates;
      if (cands.length === 1) {
        input.value = replaceLastToken(input.value, cands[0].value);
      } else if (cands.length > 1) {
        // Extend to the longest common prefix first, like bash
        var prefix = commonPrefix(cands.map(function (c) { return c.value.trimEnd(); }));
        if (prefix.length > result.partial.length) {
          input.value = replaceLastToken(input.value, prefix);
        } else {
          echoCommand(input.value);
          listing(cands.map(function (c) { return c.label; }));
          scrollLog();
        }
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      log.innerHTML = '';
      scrollLog();
    }
  });

  // Clicking anywhere in the REPL focuses the input (unless selecting text / clicking a link).
  repl.addEventListener('click', function (e) {
    if (e.target.closest('a')) return;
    if (window.getSelection && String(window.getSelection())) return;
    input.focus({ preventScroll: true });
  });
})();
