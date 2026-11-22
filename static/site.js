/* AverPress — малко поведение: менюто с езиците, рафтовете, филтърът в каталога. */
(function () {
  // менюто с езиците се затваря при клик извън него
  document.addEventListener('click', function (e) {
    document.querySelectorAll('details.langs[open]').forEach(function (m) {
      if (!m.contains(e.target)) m.open = false;
    });
  });

  // бутоните ‹ › превъртат рафта с една „страница“
  document.querySelectorAll('.shelf').forEach(function (s) {
    var rail = s.querySelector('.rail');
    var btns = s.querySelectorAll('.scroll-btn');
    if (!rail) return;
    function update() {
      var max = rail.scrollWidth - rail.clientWidth - 2;
      btns.forEach(function (b) {
        var dir = +b.dataset.dir;
        b.disabled = max <= 0 || (dir < 0 ? rail.scrollLeft <= 2 : rail.scrollLeft >= max);
      });
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        rail.scrollBy({ left: +b.dataset.dir * rail.clientWidth * 0.85, behavior: 'smooth' });
      });
    });
    rail.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  // филтър в каталога: ?g=жанр или ?s=поредица
  var chips = document.querySelector('.page-head .chips[data-many]');
  var grid = document.querySelector('.grid');
  if (chips && grid) {
    var counter = document.querySelector('.result-count');
    function apply(filter) {
      var n = 0;
      grid.querySelectorAll('.card').forEach(function (c) {
        var ok = true;
        if (filter.indexOf('g:') === 0) ok = c.dataset.genres.split(' ').indexOf(filter.slice(2)) >= 0;
        if (filter.indexOf('s:') === 0) ok = c.dataset.series === filter.slice(2);
        c.parentNode.hidden = !ok;
        if (ok) n++;
      });
      chips.querySelectorAll('.chip').forEach(function (b) {
        b.setAttribute('aria-pressed', b.dataset.filter === filter ? 'true' : 'false');
      });
      if (counter) counter.textContent = n === 1 ? chips.dataset.one : chips.dataset.many.replace('{n}', n);
    }
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      var f = b.dataset.filter;
      apply(f);
      var q = f ? '?' + f.replace(':', '=') : location.pathname;
      history.replaceState(null, '', q);
    });
    var p = new URLSearchParams(location.search);
    if (p.get('g')) apply('g:' + p.get('g'));
    else if (p.get('s')) apply('s:' + p.get('s'));
  }
})();
