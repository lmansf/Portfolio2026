/* Home's front door. For now the classic site is the default: visitors stay
 * on Home unless they open the 3D world themselves. The "3D world" link goes
 * to /?view=world, which remembers that choice in localStorage ("lm-view")
 * and sends them to /world; the world's "Classic view" button links to
 * /?view=classic, which remembers that instead. Crawlers and link previews,
 * Text mode, and browsers without working WebGL2 always get this page.
 * Loaded render-blocking in Home's <head>, right after theme.min.js. */
(function () {
    try {
        var view = new URLSearchParams(location.search).get('view');
        if (view === 'classic') { localStorage.setItem('lm-view', 'classic'); return; }
        if (view === 'world') localStorage.setItem('lm-view', 'world');
        if (localStorage.getItem('lm-view') !== 'world') return;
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
