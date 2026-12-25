// A self-contained museum object. No timers, asset fetches or world geometry.
// The illustrated case is explicitly hypothetical; aggregate figures are the
// actual first-day cohort reported by Logan's project.
export function mountNightLedger(panel, e) {
  panel.classList.add('tw-night-ledger');
  panel.innerHTML = `
    <div class="nl-shell">
      <header class="nl-head">
        <div class="nl-mark" aria-hidden="true"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="none" stroke="currentColor"/><path d="M8 25 20 7 32 25M12 25h16M20 7v24M16 32h8" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="20" cy="15" r="3" fill="currentColor"/></svg></div>
        <div><span class="nl-kicker">SIGNAL HARBOUR</span><span class="nl-series">FRAUD DETECTION &nbsp;/&nbsp; 01</span></div>
        <button class="tw-ex__close nl-close" type="button" aria-label="Return to the island"><span aria-hidden="true">×</span><b>Return</b></button>
      </header>
      <main class="nl-grid">
        <div class="nl-intro">
          <div class="nl-index"><i></i> THE NIGHT LEDGER <span>VOL. I</span></div>
          <h2 id="tw-ex-title">The order <br>that got <br><em>away.</em></h2>
          <p class="nl-deck">One ordinary-looking checkout. Two very different readings.</p>
          <p class="nl-intro-note">The fraud detection pipeline was built around a problem: the truth about an order may not arrive for another 5–60 days.</p>
          <div class="nl-side-note"><span>OCT — NOV 2026</span><span>LOGAN MANSFIELD <b>·</b> DATA WORK</span></div>
        </div>
        <div class="nl-desk">
          <div class="nl-desk-top"><span>ILLUSTRATIVE CASE / 017</span><span>NOT AN ACTUAL ORDER</span></div>
          <div class="nl-object">
            <div class="nl-paper">
              <div class="nl-pheader"><span>HARBOUR<br><b>WEBSTORE</b></span><span>NO. 017<br>SIMULATED</span></div>
              <div class="nl-pdivider"></div>
              <div class="nl-merchant"><svg viewBox="0 0 90 66" aria-hidden="true"><path d="M7 52h76M15 52V29h60v23M10 28 45 9l35 19zM29 29v23m16-23v23m16-23v23M10 57h70" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="45" cy="21" r="4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg><div>CHECKOUT<br><strong>Receipt</strong></div></div>
              <div class="nl-table"><div><span>Order reference</span><b>017</b></div><div><span>Transaction</span><b>Accepted</b></div><div><span>Rules verdict</span><b>Clear</b></div></div>
              <div class="nl-stamp nl-stamp-green">PASSED<span>BASELINE RULES</span></div>
              <div class="nl-barcode" aria-hidden="true"></div><span class="nl-footprint">THE RECORD AT CHECKOUT</span>
            </div>
            <div class="nl-plate" aria-hidden="true">
              <div class="nl-paper nl-paper-plate">
                <div class="nl-pheader"><span>INDEPENDENT<br><b>MODEL AUDIT</b></span><span>NO. 017<br>SIMULATED</span></div>
                <div class="nl-pdivider"></div>
                <div class="nl-merchant"><svg viewBox="0 0 90 66"><circle cx="45" cy="33" r="25" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="45" cy="33" r="17" fill="none" stroke="currentColor" stroke-width="1"/><path d="M45 0v15m0 36v15M12 33h16m34 0h16M26 48l12-17 9 7 17-21" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="64" cy="17" r="3" fill="currentColor"/></svg><div>SECOND VIEW<br><strong>Audit</strong></div></div>
                <div class="nl-table"><div><span>Same order</span><b>017</b></div><div><span>Independent model</span><b>Flagged</b></div><div><span>Actual label</span><b>Arrives later</b></div></div>
                <div class="nl-stamp nl-stamp-red">SUSPECT<span>MODEL SIGNAL</span></div>
                <div class="nl-confirm"><span>DAYS LATER</span><b>Fraud confirmed</b><small>FICTIONAL OUTCOME</small></div>
              </div>
            </div>
            <div class="nl-glass" aria-hidden="true"><div class="nl-glass-label">ARCHIVE GLASS</div><div class="nl-glass-handle"><i></i><b>↔</b><i></i></div></div>
            <input class="nl-reveal" type="range" min="0" max="100" value="3" step="1" aria-label="Slide archive glass to compare the rules and model readings" aria-valuetext="Rules reading">
          </div>
          <div class="nl-desk-bottom"><span>RULES VIEW</span><span class="nl-gesture">← &nbsp; DRAG THE GLASS &nbsp; →</span><span>MODEL AUDIT</span></div>
          <p class="nl-reading" aria-live="polite">The rules clear this illustrative order at checkout. What might a second view find?</p>
          <details class="nl-access"><summary>Read the illustrative record</summary><p>In this fictional example, the rules clear an order, the independent model flags it, and a later label confirms fraud. The model’s flag alone is not proof. True labels arrive 5–60 days later in the project. No real transaction is depicted.</p></details>
        </div>
        <aside class="nl-results">
          <div class="nl-report-tab"><span>FIELD REPORT</span><span>01 / 01</span></div>
          <h3>What actually <br>happened.</h3>
          <p>During the new model’s first 24 hours live, both detectors scored the same simulated orders.</p>
          <div class="nl-chart" aria-label="Rules caught 52 of 111 fraudulent orders. New model caught 110 of 111.">
            <div><span>RULES</span><strong>52 <small>/ 111</small></strong><i><b style="width:46.85%"></b></i></div>
            <div class="nl-chart-model"><span>NEW MODEL</span><strong>110 <small>/ 111</small></strong><i><b style="width:99.1%"></b></i></div>
          </div>
          <div class="nl-margin"><b>25</b><span>legitimate orders flagged across 1,964 orders.</span></div>
          <p class="nl-caveat">The improvement came with a trade-off: identifying more fraud meant flagging some legitimate orders. A prediction is not a confirmed label.</p>
          <span class="nl-report-date">14–15 NOV 2026 · FIRST-DAY COHORT</span>
          <div class="tw-ex__links nl-links"></div>
        </aside>
      </main>
      <footer class="nl-footer"><span>LOGAN MANSFIELD  /  FRAUD DETECTION PIPELINE</span><span>RETIRED · 23 NOV 2026</span></footer>
    </div>`;
  // Keep the original exhibit links; they are not simulated.
  const links=panel.querySelector('.nl-links');
  for (const [label,href] of e.links) {
    const a=document.createElement('a');a.href=href;a.textContent=label+' ↗';
    if(/^https?:/.test(href)){a.target='_blank';a.rel='noopener';}
    links.append(a);
  }
  const object=panel.querySelector('.nl-object'),input=panel.querySelector('.nl-reveal'),reading=panel.querySelector('.nl-reading');
  let zone=-1;
  function reveal(){
    const n=Number(input.value);object.style.setProperty('--glass',n+'%');
    const z=n<30?0:n<72?1:2;
    if(zone!==z){
      zone=z;input.setAttribute('aria-valuetext',['Rules reading','Comparing rules and model','Model audit and later fictional label'][z]);
      reading.textContent=[
        'The rules clear this illustrative order at checkout. What might a second view find?',
        'Two different readings of the same illustrative receipt. The model flag is a prediction, not proof.',
        'The model flags the order. Days later the fictional true label confirms fraud. In the project, labels arrived 5–60 days later.'][z];
    }
  }
  input.addEventListener('input',reveal);reveal();
}
