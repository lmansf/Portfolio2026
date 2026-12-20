/* Home's front door. Visitors start in the 3D world (/world) unless they
 * chose the classic site: the world's "Classic view" button links to
 * /?view=classic, which is remembered in localStorage ("lm-view"), and
 * /?view=world clears it again. Crawlers and link previews, Text mode, and
 * anyone who arrives with ?view=classic always get this page, so search
 * results, shared links and the résumé's link keep the classic site.
 * Loaded render-blocking in Home's <head>, right after theme.min.js. */
(function () {
    try {
        var view = new URLSearchParams(location.search).get('view');
        if (view === 'classic') { localStorage.setItem('lm-view', 'classic'); return; }
        if (view === 'world') localStorage.removeItem('lm-view');
        if (localStorage.getItem('lm-view') === 'classic') return;
        if (document.documentElement.classList.contains('text-mode')) return;
        if (/bot|crawl|spider|slurp|preview|lighthouse|facebookexternalhit|embedly|whatsapp|telegram|slack/i.test(navigator.userAgent) || navigator.webdriver) return;
        if (!webgl2()) return;
        location.replace('/world' + location.hash);
    } catch (e) { /* storage blocked: stay on the classic page */ }
    // A browser can know WebGL2 and still have it switched off (no GPU,
    // blocklisted driver), so try a real context and hand it straight back.
    function webgl2() {
        if (!window.WebGL2RenderingContext) return false;
        var gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return false;
        var lose = gl.getExtension('WEBGL_lose_context');
        if (lose) lose.loseContext();
        return true;
    }
})();
