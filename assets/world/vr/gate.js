// On /world only: if this browser is in a VR headset, offer the VR walk (/vr) at once, over the loading screen too.
// Everywhere else this does nothing, so phones and computers see the page exactly as before.
(function () {
  var xr = navigator.xr; if (!xr || !xr.isSessionSupported || !/OculusBrowser|Pico|Wolvic|VisionOS/i.test(navigator.userAgent)) return;
  xr.isSessionSupported('immersive-vr').then(function (yes) {
    if (!yes) return; var a = document.createElement('a'); a.href = '/vr'; a.textContent = 'Walk the islands in VR';
    a.style.cssText = 'position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:1000;padding:18px 34px;border-radius:999px;background:#f0be86;color:#1a1d2e;font:700 22px "Schibsted Grotesk",system-ui,sans-serif;text-decoration:none;box-shadow:0 10px 34px rgba(6,9,18,.55)';
    document.body.appendChild(a);
  }).catch(function () {});
})();
