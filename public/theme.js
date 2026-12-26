// Sets a saved light or dark choice before the first paint. Loaded in the head,
// as a file because the Content-Security-Policy blocks inline scripts.
(function () {
  var root = document.documentElement;
  var dark = window.matchMedia('(prefers-color-scheme: dark)');

  function apply() {
    var saved = null;
    try { saved = localStorage.getItem('theme'); } catch (e) { /* storage is off */ }
    if (saved !== 'light' && saved !== 'dark') saved = null;
    if (saved) root.setAttribute('data-theme', saved);
    else root.removeAttribute('data-theme');
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) {
      var forDark = metas[i].getAttribute('data-for') || (/dark/.test(metas[i].media) ? 'dark' : 'light');
      metas[i].setAttribute('data-for', forDark);
      // With a choice made, only that colour applies. Without one, follow the device.
      metas[i].media = saved ? (saved === forDark ? 'all' : 'not all') : '(prefers-color-scheme: ' + forDark + ')';
    }
    root.dispatchEvent(new Event('themechange'));
  }

  apply();
  window.addEventListener('storage', apply); // another tab, or the maker around this preview
  if (dark.addEventListener) dark.addEventListener('change', apply);
  window.tap2upiTheme = {
    isDark: function () {
      var t = root.getAttribute('data-theme');
      return t ? t === 'dark' : dark.matches;
    },
    set: function (theme) {
      try {
        // Back to what the device asks for: forget the choice and follow the device again.
        if (theme === (dark.matches ? 'dark' : 'light')) localStorage.removeItem('theme');
        else localStorage.setItem('theme', theme);
      } catch (e) { root.setAttribute('data-theme', theme); return; }
      apply();
    },
  };
})();
