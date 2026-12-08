/* 奶蛙宇宙 · 奶蛙翻翻乐 (Turnaround Memory) — match the same 奶蛙 at the same turntable angle. */
(function () {
  'use strict';

  const ID = 'memory';
  const AR = 0.74;            // card width / height
  const PEEK_COST = 5;
  const PEEK_MS = 1000;
  const MISMATCH_MS = 700;

  const DIFFS = {
    easy: { key: 'easy', name: '轻松', en: 'Petit', pairs: 6, shapes: [[4, 3], [3, 4]], label: '4×3', bonus: 0, mult: 1 },
    mid: { key: 'mid', name: '标准', en: 'Classique', pairs: 8, shapes: [[4, 4]], label: '4×4', bonus: 2, mult: 1.5 },
    hard: { key: 'hard', name: '困难', en: 'Grand', pairs: 15, shapes: [[6, 5], [5, 6]], label: '6×5', bonus: 5, mult: 2.5 },
  };

  // Scene palettes (cards only — never on the frog).
  const PALETTES = [
    { name: 'Imperial Emerald', a: '#e3f1e7', b: '#bfdcc9', ink: '#2f6b4c' },
    { name: 'Cartier Rouge', a: '#f8e2df', b: '#eec2bf', ink: '#8e2a36' },
    { name: 'Sakura Rosé', a: '#fcebef', b: '#f2cdd8', ink: '#b05473' },
    { name: 'Nordic Celadon', a: '#e6f1ee', b: '#c8dfd9', ink: '#466f69' },
    { name: 'Kyoto Kinpaku', a: '#f8efd6', b: '#ead8a6', ink: '#8d6b22' },
  ];

  /* Fine guilloche rosette, generated once as an SVG data URI. */
  function guilloche() {
    const rings = [
      { R: 78, A: 9, k: 22, n: 10, o: 0.32 },
      { R: 52, A: 7, k: 16, n: 8, o: 0.26 },
      { R: 30, A: 5, k: 11, n: 6, o: 0.2 },
    ];
    let paths = '';
    rings.forEach((g) => {
      for (let j = 0; j < g.n; j++) {
        const ph = (j / g.n) * Math.PI * 2 / g.k;
        let d = '';
        const steps = 360;
        for (let s = 0; s <= steps; s++) {
          const t = (s / steps) * Math.PI * 2;
          const r = g.R + g.A * Math.sin(g.k * (t + ph));
          d += (s ? 'L' : 'M') + (r * Math.cos(t)).toFixed(1) + ' ' + (r * Math.sin(t)).toFixed(1);
        }
        paths += `<path d="${d}Z" fill="none" stroke="#a8843c" stroke-opacity="${g.o}" stroke-width=".35"/>`;
      }
    });
    // wavy frame lines
    for (let j = 0; j < 3; j++) {
      const inset = 92 + j * 2.4;
      let d = '';
      for (let s = 0; s <= 240; s++) {
        const t = s / 240;
        const w = Math.sin(t * Math.PI * 2 * 30 + j) * 1.1;
        const x = -inset + t * inset * 2;
        d += (s ? 'L' : 'M') + x.toFixed(1) + ' ' + (-inset + w).toFixed(1);
      }
      paths += `<path d="${d}" fill="none" stroke="#a8843c" stroke-opacity=".22" stroke-width=".3"/>`;
      paths += `<path d="${d}" transform="rotate(180)" fill="none" stroke="#a8843c" stroke-opacity=".22" stroke-width=".3"/>`;
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200">${paths}</svg>`;
    return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  }

  const CSS = `
.g-memory { position: absolute; inset: 0; overflow: hidden; color: var(--ink); font-family: var(--sans);
  display: flex; flex-direction: column;
  background:
    radial-gradient(70% 50% at 50% 0%, rgba(255, 238, 190, .6), transparent 70%),
    radial-gradient(50% 40% at 100% 100%, rgba(236, 158, 56, .1), transparent 70%),
    repeating-linear-gradient(0deg, rgba(28, 26, 21, .016) 0 1px, transparent 1px 6px),
    linear-gradient(180deg, #f8f3e8 0%, var(--paper) 55%, var(--paper-2) 100%);
  user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }
.g-memory .mm-hud { flex: 0 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 12px;
  padding: 12px clamp(12px, 3vw, 32px) 4px; min-height: 58px; box-sizing: border-box; }
.g-memory .mm-brand { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.g-memory .mm-brand b { font-family: var(--serif); font-size: 19px; line-height: 1.1; white-space: nowrap; }
.g-memory .mm-brand .nw-kicker { font-size: 9.5px; letter-spacing: .26em; white-space: nowrap; }
.g-memory .mm-stats { display: flex; gap: clamp(10px, 2.4vw, 28px); align-items: flex-end; }
.g-memory .mm-stat { display: flex; flex-direction: column; align-items: center; gap: 1px; }
.g-memory .mm-stat .nw-kicker { font-size: 9px; letter-spacing: .2em; }
.g-memory .mm-stat b { font-family: var(--serif); font-size: 21px; font-variant-numeric: tabular-nums; line-height: 1.1; }
.g-memory .mm-stat b small { font-size: .6em; color: var(--ink-3); font-weight: 600; }
.g-memory .mm-tools { display: flex; gap: 8px; }
.g-memory .mm-tool { height: 36px; padding: 0 14px; border-radius: 999px; border: 1px solid var(--line); background: rgba(255, 252, 245, .7);
  color: var(--ink); font: 600 13px var(--sans); cursor: pointer; display: inline-flex; align-items: center; gap: 6px;
  transition: transform .25s var(--spring), border-color .25s, opacity .25s; backdrop-filter: blur(8px); }
.g-memory .mm-tool:hover { border-color: var(--ink); transform: translateY(-1px); }
.g-memory .mm-tool:disabled { opacity: .38; cursor: default; transform: none; border-color: var(--line); }
.g-memory .mm-tool em { font-style: normal; font-size: 11px; color: #9a7429; font-variant-numeric: tabular-nums; }
.g-memory .mm-stage { flex: 1 1 auto; min-height: 0; position: relative; display: grid; place-items: center; }
.g-memory .mm-grid { display: grid; gap: var(--gap, 10px); }
.g-memory .mm-card { position: relative; width: var(--cw, 90px); height: var(--ch, 120px); padding: 0; border: 0; background: none;
  cursor: pointer; outline: none; border-radius: calc(var(--cw) * .09); font-family: var(--sans); perspective: 900px; }
.g-memory .mm-card:focus-visible::after { content: ""; position: absolute; inset: -5px; border-radius: calc(var(--cw) * .09 + 5px);
  border: 2px solid #c9a24f; box-shadow: 0 0 0 4px rgba(248, 206, 70, .25); pointer-events: none; }
.g-memory .mm-inner { position: absolute; inset: 0; transform-style: preserve-3d; -webkit-transform-style: preserve-3d;
  transition: transform .52s cubic-bezier(.3, 1.4, .5, 1); border-radius: inherit;
  animation: mm-deal .6s var(--spring) backwards; animation-delay: var(--dl, 0s); }
.g-memory .mm-card:not(.open):not(.matched):hover .mm-inner { transform: translateY(-3px) rotateX(4deg); }
.g-memory .mm-card.open .mm-inner, .g-memory .mm-card.matched .mm-inner { transform: rotateY(180deg); }
.g-memory .mm-face { position: absolute; inset: 0; border-radius: inherit; overflow: hidden;
  backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.g-memory .mm-back {
  background: var(--gl) center / 118% auto no-repeat, radial-gradient(120% 90% at 30% 15%, #fffbf2 0%, #f6ecd6 55%, #ecdcbc 100%);
  box-shadow: 0 1px 0 rgba(255,255,255,.9) inset, inset 0 0 0 1px rgba(168, 132, 60, .45),
    inset 0 0 0 calc(var(--cw) * .045) #f8f0de, inset 0 0 0 calc(var(--cw) * .045 + 1px) rgba(168, 132, 60, .38),
    inset 0 3px 8px rgba(120, 88, 30, .12), inset 0 -2px 6px rgba(255, 255, 255, .6),
    0 10px 22px -12px rgba(70, 48, 12, .45), 0 2px 4px rgba(70, 48, 12, .08); }
.g-memory .mm-back::before { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
  background: linear-gradient(125deg, rgba(255,255,255,.5), transparent 40%, transparent 70%, rgba(150, 110, 40, .06)); }
.g-memory .mm-mono { position: absolute; left: 50%; top: 50%; width: calc(var(--cw) * .46); height: calc(var(--cw) * .46);
  transform: translate(-50%, -50%); border-radius: 50%; display: grid; place-items: center; align-content: center;
  background: radial-gradient(circle at 50% 40%, #fbf4e3, #efe1c2);
  box-shadow: inset 0 2px 4px rgba(110, 80, 25, .28), inset 0 -1px 2px rgba(255,255,255,.9), 0 1px 0 rgba(255,255,255,.8),
    0 0 0 1px rgba(168, 132, 60, .35); }
.g-memory .mm-mono i, .g-memory .mm-mono b {
  background: linear-gradient(115deg, #7d5d1c 0%, #e9cf7a 28%, #a8843c 46%, #fff0b8 60%, #b48a36 76%, #6f5216 100%);
  -webkit-background-clip: text; background-clip: text; color: transparent; font-style: normal;
  filter: drop-shadow(0 1px 0 rgba(255,255,255,.75)) drop-shadow(0 -.5px 0 rgba(90, 60, 10, .35)); }
.g-memory .mm-mono i { font-size: calc(var(--cw) * .1); line-height: 1; }
.g-memory .mm-mono b { font-family: var(--serif); font-weight: 700; font-size: calc(var(--cw) * .15); letter-spacing: .04em; line-height: 1; }
.g-memory .mm-front { transform: rotateY(180deg);
  background: radial-gradient(90% 70% at 50% 30%, rgba(255,255,255,.75), transparent 70%), linear-gradient(170deg, var(--ta) 0%, var(--tb) 100%);
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.75), inset 0 0 0 calc(var(--cw) * .035) rgba(255,255,255,.35),
    0 12px 24px -12px rgba(70, 48, 12, .45); }
.g-memory .mm-pal { position: absolute; top: 7%; left: 0; right: 0; text-align: center; font-size: clamp(6px, calc(var(--cw) * .062), 10px);
  letter-spacing: .22em; text-transform: uppercase; color: var(--tk); opacity: .7; font-weight: 700; white-space: nowrap; }
.g-memory .mm-frog { position: absolute; left: 8%; right: 8%; top: 13%; bottom: 17%; transform-origin: 50% 96%; }
.g-memory .mm-frog::before { content: ""; position: absolute; left: 26%; right: 26%; bottom: 0; height: 7%; border-radius: 50%;
  background: radial-gradient(closest-side, rgba(70, 48, 12, .28), transparent); }
.g-memory .mm-frog img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; object-position: 50% 100%; pointer-events: none; }
.g-memory .mm-cap { position: absolute; bottom: 5.5%; left: 0; right: 0; text-align: center; font-family: var(--serif);
  font-size: clamp(8px, calc(var(--cw) * .1), 15px); color: var(--tk); font-variant-numeric: tabular-nums; letter-spacing: .04em; font-weight: 600; }
.g-memory .mm-cap::before, .g-memory .mm-cap::after { content: ""; display: inline-block; width: calc(var(--cw) * .08); height: 1px;
  background: currentColor; opacity: .4; vertical-align: middle; margin: 0 .5em; }
.g-memory .mm-compact .mm-pal { display: none; }
.g-memory .mm-compact .mm-frog { top: 6%; }
.g-memory .mm-compact .mm-cap::before, .g-memory .mm-compact .mm-cap::after { display: none; }
.g-memory .mm-shine { position: absolute; inset: 0; pointer-events: none; opacity: 0;
  background: linear-gradient(110deg, transparent 30%, rgba(255, 240, 190, .0) 38%, rgba(255, 236, 170, .85) 48%, rgba(255,255,255,.95) 50%, rgba(230, 190, 90, .6) 54%, transparent 64%);
  background-size: 260% 100%; background-position: 130% 0; mix-blend-mode: soft-light; }
.g-memory .mm-card.matched .mm-front { box-shadow: inset 0 0 0 1.5px rgba(201, 162, 79, .85), inset 0 0 0 calc(var(--cw) * .035) rgba(255, 246, 214, .5),
    0 0 0 1px rgba(201, 162, 79, .25), 0 14px 26px -12px rgba(160, 110, 20, .55); }
.g-memory .mm-card.joy .mm-frog { animation: mm-laugh .9s linear both; }
.g-memory .mm-hoho { position: absolute; left: 50%; top: 8%; z-index: 3; pointer-events: none; white-space: nowrap;
  font-family: var(--serif); font-weight: 700; font-style: italic; font-size: clamp(11px, calc(var(--cw) * .17), 22px); color: #8d6b22;
  text-shadow: 0 1px 0 rgba(255,255,255,.9), 0 4px 12px rgba(255, 236, 170, .9); animation: mm-hoho 1.1s var(--ease) both; }
@keyframes mm-hoho { 0% { opacity: 0; transform: translate(-50%, 10px) rotate(-6deg) scale(.7); } 20% { opacity: 1; transform: translate(-50%, -4px) rotate(-4deg) scale(1.05); }
  70% { opacity: 1; } 100% { opacity: 0; transform: translate(-50%, -26px) rotate(3deg) scale(1); } }
.g-memory .mm-card.joy .mm-shine { animation: mm-shine 1.1s ease .1s both; }
.g-memory .mm-card.joy { animation: mm-pop .7s var(--spring) both; z-index: 2; }
.g-memory .mm-card.nope { animation: mm-shake .42s ease both; }
.g-memory .mm-card.matched:not(.joy) .mm-frog { animation: mm-breathe 3.4s ease-in-out infinite; animation-delay: var(--bd, 0s); }
@keyframes mm-deal { from { opacity: 0; transform: translateY(18px) scale(.9) rotate(-2deg); } to { opacity: 1; transform: none; } }
@keyframes mm-laugh { 0% { transform: none; } 8% { transform: translate(-2px, 0) rotate(-2deg) scale(1.08, .92); } 16% { transform: translate(2px, -1px) rotate(2deg) scale(.95, 1.06); }
  24% { transform: translate(-2px, 0) rotate(-2deg) scale(1.07, .93); } 32% { transform: translate(2px, -1px) rotate(2deg) scale(.95, 1.05); }
  40% { transform: translate(-2px, 0) rotate(-1.5deg) scale(1.06, .94); } 48% { transform: translate(2px, 0) rotate(1.5deg) scale(.96, 1.04); }
  56% { transform: translate(-1.5px, 0) rotate(-1deg) scale(1.05, .95); } 64% { transform: translate(1.5px, 0) rotate(1deg) scale(.97, 1.03); }
  72% { transform: translate(-1px, 0) rotate(-.5deg) scale(1.03, .97); } 84% { transform: translate(1px, 0) scale(.99, 1.01); } 100% { transform: none; } }
@keyframes mm-breathe { 0%, 100% { transform: none; } 50% { transform: scale(1.025, .975); } }
@keyframes mm-pop { 0% { transform: none; } 30% { transform: translateY(-6px) scale(1.05); } 100% { transform: none; } }
@keyframes mm-shine { 0% { opacity: 1; background-position: 130% 0; } 100% { opacity: 1; background-position: -30% 0; } }
@keyframes mm-shake { 0%, 100% { transform: none; } 20% { transform: translateX(-5px) rotate(-1.5deg); } 45% { transform: translateX(4px) rotate(1deg); }
  70% { transform: translateX(-2px); } }
.g-memory .nw-overlay { background: rgba(245, 239, 227, .42); opacity: 0; pointer-events: none; transition: opacity .4s var(--ease); }
.g-memory .nw-overlay.on { opacity: 1; pointer-events: auto; }
.g-memory .nw-overlay .nw-panel { transform: translateY(16px) scale(.97); transition: transform .55s var(--spring); max-height: 100%; overflow: auto; box-sizing: border-box; max-width: 460px; }
.g-memory .nw-overlay.on .nw-panel { transform: none; }
.g-memory .mm-panel .nw-title { font-size: clamp(26px, 5vw, 34px); margin: 6px 0 8px; }
.g-memory .mm-panel p { color: var(--ink-2); font-size: 14px; line-height: 1.65; margin: 0 0 18px; }
.g-memory .mm-hero { display: flex; justify-content: center; align-items: flex-end; gap: 4px; height: 92px; margin: -4px 0 6px; }
.g-memory .mm-hero img { height: 86px; width: auto; filter: drop-shadow(0 10px 10px rgba(70, 48, 12, .22)); }
.g-memory .mm-hero img.mir { transform: scaleX(-1); }
.g-memory .mm-hero span { font-family: var(--serif); color: var(--ink-3); font-size: 20px; align-self: center; padding: 0 6px; }
.g-memory .mm-diffs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 0 0 20px; }
.g-memory .mm-diff { border: 1px solid var(--line); background: rgba(255, 253, 248, .7); border-radius: 16px; padding: 10px 6px 9px;
  cursor: pointer; color: var(--ink); font-family: var(--sans); transition: border-color .25s, transform .3s var(--spring), background .25s; }
.g-memory .mm-diff:hover { transform: translateY(-2px); }
.g-memory .mm-diff b { display: block; font-family: var(--serif); font-size: 17px; }
.g-memory .mm-diff small { display: block; font-size: 11px; color: var(--ink-3); margin-top: 2px; font-variant-numeric: tabular-nums; letter-spacing: .04em; }
.g-memory .mm-diff.on { border-color: #c9a24f; background: linear-gradient(180deg, #fff8e4, #fbedc5); box-shadow: 0 8px 18px -10px rgba(168, 120, 30, .6); }
.g-memory .mm-actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
.g-memory .mm-stars { display: flex; justify-content: center; gap: 10px; margin: 6px 0 4px; font-size: 34px; line-height: 1; }
.g-memory .mm-stars i { font-style: normal; color: rgba(28, 26, 21, .12); transform: scale(.6); opacity: 0; animation: mm-star .6s var(--spring) both; }
.g-memory .mm-stars i.on { background: linear-gradient(120deg, #8d6b22, #f3d98a 40%, #c49a3e 60%, #fff0b8 75%, #a8843c);
  -webkit-background-clip: text; background-clip: text; color: transparent; }
@keyframes mm-star { to { transform: none; opacity: 1; } }
.g-memory .mm-res { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin: 16px 0 6px; padding: 14px 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
.g-memory .mm-res div { display: flex; flex-direction: column; gap: 4px; }
.g-memory .mm-res .nw-kicker { font-size: 9.5px; letter-spacing: .2em; }
.g-memory .mm-res b { font-family: var(--serif); font-size: 24px; font-variant-numeric: tabular-nums; }
.g-memory .mm-sub { font-size: 12.5px; color: var(--ink-3); margin: 8px 0 18px; font-variant-numeric: tabular-nums; }
.g-memory .mm-new { display: inline-block; margin-left: 6px; font-size: 10px; letter-spacing: .14em; color: #9a7429; vertical-align: middle; }
@media (max-width: 560px) {
  .g-memory .mm-brand .nw-kicker { display: none; }
  .g-memory .mm-brand b { font-size: 16px; }
  .g-memory .mm-stat b { font-size: 17px; }
  .g-memory .mm-tool { height: 32px; padding: 0 10px; font-size: 12px; }
  .g-memory .mm-tool .lbl { display: none; }
  .g-memory .nw-panel { padding: 24px 18px; }
}
@media (max-width: 400px) { .g-memory .mm-brand { display: none; } .g-memory .mm-hud { justify-content: space-between; } }
@media (prefers-reduced-motion: reduce) { .g-memory .mm-inner { transition-duration: .01s; } .g-memory .mm-card { animation: none !important; } }
`;

  function injectStyle() {
    if (document.getElementById('style-' + ID)) return;
    const s = document.createElement('style');
    s.id = 'style-' + ID;
    s.textContent = CSS.replace('var(--gl)', guilloche());
    document.head.appendChild(s);
  }

  const fmtAngle = (a) => (Number.isInteger(a) ? String(a) : a.toFixed(1)) + '°';
  const fmtTime = (s) => { s = Math.floor(s); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  function shuffle(arr) { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }

  /** Choose n distinct angles, deliberately including mirror couples (a vs 360-a). */
  function pickAngles(n) {
    const couples = shuffle([1, 2, 3, 4, 5, 6, 7].map((i) => i * 22.5));
    const k = Math.min(7, Math.floor((n - 1) / 2));
    const chosen = [];
    couples.slice(0, k).forEach((a) => chosen.push(a, 360 - a));
    const rest = [0, 180];
    couples.slice(k).forEach((a) => rest.push(a, 360 - a));
    shuffle(rest);
    while (chosen.length < n) chosen.push(rest.shift());
    return chosen;
  }

  function faceOf(angle) {
    const f = NW.frameFor(angle);
    const idx = NW.ANGLE_KEYS.indexOf(f.key);
    return { angle, key: f.key, src: f.src, flip: f.flip, pal: PALETTES[idx % PALETTES.length] };
  }

  NW.register({
    id: ID, order: 12, name: '奶蛙翻翻乐', en: 'Turnaround Memory', desc: '同一只奶蛙，同一个角度', angle: 292.5, accent: '#c9a24f',
    mount(el) {
      injectStyle();
      const root = document.createElement('div');
      root.className = 'g-' + ID;
      root.innerHTML = `
        <div class="mm-hud">
          <div class="mm-brand"><span class="nw-kicker">Turnaround Memory</span><b>奶蛙翻翻乐</b></div>
          <div class="mm-stats">
            <div class="mm-stat"><span class="nw-kicker">时间</span><b data-time>00:00</b></div>
            <div class="mm-stat"><span class="nw-kicker">步数</span><b data-moves>0</b></div>
            <div class="mm-stat"><span class="nw-kicker">配对</span><b data-pairs>0<small>/0</small></b></div>
          </div>
          <div class="mm-tools">
            <button class="mm-tool" type="button" data-peek title="偷看全部 1 秒（每局一次）">✦ <span class="lbl">偷看</span><em>${PEEK_COST}豆</em></button>
            <button class="mm-tool" type="button" data-menu title="换难度 / 重开">↻ <span class="lbl">重开</span></button>
          </div>
        </div>
        <div class="mm-stage" data-stage><div class="mm-grid" data-grid></div></div>
        <div class="nw-overlay" data-ov><div class="nw-panel mm-panel" data-panel></div></div>`;
      el.appendChild(root);

      const $ = (s) => root.querySelector(s);
      const stage = $('[data-stage]'), grid = $('[data-grid]'), ov = $('[data-ov]'), panel = $('[data-panel]');
      const tTime = $('[data-time]'), tMoves = $('[data-moves]'), tPairs = $('[data-pairs]');
      const bPeek = $('[data-peek]'), bMenu = $('[data-menu]');

      const timers = new Set();
      const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
      const cancel = (t) => { if (t) { clearTimeout(t); timers.delete(t); } };

      let diff = DIFFS[NW.store.get(ID + '.diff', 'easy')] || DIFFS.easy;
      let deck = [], open = [], moves = 0, matched = 0, startT = 0, endT = 0;
      let playing = false, peeking = false, peekUsed = false, pendingMiss = null, finished = false;
      let cols = 4, focusIdx = 0;
      const tick = setInterval(updateTime, 250);

      /* ---------- layout ---------- */
      function chooseShape(d) {
        d = d || diff;
        const pad = Math.max(10, Math.min(28, stage.clientWidth * 0.03));
        const W = stage.clientWidth - pad * 2, H = stage.clientHeight - pad * 2;
        let best = null;
        d.shapes.forEach(([c, r]) => {
          const gap = Math.max(5, Math.min(14, Math.min(W / c, H / r) * 0.08));
          const cw = Math.min((W - gap * (c - 1)) / c, ((H - gap * (r - 1)) / r) * AR);
          if (!best || cw > best.cw) best = { c, r, cw, gap };
        });
        return best;
      }
      function layout() {
        if (!deck.length) return;
        const bestShape = chooseShape();
        if (!bestShape || bestShape.cw <= 0) return;
        const cw = Math.max(20, Math.floor(bestShape.cw));
        cols = bestShape.c;
        grid.style.gridTemplateColumns = `repeat(${cols}, ${cw}px)`;
        grid.style.setProperty('--cw', cw + 'px');
        grid.style.setProperty('--ch', Math.floor(cw / AR) + 'px');
        grid.style.setProperty('--gap', Math.round(bestShape.gap) + 'px');
        grid.classList.toggle('mm-compact', cw < 86);
      }
      /** 「列×行」 for the shape a given difficulty actually renders at this viewport. */
      function shapeLabelFor(d) {
        const s = chooseShape(d);
        return s ? s.c + '×' + s.r : d.label;
      }
      const ro = new ResizeObserver(layout);
      ro.observe(stage);

      /* ---------- HUD ---------- */
      function elapsed() { return startT ? ((endT || performance.now()) - startT) / 1000 : 0; }
      function updateTime() { tTime.textContent = fmtTime(elapsed()); }
      function updateHud() {
        tMoves.textContent = moves;
        tPairs.innerHTML = `${matched}<small>/${diff.pairs}</small>`;
        bPeek.disabled = !playing || peekUsed || peeking;
        updateTime();
      }

      /* ---------- deck ---------- */
      function buildDeck() {
        grid.innerHTML = '';
        const faces = pickAngles(diff.pairs).map(faceOf);
        const cards = shuffle(faces.concat(faces).map((f) => ({ face: f })));
        cards.forEach((c, i) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'mm-card';
          b.dataset.i = i;
          b.tabIndex = i === 0 ? 0 : -1;
          b.setAttribute('aria-label', '第 ' + (i + 1) + ' 张卡牌，背面朝上');
          b.style.setProperty('--dl', (i * 0.025).toFixed(3) + 's');
          b.style.setProperty('--bd', (Math.random() * 2).toFixed(2) + 's');
          const p = c.face.pal;
          b.innerHTML = `<div class="mm-inner">
              <div class="mm-face mm-back"><div class="mm-mono"><i>✦</i><b>NW</b></div></div>
              <div class="mm-face mm-front" style="--ta:${p.a};--tb:${p.b};--tk:${p.ink}">
                <span class="mm-pal">${p.name}</span>
                <div class="mm-frog"><img alt="" draggable="false"></div>
                <span class="mm-cap">${fmtAngle(c.face.angle)}</span>
                <i class="mm-shine"></i>
              </div></div>`;
          const img = b.querySelector('img');
          img.src = c.face.src;
          if (c.face.flip) img.style.transform = 'scaleX(-1)';
          c.el = b; c.open = false; c.matched = false;
          grid.appendChild(b);
        });
        deck = cards;
        focusIdx = 0;
        layout();
      }

      function setOpen(c, v) {
        c.open = v;
        c.el.classList.toggle('open', v);
        c.el.setAttribute('aria-label', v || c.matched ? '奶蛙 ' + fmtAngle(c.face.angle) : '第 ' + (deck.indexOf(c) + 1) + ' 张卡牌，背面朝上');
      }

      function closeOpen() {
        open.forEach((i) => { const c = deck[i]; c.el.classList.remove('nope'); setOpen(c, false); });
        open = [];
      }

      function flip(i) {
        if (!playing || peeking) return;
        const c = deck[i];
        if (!c || c.matched || c.open) return;
        if (open.length >= 2) { cancel(pendingMiss); pendingMiss = null; closeOpen(); }
        if (!startT) startT = performance.now();
        setOpen(c, true);
        open.push(i);
        NW.sfx.tone(700 + c.face.angle * 1.2, 0.07, 'sine', 0.08);
        if (open.length < 2) return;
        moves++;
        const [a, b] = open.map((k) => deck[k]);
        if (a.face.angle === b.face.angle) {
          open = [];
          a.matched = b.matched = true;
          matched++;
          if (matched === diff.pairs) endT = performance.now();
          later(() => celebrate(a, b), 380);
        } else {
          later(() => { [a, b].forEach((c) => c.el.classList.add('nope')); NW.sfx.tone(196, 0.16, 'triangle', 0.07); }, 170);
          pendingMiss = later(() => { pendingMiss = null; [a, b].forEach((c) => c.el.classList.remove('nope')); closeOpen(); }, MISMATCH_MS);
        }
        updateHud();
      }

      function celebrate(a, b) {
        [a, b].forEach((c) => {
          c.el.classList.remove('joy'); void c.el.offsetWidth; c.el.classList.add('joy');
          const ho = document.createElement('span');
          ho.className = 'mm-hoho'; ho.textContent = c === a ? '齁齁齁' : '笑死';
          c.el.appendChild(ho);
          later(() => ho.remove(), 1150);
          c.el.classList.add('matched'); c.el.classList.remove('open');
          const r = c.el.getBoundingClientRect();
          NW.fx.burst(r.left + r.width / 2, r.top + r.height * 0.45, { count: 10, colors: ['#f3d98a', '#c9a24f', '#fff3c4', '#f8ce46'], shape: 'star', size: 9 });
          later(() => c.el.classList.remove('joy'), 1200);
        });
        if (typeof NW.laugh === 'function') {
          const r = b.el.getBoundingClientRect();
          try { NW.laugh({ x: r.left + r.width / 2, y: r.top + r.height * 0.3 }); } catch (e) { /* optional core helper */ }
          NW.sfx.play('laugh');
        } else {
          NW.sfx.play('squish');
          later(() => NW.sfx.play('pop'), 90);
        }
        if (a.face.angle > 180) {
          NW.award('memory.mirror', '镜中奶蛙', '首次配对一对镜像角度的奶蛙');
        }
        if (matched === diff.pairs) later(finish, 900);
      }

      /* ---------- peek ---------- */
      function peek() {
        if (!playing || peekUsed || peeking) return;
        if (!NW.spendCoins(PEEK_COST)) { NW.toast('奶豆不够，偷看失败。奶蛙在旁边齁齁齁'); NW.sfx.play('fail'); return; }
        peekUsed = true; peeking = true;
        cancel(pendingMiss); pendingMiss = null; closeOpen();
        if (!startT) startT = performance.now();
        NW.sfx.play('whoosh');
        deck.forEach((c) => { if (!c.matched) c.el.classList.add('open'); });
        updateHud();
        later(() => {
          deck.forEach((c) => { if (!c.matched) c.el.classList.remove('open'); });
          later(() => { peeking = false; updateHud(); }, 520);
        }, PEEK_MS);
      }

      /* ---------- keyboard ---------- */
      function focusCard(i) {
        if (!deck.length) return;
        i = Math.max(0, Math.min(deck.length - 1, i));
        if (deck[focusIdx]) deck[focusIdx].el.tabIndex = -1;
        focusIdx = i;
        deck[i].el.tabIndex = 0;
        deck[i].el.focus({ preventScroll: true });
      }
      function onKey(e) {
        if (!root.isConnected || !playing) return;
        const t = e.target;
        if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
        if (t && t !== document.body && !root.contains(t)) return;
        const inGrid = t && grid.contains(t);
        const k = e.key;
        let d = 0;
        if (k === 'ArrowLeft') d = -1; else if (k === 'ArrowRight') d = 1;
        else if (k === 'ArrowUp') d = -cols; else if (k === 'ArrowDown') d = cols;
        if (d) {
          e.preventDefault();
          const from = inGrid ? +t.dataset.i : focusIdx;
          const n = from + d;
          focusCard(n >= 0 && n < deck.length ? n : from);
        } else if (k === 'Enter' || k === ' ' || k === 'Spacebar') {
          e.preventDefault(); // suppress the native click so one keypress never flips twice
          const i = inGrid ? +t.dataset.i : focusIdx;
          focusCard(i);
          flip(i);
        }
      }
      window.addEventListener('keydown', onKey);

      grid.addEventListener('click', (e) => {
        const b = e.target.closest('.mm-card');
        if (!b) return;
        const i = +b.dataset.i;
        if (deck[focusIdx]) deck[focusIdx].el.tabIndex = -1;
        focusIdx = i; b.tabIndex = 0;
        flip(i);
      });
      bPeek.addEventListener('click', peek);
      bMenu.addEventListener('click', () => { NW.sfx.play('tap'); showIntro(); });

      /* ---------- panels ---------- */
      function showPanel(html) {
        panel.innerHTML = html;
        ov.classList.add('on');
        const go = panel.querySelector('[data-go]');
        if (go) later(() => go.focus({ preventScroll: true }), 60);
      }
      function hidePanel() { ov.classList.remove('on'); }

      function diffBest(k) { return NW.store.get(ID + '.best.' + k, 0); }

      function showIntro() {
        playing = false;
        cancel(pendingMiss); pendingMiss = null;
        updateHud();
        const S = NW.sprites;
        const diffBtns = Object.keys(DIFFS).map((k) => {
          const d = DIFFS[k];
          const label = shapeLabelFor(d);
          const b = diffBest(k);
          return `<button type="button" class="mm-diff${d === diff ? ' on' : ''}" data-d="${k}"><b>${d.name}</b><small>${label} · ${d.pairs} 对</small><small>${b ? '最佳 ' + b : d.en}</small></button>`;
        }).join('');
        showPanel(`
          <div class="mm-hero"><img src="${S.t3}" alt=""><span>≠</span><img class="mir" src="${S.t3}" alt=""></div>
          <div class="nw-kicker">No. 12 · Turnaround Memory</div>
          <h2 class="nw-title">奶蛙翻翻乐</h2>
          <p>每一对，都是同一只奶蛙、同一个角度。<br>向左转和向右转？不是同一只。别问，问就是抽象。</p>
          <div class="mm-diffs">${diffBtns}</div>
          <div class="mm-actions"><button class="nw-btn mochi" type="button" data-go>开翻，奶家人</button></div>`);
        panel.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => {
          diff = DIFFS[b.dataset.d];
          NW.store.set(ID + '.diff', diff.key);
          panel.querySelectorAll('[data-d]').forEach((x) => x.classList.toggle('on', x === b));
          NW.sfx.play('tap');
        }));
        panel.querySelector('[data-go]').addEventListener('click', start);
      }

      function start() {
        NW.sfx.play('pop');
        moves = 0; matched = 0; startT = 0; endT = 0; open = [];
        peekUsed = false; peeking = false; playing = true; finished = false;
        buildDeck();
        hidePanel();
        updateHud();
        later(() => { if (playing && deck[0]) focusCard(0); }, 50);
      }

      function finish() {
        if (finished) return;
        finished = true;
        playing = false;
        const secs = Math.round(elapsed());
        const P = diff.pairs;
        const stars = moves <= P * 1.5 ? 3 : moves <= P * 2.2 ? 2 : 1;
        const base = Math.max(0, 1000 - moves * 20 - secs * 5); // raw: 1000 - 步数*20 - 秒数*5
        const score = Math.round(base * diff.mult);              // 按难度缩放
        const beans = stars * 3 + diff.bonus;
        const rec = NW.recordScore(ID, score);
        const prevDiffBest = diffBest(diff.key);
        const newDiffBest = score > prevDiffBest;
        if (newDiffBest) NW.store.set(ID + '.best.' + diff.key, score);
        NW.store.set(ID + '.wins', NW.store.get(ID + '.wins', 0) + 1);
        NW.addCoins(beans);
        NW.sfx.play('win');
        later(() => NW.sfx.play('coin'), 500);
        NW.fx.confetti();
        if (stars === 3) NW.award('memory.3star', '三星通关', '在「奶蛙翻翻乐」中以三星完成一局');
        if (diff.key === 'hard') NW.award('memory.hard', '通关困难', '翻开「奶蛙翻翻乐」困难难度的全部 15 对');
        const verdict = stars === 3 ? '过目不忘，齁齁齁' : stars === 2 ? '记性尚可，奶蛙表示得意' : '翻到奶蛙都笑了';
        const starHtml = [0, 1, 2].map((i) => `<i class="${i < stars ? 'on' : ''}" style="animation-delay:${0.15 + i * 0.18}s">★</i>`).join('');
        showPanel(`
          <div class="nw-kicker">${diff.name} · ${diff.pairs} 对 · Complete</div>
          <div class="mm-stars">${starHtml}</div>
          <h2 class="nw-title">${verdict}</h2>
          <div class="mm-res">
            <div><span class="nw-kicker">得分</span><b>${score}</b></div>
            <div><span class="nw-kicker">最佳${rec.isNew ? '<span class="mm-new">NEW</span>' : ''}</span><b>${rec.best}</b></div>
            <div><span class="nw-kicker">奶豆</span><b>+${beans}</b></div>
          </div>
          <div class="mm-sub">用时 ${fmtTime(secs)} · ${moves} 步 · 三星线 ≤ ${Math.floor(P * 1.5)} 步${newDiffBest && prevDiffBest ? ' · 本难度新纪录' : ''}</div>
          <div class="mm-actions">
            <button class="nw-btn ghost" type="button" data-menu2>换难度</button>
            <button class="nw-btn mochi" type="button" data-go>再来一次</button>
          </div>`);
        panel.querySelector('[data-go]').addEventListener('click', start);
        panel.querySelector('[data-menu2]').addEventListener('click', () => { NW.sfx.play('tap'); showIntro(); });
        updateHud();
      }

      // Preview deck behind the intro panel so the table never looks empty.
      buildDeck();
      updateHud();
      showIntro();

      return function cleanup() {
        playing = false;
        timers.forEach((t) => clearTimeout(t));
        timers.clear();
        clearInterval(tick);
        ro.disconnect();
        window.removeEventListener('keydown', onKey);
        root.remove();
      };
    },
  });
})();
