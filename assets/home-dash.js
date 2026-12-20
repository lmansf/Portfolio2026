/* ─────────────────────────────────────────────────────────────
 * home-dash.js — the fraud dashboard on Home, from /data/fraud-snapshot.json.
 *
 * The snapshot holds aggregates only (counts, rates, dollar totals); there
 * is no database key or query here. The page already carries the four
 * headline numbers as plain text, so no-JS, print and screen readers get
 * them; this file checks them against the snapshot and draws the rest:
 *
 *   - a daily chart with a metric switch (checkouts, fraud orders,
 *     catch rate, dollars stopped), readable by hover, tap or arrow keys
 *   - catch rate by fraud pattern
 *   - the new model against the rules in its first 24 hours live
 *
 * Every rate comes from metric() in metrics.js, so it is the same
 * definition the /live page, the SQL editors and the nightly data run use.
 * All text goes in through textContent. Built with
 * esbuild --bundle --format=iife (see the README).
 * ───────────────────────────────────────────────────────────── */
import { metric } from './metrics.js';

(function () {
    'use strict';

    const root = document.querySelector('[data-home-dash]');
    if (!root) return;

    const SNAPSHOT_URL = '/data/fraud-snapshot.json';
    const SVG_NS = 'http://www.w3.org/2000/svg';

    const PATTERN_NAMES = {
        card_testing: 'Card testing',
        fraud_ring: 'Fraud ring',
        gift_card_cashout: 'Gift card cash-out',
        stolen_card_resale: 'Stolen card resale',
        account_takeover: 'Account takeover'
    };

    const nf = new Intl.NumberFormat('en-US');
    const fmtInt = (n) => nf.format(Math.round(n));
    const fmtPct = (n, digits = 0) => (Number.isFinite(n) ? `${(n * 100).toFixed(digits)}%` : '–');
    const fmtMoney = (n) => {
        if (!Number.isFinite(n)) return '–';
        if (Math.abs(n) >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
        if (Math.abs(n) >= 1e4) return `$${Math.round(n / 1e3)}K`;
        return `$${fmtInt(n)}`;
    };
    const dayToDate = (day) => new Date(`${day}T12:00:00Z`);
    const fmtDay = (day, opts = { month: 'short', day: 'numeric' }) =>
        dayToDate(day).toLocaleDateString('en-US', { ...opts, timeZone: 'UTC' });
    const longDay = (day) => fmtDay(day, { weekday: 'short', month: 'short', day: 'numeric' });
    const addDays = (day, n) => {
        const d = dayToDate(day);
        d.setUTCDate(d.getUTCDate() + n);
        return d.toISOString().slice(0, 10);
    };

    function svg(name, attrs = {}, parent) {
        const node = document.createElementNS(SVG_NS, name);
        for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
        if (parent) parent.appendChild(node);
        return node;
    }
    function html(name, attrs = {}, text, parent) {
        const node = document.createElement(name);
        for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
        if (text != null) node.textContent = text;
        if (parent) parent.appendChild(node);
        return node;
    }
    const set = (sel, text) => {
        const node = root.querySelector(sel);
        if (node) node.textContent = text;
    };

    // The metric switch. Each entry reads one day's row.
    const METRICS = {
        checkouts: {
            label: 'Checkouts',
            value: (d) => d.checkouts,
            text: (d) => `${fmtInt(d.checkouts)} checkouts`,
            axis: fmtInt
        },
        fraud: {
            label: 'Fraud orders',
            value: (d) => d.fraud,
            text: (d) => `${fmtInt(d.fraud)} fraudulent orders, ${fmtInt(d.fraud_caught)} caught`,
            axis: fmtInt
        },
        catch: {
            label: 'Catch rate',
            value: (d) => metric('catch_rate', d, 'fraud_daily'),
            text: (d) => `${fmtPct(metric('catch_rate', d, 'fraud_daily'))} of fraud caught (${fmtInt(d.fraud_caught)} of ${fmtInt(d.fraud)})`,
            axis: (v) => fmtPct(v),
            max: 1
        },
        dollars: {
            label: 'Dollars stopped',
            value: (d) => d.fraud_dollars_stopped,
            text: (d) => `${fmtMoney(d.fraud_dollars_stopped)} of fraud stopped, ${fmtMoney(d.fraud_dollars_approved)} approved`,
            axis: fmtMoney
        }
    };

    function niceMax(v) {
        if (v <= 0) return 1;
        const p = Math.pow(10, Math.floor(Math.log10(v)));
        const m = v / p;
        return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
    }

    function fillTiles(s) {
        const t = s.totals;
        set('[data-dash="checkouts"]', fmtInt(t.checkouts));
        set('[data-dash="catch"]', fmtPct(metric('catch_rate', t)));
        set('[data-dash="catch-of"]', `${fmtInt(t.fraud_caught)} of ${fmtInt(t.fraud)} fraudulent orders`);
        set('[data-dash="declined"]', fmtPct(metric('false_decline_rate', t)));
        set('[data-dash="declined-of"]', `${fmtInt(t.false_declines)} of ${fmtInt(t.legit)} good customers`);
        set('[data-dash="dollars"]', fmtMoney(t.fraud_dollars_stopped));
        set('[data-dash="dollars-of"]', `${fmtPct(metric('dollars_stopped_share', t))} of fraud dollars`);
        const first = s.daily[0].day;
        const last = s.daily[s.daily.length - 1].day;
        set('[data-dash="window"]', `${fmtDay(first)} to ${fmtDay(last, { month: 'short', day: 'numeric', year: 'numeric' })} · ${fmtInt(t.active_days)} days with checkouts`);
    }

    // ── Daily chart ──
    function drawDaily(s) {
        const box = root.querySelector('[data-dash-chart]');
        const readout = root.querySelector('[data-dash-readout]');
        const switcher = root.querySelector('[data-dash-switch]');
        if (!box || !readout || !switcher) return;

        // A continuous calendar, so the days the generator was paused show as gaps.
        const byDay = new Map(s.daily.map((d) => [d.day, d]));
        const days = [];
        for (let d = s.daily[0].day; d <= s.daily[s.daily.length - 1].day; d = addDays(d, 1)) days.push(d);
        const withData = days.filter((d) => byDay.has(d));

        // The final snapshot was taken part way through its last day.
        const partialDay = s.generated_at
            ? new Intl.DateTimeFormat('en-CA', { timeZone: s.timezone || 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(s.generated_at))
            : null;
        let current = 'checkouts';
        let selected = withData[withData.length - 1];

        const W = 640, H = 220;
        const m = { top: 12, right: 8, bottom: 26, left: 52 };
        const iw = W - m.left - m.right, ih = H - m.top - m.bottom;
        const step = iw / days.length;
        const bw = Math.max(3, step * 0.68);

        const chart = svg('svg', {
            viewBox: `0 0 ${W} ${H}`, class: 'hdash__svg', role: 'img', focusable: 'false',
            preserveAspectRatio: 'none'
        });
        box.replaceChildren(chart);
        box.setAttribute('tabindex', '0');
        box.setAttribute('role', 'group');
        if (!readout.id) readout.id = 'hdash-readout';
        box.setAttribute('aria-describedby', readout.id);

        function render() {
            const def = METRICS[current];
            const values = withData.map((d) => def.value(byDay.get(d))).filter(Number.isFinite);
            const top = def.max || niceMax(Math.max(...values, 0) / 4) * 4;
            chart.replaceChildren();
            const summary = `${def.label} by day, ${fmtDay(days[0])} to ${fmtDay(days[days.length - 1])}. Use the arrow keys to read each day.`;
            chart.setAttribute('aria-label', summary);
            box.setAttribute('aria-label', summary);

            for (let i = 0; i <= 4; i++) {
                const v = (top * i) / 4;
                const y = m.top + ih - (ih * i) / 4;
                svg('line', { x1: m.left, x2: W - m.right, y1: y, y2: y, class: i === 0 ? 'hdash__base' : 'hdash__gridline' }, chart);
                const label = svg('text', { x: m.left - 8, y: y + 4, 'text-anchor': 'end', class: 'hdash__tick', 'aria-hidden': 'true' }, chart);
                label.textContent = def.axis(v);
            }
            days.forEach((day, i) => {
                const x = m.left + i * step + (step - bw) / 2;
                if (i % 7 === 0) {
                    const t = svg('text', { x: x + bw / 2, y: H - 8, 'text-anchor': 'middle', class: 'hdash__tick', 'aria-hidden': 'true' }, chart);
                    t.textContent = fmtDay(day);
                }
                const row = byDay.get(day);
                if (!row) return;
                const v = def.value(row);
                const h = Number.isFinite(v) ? Math.max(1, (ih * v) / top) : 0;
                const bar = svg('rect', {
                    x, y: m.top + ih - h, width: bw, height: h, rx: Math.min(3, bw / 2),
                    class: `hdash__bar${day === selected ? ' is-selected' : ''}`, 'data-day': day
                }, chart);
                // A wider invisible target, so a tap on a thin bar still lands.
                svg('rect', { x: m.left + i * step, y: m.top, width: step, height: ih, class: 'hdash__hit', 'data-day': day }, chart);
                bar.setAttribute('aria-hidden', 'true');
            });
            const row = byDay.get(selected);
            const partial = selected === partialDay ? ', a partial day' : '';
            readout.textContent = row ? `${longDay(selected)}${partial}: ${def.text(row)}` : '';
        }

        function select(day) {
            if (!byDay.has(day) || day === selected) return;
            selected = day;
            render();
        }

        chart.addEventListener('pointerover', (e) => {
            const day = e.target.getAttribute && e.target.getAttribute('data-day');
            if (day) select(day);
        });
        chart.addEventListener('click', (e) => {
            const day = e.target.getAttribute && e.target.getAttribute('data-day');
            if (day) select(day);
        });
        box.addEventListener('keydown', (e) => {
            const i = withData.indexOf(selected);
            let next = i;
            if (e.key === 'ArrowLeft') next = Math.max(0, i - 1);
            else if (e.key === 'ArrowRight') next = Math.min(withData.length - 1, i + 1);
            else if (e.key === 'Home') next = 0;
            else if (e.key === 'End') next = withData.length - 1;
            else return;
            e.preventDefault();
            select(withData[next]);
        });

        Object.entries(METRICS).forEach(([key, def]) => {
            const btn = html('button', { type: 'button', class: 'hdash__switch-btn', 'aria-pressed': String(key === current) }, def.label, switcher);
            btn.addEventListener('click', () => {
                current = key;
                switcher.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
                render();
            });
        });
        render();
    }

    // ── Catch rate by pattern ──
    function drawPatterns(s) {
        const list = root.querySelector('[data-dash-patterns]');
        if (!list || !Array.isArray(s.patterns)) return;
        const rows = s.patterns
            .map((p) => ({ ...p, rate: metric('catch_rate', p, 'fraud_patterns'), name: PATTERN_NAMES[p.pattern] || String(p.pattern).replace(/_/g, ' ') }))
            .sort((a, b) => b.rate - a.rate);
        list.replaceChildren();
        rows.forEach((p) => {
            const li = html('li', { class: 'hdash__bar-row' }, null, list);
            const head = html('div', { class: 'hdash__bar-head' }, null, li);
            html('span', { class: 'hdash__bar-name' }, p.name, head);
            html('span', { class: 'hdash__bar-value' }, `${fmtPct(p.rate)} · ${fmtInt(p.caught)} of ${fmtInt(p.fraud)}`, head);
            const track = html('div', { class: 'hdash__track', 'aria-hidden': 'true' }, null, li);
            const fill = html('div', { class: 'hdash__fill' }, null, track);
            fill.style.width = `${(Number.isFinite(p.rate) ? p.rate * 100 : 0).toFixed(1)}%`;
        });
    }

    // ── New model vs rules, first 24 hours ──
    function drawCompare(s) {
        const box = root.querySelector('[data-dash-compare]');
        const rows = Array.isArray(s.compare_day_one) ? s.compare_day_one : [];
        const rules = rows.find((r) => r.scorer === 'rules');
        const model = rows.find((r) => r.scorer === 'model');
        if (!box || !rules || !model) return;
        box.replaceChildren();
        const lines = [
            { label: 'Fraud caught', key: 'catch_rate', of: (r) => `${fmtInt(r.caught)} of ${fmtInt(r.fraud)}` },
            { label: 'Good customers flagged', key: 'legit_flag_rate', digits: 1, of: (r) => `${fmtInt(r.flagged - r.caught)} of ${fmtInt(r.legit)}` }
        ];
        lines.forEach((line) => {
            const group = html('div', { class: 'hdash__pair' }, null, box);
            html('p', { class: 'hdash__pair-label' }, line.label, group);
            [['Rules', rules, 'rules'], ['New model', model, 'model']].forEach(([name, r, cls]) => {
                const v = metric(line.key, r, 'fraud_compare_day_one');
                const row = html('div', { class: 'hdash__pair-row' }, null, group);
                html('span', { class: 'hdash__pair-name' }, name, row);
                const track = html('div', { class: 'hdash__track', 'aria-hidden': 'true' }, null, row);
                const fill = html('div', { class: `hdash__fill hdash__fill--${cls}` }, null, track);
                fill.style.width = `${(Number.isFinite(v) ? v * 100 : 0).toFixed(1)}%`;
                html('span', { class: 'hdash__pair-value' }, `${fmtPct(v, line.digits || 0)} · ${line.of(r)}`, row);
            });
        });
        const start = rules.window_start ? rules.window_start.slice(0, 10) : null;
        set('[data-dash="compare-window"]', start
            ? `${fmtInt(rules.checkouts)} checkouts scored by both, from ${fmtDay(start)} to ${fmtDay(addDays(start, 1))}`
            : `${fmtInt(rules.checkouts)} checkouts scored by both`);
    }

    fetch(SNAPSHOT_URL, { cache: 'no-cache' })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
        .then((s) => {
            if (!s || !s.totals || !Array.isArray(s.daily) || !s.daily.length) throw new Error('empty snapshot');
            fillTiles(s);
            drawDaily(s);
            drawPatterns(s);
            drawCompare(s);
            root.classList.add('is-drawn');
        })
        .catch(() => {
            // The headline numbers in the markup stay; the charts say where to look instead.
            root.classList.add('is-failed');
        });
})();
