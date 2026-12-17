// Sets the colour scheme before the first paint, so a stored choice never
// flashes the other one. A file, not an inline script: the page's
// Content-Security-Policy allows scripts from this origin only.
// Key and values are Mantine's (localStorageColorSchemeManager in app/main.tsx).
(function () {
  var root = document.documentElement;
  var stored = null;
  try { stored = window.localStorage.getItem('site_theme'); } catch (e) { /* storage refused: follow the OS */ }
  var scheme = stored === 'light' || stored === 'dark'
    ? stored
    : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  root.setAttribute('data-theme', scheme);
  root.setAttribute('data-mantine-color-scheme', scheme);
})();
