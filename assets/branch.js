// Runs the screens where staff open the accounts in the branch portal (<scenario>/branch/), and the online screens of the scenarios recorded in one
// piece (<scenario>/desktop/ and /phone/: the child's and the business account, with our own pages after opening from recorded.cjs). window.REPLAY = { lane: 'branch' | 'desktop' | 'phone', staff: where the staff side starts, recipe, name, file, index,
// order: [[name, file, url], ...], jumps: { br, rc, ag, bc } (screens after this side, in ../story/), after: where the arrow goes from the last screen, home }.
(function () {
  var R = window.REPLAY, L = R.order, i = R.index, last = i === L.length - 1;
  var top = null; try { if (window.parent !== window && window.parent.REPLAY_SCREEN) top = window.parent; } catch (e) { /* other origin */ }
  var $ = function (q, r) { return Array.prototype.slice.call((r || document).querySelectorAll(q)); }, text = function (e) { return (e.textContent || '').replace(/\s+/g, ' ').trim(); };
  var get = function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, put = function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* private mode */ } };
  var leaving = false, go = function (to, how) { if (!to || leaving) return; leaving = true; put('replay-cart-how', how || 'click'); location.href = new URL(to, location.href).href; };
  var file = function (n) { return L[n] && L[n][1]; }, name = function (n) { return L[n] ? L[n][0] : ''; }, url = function (n) { return L[n] ? L[n][2] : ''; };
  // An open menu is a screen of its own when clicked through; the arrows pass it by.
  // Two staff sides: 'branch' = staff open the accounts, 'after' = somebody applied online and staff look at it. Recommendations follow both; conversations and
  // the agent only the second (story.js reads which one it was).
  var LANE = R.lane, SITE = !/^(branch|after)$/.test(LANE), FOLDER = '../' + LANE + '/', MENU = /^(new-menu|decide-outcome|menu-.*)$/, WAIT = /^card-processing$/;
  put('replay-cart-lane', LANE === 'branch' ? 'staff' : 'digital');
  // Natasha's ID check has two ways: the arrows take the one in the branch (desk-*) and stay on the other (link-*) once it is chosen.
  var SIDE = /^link-/, START = 'idcheck-start';
  if (SITE) put('replay-cart-at-' + R.recipe, R.file);
  var step = function (d, arrow) {
    var n = i + d; if (SIDE.test(R.name)) { put('replay-cart-link', '1'); if (d < 0 && !SIDE.test(name(n))) while (n > 0 && name(n) !== START) n--; return n; }
    if (d < 0 && SIDE.test(name(n)) && get('replay-cart-link')) return n;
    while ((arrow && MENU.test(name(n))) || SIDE.test(name(n))) n += d; return n;
  };
  if (R.name === START || /^desk-/.test(R.name)) try { sessionStorage.removeItem('replay-cart-link'); } catch (e) { /* private mode */ }
  var view = function () { try { if (top && top.REPLAY_VIEW) return top.REPLAY_VIEW(); } catch (e) { /* opened on its own */ } return 'desktop'; };
  var online = function () { return '../' + view() + '/' + (get('replay-cart-at-' + R.recipe) || '01-get-started.html'); };
  // The last page of r9 leads to the credit card application in the lending demo, a site of its own: it opens in the whole window.
  var forward = function (arrow) { if (R.next) { if (leaving) return; leaving = true; var to = new URL(R.next, location.href); try { var from = new URLSearchParams(top.location.search).get('from'); if (from) to.searchParams.set('from', from); } catch (e) { /* opened on its own */ } (top || window).location.href = to.href; return; } if (last && R.after && !SITE) put('replay-cart-from-branch', JSON.stringify([R.after, FOLDER + R.file])); go(last ? R.after : file(step(1, arrow)), arrow ? 'arrow' : 'click'); };
  var back = function () { var n = step(-1, true); if (WAIT.test(name(n))) n--; if (i > 0) go(file(n), 'arrow'); };
  // The parts of the application (Details, Applicants, ...): the nearest recording of that part on this side of the decision or the ID check.
  var CUT = /^(decided|app-details-passed)$/, stage = function (n) { var s = 0; for (var k = 0; k <= n; k++) if (CUT.test(name(k))) s++; return s; };
  var part = function (label) { var rx = new RegExp('^app-' + label.toLowerCase() + '(-|$)|^' + (label === 'Applicants' ? 'decided' : '-') + '$'), hit = -1; L.forEach(function (x, n) { if (rx.test(x[0]) && stage(n) === stage(i) && (hit < 0 || Math.abs(n - i) < Math.abs(hit - i))) hit = n; }); if (hit >= 0 && hit !== i) go(file(hit)); };
  var leave = function () { var n = i - 1; while (n > 0 && url(n) === url(i) && (MENU.test(name(n)) || /-typed$/.test(name(n)) || isDialog(n))) n--; go(file(n)); };
  var DIALOG = /^(features(-picked|-savings)?|cart|terms(-picked)?|(co-)?owner(-typed|-roles)?|minor(-typed)?|person(-typed)?-window|sent|decide(-.*)?)$/, isDialog = function (n) { return DIALOG.test(name(n)); };

  document.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return; var link = t.closest('a'), b = t.closest('button, [role=button], [role=tab], [role=menuitem], [role=radio], [role=option]'); if (link || b) e.preventDefault(); if (t.closest('[data-replay-own]')) return;
    var pick = t.closest('[data-replay-to]'); if (pick) { e.preventDefault(); var k0 = L.filter(function (x) { return x[0] === pick.getAttribute('data-replay-to'); })[0]; return go(k0 && k0[1]); }
    var nx = document.querySelector('[data-replay-next]'), zone = nx && nx.matches('input, textarea, [role=combobox]') ? nx.closest('[data-has-value]') || nx.parentElement : nx;
    if (t.closest('[data-replay-next]') || zone && zone.contains(t)) { e.preventDefault(); return forward(); }
    // Clicking into a blank form fills it.
    if (R.fill && t.closest('input, select, textarea, label, [role=combobox], [role=radio], [class*="control"]')) { e.preventDefault(); return forward(); }
    if (link && link.classList.contains('contextual-sidebar-link')) return part(text(link));
    if (!b && !link) return; var n = text(b || link), a = (b || link).getAttribute('aria-label') || '';
    if (R.name === 'wallet' && a === 'Done') return go(file(i - 1));
    if (/^(show|hide) .*password/i.test(a)) { var f = b.parentElement.querySelector('input'), show = f.type === 'password'; f.type = show ? 'text' : 'password'; b.setAttribute('aria-pressed', String(show)); return b.setAttribute('aria-label', a.replace(/^\w+/, show ? 'Hide' : 'Show')); }
    if (/^(close|cancel)$/i.test(n || a) || /^close/i.test(a)) { if (isDialog(i) && !/^sent$/.test(R.name)) leave(); return; }
    // The product's own button on Natasha's application opens the phone way of the ID check.
    if (/^send step-up link$/i.test(n)) { var lk = L.filter(function (x) { return x[0] === 'link-send'; })[0]; if (lk) return go(lk[1]); }
    if (/^back$/i.test(n || a)) { var k = i; while (k > 0 && url(k) === url(i)) k--; if (k !== i) go(file(k)); }
  }, true);
  document.addEventListener('submit', function (e) { e.preventDefault(); }, true);

  // ---- Keys: the same set as the other screens ----
  var LABELS = { ob: 'Online banking', oa: 'Online application', br: 'Branch portal: Recommendations', rc: 'Recommendations', ag: 'Activation Agent', bc: 'Branch portal: Conversations' };
  var bank = L.filter(function (x) { return x[0] === 'online-banking'; })[0], J = SITE ? { ob: bank && bank[1] } : {}; Object.keys(R.jumps || {}).forEach(function (k) { J[k] = '../story/' + R.jumps[k] + '.html'; }); if (R.home) J.ob = '../' + view() + '/' + R.home[view()];
  window.REPLAY_NAV = function (d) { if (d < 0) back(); else forward(true); };
  window.REPLAY_SWITCH = function (pair) {
    var to = pair === 'oa' ? SITE ? null : online() : J[pair] || null; if (!to) return;
    var t = document.createElement('div'); t.setAttribute('role', 'status'); t.textContent = 'Switching to ' + LABELS[pair]; t.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:2147483001;padding:12px 20px;border-radius:999px;background:rgb(16 24 40 / 92%);color:#fff;font:600 15px/1.3 system-ui,sans-serif;white-space:nowrap'; document.body.appendChild(t); setTimeout(function () { go(to, 'arrow'); }, 600);
  };
  window.REPLAY_LIBRARY = function () {
    if (!window.confirm('Leave this demo? Your place in it will be lost.')) return;
    try { Object.keys(sessionStorage).forEach(function (k) { if (/^replay-(cart|switch)/.test(k)) sessionStorage.removeItem(k); }); } catch (e) { /* private mode */ }
    var u = top && top.REPLAY_LIBRARY_URL || new URL('../../index.html', location.href).href; if (top) top.location.href = u; else location.href = u;
  };
  window.REPLAY_SHORTCUTS = function () {
    var key = function (k) { return { keys: k.toUpperCase().split(''), then: true, label: LABELS[k] }; };
    return [{ title: 'Move through the demo', items: [(!last || R.after) && { keys: ['→'], label: 'Next screen' }, i > 0 && { keys: ['←'], label: 'Previous screen' }].filter(Boolean) }, { title: 'Jump to', items: (SITE ? [] : ['oa']).concat(['ob', 'br', 'ag', 'bc'].filter(function (k) { return J[k]; })).map(key) },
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

  // ---- The Apple Pay tab (apple-pay.js, shared with the other scenarios) on the screens recorded in one piece, and what online banking says paid. ----
  var paid = {}; try { paid = JSON.parse(get('replay-cart-pay-' + R.recipe)) || {}; } catch (e) { /* nothing yet */ }
  if (R.pay) (function () {
    var $$ = function (q, r) { return Array.prototype.slice.call((r || document).querySelectorAll(q)); }, $ = function (q, r) { return $$(q, r)[0]; }, T = R.pay, openNow = {}, reopen = {}, guard = null, sideNext = null;
    var is = function (n) { return R.name.indexOf(n) === 0; }, load = function () { return paid; }, edit = function (f) { f(paid); put('replay-cart-pay-' + R.recipe, JSON.stringify(paid)); }, total = function () { return T.total; };
    var money = function (n) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }, make = function (h) { var d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; };
    var plain = forward, needsFill = function () { return !!R.fill; }, paint = function () {}, R0 = R; R = { variant: LANE, recipe: R0.recipe, name: R0.name, order: R0.order, file: R0.file, after: R0.after, staff: R0.staff, fill: R0.fill };
    var nextFile = function () { return L.filter(function (x) { return x[0] === 'card-processing'; })[0][1]; };
  // ---- Card entry: the Apple Pay tab and its pay sheet. The tabs are part of the recorded card form (stubs/stripe.js). The sheet
  // is Apple's own window, which no recording can show, so it is drawn here. ----
  if (is('card-entry')) (function () {
    var P = T.payer || {}; var phone = R.variant === 'phone';
    var MARK = '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"></path></svg>';
    var CSS = [
      '.ap-back{position:fixed;inset:0;z-index:3000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.4)}',
      '.ap{box-sizing:border-box;width:100%;max-width:420px;max-height:calc(100vh - 32px);overflow-y:auto;border-radius:20px;background:#fff;box-shadow:0 30px 80px rgba(0,0,0,.35);color:#1d1d1f;font:15px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased;animation:ap-in .26s cubic-bezier(.2,.9,.25,1)}',
      '.ap.ap-still{animation:none}.ap-back.ap-phone{align-items:flex-end;padding:0}.ap-phone .ap{max-width:none;max-height:92vh;border-radius:14px 14px 0 0}',
      '.ap-head{display:flex;align-items:center;justify-content:space-between;padding:18px 20px 10px}.ap-logo{display:inline-flex;align-items:center;gap:2px;font-size:21px;font-weight:600;letter-spacing:-.4px;line-height:1}',
      '.ap-x{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;padding:0;border:0;border-radius:50%;background:#e9e9eb;color:#6b6b70;font:600 14px/1 sans-serif;cursor:pointer}',
      '.ap-rows{padding:0 20px}.ap-row{display:grid;grid-template-columns:76px 1fr;align-items:center;gap:12px;box-sizing:border-box;min-height:52px;padding:10px 0;border-bottom:1px solid rgba(60,60,67,.18)}.ap-row.ap-card{grid-template-columns:auto 1fr auto}.ap-chev{color:#c4c4c7;font-size:22px;line-height:1}',
      '.ap-lab{align-self:start;padding-top:2px;color:#86868b;font-size:12px;font-weight:500;letter-spacing:.02em;text-transform:uppercase}.ap-val{display:flex;flex-direction:column;min-width:0}.ap small{color:#86868b;font-size:13px}',
      '.ap-art{position:relative;width:46px;height:30px;border-radius:5px;background:linear-gradient(135deg,#1f4e79,#1d1d1f 140%)}.ap-art:after{content:"";position:absolute;left:6px;top:10px;width:9px;height:7px;border-radius:2px;background:#e8d8a6}',
      '.ap-pay{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;padding:16px 20px 8px}.ap-pay strong{font-size:26px;font-weight:600;letter-spacing:-.02em}',
      '.ap-foot{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;box-sizing:border-box;min-height:150px;padding:12px 20px 28px}.ap-foot p{margin:0;font-size:17px;font-weight:600}',
      '.ap-go{display:flex;flex-direction:column;align-items:center;gap:10px;padding:4px 12px;border:0;border-radius:10px;background:none;color:inherit;font:inherit;cursor:pointer}.ap-side{display:inline-flex;animation:ap-nudge 1.2s ease-in-out infinite}.ap-face{animation:ap-pulse .7s ease-in-out infinite}',
      '@keyframes ap-in{from{transform:translateY(40px);opacity:0}}@keyframes ap-nudge{50%{transform:translateX(4px)}}@keyframes ap-pulse{50%{opacity:.55}}@media (prefers-reduced-motion:reduce){.ap,.ap *{animation:none!important}}'
    ].join('');
    var FOOT = {
      review: '<button type="button" class="ap-go" data-testid="demo-applepay-confirm"><span class="ap-side"><svg width="22" height="34" viewBox="0 0 22 34" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="1" y="1" width="16" height="32" rx="4"></rect><path d="M20 9v8" stroke-width="3" stroke-linecap="round"></path></svg></span>Confirm with Side Button<small>Double-click to pay</small></button>',
      faceid: '<svg class="ap-face" width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><path d="M4 20V12a8 8 0 0 1 8-8h8M44 4h8a8 8 0 0 1 8 8v8M60 44v8a8 8 0 0 1-8 8h-8M20 60h-8a8 8 0 0 1-8-8v-8M21 23v5M43 23v5M33 23v13h-3M23 44c5 4 13 4 18 0"></path></svg><p>Face ID</p>',
      done: '<svg width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="#0a84ff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="32" cy="32" r="28"></circle><path d="M20 33l8 8 16-17"></path></svg><p data-testid="demo-applepay-done">Done</p>'
    };
    var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
    var row = function (label, lines) { return '<div class="ap-row"><span class="ap-lab">' + label + '</span><span class="ap-val">' + esc(lines[0]) + lines.slice(1).map(function (x) { return '<small>' + esc(x) + '</small>'; }).join('') + '</span></div>'; };

    var tabNow = function () { return load().payTab === 'apple' ? 'apple' : 'card'; };
    var paintTabs = function () {
      var on = tabNow(); $$('[data-pay-tab]').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-pay-tab') === on ? 'true' : 'false'); });
      $$('[data-pay-panel]').forEach(function (x) { x.hidden = x.getAttribute('data-pay-panel') !== on; });
    };

    var back2 = null; var phase = null; var close = function () { if (back2) back2.remove(); back2 = null; phase = null; openNow = {}; };
    var show = function (to) {
      if (!back2) { back2 = make('<div class="ap-back' + (phone ? ' ap-phone' : '') + '" data-replay-own=""></div>'); document.body.appendChild(back2); }
      phase = to; openNow = to === 'review' ? { sheet: 'applepay' } : {};
      back2.innerHTML = '<style>' + CSS + '</style><div role="dialog" aria-modal="true" aria-label="Apple Pay" data-testid="demo-applepay-sheet" class="ap' + (to === 'review' ? '' : ' ap-still') + '"><div class="ap-head"><span class="ap-logo" role="img" aria-label="Apple Pay">' + MARK + 'Pay</span>' + (to === 'review' ? '<button type="button" class="ap-x" aria-label="Cancel">&#10005;</button>' : '') + '</div>' +
        '<div class="ap-rows"><div class="ap-row ap-card"><span class="ap-art" aria-hidden="true"></span><span class="ap-val">Harborline Bank Debit Card<small>•••• 4821</small></span><span class="ap-chev" aria-hidden="true">›</span></div>' + row('Billing', [P.name, P.street, P.city]) + row('Contact', [P.email, P.phone]) + '</div>' +
        '<div class="ap-pay"><span class="ap-val"><small>PAY</small>' + esc(T.payee) + '</span><strong>' + money(total(load())) + '</strong></div><div class="ap-foot" aria-live="polite">' + FOOT[to] + '</div></div>';
      var x = $('.ap-x', back2), ok = $('.ap-go', back2); if (x) x.addEventListener('click', close); if (ok) ok.addEventListener('click', pay);
    };
    var pay = function () {
      if (phase !== 'review') return; edit(function (s) { s.cardSource = 'Apple Pay'; }); show('faceid');
      setTimeout(function () { show('done'); setTimeout(function () { go(nextFile()); }, 900); }, 1300);
    };
    reopen.sheet = function () { show('review'); };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && phase === 'review') { e.preventDefault(); close(); } });
    document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-pay-tab]'); if (!b) return; e.preventDefault(); edit(function (s) { s.payTab = b.getAttribute('data-pay-tab'); }); paintTabs(); }, true);

    // Submit (or the right arrow): the Card tab goes on as before; the Apple Pay tab opens the sheet, and paying there goes on.
    var cardFill = needsFill; needsFill = function () { return tabNow() === 'card' && cardFill(); };
    guard = function () {
      if (tabNow() === 'apple') { if (!phase) show('review'); else pay(); return false; }
      var i = $('input[name="card-number"]'); var d = (i ? i.value : '').replace(/\D/g, '').slice(-4); edit(function (s) { s.cardSource = d.length === 4 ? 'Card ••' + d : 'Card'; }); return true;
    };
    sideNext = function () { if (guard()) go(nextFile()); };
    var others = paint; paint = function () { others(); paintTabs(); };
  })();


    forward = function (arrow) { if (paid.payTab === 'apple') sideNext(); else { guard(); plain(arrow); } }; paint();
    document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-pay-panel=apple] button'); if (b && paid.payTab === 'apple') forward(); }, true);
  })();
  $('[data-testid=demo-funding-source]').forEach(function (e) { if (paid.cardSource) e.textContent += ' · ' + paid.cardSource; });
  window.CARD_DESIGN(R.recipe); window.SHARE_DEPOSIT(R.share);

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; window.scrollTo({ top: R.scroll || 0, behavior: 'instant' });
  $('[data-replay-scroll]').forEach(function (e) { e.scrollTo({ top: +e.dataset.replayScroll, behavior: 'instant' }); });
  if (R.auto) setTimeout(function () { forward(); }, R.auto);
  if (file(i + 1)) { var pre = document.createElement('link'); pre.rel = 'prefetch'; pre.href = file(i + 1); document.head.appendChild(pre); }
  if (top) top.REPLAY_SCREEN({ story: !SITE, variant: LANE, file: (SITE ? '' : FOLDER) + R.file, index: i, count: L.length, title: document.title, name: R.name, next: !last || !!R.after });
  document.documentElement.setAttribute('data-replay-ready', '');
})();
