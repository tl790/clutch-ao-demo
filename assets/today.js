// The staff pages were recorded in November: every date of that week moves so the page's own day (data-day) is today. The lending demo does the same in its flow.js.
// Only dates up to two weeks before that day move: birthdays, report dates and expiry dates stay.
(function () {
  var a = document.currentScript.getAttribute('data-day').split('-'), day = new Date(+a[0], a[1] - 1, +a[2]), n = new Date(), today = new Date(n.getFullYear(), n.getMonth(), n.getDate());
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], two = function (x) { return String(x).padStart(2, '0'); };
  var move = function (y, m, d) { var off = Math.round((new Date(y, m, d) - day) / 864e5); return off <= 0 && off >= -14 ? new Date(today.getFullYear(), today.getMonth(), today.getDate() + off) : null; };
  var shift = function (s) {
    return s.replace(/\b(\d{2})\/(\d{2})\/(\d{4}|\d{2})\b/g, function (x, m, d, y) { var t = move(y.length === 2 ? 2000 + +y : +y, m - 1, +d); return t ? two(t.getMonth() + 1) + '/' + two(t.getDate()) + '/' + String(t.getFullYear()).slice(-y.length) : x; })
      .replace(/\b(Oct|Nov|Dec) (\d{1,2})(, \d{4})?(?![\d,]*\d)/g, function (x, m, d, y) { var t = move(y ? +y.slice(2) : day.getFullYear(), MON.indexOf(m), +d); return t ? MON[t.getMonth()] + ' ' + t.getDate() + (y ? ', ' + t.getFullYear() : '') : x; });
  };
  // How long somebody has been a member, and the month a year ago, count from today too.
  var ago = function (n) { return new Date(today.getFullYear(), today.getMonth(), today.getDate() - n); }, count = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
  var ages = function (s) {
    return s.replace(/Member since [A-Z][a-z]{2} \d{4} · 1 week/, function () { var d = ago(7); return 'Member since ' + MON[d.getMonth()] + ' ' + d.getFullYear() + ' · 1 week'; })
      .replace(/Member since ([A-Z][a-z]{2}) (\d{4}) · (?:\d+ yrs? )?\d+ mos?/, function (x, m, y) { var k = (today.getFullYear() - y) * 12 + today.getMonth() - MON.indexOf(m), a = Math.floor(k / 12); return 'Member since ' + m + ' ' + y + ' · ' + (a ? count(a, 'yr') + ' ' : '') + count(k % 12, 'mo'); })
      .replace(/Prior loan position · [A-Z][a-z]{2} \d{4}/, function () { return 'Prior loan position · ' + MON[today.getMonth()] + ' ' + (today.getFullYear() - 1); });
  };
  // A moved date is remembered, so a page that is drawn again never moves it twice.
  var done = new WeakMap(), one = function (n) { if (done.get(n) === n.nodeValue || !/\d/.test(n.nodeValue)) return; var t = ages(shift(n.nodeValue)); done.set(n, t); if (t !== n.nodeValue) n.nodeValue = t; };
  var all = function (root) { if (root.nodeType === 3) return one(root); if (root.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(root.nodeName)) return; var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (x) { return /^(SCRIPT|STYLE)$/.test(x.parentNode.nodeName) ? 2 : 1; } }), x; while ((x = w.nextNode())) one(x); };
  all(document.body); new MutationObserver(function (l) { l.forEach(function (m) { if (m.type === 'characterData') one(m.target); else m.addedNodes.forEach(all); }); }).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
