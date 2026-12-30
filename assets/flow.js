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

// Static replay runtime (no server calls). Frozen screens move on with their main button. The cart is live (bundles,
// ADD from the product lists, remove, debit card design) and every later screen was captured with ALL products, so
// this file hides what is not in the live cart and writes in the typed opening deposits and the funding choice.
(function () {
  var R = window.REPLAY || {}; var D = window.REPLAY_DATA || {}; var T = window.REPLAY_TEMPLATES || {};
  var KEY = 'replay-cart-' + (D.recipe || D.persona || '');
  var file = function (name) { var s = (R.screens || []).filter(function (x) { return x.name === name; })[0]; return s ? s.file : null; };
  var byFile = function (pred) { var s = (R.screens || []).filter(pred)[0]; return s ? s.file : null; };
  // Absolute, so calls from the phone wrapper (arrow keys) resolve against this screen, not the wrapper.
  var go = function (f) { if (f) location.href = new URL(f, location.href).href; };
  var txt = function (el) { return (el.innerText || el.textContent || '').trim(); };
  var fresh = function () { return { items: [], credit: [], amounts: {}, funding: null }; };
  var load = function () { try { var s = JSON.parse(sessionStorage.getItem(KEY)); if (s) { s.amounts = s.amounts || {}; return s; } } catch (e) { /* private mode */ } return fresh(); };
  var CD = window.CARD_DESIGN(R.recipe), plainLoad = load; load = function () { var s = plainLoad(); s.items.forEach(function (x) { var p = product(x.productId); if (p && p.debit) x.design = CD.get(p.name); }); return s; };
  var save = function (s) { try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private mode */ } };
  var product = function (id) { return (D.products || []).filter(function (p) { return p.id === id; })[0]; };
  var productByName = function (name) { return (D.products || []).filter(function (p) { return p.name.toLowerCase() === String(name).trim().toLowerCase(); })[0]; };
  var design = function (id) { return (D.debitDesigns || []).filter(function (d) { return d.id === id; })[0] || (D.debitDesigns || [])[0]; };
  // Card names come from the recipe data (a brand can rename the demo's debit designs and credit cards).
  var reEsc = function (x) { return String(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
  var DEBIT_NAMES = (D.debitDesigns || []).map(function (d) { return reEsc(d.name); }).join('|') || 'Classic|Gold|Signature';
  var CREDIT = D.creditCards || [{ id: 'visa-classic', name: 'Visa Classic' }, { id: 'visa-gold', name: 'Visa Gold' }, { id: 'visa-platinum', name: 'Visa Platinum' }, { id: 'visa-signature', name: 'Visa Signature' }];
  var creditName = function (id) { var c = CREDIT.filter(function (x) { return x.id === id; })[0]; return c ? c.name : id; };
  var money = function (n) { return '$' + (Math.round(n * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  // The online banking funding line was captured with the first account; swap in the account chosen on the transfer screen.
  var existingLine = function (line, st) {
    var meta = {}; try { meta = JSON.parse(T['choiceMeta:existing-account'] || '{}'); } catch (e) { /* none */ }
    var chosen = meta[((st.choices || {})['existing-account']) || 'a0']; var first = meta.a0; if (!chosen || !first || chosen === first) return line;
    var d4 = function (m) { return (m.match(/(\d{4})(?!.*\d{4})/) || [])[1]; }; var word = function (m) { return (m.match(/^([A-Za-z][A-Za-z ]+?)\s*•/) || [])[1]; };
    var out = line; if (d4(first) && d4(chosen)) out = out.split(d4(first)).join(d4(chosen));
    if (word(first) && word(chosen)) out = out.replace(new RegExp(word(first), 'i'), function (m) { return m === m.toUpperCase() ? word(chosen).toUpperCase() : word(chosen).charAt(0) + word(chosen).slice(1).toLowerCase(); });
    return out;
  };
  var num = function (v) { var n = parseFloat(String(v || '').replace(/[^\d.]/g, '')); return isNaN(n) ? 0 : n; };
  var texts = function (root) { var out = []; var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); for (var n = w.nextNode(); n; n = w.nextNode()) out.push(n); return out; };
  var replaceText = function (root, from, to) { if (!root || !from) return; texts(root).some(function (n) { if (n.nodeValue.trim() === from) { n.nodeValue = n.nodeValue.replace(from, to); return true; } return false; }); };
  var replaceAllText = function (root, re, fn) { texts(root).forEach(function (n) { if (re.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(re, fn); }); };
  // An amount left empty is that account's minimum opening deposit (the brand's data); a typed amount stays as typed.
  var typedAmt = function (st, id) { var v = st.amounts[id]; return v != null && String(v).trim() !== '' ? v : null; };
  var minOf = function (id) { var p = product(id); return p && p.min ? Number(p.min) : 0; };
  var amountOf = function (st, id) { var v = typedAmt(st, id); return v != null ? num(v) : minOf(id); };
  var cartIds = function (st) { var ids = D.requiredShare ? [D.requiredShare] : []; st.items.forEach(function (x) { if (ids.indexOf(x.productId) < 0) ids.push(x.productId); }); return ids; };
  var total = function (st) { return cartIds(st).reduce(function (t, id) { return t + amountOf(st, id); }, 0); };

  // ---- Bundle switches (Tim 2026-11-04 batch): defaults from the brand's ao-overlay.json "enabledBundles" (recipe data),
  // changed only from the ?setup=1 panel, kept in this browser per brand. A bundle switched off is gone from the tiles,
  // the cart and Review; at least one stays on. ----
  var SETUP_KEY = 'replay-bundles-' + (((window.REPLAY_BRAND || {}).name) || 'brand').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  var setupOn = (function () { var on = /[?&]setup=1(&|$)/.test(location.search); try { on = on || /[?&]setup=1(&|$)/.test(window.top.location.search); } catch (e) { /* other origin */ } return on; })();
  var readSwitches = function () { try { return JSON.parse(localStorage.getItem(SETUP_KEY) || '{}') || {}; } catch (e) { return {}; } };
  var bundleOn = function (b, sw) { sw = sw || readSwitches(); return b.key && sw[b.key] !== undefined ? !!sw[b.key] : b.enabled !== false; };
  // ---- Existing members (Tim 2026-11-04 fix 2): the Membership group choice decides the path. "new" = New membership
  // (the required share is added and locked, a new member number), "current" = the existing membership number (no share
  // account anywhere, the number stays). Only that path's bundles are offered. No choice yet = the existing number. ----
  var EVERY_BUNDLE = (D.bundles || []).slice();
  var MPATH = D.memberNumber ? (load().membership || D.ownPath || 'current') : null;
  if (MPATH) { D.requiredShare = MPATH === 'new' ? D.shareId : null; D.bundles = EVERY_BUNDLE.filter(function (b) { return !b.path || b.path === MPATH; }); }
  var ALL_BUNDLES = (D.bundles || []).slice();
  var applySwitches = function () {
    var sw = readSwitches(); var on = ALL_BUNDLES.filter(function (b) { return bundleOn(b, sw); }); if (!on.length && ALL_BUNDLES.length) on = [ALL_BUNDLES[0]];
    D.bundles = on; var offNames = EVERY_BUNDLE.filter(function (b) { return on.indexOf(b) < 0; }).map(function (b) { return b.name; });
    // Tiles: each "Choose this bundle" card names its bundle.
    document.querySelectorAll('[data-testid^="demo-bundle-choose-"]').forEach(function (btn) {
      var tile = btn; while (tile.parentElement && !tile.querySelector('h3')) tile = tile.parentElement;
      var nm = txt(tile.querySelector('h3') || tile); tile.style.display = offNames.some(function (n) { return nm.indexOf(n) >= 0; }) ? 'none' : '';
    });
    // Cart: a switched-off bundle's accounts and card leave it.
    var st = load(); if (st.bundle && offNames.indexOf(st.bundle) >= 0) { var b0 = ALL_BUNDLES.filter(function (b) { return b.name === st.bundle; })[0]; st.items = st.items.filter(function (x) { return x.from !== st.bundle; }); st.credit = st.credit.filter(function (c) { return b0.creditCards.indexOf(c) < 0; }); st.bundle = null; save(st); }
  };
  applySwitches();
  if (setupOn && ALL_BUNDLES.length) {
    var panel = document.createElement('div'); panel.setAttribute('data-replay-setup', ''); panel.setAttribute('data-replay-own', ''); panel.setAttribute('role', 'group'); panel.setAttribute('aria-label', 'Demo setup: bundles');
    panel.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:4000;background:#fff;border:1px solid #d0d5dd;border-radius:12px;padding:10px 14px;box-shadow:0 8px 24px rgba(16,24,40,.18);font:500 13px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#1f2937;max-width:280px';
    panel.innerHTML = '<div style="font-weight:700;margin-bottom:6px">Demo setup · bundles</div>';
    var note = document.createElement('div'); note.style.cssText = 'color:#b42318;font-size:12px;margin-top:4px;display:none'; note.textContent = 'At least one bundle stays on.';
    ALL_BUNDLES.forEach(function (b) {
      var row = document.createElement('label'); row.style.cssText = 'display:flex;align-items:center;gap:8px;margin:4px 0;cursor:pointer';
      var cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = bundleOn(b); cb.setAttribute('data-bundle-key', b.key || b.name);
      cb.addEventListener('change', function () {
        var sw = readSwitches(); var onNow = ALL_BUNDLES.filter(function (x) { return x !== b && bundleOn(x, sw); });
        if (!cb.checked && !onNow.length) { cb.checked = true; note.style.display = ''; return; } note.style.display = 'none';
        sw[b.key || b.name] = cb.checked; try { localStorage.setItem(SETUP_KEY, JSON.stringify(sw)); } catch (e) { note.textContent = 'This browser blocks storage; the switch lasts for this screen only.'; note.style.display = ''; }
        applySwitches(); document.dispatchEvent(new Event('replay-cart'));
      });
      row.appendChild(cb); row.appendChild(document.createTextNode(b.name)); panel.appendChild(row);
    });
    panel.appendChild(note); document.body.appendChild(panel);
  }
  var inCart = function (st, id) { return (D.requiredShare && id === D.requiredShare) || st.items.some(function (x) { return x.productId === id; }); };

  // ---- Desktop <-> phone switch (view.html): the wrapper takes a snapshot of this screen, opens the same screen in the
  // other set, and that screen restores it: typed fields, scroll position, the open cart / features dialog / sheet.
  var SWITCH_KEY = 'replay-switch'; var here = location.pathname.split('/').pop();
  var arriving = (function () { try { var a = JSON.parse(sessionStorage.getItem(SWITCH_KEY)); if (a && a.file === here && a.recipe === (R.recipe || '')) { sessionStorage.removeItem(SWITCH_KEY); return a; } } catch (e) { /* private mode */ } return null; })();
  var openNow = {}; var reopen = {}; // what is open on this screen, and how to open it again after a switch
  var fieldList = function () {
    var seen = {}; return Array.prototype.filter.call(document.querySelectorAll('input, textarea, select'), function (el) { return !/^(hidden|submit|button|file|image|reset)$/.test(el.type) && !(el.closest('[data-replay-item]') && el.closest('[data-replay-item]').style.display === 'none'); }).map(function (el) {
      var label = (el.labels && el.labels[0] && txt(el.labels[0])) || el.getAttribute('aria-label') || el.name || el.placeholder || '';
      var key = el.tagName + ':' + (el.type || '') + ':' + label; seen[key] = (seen[key] || 0) + 1; return { key: key + '#' + seen[key], el: el };
    });
  };
  window.REPLAY_SNAPSHOT = function () {
    var fields = {}; fieldList().forEach(function (f) { fields[f.key] = /^(checkbox|radio)$/.test(f.el.type) ? (f.el.checked ? 'on' : '') : f.el.value; });
    var se = document.scrollingElement || document.documentElement; var max = se.scrollHeight - se.clientHeight;
    return { recipe: R.recipe || '', file: here, fields: fields, scroll: max > 0 ? se.scrollTop / max : 0, open: openNow };
  };
  var restoreSwitch = function () {
    if (!arriving) return;
    fieldList().forEach(function (f) {
      var v = arriving.fields[f.key]; if (v === undefined) return;
      if (/^(checkbox|radio)$/.test(f.el.type)) { if (f.el.checked === (v === 'on')) return; f.el.checked = v === 'on'; } else { if (f.el.value === v) return; f.el.value = v; }
      f.el.dispatchEvent(new Event('input', { bubbles: true })); f.el.dispatchEvent(new Event('change', { bubbles: true }));
    });
    var o = arriving.open || {};
    if (o.cart && reopen.cart) reopen.cart(); else if (o.features && reopen.features) reopen.features(o.features); else if (o.sheet && reopen.sheet) reopen.sheet(o.sheet); else if (o.handoff && reopen.handoff) reopen.handoff(o.handoff);
    var scroll = function () { var se = document.scrollingElement || document.documentElement; se.scrollTop = arriving.scroll * (se.scrollHeight - se.clientHeight); };
    scroll(); setTimeout(scroll, 120); setTimeout(scroll, 400); if (document.fonts && document.fonts.ready) document.fonts.ready.then(scroll);
  };
  setTimeout(restoreSwitch, 0); // after the rest of this file has wired the screen up

  // A fresh start (first screen) clears the cart from an earlier run-through (not when arriving from a view switch).
  if (!arriving && R.screens && R.screens[0] && here === R.screens[0].file) { try { sessionStorage.removeItem(KEY); } catch (e) { /* private mode */ } }
  document.addEventListener('submit', function (e) { e.preventDefault(); }, true);
  document.querySelectorAll('[required]').forEach(function (el) { el.removeAttribute('required'); });
  document.querySelectorAll('input[readonly]').forEach(function (el) { if (!el.value) el.removeAttribute('readonly'); });
  var next = document.querySelector('[data-replay-next]');
  if (next) { next.removeAttribute('disabled'); next.removeAttribute('aria-disabled'); }

  // Where "next" leads from this screen (the funding screen branches on the choice).
  var nextFile = function () {
    if (R.name === 'funding-type') { var st = load(); return st.funding === 'bank' || st.funding === 'existing' ? byFile(function (s) { return s.branch === st.funding; }) : file('card-entry'); }
    if (R.name === 'eligibility') return file('review'); // side screen: Next goes back to Review
    // Clutch FCU members: the other membership path lives in the sibling recipe (r3a keeps the number, r3b is a new
    // membership); its cart starts with the same choice.
    if (R.name === 'membership-choice' && D.membershipSibling && D.siblingAccountTypes && D.siblingAccountTypes[R.variant]) {
      var chosen = load().membership || D.ownPath || 'current';
      if (chosen !== D.ownPath) { try { sessionStorage.setItem('replay-cart-' + D.membershipSibling, JSON.stringify({ items: [], credit: [], amounts: {}, funding: null, membership: chosen })); } catch (e) { /* private mode */ } return '../../' + D.membershipSibling + '/' + R.variant + '/' + D.siblingAccountTypes[R.variant]; }
    }
    return R.next;
  };
  var guard = null; // a screen can block its main button (e.g. enrollment rules)
  // ---- Blank, then filled (Tim 2026-11-14): phone, code, SSN last 4, online banking sign-up and the joint / beneficiary
  // forms open empty. The first Continue or right arrow on an untouched screen swaps in the copy captured with the
  // persona's values typed in; the next one moves on. Kept per screen in the session store (back, view switch). ----
  var FILLED = T['filled:' + R.name] || null; var onFilled = [];
  var isFilled = function () { return !!((load().filled || {})[R.name]); };
  var showFilled = function () {
    var root = document.querySelector('[data-replay-fill]'); if (!root || !FILLED) return false;
    var nextText = next && root.contains(next) ? txt(next) : null;
    var bx = document.createElement('div'); bx.innerHTML = FILLED; var nr = bx.firstElementChild; if (!nr) return false;
    root.replaceWith(nr);
    if (nextText != null) { var nb = nr.querySelector('[data-replay-next]') || Array.prototype.filter.call(nr.querySelectorAll('button'), function (b) { return txt(b) === nextText; }).pop(); if (nb) { nb.setAttribute('data-replay-next', '1'); nb.removeAttribute('disabled'); nb.removeAttribute('aria-disabled'); next = nb; } }
    var s = load(); s.filled = s.filled || {}; s.filled[R.name] = true; save(s);
    onFilled.forEach(function (fn) { fn(); }); return true;
  };
  var needsFill = function () {
    if (!FILLED || isFilled()) return false; var root = document.querySelector('[data-replay-fill]'); if (!root) return false;
    return !Array.prototype.some.call(root.querySelectorAll('input:not([type="hidden"]):not([type="radio"]):not([type="checkbox"]), textarea'), function (i) { return i.value; });
  };
  var forward = function (force) { if (needsFill()) { showFilled(); return; } if (!force && guard && !guard()) return; go(nextFile()); };

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('a, button, [role="button"], [role="radio"], label, [data-replay-next], [data-replay-goto]') : null;
    if (!t) return;
    if (t.closest('[data-replay-cart],[data-replay-own]')) return;
    var gotoEl = t.closest('[data-replay-goto]') || (e.target.closest && e.target.closest('[data-replay-goto]'));
    if (gotoEl) {
      e.preventDefault(); e.stopPropagation(); var f = gotoEl.getAttribute('data-replay-goto'); if (!/\.html$/.test(f)) f = file(f) || f; // templates name the screen
      if (R.variant === 'desktop' && /lending/.test(f)) window.open(new URL('../../view.html?v=desktop&r=' + (R.recipe || '') + '&s=' + f, location.href).href, '_blank'); else go(f); return;
    }
    if (t.hasAttribute('data-replay-link')) return;
    if (t.closest('[data-replay-dd]')) { e.preventDefault(); forward(true); return; }
    if (t.hasAttribute('data-replay-next') || (next && next.contains(t))) { e.preventDefault(); forward(false); return; }
    // Replica close / back buttons on side screens return to Thank You.
    if (/^dd-/.test(R.name || '') && /close|back/i.test(t.getAttribute('aria-label') || '')) { e.preventDefault(); go(R.thankYou); return; }
    if (t.tagName === 'A' && (/^(\/|https?:)/.test(t.getAttribute('href') || '') || t.hasAttribute('data-replay-nolink'))) e.preventDefault();
  }, true);

  // ---- Previous / next: arrow keys and two small controls ----
  var typing = function () { var a = document.activeElement; return a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable); };
  var back = function () { if (window.navigation && !window.navigation.canGoBack) { var m = (R.screens || []).filter(function (x) { return !x.side && !x.branch; }).map(function (x) { return x.file; }), i = m.indexOf(here); if (i > 0) go(m[i - 1]); return; } history.back(); };
  // The last screen of the application itself, where O A comes back to.
  if (!/^(online-banking|wallet|lending-|lc-|dd-)/.test(R.name || '')) { try { sessionStorage.setItem('replay-cart-at-' + (R.recipe || ''), here); } catch (e) { /* private mode */ } }
  // After the wallet (or "We've got your application.") the story goes on to the Activation Agent and the branch portal
  // (site/<id>/story/; D.story from make-data.cjs: where it starts, which screen leads in, the screen B R opens).
  var SD = D.story || null; var STORY = SD ? '../story/' : null;
  var storyEntry = function () { return !!SD && R.name === SD.from; };
  var sideNext = null; // a side screen's own right-arrow step (the joint / beneficiary forms)
  window.REPLAY_NAV = function (dir) { if (dir < 0) back(); else if (needsFill()) showFilled(); else if (sideNext) sideNext(); else if (nextFile()) forward(true); else if (storyEntry()) go(STORY + SD.first + '.html'); };
  // Two-key pairs, the same as the live demo (Tim 2026-11-13): A G = Activation Agent, B C = branch Conversations,
  // B R = branch Recommendations, O B = online banking. The switch is announced for a moment first.
  var PAIRS = { ag: ['Activation Agent', 'agent-sent'], bc: ['Branch portal: Conversations', 'branch-conversations'], br: ['Branch portal: Recommendations', SD ? SD.recommendations : 'branch-recommendations'], rc: ['Recommendations', 'branch-recommendations'], ob: [file('online-banking') ? 'Online banking' : 'Account opening', null] };
  if (SD && SD.kind !== 'agent') delete PAIRS.ag; if (SD && SD.kind === 'decide') delete PAIRS.bc; try { sessionStorage.setItem('replay-cart-lane', 'digital'); } catch (e) { /* private mode */ }
  var homeFile = function () { return file('online-banking') || (SD ? file(SD.from) : null); };
  var switchToast = function (label, then) {
    var t = document.createElement('div'); t.setAttribute('role', 'status'); t.setAttribute('data-replay-toast', ''); t.textContent = 'Switching to ' + label;
    t.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:2147483001;padding:12px 20px;border-radius:999px;background:rgb(16 24 40 / 92%);box-shadow:0 6px 20px rgb(16 24 40 / 30%);color:#fff;font:600 15px/1.3 system-ui,sans-serif;white-space:nowrap';
    document.body.appendChild(t); setTimeout(then, 600);
  };
  window.REPLAY_SWITCH = function (pair) {
    var p = PAIRS[pair]; if (!p || !STORY) return;
    var target = p[1] ? STORY + p[1] + '.html' : homeFile(); if (!p[1] && (!target || target === here)) return;
    switchToast(p[0], function () { go(target); });
  };
  var pairFirst = ''; var pairAt = 0;
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.metaKey || e.ctrlKey || typing()) return;
    var k = (e.key || '').toLowerCase(); if (!/^[a-z]$/.test(k)) { pairFirst = ''; return; }
    var pair = pairFirst + k; var inTime = Date.now() - pairAt <= 1000; pairFirst = k; pairAt = Date.now();
    if (inTime && PAIRS[pair]) { pairFirst = ''; e.preventDefault(); window.REPLAY_SWITCH(pair); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.metaKey || e.ctrlKey || typing()) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); window.REPLAY_NAV(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); window.REPLAY_NAV(1); }
  });
  // H shows/hides the wrapper's previous/next bar (the bar lives outside the page, in desktop.html / phone.html).
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.metaKey || e.ctrlKey || typing() || (e.key !== 'h' && e.key !== 'H')) return;
    try { if (window.parent !== window && window.parent.REPLAY_TOGGLE_BAR) { e.preventDefault(); window.parent.REPLAY_TOGGLE_BAR(); } } catch (err) { /* opened on its own */ }
  });
  // G then L (within 1 s) returns to the Demo Library (Tim 2026-11-04 batch): a relative link (works under any base path
  // and offline), after a confirm; the cart is cleared, as the confirm says.
  var gAt = 0;
  window.REPLAY_LIBRARY = function () {
    if (!window.confirm('Leave this demo? Your place in it will be lost.')) return;
    try { Object.keys(sessionStorage).forEach(function (k) { if (/^replay-(cart|switch)/.test(k)) sessionStorage.removeItem(k); }); } catch (err) { /* private mode */ }
    var lib = new URL('../../index.html', location.href).href; try { lib = window.parent.REPLAY_LIBRARY_URL || lib; } catch (err) { /* opened on its own */ } try { window.top.location.href = lib; } catch (err) { location.href = lib; }
  };
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.metaKey || e.ctrlKey || typing()) return;
    var k = (e.key || '').toLowerCase(); if (k === 'g') { gAt = Date.now(); return; }
    if (k === 'l' && gAt && Date.now() - gAt <= 1000) { gAt = 0; e.preventDefault(); window.REPLAY_LIBRARY(); return; }
    gAt = 0;
  });
  // Phone fields (Tim 2026-11-04 batch): formatted as typed, (xxx) xxx-xxxx, any 10 digits.
  var fmtPhone = function (d) { d = d.slice(0, 10); if (!d) return ''; if (d.length < 4) return '(' + d; if (d.length < 7) return '(' + d.slice(0, 3) + ') ' + d.slice(3); return '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6); };
  Array.prototype.forEach.call(document.querySelectorAll('input'), function (inp) {
    if (inp.type !== 'tel' && !/phone/i.test((inp.id || '') + ' ' + (inp.name || ''))) return;
    inp.removeAttribute('pattern'); inp.removeAttribute('maxlength'); var was = inp.value.replace(/\D/g, '');
    inp.addEventListener('input', function (e) {
      var d = inp.value.replace(/\D/g, '');
      // Backspace over a bracket, space or dash takes the digit before it.
      if (e.inputType === 'deleteContentBackward' && d === was) d = d.slice(0, -1);
      was = d.slice(0, 10); inp.value = fmtPhone(d);
    });
  });
  // Verification code and SSN last 4 (input-otp boxes): any 4 digits fill the boxes; nothing is checked, Continue is
  // never blocked (Tim 2026-11-04 batch). They open empty; the first Continue or right arrow shows them filled (fill step below).
  Array.prototype.forEach.call(document.querySelectorAll('input[data-input-otp]'), function (inp) {
    var box = inp.closest('[data-input-otp-container]'); if (!box) return;
    var slots = Array.prototype.filter.call(box.querySelectorAll('div'), function (d) { return /SlotDiv/.test(d.className) && !/FakeCaret/.test(d.className); });
    var show = inp.type !== 'password';
    var paint = function () {
      var v = inp.value;
      slots.forEach(function (s, i) {
        s.querySelectorAll('[class*="FakeCaret"]').forEach(function (c) { c.style.display = v.length || i ? 'none' : ''; });
        var span = s.querySelector('[data-replay-otp]'); if (!span) { span = document.createElement('span'); span.setAttribute('data-replay-otp', ''); span.style.cssText = 'display:flex;align-items:center;justify-content:center;width:100%;height:100%;font:600 28px/1 inherit;color:#111827'; s.appendChild(span); s.style.display = s.style.display || ''; }
        span.textContent = v[i] ? (show ? v[i] : '•') : '';
      });
    };
    inp.addEventListener('input', function () { inp.value = inp.value.replace(/\D/g, '').slice(0, 4); paint(); });
    var eye = box.parentElement && box.parentElement.querySelector('button[aria-label*="password" i]');
    if (eye && inp.type === 'password') { eye.setAttribute('data-replay-own', ''); eye.addEventListener('click', function (e) { e.preventDefault(); show = !show; eye.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); paint(); }); }
    paint();
  });
  // "\\" switches between the desktop and phone views (the wrapper does the switch).
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.metaKey || e.ctrlKey || typing() || e.key !== '\\') return;
    try { if (window.parent !== window && window.parent.REPLAY_TOGGLE_VIEW) { e.preventDefault(); window.parent.REPLAY_TOGGLE_VIEW(); } } catch (err) { /* opened on its own */ }
  });
  // Hold ? (Shift + /): the keyboard shortcuts that work on this screen, in a small dark sheet that goes on release. The
  // wrapper (view.html) shows it over the whole window when it can; opened on its own, the screen shows it.
  var inWrapper = function (fn) { try { return window.parent !== window && typeof window.parent[fn] === 'function'; } catch (err) { return false; } };
  window.REPLAY_SHORTCUTS = function () {
    var move = []; if (needsFill()) move.push({ keys: ['→'], label: 'Fill in this screen' }); else if (nextFile() || storyEntry() || sideNext) move.push({ keys: ['→'], label: storyEntry() ? 'Continue into the story' : 'Next screen' }); move.push({ keys: ['←'], label: 'Previous screen' });
    var jump = []; if (STORY) Object.keys(PAIRS).forEach(function (k) {
      if (k === 'rc') return; if (k === 'ob' && (!homeFile() || homeFile() === here)) return;
      jump.push({ keys: k.toUpperCase().split(''), then: true, label: PAIRS[k][0] });
    });
    var view = R.variant; try { if (inWrapper('REPLAY_VIEW')) view = window.parent.REPLAY_VIEW(); } catch (err) { /* opened on its own */ }
    var controls = [];
    if (inWrapper('REPLAY_TOGGLE_VIEW')) controls.push({ keys: ['\\'], label: view === 'phone' ? 'Switch to the desktop view' : 'Switch to the phone view' }, { keys: ['S'], label: 'Swap to the staff portal' });
    if (inWrapper('REPLAY_TOGGLE_BAR')) controls.push({ keys: ['H'], label: 'Show or hide the previous / next bar' });
    controls.push({ keys: ['G', 'L'], then: true, label: 'Leave the demo, back to the list' });
    return [{ title: 'Move through the demo', items: move }, { title: 'Jump to', items: jump }, { title: 'Demo controls', items: controls }, { title: 'Help', items: [{ keys: ['?'], label: 'Hold to show this list' }] }].filter(function (g) { return g.items.length; });
  };
  // The sheet's look is shared by the screens, the story screens and the wrapper (the live demo's sheet looks the same).
  function renderKeySheet(doc, groups) {
    var el = function (tag, css, text) { var x = doc.createElement(tag); x.style.cssText = css; if (text != null) x.textContent = text; return x; };
    var box = el('div', 'position:fixed;top:50%;left:50%;z-index:2147483002;box-sizing:border-box;width:min(440px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;transform:translate(-50%,-50%);padding:18px 20px;border-radius:14px;background:rgb(16 24 40 / 96%);box-shadow:0 12px 32px rgb(16 24 40 / 35%);color:#fff;font:14px/1.35 system-ui,sans-serif;text-align:left;pointer-events:none');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Keyboard shortcuts'); box.setAttribute('data-replay-key-sheet', '');
    box.appendChild(el('div', 'margin:0 0 12px;font:600 16px/1.3 system-ui,sans-serif', 'Keyboard shortcuts'));
    groups.forEach(function (g) {
      box.appendChild(el('div', 'margin:14px 0 6px;color:rgb(255 255 255 / 60%);font:600 11px/1.3 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase', g.title));
      g.items.forEach(function (s) {
        var row = el('div', 'display:grid;grid-template-columns:150px 1fr;gap:12px;align-items:baseline;padding:3px 0');
        var keys = el('span', 'white-space:nowrap;color:rgb(255 255 255 / 60%);font-size:12px');
        s.keys.forEach(function (k, i) { if (i) keys.appendChild(doc.createTextNode(s.then ? ' then ' : ' + ')); keys.appendChild(el('kbd', 'display:inline-block;min-width:12px;padding:1px 6px;border:1px solid rgb(255 255 255 / 35%);border-radius:4px;color:#fff;font:600 12px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace;text-align:center', k)); });
        row.appendChild(keys); row.appendChild(el('span', '', s.label)); box.appendChild(row);
      });
    });
    return box;
  }
  var keySheet = null;
  var showKeySheet = function () {
    if (inWrapper('REPLAY_KEY_SHEET')) { window.parent.REPLAY_KEY_SHEET(window.REPLAY_SHORTCUTS()); return; }
    if (!keySheet) { keySheet = renderKeySheet(document, window.REPLAY_SHORTCUTS()); document.body.appendChild(keySheet); }
  };
  var hideKeySheet = function () {
    if (inWrapper('REPLAY_KEY_SHEET')) window.parent.REPLAY_KEY_SHEET(null);
    if (keySheet) { keySheet.remove(); keySheet = null; }
  };
  document.addEventListener('keydown', function (e) {
    if (e.key !== '?' || e.altKey || e.metaKey || e.ctrlKey || typing()) return;
    e.preventDefault(); showKeySheet();
  }, true);
  document.addEventListener('keyup', function (e) { if (e.key === '?' || e.key === '/' || e.key === 'Shift') hideKeySheet(); }, true);
  window.addEventListener('blur', hideKeySheet);
  // Tell the wrapper which screen is showing (its bar shows the position and keeps the address current).

  // ---- Account opening screens in the Bossa design. Each was recorded with every product in the cart; the code below
  // shows only what this visitor chose. The cart is shared with replay.js, which runs the screens after opening. ----
  var $ = function (s, r) { return (r || document).querySelector(s); }; var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var make = function (html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; };
  var root = function () { return $('[data-replay-fill]'); };
  var BASE = root() ? root().outerHTML : ''; var is = function () { return Array.prototype.indexOf.call(arguments, R.name) >= 0; };
  var edit = function (fn) { var s = load(); fn(s); save(s); return s; };
  var cartItems = function () { return load().items.map(function (x) { return product(x.productId); }).filter(Boolean); };
  var nameIn = function (el) { return $$('h3, p, span', el).map(function (x) { return productByName(txt(x)); }).filter(Boolean)[0]; };
  var addItem = function (p, from) { edit(function (s) { if (!s.items.some(function (x) { return x.productId === p.id; })) s.items.push({ productId: p.id, from: from || null, design: p.debit ? CD.get(p.name) : null }); }); };
  var dropItem = function (p) { edit(function (s) { s.items = s.items.filter(function (x) { return x.productId !== p.id; }); delete s.amounts[p.id]; }); };
  var rebind = function () { next = $('[data-replay-next]'); if (next) { next.removeAttribute('disabled'); next.removeAttribute('aria-disabled'); } };
  // An open window swapped for its filled copy must not slide in again.
  var still = function (n) { [n].concat($$('[role="dialog"], [data-testid="modal-overlay"]', n)).forEach(function (x) { x.style.animation = 'none'; }); return n; };
  var setRoot = function (html) { var r = root(); if (r && html) { r.replaceWith(still(make(html))); rebind(); } };

  // A field's label moves up once it holds a value; the product does it by switching these three elements' classes.
  var floatLabel = function (i) {
    var c = i.closest && i.closest('[data-has-value]'); if (!c || !T.field) return; var on = !!i.value || i === document.activeElement; var from = T.field[on ? 'empty' : 'full']; var to = T.field[on ? 'full' : 'empty'];
    c.setAttribute('data-has-value', on ? 'true' : 'false'); [c].concat($$('label, div', c)).forEach(function (el) { from.forEach(function (k, n) { if (el.classList.contains(k)) { el.classList.remove(k); el.classList.add(to[n]); } }); });
  };
  ['input', 'focusin', 'focusout'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (e.target.tagName === 'INPUT') setTimeout(function () { floatLabel(e.target); }, 0); }); });

  // Choices: the recorded "filled" copy covers one option, the rest are switched here.
  var CHOICES = is('account-types', 'membership-choice', 'eligibility', 'funding-type', 'existing-account');
  var radios = function (r) { return $$('[role="radio"]', r || root()); };
  var filledPick = CHOICES && FILLED ? radios(make(FILLED)).map(function (x) { return x.getAttribute('aria-checked'); }).indexOf('true') : -1;
  var setRadio = function (list, i) { list.forEach(function (x, n) { var on = n === i; x.setAttribute('aria-checked', on ? 'true' : 'false'); x.setAttribute('data-state', on ? 'checked' : 'unchecked'); var c = $('[data-testid="selectable-list-control"]', x); if (c) c.innerHTML = on ? T.dot || '' : ''; }); };
  var pick = function (i) {
    setRoot(i === filledPick ? FILLED : BASE); if (i !== filledPick) setRadio(radios(), i);
    var el = radios()[i]; var v = el ? el.getAttribute('value') : '';
    edit(function (s) {
      s.picks = s.picks || {}; s.picks[R.name] = i; s.choices = s.choices || {};
      if (R.name === 'existing-account') s.choices['existing-account'] = 'a' + i;
      if (R.name === 'eligibility' && D.eligibility && D.eligibility.options[i]) s.choices.eligibility = D.eligibility.options[i].id;
      if (R.name === 'funding-type') s.funding = { CASH: 'cash', CREDIT_CARD: 'card', ACH: 'bank' }[v] || 'existing';
      if (R.name === 'membership-choice') { var m = i === 1 ? 'new' : 'current'; if (s.membership && s.membership !== m) { s.items = []; s.amounts = {}; } s.membership = m; }
    });
    paint();
  };
  var plainFill = showFilled; showFilled = function () { if (CHOICES && filledPick >= 0) { pick(filledPick); return true; } var ok = plainFill(); if (root()) still(root()); rebind(); paint(); var tb = is('terms') && $('[role="dialog"] [role="checkbox"]'); if (tb) tb.scrollIntoView({ block: 'center' }); return ok; };
  var picked = function () { var p = load().picks; return p && p[R.name] != null ? p[R.name] : null; };
  var blanks = $$('input:not([type="hidden"]):not([type="radio"]):not([type="checkbox"]):not([type="date"])', root()).filter(function (i) { return !i.value && !i.closest('[aria-hidden="true"]'); });
  needsFill = function () { if (!FILLED || isFilled()) return false; if (CHOICES) return picked() == null; return !blanks.some(function (i) { return i.value; }); };

  // ---- Accounts ----
  var LIST = /^products-/.test(R.name); var CARDS = {};
  if (LIST) $$('#account-type-panel li').forEach(function (li) { var p = nameIn(li); if (p) CARDS[p.id] = li.outerHTML; });
  // Money Market fills the whole tab instead of a card, so its product is the tab's own heading.
  var SOLO = LIST && !Object.keys(CARDS).length ? nameIn($('#account-type-panel') || document.body) : null;
  var paintList = function () {
    var st = load(); if (RECS.length) paintRecs(); else
    $$('#account-type-panel li').forEach(function (li) { var p = nameIn(li); if (!p || !CARDS[p.id]) return; var on = st.items.some(function (x) { return x.productId === p.id; }); if (on !== !!$('[data-replay-added]', li) && (T.cards || {})[p.name]) { var n = make(on ? T.cards[p.name] : CARDS[p.id]); if (on) n.firstElementChild.setAttribute('data-replay-added', ''); li.replaceWith(n); } });
    if (next) { if (st.items.length) next.removeAttribute('disabled'); else next.setAttribute('disabled', ''); }
  };
  var toastTimer = null; var toast = function (p, message) {
    if (!T.toast) return; var old = $('#rp-toast'); if (old) old.remove(); var t = make(T.toast); texts(t).forEach(function (n) { n.nodeValue = n.nodeValue.replace(/^.*( added to your cart)/, p.name + '$1'); if (message && /added to your cart/.test(n.nodeValue)) n.nodeValue = message; }); if (message) { var ic = $('[data-testid="snackbar-icon"]', t); if (ic) ic.remove(); }
    document.body.appendChild(t); $$('button', t).forEach(function (b) { b.addEventListener('click', function () { t.remove(); }); }); clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.remove(); }, 4000);
  };
  var layer = null; var skip = null; var closeLayer = function () { if (layer) layer.remove(); layer = null; skip = null; openNow = {}; document.body.style.overflow = ''; };
  var openLayer = function (html) { closeLayer(); layer = make(html); layer.setAttribute('data-replay-own', ''); layer.style.display = 'contents'; document.body.appendChild(layer); var d = $('[role="dialog"]', layer); if (d) { d.style.outline = 'none'; d.focus({ preventScroll: true }); } return layer; };
  var put = function (p) { addItem(p); closeLayer(); paint(); toast(p); };
  // A features window: ticks and choices work, then it either adds the account or is closed.
  var featureWindow = function (html, onAdd, onClose) {
    var l = openLayer(html); skip = onClose; CD.paint();
    l.addEventListener('click', function (e) {
      e.preventDefault(); var c = e.target.closest('[role="checkbox"]') || (e.target.closest('label') && document.getElementById(e.target.closest('label').id.replace(/-label$/, ''))); var r = e.target.closest('[role="radio"]'); var b = e.target.closest('button');
      if (c && c.getAttribute('role') === 'checkbox') { if (c.disabled) return; var on = c.getAttribute('aria-checked') !== 'true'; c.setAttribute('aria-checked', on ? 'true' : 'false'); c.setAttribute('data-state', on ? 'checked' : 'unchecked'); c.innerHTML = on ? T.tick || '' : ''; return; }
      if (r) { var g = $$('[role="radio"]', r.closest('[role="radiogroup"]')); setRadio(g, g.indexOf(r)); return; }
      if (e.target.matches('[data-testid="modal-overlay"]') || (b && /close|cancel/i.test(txt(b) + (b.getAttribute('aria-label') || '')))) { onClose(); return; }
      if (b && /add (account|feature)/i.test(txt(b))) onAdd();
    });
  };
  var openFeatures = function (name) { var p = productByName(name); featureWindow(T.dialogs[p.name], function () { put(p); }, closeLayer); openNow = { features: p.name }; };
  reopen.features = openFeatures;

  // ---- Recommended: bundles and single suggestions. An account remembers the bundle that brought it in. ----
  var RECS = R.name === 'products-recommended' ? T.recs || [] : []; var recProducts = function (rec) { return rec.products.map(productByName); };
  var cartRow = function (p) { return load().items.filter(function (x) { return x.productId === p.id; })[0]; };
  var linkedTo = function (name) { return load().items.filter(function (x) { return x.from === name; }).map(function (x) { return product(x.productId); }).filter(Boolean); };
  var paintRecs = function () {
    var lis = $$('#account-type-panel li'); RECS.forEach(function (rec, i) {
      var rows = recProducts(rec).map(cartRow); var mine = rows.map(function (x) { return !!x && x.from === rec.name; }); var inn = rows.map(Boolean); var bundle = rows.length > 1;
      var k = !inn.some(Boolean) ? 'none' : inn.every(Boolean) ? (mine.some(Boolean) || !bundle ? 'both' : 'plain') : inn[0] ? 'first' : 'second'; var sig = k + inn + mine; if (lis[i].getAttribute('data-replay-sig') === sig) return;
      var n = make(rec.cards[k]); n.setAttribute('data-replay-sig', sig);
      if (bundle) { var chips = function (el) { return $$('[class*="ChipRow"]', el); }; var added = chips(make(rec.cards.both)), plain = chips(make(rec.cards.plain)); chips(n).forEach(function (c, j) { if (inn[j]) c.innerHTML = (mine[j] ? added : plain)[j].innerHTML; }); }
      lis[i].replaceWith(n);
    });
  };
  var addRec = function (rec, list) {
    var added = [], skipped = []; var step = function (n) {
      if (n === list.length) {
        closeLayer(); paint(); if (!added.length) return; var single = rec.products.length === 1;
        toast(added[0], single ? added[0].name + ' added.' : skipped.length ? rec.name + ' added. ' + skipped.map(function (p) { return p.name; }).join(', ') + ' not added. The rest of the bundle was added.' : rec.name + ' added: ' + added.length + ' accounts.'); return;
      }
      var p = list[n]; featureWindow(rec.windows[rec.products.indexOf(p.name)], function () { addItem(p, rec.name); added.push(p); paint(); step(n + 1); }, function () { skipped.push(p); step(n + 1); });
      texts(layer).forEach(function (x) { x.nodeValue = x.nodeValue.replace(/\d+ of \d+$/, (n + 1) + ' of ' + list.length); });
    }; step(0);
  };
  var dropLinked = function (name) { linkedTo(name).forEach(dropItem); };
  var clickRec = function (rec, b, t) {
    var label = txt(b); var ps = recProducts(rec); var missing = ps.filter(function (p) { return !cartRow(p); });
    if (/^view details/i.test(label)) { var el = t; while (el && !nameIn(el)) el = el.parentElement; openDetails(nameIn(el)); }
    else if (/^remove bundle/i.test(label)) { dropLinked(rec.name); paint(); toast(ps[0], rec.name + ' removed.'); }
    else if (/^add (bundle|missing)/i.test(label)) addRec(rec, missing);
    else if (/^add /i.test(label)) addRec(rec, missing.filter(function (p) { return label.toLowerCase() === ('add ' + p.name).toLowerCase(); }));
  };

  var openDetails = function (p) { var html = p && (T.details || {})[p.name]; if (!html) return; var l = openLayer(html); openNow = { sheet: p }; l.addEventListener('click', function (e) { e.preventDefault(); if (!e.target.closest('[role="dialog"]') || e.target.closest('button')) closeLayer(); }); };
  reopen.sheet = openDetails;
  var paintCart = function () {
    if (!layer || !openNow.cart) return; $$('[data-replay-group]', layer).forEach(function (g) { g.remove(); }); var ul = null; var groups = T.groups || {};
    $$('li', layer).forEach(function (li) { var p = nameIn(li); if (!p) return; ul = ul || li.parentElement; var x = cartRow(p); li.style.display = x && !groups[x.from] ? '' : 'none'; });
    // Accounts from a bundle sit together under its name, ahead of accounts added one by one.
    if (ul) Object.keys(groups).reverse().forEach(function (name) {
      var ps = linkedTo(name); if (!ps.length) return; var g = make(groups[name]); g.setAttribute('data-replay-group', name); ul.insertBefore(g, ul.firstChild);
      $$('[data-testid="accounts-selected-card"]', g).forEach(function (c) { var p = nameIn(c); if (!ps.some(function (y) { return y.id === p.id; })) c.style.display = 'none'; });
      texts(g).forEach(function (n) { if (/^\$[\d,.]+$/.test(n.nodeValue.trim()) || /^Total minimum deposit/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/\$[\d,.]+/, money(ps.reduce(function (a, y) { return a + num(minOf(y.id)); }, 0))); });
    });
  };
  var openCart = function () {
    if (!T.cart || !load().items.length) return; var said = $('#rp-toast'); if (said) said.remove(); var l = openLayer(T.cart); openNow = { cart: true }; paint();
    l.addEventListener('click', function (e) {
      e.preventDefault(); var b = e.target.closest('button'); var li = e.target.closest('li'); if (!e.target.closest('[role="dialog"]')) { closeLayer(); return; } if (!b) return;
      var g = e.target.closest('[data-replay-group]'); if (g) { if (/^remove bundle/i.test(txt(b))) dropLinked(g.getAttribute('data-replay-group')); else dropItem(nameIn(b.closest('[data-testid="accounts-selected-card"]'))); if (!load().items.length) closeLayer(); paint(); return; }
      if (li) { dropItem(nameIn(li)); if (!load().items.length) closeLayer(); paint(); return; }
      if (/continue|next|proceed/i.test(txt(b))) { closeLayer(); if (LIST) go(nextFile()); return; } closeLayer();
    });
  };
  reopen.cart = openCart;
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && layer) { e.preventDefault(); if (skip) skip(); else closeLayer(); } });

  // ---- Review (also behind the terms window) ----
  var paintReview = function () {
    var st = load();
    $$('li').forEach(function (li) {
      if (!$('[data-testid^="account-info-card-"]', li)) return; var p = nameIn(li); if (!p) return; li.style.display = inCart(st, p.id) ? '' : 'none';
      var i = $('[data-testid="initialFunding"]', li); if (!i || i === document.activeElement) return; var v = typedAmt(st, p.id); if (v != null) { i.value = money(num(v)); floatLabel(i); }
    });
    var box = $('[data-testid="total-initial-funding"]'); if (box) {
      var area = box; while (area.parentElement && !/^Total Initial funding/i.test(txt(area))) area = area.parentElement; var sum = 0;
      texts(area).forEach(function (n) { var p = productByName(n.nodeValue); if (!p) return; var row = n.parentElement; while (row !== area && !/\$/.test(txt(row))) row = row.parentElement; if (row === area) return; var on = inCart(st, p.id); row.style.display = on ? '' : 'none'; var a = num(typedAmt(st, p.id) || (p.id === D.requiredShare ? minOf(p.id) : 0)); if (on) { sum += a; texts(row).forEach(function (m) { if (/^\s*\$/.test(m.nodeValue)) m.nodeValue = money(a); }); } });
      box.textContent = money(sum);
    }
    var pe = $('[data-testid="membership-joints-and-beneficiaries-section"]'); var k = who(); if (pe && (T.people || {})[k] && pe.getAttribute('data-replay-people') !== k) { var n = make(T.people[k]); n.setAttribute('data-replay-people', k); pe.replaceWith(n); }
    var el = $('[data-testid="eligibility-section"]'); var o = D.eligibility && D.eligibility.options; if (el && o) { var c = o.filter(function (x) { return x.id === (st.choices || {}).eligibility; })[0]; if (c) texts(el).forEach(function (n) { if (o.some(function (x) { return x.description === n.nodeValue.trim() || x.label === n.nodeValue.trim(); })) n.nodeValue = c.description; }); }
  };
  var unfunded = function () { var st = load(); return cartIds(st).filter(function (id) { return typedAmt(st, id) == null; }); };
  var fundAll = function () { edit(function (s) { cartIds(s).forEach(function (id) { if (s.amounts[id] == null || String(s.amounts[id]).trim() === '') s.amounts[id] = String(minOf(id)); }); }); paint(); };

  // ---- Joint applicants and beneficiaries ----
  var PERSON = { joint: { name: 'Pepper Potts', email: 'p.potts@example.com', invited: false }, beneficiary: { name: 'Morgan Stark', email: 'm.stark@example.com', invited: false } };
  var people = function () { var p = load().people || {}; return { joint: p.joint || [], beneficiary: p.beneficiary || [] }; };
  var who = function () { var p = people(); return p.joint.length && p.beneficiary.length ? 'both' : p.joint.length ? 'joint' : p.beneficiary.length ? 'beneficiary' : 'none'; };
  var setPerson = function (kind, on) { edit(function (s) { var p = people(); p[kind] = on ? [PERSON[kind]] : []; s.people = p; }); };
  var shownList = null; var paintPeople = function () { var k = who(); if (shownList === k) return; shownList = k; setRoot(k === 'none' ? BASE : (T.list || {})[k]); };

  // ---- Where each screen leads ----
  var baseNext = nextFile; nextFile = function () {
    if (R.name === 'eligibility') return file('review'); if (R.name === 'funding-type' && load().funding === 'cash') return file('card-processing'); return baseNext();
  };
  var arrive = go; go = function (f) { if (R.name === 'add-joint-2' && f === R.next) setPerson('joint', true); if (R.name === 'add-beneficiary' && f === R.next) setPerson('beneficiary', true); if (f) arrive(f); };
  if (LIST) { var start = function () { if (load().items.length) return true; if (RECS.length) { recProducts(RECS[0]).forEach(function (p) { addItem(p, RECS[0].name); }); paint(); toast(recProducts(RECS[0])[0], RECS[0].name + ' added: ' + RECS[0].products.length + ' accounts.'); return false; } var c0 = $$('#account-type-panel li').map(nameIn).filter(Boolean)[0]; put(c0 || SOLO || D.products[1]); return false; }; guard = start;
    // The right arrow goes through the features windows too (the debit card design is picked there): it opens the first one at the card designs, then adds.
    var toDesigns = function () { var h = layer && texts(layer).filter(function (n) { return /debit card design/i.test(n.nodeValue); })[0]; if (h) h.parentElement.scrollIntoView({ block: 'start' }); };
    sideNext = function () {
      var add = layer && $$('button', layer).filter(function (b) { return /add (account|feature)/i.test(txt(b)); })[0]; if (add) { add.click(); toDesigns(); return; }
      if (!load().items.length) { var c = $$('#account-type-panel li').map(nameIn).filter(Boolean)[0] || SOLO; if (RECS.length) { addRec(RECS[0], recProducts(RECS[0])); toDesigns(); return; } if (c && (T.dialogs || {})[c.name]) { openFeatures(c.name); toDesigns(); return; } }
      if (start()) go(nextFile());
    }; }
  if (is('review')) { guard = function () { if (!unfunded().length) return true; fundAll(); return false; }; sideNext = function () { if (guard()) go(nextFile()); }; }
  if (is('card-entry')) edit(function (s) { s.funding = 'card'; });

  // ---- Final page ----
  var paintDone = function () {
    var st = load(); var ul = $('[data-testid="success-page-account-details"] ul'); if (!ul) return; if (T.accounts && !ul.hasAttribute('data-replay-all')) { var n = make(T.accounts); n.setAttribute('data-replay-all', ''); ul.replaceWith(n); ul = n; }
    $$('li', ul).forEach(function (li) { var p = nameIn(li); if (p) li.style.display = inCart(st, p.id) ? '' : 'none'; }); $$('button[aria-label^="Show all"], button[aria-label^="Show less"], button[aria-label^="Show fewer"]').forEach(function (b) { b.style.display = 'none'; });
  };

  var paint = function () {
    var n = String(load().items.length); $$('[data-testid="multiple-accounts-button"]').forEach(function (b) { texts(b).forEach(function (x) { if (/^\s*\d+\s*$/.test(x.nodeValue)) x.nodeValue = n; }); if (n === '0') b.setAttribute('disabled', ''); else b.removeAttribute('disabled'); });
    if (is('jb-list')) paintPeople(); if (LIST) paintList(); paintCart(); if (is('review', 'terms')) paintReview(); else if (T.total) replaceAllText(document.body, new RegExp(reEsc(T.total), 'g'), function () { return money(total(load())); });
    if (is('thank-you')) paintDone();
    window.SHARE_DEPOSIT(D.requiredShare ? { name: product(D.requiredShare).name, min: minOf(D.requiredShare) } : null);
  };

  document.addEventListener('input', function (e) { var i = e.target; if (i.getAttribute('data-testid') !== 'initialFunding') return; var p = nameIn(i.closest('li')); if (p) { edit(function (s) { s.amounts[p.id] = i.value.replace(/[^\d.]/g, ''); }); paintReview(); } });
  document.addEventListener('focusout', function (e) { if (e.target.getAttribute && e.target.getAttribute('data-testid') === 'initialFunding') setTimeout(paintReview, 0); });
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest || t.closest('[data-replay-own]') || t.closest('[data-replay-next]')) return;
    var b = t.closest('button, a, [role="button"]'); var label = b ? (b.getAttribute('aria-label') || txt(b)) : ''; var li = t.closest('li'); var stop = function () { e.preventDefault(); e.stopPropagation(); };
    if (b && /^back$/i.test(label)) { stop(); back(); return; }
    var r = t.closest('[role="radio"]'); if (r && CHOICES) { stop(); pick(radios().indexOf(r)); return; }
    if (is('terms')) { if (t.closest('[role="checkbox"], label')) { stop(); if (isFilled()) { edit(function (s) { delete s.filled.terms; }); setRoot(BASE); paint(); } else showFilled(); return; } if (b && /close|cancel/i.test(label)) { stop(); go(file('review')); } return; }
    if (b && b.getAttribute('data-testid') === 'multiple-accounts-button') { stop(); openCart(); return; }
    if (LIST) {
      var tab = t.closest('[role="tab"], [data-replay-tab]'); if (tab) { stop(); var f = file(tab.getAttribute('data-replay-tab')); if (f && f !== here) location.replace(new URL(f, location.href).href); return; }
      if (RECS.length && b && li) { var ri = $$('#account-type-panel li').indexOf(li); if (RECS[ri]) { stop(); clickRec(RECS[ri], b, t); return; } } var p = (li && nameIn(li)) || (SOLO && t.closest('#account-type-panel') ? SOLO : null); if (!p || !b) return; if (/^add one more/i.test(label)) { stop(); return; } if (/^remove/i.test(label)) { stop(); dropItem(p); paint(); return; } if (/^add /i.test(label)) { stop(); if ((T.dialogs || {})[p.name]) openFeatures(p.name); else put(p); } return;
    }
    if (is('review') && b) {
      var id = b.getAttribute('data-testid') || '';
      if (/^edit information/i.test(label)) { stop(); go(file('contact-info')); } else if (id === 'eligibility-edit') { stop(); go(file('eligibility')); } else if (id === 'account-review-button') { stop(); go(file('products-recommended')); } else if (/joint applicants or beneficiaries/i.test(label)) { stop(); go(file('jb-list')); }
      else if (li && $('[data-testid^="account-info-card-"]', li) && nameIn(li)) { stop(); dropItem(nameIn(li)); if (!cartIds(load()).length) go(file('products-recommended')); else paint(); } return;
    }
    if (is('jb-list') && b) { if (/^delete joint/i.test(label)) { stop(); setPerson('joint', false); paint(); } else if (/^delete beneficiary/i.test(label)) { stop(); setPerson('beneficiary', false); paint(); } else if (/^add joint/i.test(label)) { stop(); edit(function (s) { if (s.filled) { delete s.filled['add-joint']; delete s.filled['add-joint-2']; } }); go(file('add-joint')); } else if (/^add beneficiary/i.test(label)) { stop(); edit(function (s) { if (s.filled) delete s.filled['add-beneficiary']; }); go(file('add-beneficiary')); } return; }
    if (is('thank-you') && b) {
      var show = b.getAttribute('aria-label') || ''; var icon = li && $('[data-testid^="icon-"]', li);
      if (/^(reveal|hide) /i.test(show) && icon) { stop(); var full = icon.getAttribute('data-testid').slice(5); var on = /^reveal/i.test(show); texts(li).forEach(function (n) { if (/••••|^\d{9,}$/.test(n.nodeValue.trim())) n.nodeValue = on ? full : '•••• ' + full.slice(-4); }); b.setAttribute('aria-label', on ? show.replace(/^reveal/i, 'Hide') : show.replace(/^hide/i, 'Reveal')); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    }
  }, true);
  if (is('thank-you')) {
    [['checklist-item-ONLINE_BANKING_ENROLLMENT', 'online-banking'], ['checklist-item-DIRECT_DEPOSIT_SWITCH', 'dd-consent']].forEach(function (x) { var el = $('[data-testid="' + x[0] + '"] button'); if (el) el.setAttribute('data-replay-goto', x[1]); });
    $$('[data-testid^="success-page-offer-impression-tracker-"] [role="button"]').forEach(function (el) { var n = txt(el); el.setAttribute('data-replay-goto', /auto/i.test(n) ? 'lending-auto' : /personal/i.test(n) ? 'lending-personal' : /credit card/i.test(n) ? 'lending-credit-cards' : 'lending-home'); });
  }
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

  // Coming back to a screen, or switching view, shows it as it was left.
  if (CHOICES && picked() != null) pick(picked()); else if (is('eligibility') && filledPick >= 0) pick(filledPick); else if (FILLED && isFilled()) showFilled(); else paint();
  try { if (window.parent !== window && window.parent.REPLAY_SCREEN) window.parent.REPLAY_SCREEN({ file: here, variant: R.variant, name: R.name, next: !!nextFile() || R.name === 'funding-type' || storyEntry(), index: (R.screens || []).filter(function (x) { return !x.side; }).map(function (x) { return x.file; }).indexOf(location.pathname.split('/').pop()), count: (R.screens || []).filter(function (x) { return !x.side; }).length, title: document.title }); } catch (err) { /* opened on its own */ }
  if (R.auto) setTimeout(function () { go(nextFile()); }, R.auto);
  document.documentElement.setAttribute('data-replay-ready', '');
})();
