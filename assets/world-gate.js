/* Classic Home is always the default, even after a prior visit to the world.
 * Legacy explicit ?view=world links still navigate to /world. Never remember
 * a preference that turns later visits to the portfolio into a redirect. */
(function () {
    document.documentElement.classList.remove('hero-wait');
    try {
        var view = new URLSearchParams(location.search).get('view');
        if (view === 'classic') { try { localStorage.setItem('lm-view', 'classic'); } catch(e) {} return; }
        if (view !== 'world') return;
        if (document.documentElement.classList.contains('text-mode')) return;
        if (/bot|crawl|spider|slurp|preview|lighthouse|facebookexternalhit|embedly|whatsapp|telegram|slack/i.test(navigator.userAgent)) return;
        location.replace('/world' + location.hash);
    } catch (e) { /* stay on the classic page */ }
})();
