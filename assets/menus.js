// Open drop-down lists were recorded at one window size: they go back under their own field, at any size. Used by both demos.
(function () {
  var place = function () {
    var m = document.querySelector('.select__menu-portal'), c = document.querySelector('.select__control--menu-is-open'); if (!m || !c) return;
    var r = c.getBoundingClientRect(); if (!r.width) return;
    m.style.width = r.width + 'px';
    // Inside a dialog the list counts from the dialog's corner, not the window's: move it by what is still missing.
    var now = m.getBoundingClientRect(), s = getComputedStyle(m), dx = r.left - now.left, dy = r.bottom - now.top;
    if (Math.abs(dx) > 0.5) m.style.left = parseFloat(s.left) + dx + 'px'; if (Math.abs(dy) > 0.5) m.style.top = parseFloat(s.top) + dy + 'px';
  };
  ['load', 'resize'].forEach(function (e) { addEventListener(e, place); }); addEventListener('scroll', place, true);
  // A dialog moves while it opens: follow it.
  var n = 0, follow = function () { place(); if (n++ < 120) requestAnimationFrame(follow); }; follow(); document.addEventListener('animationend', place, true);
})();
