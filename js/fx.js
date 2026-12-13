/* Motion: the ink trail that follows your scroll, looping clips, pointer tilt.
   Everything here is decoration: it is skipped for "reduce motion" and never blocks a tap. */
(function () {
'use strict';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const saver = !!(navigator.connection && navigator.connection.saveData);

/* ── 1 · INK TRAIL ── a brush line painted as you scroll. It runs down the margins, sweeps across the gaps
   between sections, stamps a seal at each crossing, and stays where you have been. Never covers text. */
const cv = document.createElement('canvas'); cv.id = 'ink'; cv.setAttribute('aria-hidden', 'true');
const cx = cv.getContext('2d'); document.body.appendChild(cv);
const far = {}; let W = 0, H = 0, D = 1, tip = 0, raf = 0, raf0 = 0, lastTab = '', path = [], seals = [], docH = 0;
const tab = () => (document.body.className.match(/tab-(\w+)/) || [, 'deals'])[1];
const rnd = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const top = el => { let y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; };
const shown = el => el.offsetParent !== null;
function route() { // path points {x, y, g}: g is how far down the page you must have scrolled for that point to be painted
  path = []; seals = []; docH = document.documentElement.scrollHeight; const v = document.querySelector('.view.on'); if (!v) return;
  const phone = W <= 760, edge = phone ? 7 : Math.max(13, (W - 1320) / 2 + 13), gaps = [];
  v.querySelectorAll('.sec-h,.map-prev,.offers,.promo,.page-h,.panels,.panel,.foot').forEach(e => { if (shown(e) && !e.parentElement.closest('.offers')) gaps.push([top(e) - (phone ? 16 : 20), phone ? 10 : 15]); });
  let last = -1, row = 0; v.querySelectorAll('.grid > .card').forEach(e => { const y = top(e); if (y > last + 40) { last = y; if (++row % (phone ? 4 : 2) === 1) gaps.push([y - 13, 10]); } });
  gaps.sort((a, b) => a[0] - b[0]);
  let side = 1, y = v.offsetTop + 40, gl = 0; const X = s => s > 0 ? W - edge : edge;
  const put = (x, yy, g) => path.push({ x, y: yy, g: gl = Math.max(gl, g) });
  for (const [gy, r] of [...gaps, [docH - 20, 0]]) {
    if (gy - y < (phone ? 300 : 260)) continue; const run = r ? Math.min(220, (gy - y) * .5) : 0, span = gy - y;
    for (let k = 0; k <= span; k += 8) put(X(side) + Math.sin((y + k) / 70) * (phone ? 1.5 : 4), y + k, y + k / span * (span - run));
    if (!r) break; const a = X(side), b = X(-side), n = Math.ceil(Math.abs(b - a) / 8), g0 = gy - run;
    for (let k = 1; k <= n; k++) { const q = k / n; put(a + (b - a) * q, gy + Math.sin(q * Math.PI * 2) * (phone ? 3 : 7), g0 + run * q); }
    const q = .3 + rnd(gy) * .4; seals.push({ x: a + (b - a) * q, y: gy + Math.sin(q * Math.PI * 2) * (phone ? 3 : 7), g: g0 + run * q, r });
    side = -side; y = gy;
  }
}
function size() { D = Math.min(2, devicePixelRatio || 1); W = document.documentElement.clientWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; cv.style.width = W + 'px'; cv.style.height = H + 'px'; route(); kick(); }
function draw() {
  raf = 0; const k = tab(); if (k !== lastTab) { lastTab = k; tip = 0; route(); }
  const want = scrollY < 8 ? 0 : scrollY + H * .72;
  const now = performance.now(), dt = raf0 ? Math.min(.5, (now - raf0) / 1000) : .016; raf0 = now; tip += calm.matches ? want - tip : (want - tip) * (1 - Math.exp(-dt * 8));
  far[k] = Math.max(far[k] || 0, want > 0 ? tip : 0);
  const end = far[k], t = scrollY, phone = W <= 760, w = phone ? 5 : 13;
  cx.setTransform(D, 0, 0, D, 0, 0); cx.clearRect(0, 0, W, H);
  if (end > 20 && path.length) {
    const css = getComputedStyle(document.documentElement), amber = css.getPropertyValue('--gold').trim() || '#E8A34B', green = css.getPropertyValue('--red').trim() || '#183B2E', on = css.getPropertyValue('--on-red').trim() || '#fff';
    let a = path.findIndex(q => q.y > t - 40), b = a; if (a >= 0) { while (b < path.length && path[b].y < t + H + 40 && path[b].g <= end) b++; }
    cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.strokeStyle = amber;
    if (a >= 0 && b > a + 1) for (let h = 0; h < (phone ? 1 : 5); h++) {             // five bristles make one brush
      const off = phone ? 0 : (h - 2) * w * .21; cx.globalAlpha = phone ? .85 : [.4, .75, .9, .7, .34][h]; cx.lineWidth = phone ? w : w * (.26 + rnd(h + 3) * .14); cx.beginPath(); let pen = false;
      for (let i = a; i < b; i++) {
        if (!phone && rnd(Math.floor(i / 4) + h * 97) > (h === 0 || h === 4 ? .7 : .97)) { pen = false; continue; } // dry gaps
        const q = path[i], o = path[Math.min(i + 1, path.length - 1)], l = Math.hypot(o.x - q.x, o.y - q.y) || 1, x = q.x - (o.y - q.y) / l * off, y = q.y + (o.x - q.x) / l * off - t;
        pen ? cx.lineTo(x, y) : cx.moveTo(x, y); pen = true;
      }
      cx.stroke();
    }
    seals.forEach((z, n) => { if (z.g > end || z.y < t - 30 || z.y > t + H + 30) return; const age = calm.matches ? 1 : Math.min(1, (end - z.g) / 50), r = z.r;
      cx.save(); cx.translate(z.x, z.y - t); cx.rotate((rnd(n + 1) - .5) * .5); cx.scale(1.7 - age * .7, 1.7 - age * .7); cx.globalAlpha = age;
      cx.fillStyle = green; cx.beginPath(); cx.roundRect(-r, -r, r * 2, r * 2, r * .34); cx.fill(); cx.fillStyle = on; cx.font = `900 ${r * 1.25}px "Noto Serif HK",serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      cx.fillText('慳食平靚正'[n % 5], 0, r * .06); cx.restore(); });
    const q = path[b - 1]; if (q && b < path.length && path[b].g > end && Math.abs(end - tip) < 60) { cx.globalAlpha = 1; cx.fillStyle = amber; cx.beginPath(); cx.arc(q.x, q.y - t, w * .72, 0, 7); cx.fill(); } // wet tip
  }
  cx.globalAlpha = 1; if (Math.abs(want - tip) > .5) kick(); else raf0 = 0;
}
const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
addEventListener('scroll', kick, { passive: true }); addEventListener('resize', size);
new ResizeObserver(() => { if (Math.abs(document.documentElement.scrollHeight - docH) > 4) { route(); kick(); } }).observe(document.body);
new MutationObserver(kick).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
new MutationObserver(kick).observe(document.body, { attributes: true, attributeFilter: ['class'] });
size();

/* ── 2 · CLIPS ── play only while on screen; never with reduce motion or data saver. */
if (!calm.matches && !saver && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { if (!v.src) { v.src = v.dataset.src; v.addEventListener('playing', () => v.classList.add('on'), { once: true }); } v.play().catch(() => {}); }
    else v.pause();
  }), { threshold: .35 });
  const scan = n => n.querySelectorAll && n.querySelectorAll('video[data-src]:not([data-w])').forEach(v => { v.dataset.w = 1; v.muted = true; io.observe(v); });
  scan(document);
  new MutationObserver(ms => ms.forEach(m => { m.removedNodes.forEach(n => n.querySelectorAll && n.querySelectorAll('video[data-w]').forEach(v => io.unobserve(v))); m.addedNodes.forEach(scan); })).observe(document.body, { childList: true, subtree: true });
}

/* ── 3 · TILT ── cards lean toward the pointer (mouse only). */
if (!calm.matches && matchMedia('(hover:hover) and (pointer:fine)').matches) {
  let el = null;
  addEventListener('pointermove', e => {
    const c = e.target.closest?.('.card,.spot,.cat,.rcard,.offer'); if (el && el !== c) { el.style.removeProperty('--tx'); el.style.removeProperty('--ty'); el.classList.remove('tilt'); }
    el = c; if (!c) return; const r = c.getBoundingClientRect();
    c.classList.add('tilt'); c.style.setProperty('--ty', ((e.clientX - r.left) / r.width - .5) * 7 + 'deg'); c.style.setProperty('--tx', -((e.clientY - r.top) / r.height - .5) * 7 + 'deg');
  }, { passive: true });
}
})();
