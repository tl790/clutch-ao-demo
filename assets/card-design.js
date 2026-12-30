// The debit card design picked in a checking account's features window (config: DBTDSN, "Purple card" or "Black card"). Both portals show the
// choice only there and on the staff application; the recordings hold the first one, purple. This lets either be picked, per account, and carries it
// on: the window, the staff application, and the card in online banking and the wallet ([data-card-art] holds the account's name). Under a brand that
// isn't purple the first card takes the brand's color, so its name does too. Shared by every engine: branch.js, flow.js and replay.js.
window.CARD_DESIGN = function (recipe) {
  var KEY = 'replay-cart-design-' + recipe, B = window.CLUTCH_BRAND, brand = (B && B.current) || null, own = brand && !B.isShade(brand.primary) ? 'Brand color' : 'Purple';
  // A brand can name its two designs itself (debitName, debit2Name).
  var given = function (k) { return brand && typeof brand[k] === 'string' ? brand[k].trim() : ''; }, esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); }, MINE = [given('debitName'), given('debit2Name')], also = MINE.filter(Boolean).map(esc).join('|');
  var BLACK = 'linear-gradient(135deg,#050506,#2b2b30 60%,#55555c)', WORD = { purple: own, black: 'Black' };
  var all = function () { try { return JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } }, get = function (account) { var s = all(); return (account && s[account]) || s[''] || 'purple'; };
  var set = function (account, v) { var s = all(); s[account] = v; try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private mode */ } };
  var list = function (q, r) { return Array.prototype.slice.call((r || document).querySelectorAll(q)); }, SRC = '\\b(?:(Purple|Black|Brand color)( debit)? card\\b' + (also ? '|' + also : '') + ')', RX = new RegExp(SRC, 'g'), HAS = new RegExp(SRC);
  var isBlack = function (t) { return /^\s*Black\b/.test(t) || !!MINE[1] && t.trim().indexOf(MINE[1]) === 0; }, isFirst = function (t) { return /^\s*(Purple|Brand color) card/.test(t) || !!MINE[0] && t.trim().indexOf(MINE[0]) === 0; };
  // Which checking account a window, a row or a panel is about. A window that doesn't say (some staff ones) decides for every account without its own pick.
  var BUILT = ['Freedom Checking', 'Classic Checking', 'Rewards Checking', 'Free Checking'], theirs = function (n) { return brand && brand.names && typeof brand.names[n] === 'string' && brand.names[n].trim() || n; };
  // The longest name first: "Fox Free Checking" holds "Free Checking". Picks are kept under the built name.
  var NAMED = BUILT.map(function (n) { return [theirs(n), n]; }).sort(function (a, b) { return b[0].length - a[0].length; }), NAMES = new RegExp(NAMED.map(function (x) { return esc(x[0]); }).join('|')), account = function (el) { for (var e = el; e && e !== document.body; e = e.parentElement) { var m = (e.textContent || '').match(NAMES); if (m) return NAMED.filter(function (x) { return x[0] === m[0]; })[0][1]; if (e.getAttribute('role') === 'dialog') break; } return ''; };
  var pair = function (r) { var o = {}; list('[role=radio]', r).forEach(function (x) { var t = x.textContent || ''; if (isBlack(t)) o.black = x; else if (isFirst(t)) o.purple = x; }); return o.purple && o.black ? o : null; };
  var choose = function (o, v) {
    var on = o[v], off = o[v === 'black' ? 'purple' : 'black']; if (on.getAttribute('aria-checked') === 'true') return;
    var a = on.querySelector('[data-testid=selectable-list-control]'), b = off.querySelector('[data-testid=selectable-list-control]'); if (a && b) { var h = a.innerHTML; a.innerHTML = b.innerHTML; b.innerHTML = h; }
    var c = on.className; on.className = off.className; off.className = c;
    [[on, 'true', 'checked'], [off, 'false', 'unchecked']].forEach(function (x) { x[0].setAttribute('aria-checked', x[1]); x[0].setAttribute('data-state', x[2]); });
  };
  var word = function (t, v) { return t.replace(RX, function (m, w, d) { return MINE[v === 'black' ? 1 : 0] || WORD[v] + (d || '') + ' card'; }); };
  // A brand's own debit card pictures (brand-runtime.js) go on the first card (debit) and the black one (debit2). Each has its chip and lettering already.
  var plain = function (e, v) { if (brand && (brand.debit || brand.debit2)) list('span', e).forEach(function (x) { x.style.visibility = brand[v === 'black' ? 'debit2' : 'debit'] ? 'hidden' : ''; }); };
  var paint = function () {
    list('[role=radiogroup]').forEach(function (g) { var o = pair(g); if (!o) return; choose(o, get(account(g))); var pic = o.purple.querySelector('span[style*=gradient]'); if (pic) { pic.setAttribute('data-testid', 'demo-card-art-debit-purple'); plain(pic, 'purple'); } var dark = brand && brand.debit2 && o.black.querySelector('span[style*=gradient]'); if (dark) { dark.setAttribute('data-testid', 'demo-card-art-debit-black'); plain(dark, 'black'); } });
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) {
      if (!HAS.test(n.nodeValue) || /^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) continue;
      var r = n.parentElement.closest('[role=radio]'), to = word(n.nodeValue, r ? isBlack(r.textContent || '') ? 'black' : 'purple' : get(account(n.parentElement))); if (to !== n.nodeValue) n.nodeValue = to;
    }
    list('[data-card-art]').forEach(function (e) { art(e, e.getAttribute('data-card-pick') || get(e.getAttribute('data-card-art'))); });
  };
  var art = function (e, v) { if (e.getAttribute('data-card-now') === v) return; e.setAttribute('data-card-now', v); if (!e.hasAttribute('data-card-first')) e.setAttribute('data-card-first', e.style.background); e.style.background = v === 'black' ? BLACK : e.getAttribute('data-card-first'); e.setAttribute('data-testid', 'demo-card-art-debit-' + v); e.setAttribute('aria-label', word(e.getAttribute('aria-label') || '', v)); plain(e, v); };
  document.addEventListener('click', function (e) { var x = e.target.closest && e.target.closest('[role=radio]'), g = x && x.closest('[role=radiogroup]'), o = g && pair(g); if (!o || x !== o.purple && x !== o.black) return; set(account(g), x === o.black ? 'black' : 'purple'); paint(); }, true);
  paint(); return { paint: paint, get: get, art: function (e, v) { e.setAttribute('data-card-pick', v); art(e, v); } };
};

// A new membership opens a required savings account too, with its own minimum deposit. The product names it but leaves the amount out until the review
// page; here the bundle totals and the cart count it from the start (Tim, 2026-12-27). share = { name, min }, or nothing for an existing membership.
// Runs again after every repaint: a card or cart that was drawn anew is counted anew. Shared by flow.js and branch.js.
window.SHARE_DEPOSIT = function (share) {
  var $ = function (q, r) { return Array.prototype.slice.call((r || document).querySelectorAll(q)); }, text = function (e) { return (e.textContent || '').replace(/\s+/g, ' ').trim(); };
  var num = function (t) { return Number(t.replace(/[^\d.]/g, '')); }, money = function (n) { return '$' + n.toFixed(2).replace(/\B(?=(\d{3})+\.)/g, ','); };
  var shown = function (e) { for (; e && e !== document.body; e = e.parentElement) if (e.style.display === 'none') return false; return true; };
  if (!share) return;
  // The bundle cards.
  $('p').filter(function (p) { return text(p) === 'Total minimum deposit' && !p.hasAttribute('data-share'); }).forEach(function (p) {
    var sum = p.nextElementSibling; if (!sum || !/^\$[\d,.]+$/.test(text(sum))) return; p.setAttribute('data-share', ''); sum.textContent = money(num(text(sum)) + share.min);
    var note = p.cloneNode(false); note.setAttribute('data-testid', 'demo-share-note'); note.textContent = 'includes ' + money(share.min) + ' ' + share.name; sum.after(note);
  });
  // The cart: what the required account takes, and one total for everything in it. A bundle's own line says it is only the bundle's.
  $('[role="dialog"]').forEach(function (cart) {
    // A side panel on a desktop, a sheet with a bottom bar on a phone.
    var need = $('[data-testid="product-required-card"]', cart)[0], foot = $('[class*="BossaPanelFooter"], [data-testid="modal-bottom-nav"] > div', cart)[0]; if (!need || !foot) return; $('[data-testid="demo-cart-total"]', cart).forEach(function (e) { e.remove(); });
    var w = document.createTreeWalker(cart, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) if (/^Total minimum deposit/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace('Total', 'Bundle');
    if (!$('[data-testid="demo-share-deposit"]', need).length) { var body = $('p', need).pop(), line = body.cloneNode(false); line.setAttribute('data-testid', 'demo-share-deposit'); line.style.marginTop = '8px'; line.style.fontWeight = '700'; line.textContent = share.name + ' · Min. Deposit ' + money(share.min); body.after(line); }
    var all = $('[data-testid="accounts-selected-card"]', cart).filter(shown).reduce(function (a, c) { var m = text(c).match(/Min\. Deposit (\$[\d,]+\.\d\d)/); return a + (m ? num(m[1]) : 0); }, share.min);
    var row = document.createElement('div'); row.setAttribute('data-testid', 'demo-cart-total'); row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:16px;flex:1 1 100%;margin-bottom:16px'; var h = $('h3', need)[0];
    ['Total minimum deposit', money(all)].forEach(function (t) { var e = document.createElement('p'); e.className = h.className; e.textContent = t; row.appendChild(e); }); foot.style.flexWrap = 'wrap'; foot.insertBefore(row, foot.firstChild);
  });
};

// The product's carousels ("Explore your options", the loan offers): the two arrow buttons slide the row, one card at a time, and a finger can drag it
// on a phone. An arrow that was recorded as a step of the demo (data-replay-next) stays that step.
(function () {
  var parts = function (c) { return { c: c, track: c.querySelector('[class*="CarouselTrack"], [class*="CarouselMotionTrack"]'), view: c.querySelector('[class*="CarouselViewport"]') }; };
  var at = function (p) { var m = /translate3d\((-?[\d.]+)px/.exec(p.track.style.transform || ''); return m ? -Number(m[1]) : 0; };
  var move = function (p, x, how) {
    var end = Math.max(0, p.track.scrollWidth - p.view.clientWidth); x = Math.min(end, Math.max(0, x)); p.track.style.transition = how === 'drag' ? 'none' : 'transform .3s ease'; p.track.style.transform = 'translate3d(' + -x + 'px, 0px, 0px)';
    p.track.querySelectorAll('[aria-roledescription="slide"]').forEach(function (s) { if (s.style.opacity === '0') { s.style.opacity = '1'; s.style.transform = 'none'; } });
    [['Previous', x < 1], ['Next', x > end - 1]].forEach(function (b) { var e = p.c.querySelector('button[aria-label^="' + b[0] + '"]'); if (e) e.disabled = b[1]; });
  };
  var step = function (p) { var s = p.track.querySelectorAll('[aria-roledescription="slide"]'); return s.length > 1 ? s[1].offsetLeft - s[0].offsetLeft : p.view.clientWidth; };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[aria-roledescription="carousel"] button[aria-label$=" slide"]'); if (!b || b.hasAttribute('data-replay-next')) return;
    var p = parts(b.closest('[aria-roledescription="carousel"]')); if (!p.track || !p.view) return; e.preventDefault(); e.stopImmediatePropagation(); var w = step(p); move(p, (Math.round(at(p) / w) + (/^Prev/.test(b.getAttribute('aria-label')) ? -1 : 1)) * w);
  }, true);
  var drag = null;
  document.addEventListener('touchstart', function (e) { var c = e.target.closest && e.target.closest('[aria-roledescription="carousel"]'), p = c && parts(c); drag = p && p.track && p.view && p.view.contains(e.target) ? { p: p, x: e.touches[0].clientX, from: at(p) } : null; }, { passive: true });
  document.addEventListener('touchmove', function (e) { if (drag) move(drag.p, drag.from + drag.x - e.touches[0].clientX, 'drag'); }, { passive: true });
  document.addEventListener('touchend', function () { if (!drag) return; var w = step(drag.p), x = at(drag.p), d = x - drag.from; if (Math.abs(d) > 5) move(drag.p, (d > 0 ? Math.ceil(x / w - .15) : Math.floor(x / w + .15)) * w); drag = null; });
})();

