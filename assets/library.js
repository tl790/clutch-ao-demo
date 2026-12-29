// Draws a demo's scenarios: used by both demo libraries and by the SE Demo home page, so all three always show the same list.
// The list itself is each demo's own scenarios.js: DEMO_LIBRARIES[id] = { title, about, groups: [{ title, combined, items: [{ r, title, person, what, staff, more }] }] }
//   Digital opens the online application on a desktop (\ switches to the phone). staff = the first screen of the staff side ("../intake/x.html"), or null when none was recorded; more = [[label, screen], ...]
window.renderScenarios = function (box, lib, opt) {
  opt = opt || {}; var setup = /[?&]setup=1(&|$)/.test(location.search) ? '&setup=1' : '';
  var el = function (tag, cls, text) { var x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; };
  // new=1 starts the scenario fresh; from=home (or both, for the combined ones) brings the presenter back to that list on the home page.
  var base = opt.base || '', href = function (r, view, screen) { return base + 'view.html?r=' + r + (view ? '&v=' + view : '') + (screen ? '&s=' + encodeURIComponent(screen) : '') + '&new=1' + (opt.home ? '&from=' + (opt.from || 'home') : '') + setup; };
  var link = function (cls, text, to, who) { var a = el('a', cls, text); a.href = to; a.setAttribute('aria-label', text + ': ' + who); return a; };
  lib.groups.forEach(function (g) {
    if (!g.untitled) box.appendChild(el('h3', 'group', g.title));
    g.items.forEach(function (s) { base = s.base || opt.base || '';
      var card = el('div', 'path'), who = s.person + ', ' + g.title + ', ' + s.title;
      if (opt.logo) { var w = el('div', 'who'), i = el('img'); i.alt = ''; i.setAttribute('data-rb-logo', 'logo'); i.src = opt.logo; w.appendChild(i); w.appendChild(el('span', 'cu', 'Clutch Federal Credit Union')); card.appendChild(w); }
      card.appendChild(el('h4', '', s.title)); var p = el('p'); p.appendChild(el('b', '', s.person)); p.appendChild(document.createTextNode(' · ' + s.what)); card.appendChild(p);
      var row = el('div', 'row'); row.appendChild(link('btn', 'Digital', href(s.r, 'desktop'), who));
      row.appendChild(s.staff ? link('btn alt', 'Staff', href(s.r, '', s.staff), who) : el('span', 'none', 'No staff side'));
      (s.more || []).forEach(function (m) { row.appendChild(link('more', m[0], href(s.r, '', m[1]), who)); }); card.appendChild(row); box.appendChild(card);
    });
  });
};
