// Puts another credit union's brand on every page: colors, logos, names, pictures. The brand is made on brand.html and kept in this
// browser only (localStorage "clutch-ao-brand"); with none saved, every page shows Clutch as built.
//   { id, name, short, primary, logo, white, icon, photo, debit, credit }   pictures are data: addresses
// site/brand.cjs prepares the pages for this: each Clutch purple becomes var(--rb-<hex>, <the purple>), each logo gets data-rb-logo.
(function (root) {
  var SOURCE = '#7146b5'; var SHADES = ['#7146b5','#5c3993','#8f6cc6','#e3daf1','#c7b5e3','#f6f4fb','#f7f5fc','#ede7f6','#f1edf8','#eee6f5','#b49ed8','#9a7ccb','#cabae4','#ded4ee','#e6ddf2','#ede6f6','#f3eff8','#a98fd2','#523384','#774db8','#5d3994','#9b7ccb','#8b5cf6','#6d28d9','#d8ccff','#8c5cf6','#4b1fc4','#6b46c1','#553c9a']; var KEY = 'clutch-ao-brand';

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

  // ---- Names. "WithClutch, Inc. (“Clutch”)" is the vendor in the legal text, so it stays. ----
  var renamer = function (B, wrap) {
    var full = wrap(B.name), short = wrap(B.short || B.name); var an = /^[AEIO]/i.test(B.short || B.name);
    return function (t) {
      if (t.indexOf('Clutch') < 0) return t;
      return t.replace(/(\b[Aa] )?\bClutch( Federal Credit Union| FCU)?\b/g, function (m, a, tail, at) {
        if (!tail && /[“"\\]/.test(t.charAt(at - 1)) && /[”"\\]/.test(t.charAt(at + m.length))) return m;
        return (a ? (an ? a.charAt(0) + 'n ' : a) : '') + (tail === ' Federal Credit Union' ? full : short);
      });
    };
  };

  var valid = function (B) { return !!B && typeof B.name === 'string' && !!B.name.trim() && /^#[0-9a-f]{6}$/i.test(B.primary || ''); };
  var api = { KEY: KEY, SOURCE: SOURCE, hexToRgb: hexToRgb, rgbToHex: rgbToHex, isShade: isShade, mapShade: mapShade, whiteContrast: whiteContrast, renamer: renamer, valid: valid };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.CLUTCH_BRAND = api;

  var B = null; try { B = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { /* storage off */ } if (!valid(B) || root.CLUTCH_BRAND_OFF) return;
  api.current = B;
  var safeUrl = function (u) { return typeof u === 'string' && /^data:image\/[a-z+.-]+;base64,[A-Za-z0-9+/=]+$/.test(u) ? u : null; };
  var logo = safeUrl(B.logo), white = safeUrl(B.white) || logo, icon = safeUrl(B.icon), photo = safeUrl(B.photo), CARD = { debit: safeUrl(B.debit), credit: safeUrl(B.credit) };

  var table = {}; SHADES.forEach(function (s) { table[s] = s === SOURCE ? B.primary.toLowerCase() : mapShade(s, B.primary); });
  var css = 'html:root{' + SHADES.map(function (s) { return '--rb-' + s.slice(1) + ':' + table[s] + ';--rb-' + s.slice(1) + '-rgb:' + hexToRgb(table[s]).join(',') + ';'; }).join('') + (photo ? '--rb-photo:url("' + photo + '");' : '') + '}';
  Object.keys(CARD).forEach(function (k) { if (CARD[k]) css += '[data-testid^="demo-card-art-' + k + '-"],div[data-rb-card^="' + k + '-"],span[data-rb-card^="' + k + '-"]{background-image:url("' + CARD[k] + '")!important;background-size:cover!important;background-position:center!important}'; });
  var st = document.createElement('style'); st.setAttribute('data-brand-runtime', ''); st.textContent = css; (document.head || document.documentElement).appendChild(st);

  // The screens' engines compare the words on the page with their data, so the data is renamed the moment it arrives, before they run.
  var names = renamer(B, function (s) { return s; });
  var inJson = renamer(B, function (s) { return JSON.stringify(s).slice(1, -1); });
  var inHtmlJson = renamer(B, function (s) { return JSON.stringify(s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')).slice(1, -1); });
  [['REPLAY_DATA', inJson], ['REPLAY_TEMPLATES', inHtmlJson]].forEach(function (x) {
    var held; Object.defineProperty(root, x[0], { configurable: true, get: function () { return held; }, set: function (v) { try { held = JSON.parse(x[1](JSON.stringify(v))); } catch (e) { held = v; } } });
  });

  // ---- What is on the page now, and whatever the screens add later. ----
  var written = new WeakMap(); var ATTRS = ['alt', 'aria-label', 'title', 'placeholder'];
  var text = function (n) { var v = n.nodeValue; if (!v || v.indexOf('Clutch') < 0 || written.get(n) === v) return; if (n.parentNode && /^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) return; var to = names(v); written.set(n, to); if (to !== v) n.nodeValue = to; };
  var attrs = function (e) { ATTRS.forEach(function (a) { var v = e.getAttribute(a); if (!v || v.indexOf('Clutch') < 0) return; var k = 'rb' + a; if (e[k] === v) return; var to = names(v); e[k] = to; if (to !== v) e.setAttribute(a, to); }); };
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
      if (i.style.width && i.style.height) { i.style.maxWidth = '100%'; i.style.width = 'min(100%, ' + parseInt(i.style.width, 10) + 'px)'; i.style.height = Math.max(72, parseInt(i.style.height, 10)) + 'px'; }
      else { i.style.width = 'auto'; i.style.maxWidth = 'min(240px, 60vw)'; }
    }
    var c = CARD[(i.getAttribute('data-rb-card') || '').split('-')[0]]; if (c && i.src !== c) { i.src = c; i.srcset = ''; }
  };
  var letter = function (e) { if (e.hasAttribute('data-rb-initial') && e.textContent !== first) e.textContent = first; }; var first = (B.short || B.name).trim().charAt(0).toUpperCase();
  var favicon = function (l) { if (icon && l.rel === 'icon' && l.getAttribute('href') !== icon) l.setAttribute('href', icon); };
  var each = function (e) { attrs(e); if (e.nodeName === 'IMG') picture(e); else if (e.nodeName === 'LINK') favicon(e); letter(e); };
  var visit = function (n) {
    if (n.nodeType === 3) return text(n); if (n.nodeType !== 1) return; each(n);
    var w = document.createTreeWalker(n, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT); var x; while ((x = w.nextNode())) { if (x.nodeType === 3) text(x); else each(x); }
  };
  visit(document.documentElement);
  new MutationObserver(function (list) { list.forEach(function (m) { if (m.type === 'characterData') text(m.target); else if (m.type === 'attributes') each(m.target); else m.addedNodes.forEach(visit); }); })
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS.concat('src', 'href') });
})(typeof window !== 'undefined' ? window : this);
