// Puts another credit union's brand on every page of both demos, account opening and lending: colors, logos, names, pictures. The brand
// is made on brand.html and kept in this browser only (localStorage "clutch-ao-brand"); with none saved, every page shows Clutch as built.
// The two demos are on one address, so they share the brand. This is the only copy: the lending build reads it from here.
//   { id, name, short, primary, logo, white, icon, photo, debit, debit2, credit, credit2, creditName, credit2Name, debitName, debit2Name,
//     names: { built account or card name: theirs }, about: { built account name: their description }, hide: [built account names] }   pictures are data: addresses
// An account in `hide` leaves the lists it is offered in. Only for Classic Checking: one story opens it, see r3b below.
// credit and credit2 are the lending demo's two cards (Cash Rewards, Low Rate); credit is also the account opening demo's credit card.
// site/brand.cjs prepares the pages for this: each Clutch purple becomes var(--rb-<hex>, <the purple>), each logo gets data-rb-logo.
(function (root) {
  var SOURCE = '#7146b5'; var SHADES = ['#7146b5','#5c3993','#8f6cc6','#e3daf1','#c7b5e3','#432a6d','#a58bd6','#e4daf3','#f1edf8','#ded4ee','#b49ed8','#cabae4','#9a7ccb','#4b2a83','#f6f4fb','#f7f5fc','#ede7f6','#eee6f5','#e6ddf2','#ede6f6','#f3eff8','#a98fd2','#523384','#774db8','#5d3994','#9b7ccb','#8b5cf6','#6d28d9','#d8ccff','#8c5cf6','#4b1fc4','#6b46c1','#553c9a']; var KEY = 'clutch-ao-brand';

  // ---- Colors: a shade of the Clutch purple becomes the same mix (with white, or toward black) of the new color. ----
  var hexToRgb = function (hex) { var h = String(hex).replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); var n = parseInt(h.slice(0, 6), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  var rgbToHex = function (c) { return '#' + c.map(function (v) { return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'); }).join(''); };
  var hsl = function (c) {
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255; var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; if (!d) return [0, 0, l];
    var h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [((h * 60) + 360) % 360, d / (1 - Math.abs(2 * l - 1)), l];
  };
  var isShade = function (hex) {
    var c = hsl(hexToRgb(hex)), p = hsl(hexToRgb(SOURCE)); var dh = Math.abs(((c[0] - p[0] + 540) % 360) - 180);
    return dh <= 18 && c[2] > 0.04 && c[2] < 0.985 && c[1] > 0.25 && (c[2] >= 0.4 || c[1] > 0.4);
  };
  var clamp = function (v) { return Math.max(0, Math.min(1, v)); };
  var mapShade = function (hex, target) {
    var c = hexToRgb(hex), p = hexToRgb(SOURCE), n = hexToRgb(target); var avg = function (f) { return (f(0) + f(1) + f(2)) / 3; };
    if (hsl(c)[2] >= hsl(p)[2]) { var t = clamp(avg(function (i) { return (c[i] - p[i]) / (255 - p[i]); })); return rgbToHex(n.map(function (v) { return v + (255 - v) * t; })); }
    var k = clamp(avg(function (i) { return c[i] / p[i]; })); return rgbToHex(n.map(function (v) { return v * k; }));
  };
  var luminance = function (hex) { return hexToRgb(hex).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce(function (t, v, i) { return t + v * [0.2126, 0.7152, 0.0722][i]; }, 0); };
  var whiteContrast = function (hex) { return 1.05 / (luminance(hex) + 0.05); };

  // ---- Names. "WithClutch, Inc. (“Clutch”)" is the vendor in the legal text, so it stays, and so does every later "Clutch" that means
  // that company: the product's own wording has "Clutch and <credit union>" in these spots. "Uploaded by Clutch" is the system's signature. ----
  var VENDOR = [[/\bprovid(?:e|ing)\s+$/, /^\s+[“"\\]*written instruction/], [/\bauthorizing\s+$/, /^\s+to obtain my vehicle/], [/\bon behalf of\s+$/, /^\s+in accordance with the SMS/], [/^\s*Uploaded by\s+$/, /^\s*$/]];
  var CARDS = { 'Cash Rewards': 'creditName', 'Low Rate': 'credit2Name' };
  // The accounts and the account opening demo's credit cards as built. A brand can give each its own name (`names`) and each account its own line (`about`).
  var NAMES = ['Share Savings', 'Special Purpose Savings', "Kid's Club Savings", 'Regular Savings', 'Rewards Checking', 'Freedom Checking', 'Classic Checking', 'Everyday Checking', 'Free Checking', 'Money Market Account', 'Business Share Savings', 'Business Choice Checking', 'Business Non-Profit Checking', 'Business Money Market', 'Visa Signature', 'Visa Platinum', 'Visa Gold', 'Visa Classic'];
  var CHECKING = 'Our most popular checking account created for everyday users. Earn dividends on your day-to-day balance.';
  var ABOUT = { 'Share Savings': 'Our basic Savings Account that provides dividends and easy access to your funds.', 'Special Purpose Savings': 'Identify and "name" Special Purpose Share Savings accounts for specific savings goals, such as "new car" or "vacation." The "You-Name-It" feature helps identify and track specific savings goals.', "Kid's Club Savings": 'Dividend-earning account available to kids from 0 to 17.', 'Freedom Checking': CHECKING, 'Classic Checking': 'Easy, stress-free checking for simplified banking experience. No monthly service fee.', 'Rewards Checking': 'Account tailored to those with high account balances. Earn dividends, tiered based on daily balance.', 'Money Market Account': 'A Money Market account is a great way to receive a good return on your money but still have the ability to withdraw funds at any point.', 'Business Share Savings': 'Business membership share savings for new business memberships.', 'Business Choice Checking': 'Everyday business checking for training sandbox use.', 'Business Non-Profit Checking': 'Non-profit business checking for training sandbox use.', 'Business Money Market': 'Higher balance business money market for sandbox testing.' };
  var words = function (o, k) { var v = o && typeof o === 'object' ? o[k] : null; return typeof v === 'string' ? v.trim() : ''; }, literal = function (s) { return s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); };
  // Their names stay as they are when a screen shows them again: "Fox Free Checking" holds the built name "Free Checking".
  var renameAccounts = function (B, wrap) {
    var theirs = NAMES.map(function (n) { return words(B.names, n); }).filter(Boolean), map = {}; NAMES.forEach(function (n) { map[wrap(n)] = wrap(words(B.names, n) || n); }); theirs.forEach(function (n) { map[wrap(n)] = wrap(n); }); if (!theirs.length && !B.about) return null;
    var rx = new RegExp('(^|[^\\w])(' + Object.keys(map).sort(function (a, b) { return b.length - a.length; }).map(literal).join('|') + ')(?!\\w)', 'g'), about = Object.keys(ABOUT).filter(function (n) { return words(B.about, n); }).map(function (n) { return [wrap(ABOUT[n]), wrap(words(B.about, n))]; });
    return function (t) { about.forEach(function (x) { if (t.indexOf(x[0]) >= 0) t = t.split(x[0]).join(x[1]); }); return t.replace(rx, function (m, before, n, at) { return n === 'Share Savings' && /Purpose $/.test(t.slice(0, at) + before) ? m : before + map[n]; }); };
  };
  var cardName = function (B, title) { var n = B[CARDS[title]]; return typeof n === 'string' ? n.trim() : ''; };
  var renamer = function (B, wrap) {
    var accounts = renameAccounts(B, wrap), full = wrap(B.name), short = wrap(B.short || B.name); var an = /^[AEIO]/i.test(B.short || B.name);
    return function (t) {
      if (accounts) t = accounts(t); if (t.indexOf('Clutch') < 0) return t;
      t = t.replace(/\bClutch (Cash Rewards|Low Rate) Visa\b/g, function (m, title) { return cardName(B, title) ? wrap(cardName(B, title)) : m; });
      return t.replace(/(\b[Aa] )?\bClutch( Federal Credit Union| FCU)?\b/g, function (m, a, tail, at) {
        if (!tail && /[“"\\]/.test(t.charAt(at - 1)) && /[”"\\]/.test(t.charAt(at + m.length))) return m;
        if (!tail && !a) { var before = t.slice(Math.max(0, at - 40), at), after = t.slice(at + m.length, at + m.length + 40); if (VENDOR.some(function (v) { return v[0].test(before) && v[1].test(after); })) return m; }
        return (a ? (an ? a.charAt(0) + 'n ' : a) : '') + (tail === ' Federal Credit Union' ? full : short);
      });
    };
  };

  var valid = function (B) { return !!B && typeof B.name === 'string' && !!B.name.trim() && /^#[0-9a-f]{6}$/i.test(B.primary || ''); };
  var api = { KEY: KEY, SOURCE: SOURCE, hexToRgb: hexToRgb, rgbToHex: rgbToHex, isShade: isShade, mapShade: mapShade, whiteContrast: whiteContrast, renamer: renamer, valid: valid, NAMES: NAMES };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.CLUTCH_BRAND = api;

  var saved = function () { try { return localStorage.getItem(KEY); } catch (e) { return null; /* storage off */ } }; var had = saved();
  // A page brought back by the Back button, or a tab returned to, picks up a brand chosen in the meantime.
  if (!root.CLUTCH_BRAND_OFF) { var fresh = function () { if (document.visibilityState === 'visible' && saved() !== had) { had = saved(); location.reload(); } }; addEventListener('pageshow', function (e) { if (e.persisted) fresh(); }); document.addEventListener('visibilitychange', fresh); }
  var B = null; try { B = JSON.parse(had || 'null'); } catch (e) { /* not a brand */ } if (!valid(B) || root.CLUTCH_BRAND_OFF) return;
  // One story does open Classic Checking (r3b, Tony's new membership). Hidden there, he would pay for an account nobody sees: it takes the name and line of
  // their everyday checking instead, and that one is left out. Without a name for it, Classic Checking stays in that story.
  if (/\/r3b\//.test(location.pathname) && Array.isArray(B.hide) && B.hide.indexOf('Classic Checking') >= 0) {
    var free = words(B.names, 'Freedom Checking'), line = words(B.about, 'Freedom Checking'); B = Object.assign({}, B, { names: Object.assign({}, B.names), about: Object.assign({}, B.about), hide: free ? ['Freedom Checking'] : [] });
    if (free) { B.names['Classic Checking'] = free; delete B.names['Freedom Checking']; if (line) B.about['Classic Checking'] = line; delete B.about['Freedom Checking']; }
  }
  api.current = B;
  var safeUrl = function (u) { return typeof u === 'string' && /^data:image\/[a-z+.-]+;base64,[A-Za-z0-9+/=]+$/.test(u) ? u : null; };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var svgUrl = function (s) { return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(s))); };
  var FONT = '-apple-system,Helvetica,Arial,sans-serif'; var ruler = null; var wide = function (s, font) { ruler = ruler || document.createElement('canvas').getContext('2d'); ruler.font = font; return ruler.measureText(s).width; };
  // No logo yet: the name stands in for it, so Clutch's logo never shows next to another name.
  var wordmark = function (color) { var n = (B.short || B.name).trim(), w = Math.ceil(wide(n, '700 40px ' + FONT)) + 8; return svgUrl('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="56" viewBox="0 0 ' + w + ' 56"><text x="4" y="41" font-family="' + FONT + '" font-weight="700" font-size="40" fill="' + color + '">' + esc(n) + '</text></svg>'); };
  var logo = safeUrl(B.logo) || wordmark(B.primary), white = safeUrl(B.white) || safeUrl(B.logo) || wordmark('#ffffff'), icon = safeUrl(B.icon), photo = safeUrl(B.photo), CARD = { debit: safeUrl(B.debit), 'debit-black': safeUrl(B.debit2), credit: safeUrl(B.credit), credit2: safeUrl(B.credit2) };

  var table = {}; SHADES.forEach(function (s) { table[s] = s === SOURCE ? B.primary.toLowerCase() : mapShade(s, B.primary); });
  var css = 'html:root{' + SHADES.map(function (s) { return '--rb-' + s.slice(1) + ':' + table[s] + ';--rb-' + s.slice(1) + '-rgb:' + hexToRgb(table[s]).join(',') + ';'; }).join('') + (photo ? '--rb-photo:url("' + photo + '");' : '') + '}';
  Object.keys(CARD).forEach(function (k) { if (CARD[k]) css += (k === 'debit-black' ? '[data-testid="demo-card-art-debit-black"],' : '') + '[data-testid^="demo-card-art-' + k + '-"]:not([data-testid$="-black"]),div[data-rb-card^="' + k + '-"],span[data-rb-card^="' + k + '-"]{background-image:url("' + CARD[k] + '")!important;background-size:cover!important;background-position:center!important}'; });
  // Lending draws the debit card in online banking itself: a real picture has its own chip and lettering.
  if (CARD.debit) css += '[data-rb-drawn]{visibility:hidden}';
  var st = document.createElement('style'); st.setAttribute('data-brand-runtime', ''); st.textContent = css; (document.head || document.documentElement).appendChild(st);

  // ---- Pictures with the brand baked in are drawn again: card fronts (data-rb-art="Card name") and document pages (data-rb-doc="<the page>"). ----
  var pngRatio = function (u) { try { var h = atob(u.split(',')[1].slice(0, 44)); if (h.slice(1, 4) !== 'PNG') return 0; var n = function (i) { return ((h.charCodeAt(i) << 24) | (h.charCodeAt(i + 1) << 16) | (h.charCodeAt(i + 2) << 8) | h.charCodeAt(i + 3)) >>> 0; }; return n(16) / n(20); } catch (e) { return 0; } };
  var art = {}; var cardArt = function (title, dark, last) {
    last = /^\d{4}$/.test(last || '') ? last : '0000'; var key = title + last; if (art[key]) return art[key]; var face = cardName(B, title).replace(/\s*\bVisa\b®?\s*$/i, '') || title; while (face.length > 6 && wide(face, '600 13px ' + FONT) > 200) face = face.slice(0, -2).trim() + '…'; var m = function (h) { return mapShade(h, B.primary); }; var stops = dark ? [[0, m('#22153a')], [60, m('#432a6d')], [100, B.primary]] : [[0, m('#4b2a83')], [55, B.primary], [100, m('#a58bd6')]];
    var own = safeUrl(B.white), ratio = own ? pngRatio(own) || 3 : 0, n = (B.short || B.name).trim(), h = 30, w = Math.min(190, h * ratio), x = own ? 22 + w + 9 : 22, size = 17; var mark = own ? '<image href="' + own + '" x="22" y="16" width="' + w + '" height="' + h + '" preserveAspectRatio="xMinYMid meet"/>' : '';
    // A square mark needs the name beside it; a wide logo already says it.
    if (!own || ratio < 1.8) { while (size > 8 && wide(n, '700 ' + size + 'px ' + FONT) > 298 - x) size -= 0.5; mark += '<text x="' + x + '" y="37" font-weight="700" font-size="' + size + '">' + esc(n) + '</text>'; }
    return (art[key] = svgUrl('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="404" viewBox="0 0 320 202"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="29.5" y1="-29.5" x2="290.5" y2="231.5">' + stops.map(function (s) { return '<stop offset="' + s[0] + '%" stop-color="' + s[1] + '"/>'; }).join('') + '</linearGradient><linearGradient id="c" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f0dca4"/><stop offset="1" stop-color="#c7a85a"/></linearGradient><clipPath id="r"><rect width="320" height="202" rx="14"/></clipPath></defs><g clip-path="url(#r)" fill="#fff" font-family="' + FONT + '"><rect width="320" height="202" fill="url(#g)"/><circle cx="270" cy="50" r="110" fill-opacity=".08"/>' + mark + '<rect x="22" y="74" width="42" height="31" rx="6" fill="url(#c)"/><text x="22" y="153" font-family="Menlo,monospace" font-weight="500" font-size="15" letter-spacing="2">•••• •••• •••• ' + last + '</text><text x="22" y="181" font-weight="600" font-size="13" opacity=".9">' + esc(face) + '</text><text x="298" y="181" text-anchor="end" font-family="Arial,sans-serif" font-style="italic" font-weight="800" font-size="20">VISA</text></g></svg>'));
  };
  var docPage = function (i) {
    if (i.rbDrawn || !i.parentNode) return; i.rbDrawn = true; var d = document.createElement('div'); d.setAttribute('data-rb-page', ''); d.style.cssText = 'position:relative;flex:none;width:612px;height:792px;overflow:hidden;background:#fff';
    // Its own small document, so the portal's styles stay out. The page was printed at three quarters size.
    d.attachShadow({ mode: 'open' }).innerHTML = '<style>:host{all:initial;display:block}.page{box-sizing:border-box;width:816px;height:1056px;padding:77px 100px 77px 72px;transform:scale(.75);transform-origin:0 0}.page *{font-family:Arial,Helvetica,sans-serif}.logo{width:auto!important;max-width:260px;object-fit:contain}</style><div class="page">' + renamer(B, esc)(i.getAttribute('data-rb-doc').replace('<style>body{', '<style>.page{')).replace(/<img class="logo"[^>]*>/, function () { return '<img class="logo" alt="" src="' + logo + '">'; }) + '</div>';
    i.parentNode.insertBefore(d, i); i.style.setProperty('display', 'none', 'important');
  };

  // The screens' engines compare the words on the page with their data, so the data is renamed the moment it arrives, before they run.
  // Text without any of these has nothing to rename.
  var TOUCH = B.names || B.about ? new RegExp('clutch|Savings|Checking|Money Market|Visa|check|' + Object.keys(ABOUT).map(function (n) { return literal(ABOUT[n].slice(0, 24)); }).join('|'), 'i') : /Clutch/, HIDE = (Array.isArray(B.hide) ? B.hide : []).filter(function (n) { return NAMES.indexOf(n) >= 0; });
  if (HIDE.length) st.textContent += '[data-rb-hide]{display:none!important}';
  var names = renamer(B, function (s) { return s; });
  var inJson = renamer(B, function (s) { return JSON.stringify(s).slice(1, -1); });
  var inHtmlJson = renamer(B, function (s) { return JSON.stringify(s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')).slice(1, -1); });
  [['REPLAY_DATA', inJson], ['REPLAY_TEMPLATES', inHtmlJson], ['DEMO', inJson], ['REPLAY', inJson]].forEach(function (x) {
    var held; Object.defineProperty(root, x[0], { configurable: true, get: function () { return held; }, set: function (v) { held = v; try { var j = JSON.stringify(v); if (TOUCH.test(j)) held = JSON.parse(x[1](j)); } catch (e) { /* kept as it came */ } } });
  });

  // ---- What is on the page now, and whatever the screens add later. ----
  var written = new WeakMap(); var ATTRS = ['alt', 'aria-label', 'title', 'placeholder'];
  var text = function (n) { var v = n.nodeValue; if (!v || !TOUCH.test(v) || written.get(n) === v) return; if (HIDE.length && HIDE.indexOf(v.trim()) >= 0 && n.parentElement) { var li = n.parentElement.closest('li'); if (li) li.setAttribute('data-rb-hide', ''); } if (n.parentNode && /^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) return; var to = names(v); written.set(n, to); if (to !== v) n.nodeValue = to; };
  var attrs = function (e) { ATTRS.forEach(function (a) { var v = e.getAttribute(a); if (!v || !/clutch/i.test(v) && !TOUCH.test(v)) return; var k = 'rb' + a; if (e[k] === v) return; var to = names(v).replace(/\bclutchfcu\b/g, function () { return B.short || B.name; }); e[k] = to; if (to !== v) e.setAttribute(a, to); }); };
  var recolorSvg = function (img) {
    var src = img.getAttribute('data-rb-svg'); img.removeAttribute('data-rb-svg');
    fetch(src).then(function (r) { return r.text(); }).then(function (svg) {
      svg = svg.replace(/#[0-9a-f]{6}\b/gi, function (m) { return table[m.toLowerCase()] || (isShade(m) ? mapShade(m.toLowerCase(), B.primary) : m); })
        .replace(/rgb\((\d+), ?(\d+), ?(\d+)\)/g, function (m, r, g, b) { var h = rgbToHex([+r, +g, +b]); return isShade(h) ? mapShade(h, B.primary) : m; });
      img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    }).catch(function () { /* opened from disk: the drawing keeps its built colors */ });
  };
  var picture = function (i) {
    if (i.hasAttribute('data-rb-svg')) recolorSvg(i);
    var k = i.getAttribute('data-rb-logo'); var u = k === 'white' ? white : k ? logo : null;
    if (u && i.getAttribute('src') !== u) {
      i.src = u; i.srcset = ''; i.style.objectFit = 'contain';
      // The built logo's size is the box the new one has to fit in, whatever its shape.
      if (/%$/.test(i.style.width)) { /* already fills its box */ }
      else if (i.style.width && i.style.height) { i.style.maxWidth = '100%'; i.style.width = 'min(100%, ' + parseInt(i.style.width, 10) + 'px)'; i.style.height = Math.max(72, parseInt(i.style.height, 10)) + 'px'; }
      // The staff sidebar cuts off what doesn't fit, so there the logo shrinks to the room it has.
      else { i.style.width = 'auto'; i.style.maxWidth = /Sidebar/.test(i.className) ? '100%' : 'min(240px, 60vw)'; if (/Sidebar/.test(i.className)) i.style.objectPosition = 'left center'; }
    }
    var c = CARD[(i.getAttribute('data-rb-card') || '').split('-')[0]], a = i.getAttribute('data-rb-art'); if (!c && a) c = cardArt(a, /^credit2-/.test(i.getAttribute('data-rb-card')), i.getAttribute('data-rb-last')); if (c && i.src !== c) { i.src = c; i.srcset = ''; if (a) i.style.objectFit = 'contain'; }
    if (i.hasAttribute('data-rb-doc')) docPage(i);
  };
  var letter = function (e) { if (e.hasAttribute('data-rb-initial') && e.textContent !== first) e.textContent = first; }; var first = (B.short || B.name).trim().charAt(0).toUpperCase();
  var favicon = function (l) { if (icon && l.rel === 'icon' && l.getAttribute('href') !== icon) l.setAttribute('href', icon); };
  // Animated drawings (the confetti) color their shapes with a filter: red, green and blue are the last number of the first three rows.
  var tint = function (e) { var v = (e.getAttribute('values') || '').trim().split(/[\s,]+/).map(Number); if (e.rbTint || v.length !== 20) return; e.rbTint = true; var h = rgbToHex([v[4] * 255, v[9] * 255, v[14] * 255]); if (v[0] || v[6] || v[12] || !isShade(h)) return; hexToRgb(mapShade(h, B.primary)).forEach(function (c, i) { v[i * 5 + 4] = c / 255; }); e.setAttribute('values', v.join(' ')); };
  var each = function (e) { attrs(e); if (e.nodeName === 'feColorMatrix') tint(e); if (e.nodeName === 'IMG') picture(e); else if (e.nodeName === 'LINK') favicon(e); letter(e); };
  var visit = function (n) {
    if (n.nodeType === 3) return text(n); if (n.nodeType !== 1) return; each(n);
    var w = document.createTreeWalker(n, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT); var x; while ((x = w.nextNode())) { if (x.nodeType === 3) text(x); else each(x); }
  };
  visit(document.documentElement);
  new MutationObserver(function (list) { list.forEach(function (m) { if (m.type === 'characterData') text(m.target); else if (m.type === 'attributes') each(m.target); else m.addedNodes.forEach(visit); }); })
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS.concat('src', 'href') });
})(typeof window !== 'undefined' ? window : this);
