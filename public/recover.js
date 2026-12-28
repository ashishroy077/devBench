// Recover once from a stale HTML shell referencing hashed chunks that a
// newer deploy has removed (blank page / module MIME errors). A reload
// revalidates the HTML (served no-cache) and picks up current chunks.
(function () {
  var KEY = 'devbench:chunk-reload-at';
  function reloadOnce() {
    try {
      var last = Number(sessionStorage.getItem(KEY) || 0);
      if (Date.now() - last < 30000) return;
      sessionStorage.setItem(KEY, String(Date.now()));
    } catch (e) { /* storage unavailable: still try one reload */ }
    window.location.reload();
  }
  window.addEventListener('vite:preloadError', function (event) {
    event.preventDefault();
    reloadOnce();
  });
  window.addEventListener('error', function (event) {
    var target = event && event.target;
    if (!target || target === window) return;
    var url = target.src || target.href || '';
    if (url.indexOf('/assets/') !== -1 && /\.(js|css)(\?|$)/.test(url)) reloadOnce();
  }, true);
})();
