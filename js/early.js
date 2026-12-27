// Runs before the first paint, so the folder is already closed when the page appears.
// If the other scripts never load, the page opens by itself after 6 seconds.
(function () {
  var root = document.documentElement;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var straightToPage = location.hash && location.hash !== '#home';
  if (calm || straightToPage) return;
  root.classList.add('closed');
  window.openAnyway = setTimeout(function () { root.classList.remove('closed'); }, 6000);
})();
