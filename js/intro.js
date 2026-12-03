/* ═══════════════════════════════════════════════════════════
   Opening animations (5). Loaded first in <body> so it covers the page while the app loads.
   - Plays once per browser session; tap anywhere to skip.
   - Off for "reduce motion", in the iOS/Android app (it has its own splash) and on direct links (#deal/, #group/).
   - Setting (Me tab): localStorage hkce3_intro = "rotate" (default) | seal | neon | bowl | flap | tiles | off
   ═══════════════════════════════════════════════════════════ */
(function () {
  const KEYS = ['seal', 'neon', 'bowl', 'flap', 'tiles'];
  const get = (k, d) => { try { const v = localStorage.getItem('hkce3_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } };
  const set = (k, v) => { try { localStorage.setItem('hkce3_' + k, JSON.stringify(v)); } catch {} };
  window.HKCE_INTRO = { KEYS, play: (k) => start(k, true) };

  const pref = get('intro', 'rotate');
  const native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  let seen = false; try { seen = sessionStorage.getItem('hkce_intro') === '1'; } catch {}
  if (pref === 'off' || native || seen || /^#(deal|group)\//.test(location.hash) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  try { sessionStorage.setItem('hkce_intro', '1'); } catch {}
  let key = pref;
  if (!KEYS.includes(key)) { const i = get('introIdx', -1) + 1; key = KEYS[i % KEYS.length]; set('introIdx', i % KEYS.length); }
  start(key);

  function start(key, replay) {
    css();
    const dur = { seal: 2000, neon: 2400, bowl: 2300, flap: 2500, tiles: 1350 }[key] || 2000;
    const el = document.createElement('div');
    el.className = 'hi-intro hi-' + key; el.setAttribute('role', 'presentation'); el.setAttribute('aria-hidden', 'true');
    el.innerHTML = markup(key);
    const host = document.body || document.documentElement;
    host.appendChild(el); document.documentElement.classList.add('hi-on');
    if (key === 'flap') setTimeout(() => { const b = el.querySelector('.hi-board'); if (b) b.innerHTML = ['港', '慳', '食'].map((c, i) => `<div class="hi-f zh"><span style="--n:${i * .1}s">${c}</span></div>`).join(''); }, 1050);
    let done = false;
    const end = fast => { if (done) return; done = true; el.classList.add(fast ? 'hi-skip' : 'hi-out'); document.documentElement.classList.remove('hi-on'); setTimeout(() => el.remove(), fast ? 260 : 520); };
    el.addEventListener('click', () => end(true));
    addEventListener('keydown', function k(e) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { end(true); removeEventListener('keydown', k); } });
    setTimeout(() => end(false), dur);
  }

  function markup(key) {
    if (key === 'seal') return `<div class="hi-ink"></div><div class="hi-stamp">慳</div><div class="hi-word">HK Cheap Eats<span>港 慳 食</span></div>`;
    if (key === 'neon') return `<div class="hi-glow"></div><div class="hi-sign">港慳食</div><div class="hi-sub">Eat better · spend less</div>`;
    if (key === 'bowl') return `<svg class="hi-svg" viewBox="0 0 120 110" aria-hidden="true"><g class="hi-steam"><path d="M40 40 q-8 -12 0 -24 q8 -12 0 -24"/><path d="M60 38 q-8 -12 0 -24 q8 -12 0 -24"/><path d="M80 40 q-8 -12 0 -24 q8 -12 0 -24"/></g><g class="hi-bowl"><path d="M8 58 h104 a52 46 0 0 1 -104 0z" fill="#FFFDF8"/><path d="M8 58 h104" stroke="#183B2E" stroke-width="6" stroke-linecap="round"/><path d="M14 70 h92" stroke="#183B2E" stroke-width="3" opacity=".5"/><rect x="44" y="98" width="32" height="8" rx="4" fill="#183B2E"/></g><g class="hi-chop"><rect x="64" y="20" width="60" height="5" rx="2.5" fill="#183B2E" transform="rotate(-28 64 20)"/><rect x="70" y="28" width="60" height="5" rx="2.5" fill="#183B2E" transform="rotate(-22 70 28)"/></g></svg><div class="hi-word">港慳食<span>HK Cheap Eats</span></div>`;
    if (key === 'flap') return `<div class="hi-board">${[...'HK$50'].map((c, i) => `<div class="hi-f ${i > 2 ? 'am' : ''}"><span style="--n:${.15 + i * .12}s">${c}</span></div>`).join('')}</div><div class="hi-sub">Eat better · spend less</div>`;
    let t = ''; const cols = ['#183B2E', '#E8A34B', '#F7F4EC', '#24503F'], C = 8, Rw = 14;
    for (let r = 0; r < Rw; r++) for (let c = 0; c < C; c++) { const d = Math.hypot(c - (C - 1) / 2, (r - (Rw - 1) / 2) * .6); t += `<i style="--c:${cols[(r * 7 + c * 3) % 4]};--d:${(.4 + d * .07).toFixed(2)}s"></i>`; }
    return `<div class="hi-grid">${t}</div><div class="hi-center"><div>慳</div></div>`;
  }

  function css() {
    if (document.getElementById('hi-css')) return;
    const s = document.createElement('style'); s.id = 'hi-css';
    s.textContent = `
.hi-on body{overflow:hidden}
.hi-intro{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;cursor:pointer;font-family:Inter,system-ui,sans-serif;-webkit-tap-highlight-color:transparent}
.hi-intro.hi-out{animation:hiOut .5s ease forwards}.hi-intro.hi-skip{animation:hiOut .25s ease forwards}
.hi-intro.hi-bowl.hi-out{animation:hiUp .55s cubic-bezier(.7,0,.3,1) forwards}
.hi-intro.hi-tiles.hi-out{animation:none;opacity:0;transition:opacity .2s}
@keyframes hiOut{to{opacity:0;visibility:hidden}}
@keyframes hiUp{to{transform:translateY(-100%)}}
@keyframes hiRise{to{opacity:1;transform:none}}
/* seal */
.hi-seal{background:#F7F4EC;color:#272727}
.hi-stamp{width:clamp(110px,22vmin,170px);aspect-ratio:1;border-radius:24%;background:#183B2E;color:#fff;display:grid;place-items:center;font:900 clamp(62px,13vmin,98px)/1 'Noto Serif HK',serif;box-shadow:inset 0 0 0 5px #183B2E,inset 0 0 0 9px rgba(255,255,255,.75),0 18px 40px -16px rgba(24,59,46,.6);opacity:0;transform:rotate(-8deg) scale(2.6);animation:hiStamp .5s cubic-bezier(.2,1.6,.4,1) .15s forwards}
.hi-ink{position:absolute;width:clamp(170px,34vmin,260px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,rgba(24,59,46,.2),transparent 65%);transform:scale(0);animation:hiInk .6s ease-out .45s forwards}
.hi-seal .hi-word{position:absolute;top:calc(50% + clamp(78px,15vmin,118px));font:700 clamp(20px,3.6vmin,28px) Fraunces,Georgia,serif;letter-spacing:-.3px;opacity:0;transform:translateY(8px);animation:hiRise .5s ease .75s forwards;text-align:center}
.hi-word span{display:block;font:700 .6em 'Noto Serif HK',serif;letter-spacing:.35em;color:#857F74;margin-top:4px}
@keyframes hiStamp{0%{opacity:0;transform:rotate(-8deg) scale(2.6)}60%{opacity:1;transform:rotate(-8deg) scale(.92)}100%{opacity:1;transform:rotate(-8deg) scale(1)}}
@keyframes hiInk{to{transform:scale(1.6);opacity:0}}
/* neon */
.hi-neon{background:#0B0F0D}
.hi-sign{font:900 clamp(56px,13vmin,120px)/1 'Noto Serif HK',serif;color:#FFE7D6;letter-spacing:.08em;text-shadow:0 0 4px #fff,0 0 12px #FF4F5E,0 0 28px #FF4F5E,0 0 60px #E01E37;opacity:.08;animation:hiFlick 1.2s steps(1,end) .2s forwards}
.hi-neon .hi-sub{position:absolute;top:calc(50% + clamp(52px,11vmin,96px));font:600 clamp(11px,1.8vmin,14px) Inter,sans-serif;letter-spacing:.3em;color:#9BF0C5;text-transform:uppercase;text-shadow:0 0 8px #33E0A1;opacity:0;animation:hiRise .4s ease 1.1s forwards}
.hi-glow{position:absolute;width:min(90vw,560px);height:min(50vw,300px);border-radius:50%;background:radial-gradient(closest-side,rgba(255,79,94,.25),transparent);opacity:0;animation:hiRise .4s ease 1s forwards}
@keyframes hiFlick{0%{opacity:.08}8%{opacity:1}12%{opacity:.15}20%{opacity:1}24%{opacity:.3}30%{opacity:1}55%{opacity:.6}58%{opacity:1}100%{opacity:1}}
/* bowl */
.hi-bowl{background:#E8A34B}
.hi-svg{width:clamp(150px,30vmin,240px);overflow:visible}
.hi-svg .hi-bowl{transform-origin:center bottom;transform:translateY(30px) scale(.8);opacity:0;animation:hiPop .45s cubic-bezier(.2,1.4,.4,1) .1s forwards}
.hi-steam path{stroke:#fff;stroke-width:5;fill:none;stroke-linecap:round;stroke-dasharray:60;stroke-dashoffset:60;opacity:0;animation:hiSteam 1.1s ease-in-out .45s forwards}
.hi-steam path:nth-child(2){animation-delay:.6s}.hi-steam path:nth-child(3){animation-delay:.75s}
.hi-chop{transform:translate(40px,-40px) rotate(20deg);opacity:0;animation:hiPop .5s ease .55s forwards}
.hi-bowl .hi-word{position:absolute;top:calc(50% + clamp(86px,17vmin,136px));font:900 clamp(24px,4.4vmin,34px) 'Noto Serif HK',serif;color:#183B2E;text-align:center;opacity:0;transform:translateY(8px);animation:hiRise .4s ease .9s forwards}
.hi-bowl .hi-word span{font:700 .5em Fraunces,serif;letter-spacing:0;color:#183B2E;opacity:.75}
@keyframes hiPop{to{transform:none;opacity:1}}
@keyframes hiSteam{0%{stroke-dashoffset:60;opacity:0}40%{opacity:.95}100%{stroke-dashoffset:-60;opacity:0}}
/* flap (menu board) */
.hi-flap{background:#1E2924}
.hi-board{display:flex;gap:clamp(4px,1vmin,8px)}
.hi-f{width:clamp(40px,8vmin,64px);height:clamp(58px,11.5vmin,92px);border-radius:7px;background:#2E3B35;color:#F7F4EC;display:grid;place-items:center;font:700 clamp(34px,7vmin,56px) Fraunces,Georgia,serif;position:relative;box-shadow:inset 0 -1px 0 rgba(0,0,0,.4),0 10px 24px -12px rgba(0,0,0,.6);perspective:300px}
.hi-f::after{content:"";position:absolute;left:0;right:0;top:50%;height:1px;background:rgba(0,0,0,.5)}
.hi-f span{display:block;animation:hiFlip .12s steps(1) var(--n) both}
.hi-f.am{color:#E8A34B}
.hi-f.zh{width:clamp(56px,11vmin,88px);font:900 clamp(36px,7.4vmin,58px) 'Noto Serif HK',serif}
.hi-flap .hi-sub{position:absolute;top:calc(50% + clamp(48px,9vmin,72px));font:600 clamp(11px,1.8vmin,14px) Inter,sans-serif;color:#BBB7AC;letter-spacing:.25em;text-transform:uppercase;opacity:0;animation:hiRise .4s ease 1.45s forwards}
@keyframes hiFlip{0%{transform:rotateX(90deg);opacity:.3}100%{transform:none;opacity:1}}
/* tiles */
.hi-tiles{background:transparent}
.hi-grid{position:absolute;inset:0;display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(14,1fr)}
.hi-grid i{background:var(--c);animation:hiTile .45s cubic-bezier(.6,0,.4,1) var(--d) forwards}
.hi-center{position:absolute;inset:0;display:grid;place-items:center;animation:hiOut .3s ease .9s forwards}
.hi-center div{width:clamp(96px,19vmin,150px);aspect-ratio:1;border-radius:24%;background:#F7F4EC;color:#183B2E;display:grid;place-items:center;font:900 clamp(54px,11vmin,84px)/1 'Noto Serif HK',serif;transform:rotate(-6deg);box-shadow:0 14px 34px rgba(0,0,0,.35)}
@keyframes hiTile{to{transform:scale(0) rotate(45deg);opacity:0}}
`;
    document.head.appendChild(s);
  }
})();
