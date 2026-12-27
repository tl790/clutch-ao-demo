// Runs the screens where staff open the accounts in the branch portal (<scenario>/branch/), and the online screens of the scenarios recorded in one
// piece (<scenario>/desktop/ and /phone/: the child's and the business account). window.REPLAY = { lane: 'branch' | 'desktop' | 'phone', staff: where the staff side starts, recipe, name, file, index,
// order: [[name, file, url], ...], jumps: { br, rc, ag, bc } (screens after this side, in ../story/), after: where the arrow goes from the last screen, home }.
(function () {
  var R = window.REPLAY, L = R.order, i = R.index, last = i === L.length - 1;
  var top = null; try { if (window.parent !== window && window.parent.REPLAY_SCREEN) top = window.parent; } catch (e) { /* other origin */ }
  var $ = function (q, r) { return Array.prototype.slice.call((r || document).querySelectorAll(q)); }, text = function (e) { return (e.textContent || '').replace(/\s+/g, ' ').trim(); };
  var get = function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, put = function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* private mode */ } };
  var leaving = false, go = function (to, how) { if (!to || leaving) return; leaving = true; put('replay-cart-how', how || 'click'); location.href = new URL(to, location.href).href; };
  var file = function (n) { return L[n] && L[n][1]; }, name = function (n) { return L[n] ? L[n][0] : ''; }, url = function (n) { return L[n] ? L[n][2] : ''; };
  // An open menu is a screen of its own when clicked through; the arrows pass it by.
  var LANE = R.lane, SITE = LANE !== 'branch', MENU = /^(new-menu|decide-outcome|menu-.*)$/, WAIT = /^card-processing$/;
  if (SITE) put('replay-cart-at-' + R.recipe, R.file);
  var step = function (d, arrow) { var n = i + d; while (arrow && MENU.test(name(n))) n += d; return n; };
  var view = function () { try { if (top && top.REPLAY_VIEW) return top.REPLAY_VIEW(); } catch (e) { /* opened on its own */ } return 'desktop'; };
  var online = function () { return '../' + view() + '/' + (get('replay-cart-at-' + R.recipe) || '01-get-started.html'); };
  var forward = function (arrow) { if (last && R.after) put('replay-cart-from-branch', JSON.stringify([R.after, '../branch/' + R.file])); go(last ? R.after : file(step(1, arrow)), arrow ? 'arrow' : 'click'); };
  var back = function () { var n = step(-1, true); if (WAIT.test(name(n))) n--; if (i > 0) go(file(n), 'arrow'); };
  // The parts of the application (Details, Applicants, ...): the nearest recording of that part on this side of the decision or the ID check.
  var CUT = /^(decided|app-details-passed)$/, stage = function (n) { var s = 0; for (var k = 0; k <= n; k++) if (CUT.test(name(k))) s++; return s; };
  var part = function (label) { var rx = new RegExp('^app-' + label.toLowerCase() + '(-|$)|^' + (label === 'Applicants' ? 'decided' : '-') + '$'), hit = -1; L.forEach(function (x, n) { if (rx.test(x[0]) && stage(n) === stage(i) && (hit < 0 || Math.abs(n - i) < Math.abs(hit - i))) hit = n; }); if (hit >= 0 && hit !== i) go(file(hit)); };
  var leave = function () { var n = i - 1; while (n > 0 && url(n) === url(i) && (MENU.test(name(n)) || /-typed$/.test(name(n)) || isDialog(n))) n--; go(file(n)); };
  var DIALOG = /^(features(-picked)?|terms(-picked)?|owner(-typed)?|minor(-typed)?|person(-typed)?-window|sent|decide(-.*)?)$/, isDialog = function (n) { return DIALOG.test(name(n)); };

  document.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return; var link = t.closest('a'), b = t.closest('button, [role=button], [role=tab], [role=menuitem], [role=radio], [role=option]'); if (link || b) e.preventDefault(); if (t.closest('[data-replay-own]')) return;
    var nx = document.querySelector('[data-replay-next]'), zone = nx && nx.matches('input, textarea, [role=combobox]') ? nx.closest('[data-has-value]') || nx.parentElement : nx;
    if (t.closest('[data-replay-next]') || zone && zone.contains(t)) { e.preventDefault(); return forward(); }
    // Clicking into a blank form fills it.
    if (R.fill && t.closest('input, select, textarea, label, [role=combobox], [role=radio], [class*="control"]')) { e.preventDefault(); return forward(); }
    if (link && link.classList.contains('contextual-sidebar-link')) return part(text(link));
    if (!b && !link) return; var n = text(b || link), a = (b || link).getAttribute('aria-label') || '';
    if (/^(close|cancel)$/i.test(n || a) || /^close/i.test(a)) { if (isDialog(i) && !/^sent$/.test(R.name)) leave(); return; }
    if (/^back$/i.test(n || a)) { var k = i; while (k > 0 && url(k) === url(i)) k--; if (k !== i) go(file(k)); }
  }, true);
  document.addEventListener('submit', function (e) { e.preventDefault(); }, true);

  // ---- Keys: the same set as the other screens ----
  var LABELS = { oa: 'Online application', br: SITE ? 'Branch portal' : 'Branch portal: after the application', rc: 'Recommendations', ag: 'Activation Agent', bc: 'Branch portal: Conversations' };
  var J = SITE ? { br: R.staff } : R.jumps || {};
  window.REPLAY_NAV = function (d) { if (d < 0) back(); else forward(true); };
  window.REPLAY_SWITCH = function (pair) {
    var to = pair === 'oa' ? SITE ? null : online() : J[pair] ? SITE ? J[pair] : '../story/' + J[pair] + '.html' : null; if (!to) return;
    var t = document.createElement('div'); t.setAttribute('role', 'status'); t.textContent = 'Switching to ' + LABELS[pair]; t.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:2147483001;padding:12px 20px;border-radius:999px;background:rgb(16 24 40 / 92%);color:#fff;font:600 15px/1.3 system-ui,sans-serif;white-space:nowrap'; document.body.appendChild(t); setTimeout(function () { go(to, 'arrow'); }, 600);
  };
  window.REPLAY_LIBRARY = function () {
    if (!window.confirm('Leave this demo? Your place in it will be lost.')) return;
    try { Object.keys(sessionStorage).forEach(function (k) { if (/^replay-(cart|switch)/.test(k)) sessionStorage.removeItem(k); }); } catch (e) { /* private mode */ }
    var u = top && top.REPLAY_LIBRARY_URL || new URL('../../index.html', location.href).href; if (top) top.location.href = u; else location.href = u;
  };
  window.REPLAY_SHORTCUTS = function () {
    var key = function (k) { return { keys: k.toUpperCase().split(''), then: true, label: LABELS[k] }; };
    return [{ title: 'Move through the demo', items: [(!last || R.after) && { keys: ['→'], label: 'Next screen' }, i > 0 && { keys: ['←'], label: 'Previous screen' }].filter(Boolean) }, { title: 'Jump to', items: (SITE ? [] : ['oa']).concat(['br', 'rc', 'ag', 'bc'].filter(function (k) { return J[k]; })).map(key) },
      { title: 'Demo controls', items: (SITE ? [{ keys: ['\\'], label: LANE === 'phone' ? 'Switch to the desktop view' : 'Switch to the phone view' }] : []).concat([{ keys: ['S'], label: SITE ? 'Swap to the staff portal' : 'Swap to the online application' }, { keys: ['H'], label: 'Show or hide the previous / next bar' }, { keys: ['G', 'L'], then: true, label: 'Leave the demo, back to the list' }]) }, { title: 'Help', items: [{ keys: ['?'], label: 'Hold to show this list' }] }];
  };
  var typing = function () { var a = document.activeElement; return a && (/^(TEXTAREA|SELECT)$/.test(a.tagName) || a.tagName === 'INPUT' && !/checkbox|radio/.test(a.type)); };
  var first = '', at = 0;
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.metaKey || e.ctrlKey) return; if (e.key === 'Escape') { if (isDialog(i) && R.name !== 'sent') leave(); return; } if (typing()) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); return window.REPLAY_NAV(e.key === 'ArrowLeft' ? -1 : 1); } if (e.key === '?' && top) { e.preventDefault(); return top.REPLAY_KEY_SHEET(window.REPLAY_SHORTCUTS()); }
    if (top && /^h$/i.test(e.key)) top.REPLAY_TOGGLE_BAR(); if (top && e.key === '\\') { e.preventDefault(); return top.REPLAY_TOGGLE_VIEW(); }
    var k = e.key.toLowerCase(), pair = first + k, ok = Date.now() - at < 1000; first = k; at = Date.now(); if (!ok) return; if (pair === 'gl') { first = ''; window.REPLAY_LIBRARY(); } else if (pair === 'oa' || J[pair]) { first = ''; window.REPLAY_SWITCH(pair); }
  });
  document.addEventListener('keyup', function (e) { if (top && /^(\?|\/|Shift)$/.test(e.key)) top.REPLAY_KEY_SHEET(null); });

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; window.scrollTo({ top: R.scroll || 0, behavior: 'instant' });
  $('[data-replay-scroll]').forEach(function (e) { e.scrollTo({ top: +e.dataset.replayScroll, behavior: 'instant' }); });
  if (R.auto) setTimeout(function () { forward(); }, R.auto);
  if (file(i + 1)) { var pre = document.createElement('link'); pre.rel = 'prefetch'; pre.href = file(i + 1); document.head.appendChild(pre); }
  if (top) top.REPLAY_SCREEN({ story: !SITE, variant: LANE, file: (SITE ? '' : '../branch/') + R.file, index: i, count: L.length, title: document.title, name: R.name, next: !last || !!R.after });
  document.documentElement.setAttribute('data-replay-ready', '');
})();
