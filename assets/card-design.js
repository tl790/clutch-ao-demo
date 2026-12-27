// The debit card design picked in a checking account's features window (config: DBTDSN, "Purple card" or "Black card"). Both portals show the
// choice only there and on the staff application; the recordings hold the first one, purple. This lets either be picked, per account, and carries it
// on: the window, the staff application, and the card in online banking and the wallet ([data-card-art] holds the account's name). Under a brand that
// isn't purple the first card takes the brand's color, so its name does too. Shared by every engine: branch.js, flow.js and replay.js.
window.CARD_DESIGN = function (recipe) {
  var KEY = 'replay-cart-design-' + recipe, B = window.CLUTCH_BRAND, brand = (B && B.current) || null, own = brand && !B.isShade(brand.primary) ? 'Brand color' : 'Purple';
  var BLACK = 'linear-gradient(135deg,#050506,#2b2b30 60%,#55555c)', WORD = { purple: own, black: 'Black' };
  var all = function () { try { return JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } }, get = function (account) { var s = all(); return (account && s[account]) || s[''] || 'purple'; };
  var set = function (account, v) { var s = all(); s[account] = v; try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private mode */ } };
  var list = function (q, r) { return Array.prototype.slice.call((r || document).querySelectorAll(q)); }, RX = /\b(Purple|Black|Brand color)( debit)? card\b/g, HAS = /\b(Purple|Black|Brand color)( debit)? card\b/;
  // Which checking account a window, a row or a panel is about. A window that doesn't say (some staff ones) decides for every account without its own pick.
  var NAMES = /(Free|Classic|Freedom|Rewards) Checking/, account = function (el) { for (var e = el; e && e !== document.body; e = e.parentElement) { var m = (e.textContent || '').match(NAMES); if (m) return m[0]; if (e.getAttribute('role') === 'dialog') break; } return ''; };
  var pair = function (r) { var o = {}; list('[role=radio]', r).forEach(function (x) { var m = (x.textContent || '').match(/^\s*(Purple|Black|Brand color) card/); if (m) o[m[1] === 'Black' ? 'black' : 'purple'] = x; }); return o.purple && o.black ? o : null; };
  var choose = function (o, v) {
    var on = o[v], off = o[v === 'black' ? 'purple' : 'black']; if (on.getAttribute('aria-checked') === 'true') return;
    var a = on.querySelector('[data-testid=selectable-list-control]'), b = off.querySelector('[data-testid=selectable-list-control]'); if (a && b) { var h = a.innerHTML; a.innerHTML = b.innerHTML; b.innerHTML = h; }
    var c = on.className; on.className = off.className; off.className = c;
    [[on, 'true', 'checked'], [off, 'false', 'unchecked']].forEach(function (x) { x[0].setAttribute('aria-checked', x[1]); x[0].setAttribute('data-state', x[2]); });
  };
  var word = function (t, v) { return t.replace(RX, function (m, w, d) { return WORD[v] + (d || '') + ' card'; }); };
  // A brand's own debit card picture (brand-runtime.js) goes on the first card, never on the black one, and has its chip and lettering already.
  var plain = function (e, v) { if (brand && brand.debit) list('span', e).forEach(function (x) { x.style.visibility = v === 'black' ? '' : 'hidden'; }); };
  var paint = function () {
    list('[role=radiogroup]').forEach(function (g) { var o = pair(g); if (!o) return; choose(o, get(account(g))); var pic = o.purple.querySelector('span[style*=gradient]'); if (pic) { pic.setAttribute('data-testid', 'demo-card-art-debit-purple'); plain(pic, 'purple'); } });
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) {
      if (!HAS.test(n.nodeValue) || /^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) continue;
      var r = n.parentElement.closest('[role=radio]'), to = word(n.nodeValue, r ? /Black/.test(n.nodeValue) ? 'black' : 'purple' : get(account(n.parentElement))); if (to !== n.nodeValue) n.nodeValue = to;
    }
    list('[data-card-art]').forEach(function (e) { art(e, e.getAttribute('data-card-pick') || get(e.getAttribute('data-card-art'))); });
  };
  var art = function (e, v) { if (e.getAttribute('data-card-now') === v) return; e.setAttribute('data-card-now', v); if (!e.hasAttribute('data-card-first')) e.setAttribute('data-card-first', e.style.background); e.style.background = v === 'black' ? BLACK : e.getAttribute('data-card-first'); e.setAttribute('data-testid', 'demo-card-art-debit-' + v); e.setAttribute('aria-label', word(e.getAttribute('aria-label') || '', v)); plain(e, v); };
  document.addEventListener('click', function (e) { var x = e.target.closest && e.target.closest('[role=radio]'), g = x && x.closest('[role=radiogroup]'), o = g && pair(g); if (!o || x !== o.purple && x !== o.black) return; set(account(g), x === o.black ? 'black' : 'purple'); paint(); }, true);
  paint(); return { paint: paint, get: get, art: function (e, v) { e.setAttribute('data-card-pick', v); art(e, v); } };
};
