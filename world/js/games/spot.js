/* 奶蛙宇宙 · 谁转身了 (Odd One Out) — find the one frog facing a different way. */
(function () {
  'use strict';

  const ID = 'spot';
  const START_TIME = 30;
  const BONUS = 3;
  const PENALTY = 3;
  const HINT_COST = 5;
  const STEP = 22.5;

  const CSS = `
.g-spot { position: absolute; inset: 0; overflow: hidden; color: var(--ink); font-family: var(--sans);
  display: flex; flex-direction: column; align-items: center;
  background:
    radial-gradient(60% 46% at 50% 0%, rgba(255, 236, 176, .55), transparent 70%),
    repeating-linear-gradient(90deg, rgba(28, 26, 21, .018) 0 1px, transparent 1px 7px),
    linear-gradient(180deg, #f8f3e8 0%, var(--paper) 60%, var(--paper-2) 100%);
  user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }
.g-spot::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 14%; pointer-events: none;
  background: linear-gradient(180deg, transparent, rgba(60, 40, 10, .06)); border-top: 1px solid rgba(28, 26, 21, .05); }
.g-spot .sp-play { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; width: 100%; height: 100%; padding: 12px 14px 16px; box-sizing: border-box; }

/* HUD */
.g-spot .sp-hud { width: min(100%, max(var(--board, 320px), 320px)); height: 56px; flex: none; display: flex; align-items: center; gap: 16px; }
.g-spot .sp-lv { display: flex; flex-direction: column; min-width: 56px; }
.g-spot .sp-lv b { font-family: var(--serif); font-size: 26px; line-height: 1.05; font-variant-numeric: tabular-nums; }
.g-spot .sp-lv .nw-kicker, .g-spot .sp-time .nw-kicker { font-size: 10px; letter-spacing: .24em; }
.g-spot .sp-time { position: relative; flex: 1; display: flex; flex-direction: column; gap: 7px; min-width: 0; }
.g-spot .sp-time-row { display: flex; align-items: baseline; justify-content: space-between; }
.g-spot .sp-secs { font-family: var(--serif); font-weight: 700; font-size: 18px; font-variant-numeric: tabular-nums; transition: color .3s; }
.g-spot .sp-secs small { font-size: 12px; color: var(--ink-3); margin-left: 2px; font-weight: 400; }
.g-spot .sp-track { position: relative; height: 6px; border-radius: 99px; background: rgba(28, 26, 21, .08); overflow: hidden; }
.g-spot .sp-bar { position: absolute; inset: 0; transform-origin: 0 50%; border-radius: inherit;
  background: linear-gradient(90deg, var(--amber), var(--mochi)); transition: background .4s; }
.g-spot .sp-time.low .sp-bar { background: linear-gradient(90deg, #e2566e, var(--rose)); }
.g-spot .sp-time.low .sp-secs { color: #d4475f; }
.g-spot .sp-float { position: absolute; right: 0; top: -6px; font-family: var(--serif); font-weight: 700; font-size: 15px;
  pointer-events: none; animation: spFloat .9s var(--ease) forwards; font-variant-numeric: tabular-nums; }
.g-spot .sp-float.plus { color: #3f9a56; }
.g-spot .sp-float.minus { color: #d4475f; }
@keyframes spFloat { 0% { opacity: 0; transform: translateY(6px); } 20% { opacity: 1; } 100% { opacity: 0; transform: translateY(-18px); } }
.g-spot .sp-hint { flex: none; height: 38px; padding: 0 14px; border-radius: 999px; border: 1.5px solid var(--line); background: rgba(255, 252, 245, .6);
  font: 600 13px var(--sans); color: var(--ink); display: inline-flex; align-items: center; gap: 7px; cursor: pointer;
  transition: border-color .3s, transform .35s var(--spring), opacity .3s; }
.g-spot .sp-hint:hover:not(:disabled) { border-color: var(--ink); transform: translateY(-1px); }
.g-spot .sp-hint:active:not(:disabled) { transform: scale(.95); }
.g-spot .sp-hint:disabled { opacity: .38; cursor: default; }
.g-spot .sp-hint i { font-style: normal; font-size: 11px; color: var(--ink-3); font-variant-numeric: tabular-nums; display: inline-flex; align-items: center; gap: 4px; }
.g-spot .sp-hint i::before { content: ""; width: 8px; height: 10px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #ffe9a6, var(--amber)); }

/* gallery frame */
.g-spot .sp-stagewrap { flex: 1; min-height: 0; width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; padding-top: 10px; }
.g-spot .sp-frame { position: relative; width: var(--board); height: var(--board); flex: none; box-sizing: border-box; padding: var(--fw);
  background: linear-gradient(145deg, #2c261d 0%, #17140f 55%, #262017 100%); border-radius: 3px;
  box-shadow: 0 42px 60px -34px rgba(40, 26, 8, .55), 0 14px 26px -16px rgba(40, 26, 8, .4), inset 0 1px 0 rgba(255, 255, 255, .08); }
.g-spot .sp-frame::before { content: ""; position: absolute; left: 50%; top: calc(var(--board) * -0.09); width: 70%; height: 30%; transform: translateX(-50%);
  background: radial-gradient(closest-side, rgba(255, 233, 166, .5), transparent); pointer-events: none; z-index: -1; filter: blur(6px); }
.g-spot .sp-mat { position: relative; width: 100%; height: 100%; box-sizing: border-box; padding: var(--mat); background: #fbf8f0;
  box-shadow: inset 0 0 0 1px rgba(201, 164, 90, .55), inset 0 3px 10px -4px rgba(0, 0, 0, .25); }
.g-spot .sp-art { position: relative; width: 100%; height: 100%;
  background: radial-gradient(90% 80% at 50% 35%, #fffaea 0%, #f7eed8 70%, #efe2c4 100%);
  box-shadow: 0 0 0 1px rgba(28, 26, 21, .1), -1px -1px 0 2px rgba(255, 255, 255, .9), 1px 1px 0 2px rgba(28, 26, 21, .05); }
.g-spot .sp-grid { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(var(--n), 1fr); grid-template-rows: repeat(var(--n), 1fr);
  touch-action: manipulation; transition: opacity .32s var(--ease), transform .32s var(--ease); }
.g-spot .sp-grid.out { opacity: 0; transform: scale(.97); }
.g-spot .sp-cell { position: relative; isolation: isolate; display: flex; align-items: flex-end; justify-content: center; cursor: pointer;
  padding-bottom: calc(var(--cell) * .07); box-sizing: border-box; border-radius: 14%;
  animation: spPop .48s var(--spring) both; animation-delay: var(--d, 0ms); transition: background .3s var(--ease); }
@keyframes spPop { from { opacity: 0; transform: translateY(8%) scale(.82); } to { opacity: 1; transform: none; } }
.g-spot .sp-cell .nw-frog { --size: calc(var(--cell) * .84); transition: transform .35s var(--spring), opacity .4s var(--ease); }
.g-spot .sp-cell .nw-frog-body:not(.poked):not(.laughing) { animation: nwBob var(--bdur, 4.2s) ease-in-out var(--bd, 0s) infinite; }
@media (hover: hover) { .g-spot .sp-grid.live .sp-cell:hover .nw-frog { transform: translateY(-3%); } }
.g-spot .sp-cell.kf::after { content: ""; position: absolute; inset: 5%; border-radius: 16%; border: 1.5px dashed rgba(28, 26, 21, .45); pointer-events: none; }
.g-spot .sp-cell.wrong { background: radial-gradient(closest-side, rgba(244, 109, 133, .24), transparent); }
.g-spot .sp-cell.wrong .nw-frog { animation: spShake .46s ease; }
@keyframes spShake { 0%, 100% { transform: translateX(0); } 18% { transform: translateX(-9%) rotate(-4deg); } 36% { transform: translateX(8%) rotate(3deg); }
  54% { transform: translateX(-6%) rotate(-2deg); } 72% { transform: translateX(4%); } }
.g-spot .sp-cell.dim { pointer-events: none; }
.g-spot .sp-cell.dim .nw-frog { opacity: .14; transform: scale(.94); }
.g-spot .sp-cell.win::before, .g-spot .sp-cell.answer::before { content: ""; position: absolute; inset: 2%; border-radius: 50%; z-index: -2;
  background: radial-gradient(closest-side, rgba(248, 206, 70, .75), rgba(248, 206, 70, .2) 60%, transparent); animation: spGlow .5s var(--spring) both; }
.g-spot .sp-cell.answer::after { content: ""; position: absolute; inset: 4%; border-radius: 50%; border: 2px solid rgba(236, 158, 56, .85); animation: spRing 1.1s var(--ease) infinite; pointer-events: none; }
@keyframes spGlow { from { opacity: 0; transform: scale(.4); } to { opacity: 1; transform: none; } }
@keyframes spRing { from { opacity: 1; transform: scale(.7); } to { opacity: 0; transform: scale(1.15); } }
.g-spot .sp-grid.solved .sp-cell:not(.win) .nw-frog, .g-spot .sp-grid.reveal .sp-cell:not(.answer) .nw-frog { opacity: .32; }
.g-spot .sp-grid.solved .sp-cell.win .nw-frog { transform: translateY(-6%); }

/* museum label */
.g-spot .sp-label { flex: none; width: min(var(--board), 420px); box-sizing: border-box; display: flex; align-items: center; gap: 14px; padding: 10px 16px;
  background: #fffdf8; border-radius: 3px; box-shadow: 0 10px 20px -14px rgba(40, 26, 8, .45), 0 0 0 1px rgba(28, 26, 21, .06); }
.g-spot .sp-label b { font-family: var(--serif); font-size: 16px; font-weight: 700; white-space: nowrap; font-variant-numeric: tabular-nums; }
.g-spot .sp-label span { flex: 1; min-width: 0; border-left: 1px solid var(--line); padding-left: 14px; font-size: 11.5px; line-height: 1.5; color: var(--ink-2); }
.g-spot .sp-label span em { display: block; font-family: var(--serif); font-style: italic; color: var(--ink-3); }
.g-spot.compact .sp-label { display: none; }

/* panels */
.g-spot .nw-overlay { background: rgba(245, 239, 227, .38); opacity: 0; pointer-events: none; transition: opacity .4s var(--ease); }
.g-spot .nw-overlay.on { opacity: 1; pointer-events: auto; }
.g-spot .nw-overlay .nw-panel { transform: translateY(16px) scale(.97); transition: transform .55s var(--spring); max-height: 100%; overflow: auto; box-sizing: border-box; }
.g-spot .nw-overlay.on .nw-panel { transform: none; }
.g-spot .sp-panel h2 { font-size: clamp(30px, 7vw, 40px); margin: 8px 0 6px; }
.g-spot .sp-panel p { color: var(--ink-2); font-size: 14px; line-height: 1.75; margin: 0 0 18px; }
.g-spot .sp-preview { display: flex; justify-content: center; align-items: flex-end; gap: 2px; margin: 10px 0 8px; height: 96px; }
.g-spot .sp-preview .nw-frog { --size: 84px; }
.g-spot .sp-preview .nw-frog-body { animation: nwBob 4s ease-in-out infinite; }
.g-spot .sp-preview .nw-frog:nth-child(2) .nw-frog-body { animation-delay: -1s; }
.g-spot .sp-preview .nw-frog:nth-child(3) .nw-frog-body { animation-delay: -2s; }
.g-spot .sp-preview .nw-frog:nth-child(4) .nw-frog-body { animation-delay: -3s; }
.g-spot .sp-best { font-size: 12px; color: var(--ink-3); margin: -6px 0 18px; letter-spacing: .06em; font-variant-numeric: tabular-nums; }
.g-spot .sp-stats { display: grid; grid-template-columns: repeat(3, 1fr); margin: 4px 0 20px; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
.g-spot .sp-stats div { padding: 14px 4px; display: flex; flex-direction: column; gap: 4px; }
.g-spot .sp-stats div + div { border-left: 1px solid var(--line); }
.g-spot .sp-stats b { font-family: var(--serif); font-size: 26px; font-variant-numeric: tabular-nums; }
.g-spot .sp-stats .nw-kicker { font-size: 10px; letter-spacing: .2em; }
.g-spot .sp-new { display: inline-block; margin-left: 8px; padding: 2px 8px; border-radius: 99px; background: var(--mochi); font: 700 10px var(--sans); letter-spacing: .12em; vertical-align: middle; }
.g-spot .sp-actions { display: flex; justify-content: center; gap: 10px; }
@media (max-width: 420px) { .g-spot .sp-hud { gap: 10px; } .g-spot .sp-hint { padding: 0 11px; } .g-spot .nw-panel { padding: 26px 22px; } }
`;

  function injectStyle() {
    if (document.getElementById('style-' + ID)) return;
    const s = document.createElement('style');
    s.id = 'style-' + ID;
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ---------------- level design ---------------- */
  function gridFor(level) {
    if (level <= 2) return 2;
    if (level <= 5) return 3;
    if (level <= 9) return 4;
    if (level <= 14) return 5;
    return 6;
  }

  function sameLook(a, b) {
    const fa = NW.frameFor(a), fb = NW.frameFor(b);
    if (fa.key !== fb.key) return false;
    if (fa.key === 'front' || fa.key === 'back') return true; // mirror of a symmetric view
    return fa.flip === fb.flip;
  }

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  /** Base angle + odd angle for a level. Early: big turns; later: one frame apart or mirrored. */
  function anglesFor(level) {
    let steps, mirrorChance;
    if (level <= 2) { steps = [4, 5, 6, 8]; mirrorChance = 0; }
    else if (level <= 5) { steps = [2, 3]; mirrorChance = 0; }
    else if (level <= 9) { steps = [1, 2]; mirrorChance = 0.2; }
    else if (level <= 14) { steps = [1]; mirrorChance = 0.35; }
    else { steps = [1]; mirrorChance = 0.5; }
    for (let tries = 0; tries < 50; tries++) {
      if (Math.random() < mirrorChance) {
        const i = pick([1, 2, 3, 5, 6, 7]);
        const base = i * STEP;
        const odd = 360 - base;
        return Math.random() < 0.5 ? { base, odd } : { base: odd, odd: base };
      }
      const base = Math.floor(Math.random() * 16) * STEP;
      const odd = (base + pick(steps) * STEP * (Math.random() < 0.5 ? -1 : 1) + 360) % 360;
      if (!sameLook(base, odd)) return { base, odd };
    }
    return { base: 0, odd: 90 };
  }

  const VERDICTS = [
    '齁齁齁，一只都没蒙对',
    '奶家人的入门眼力',
    '有点东西了',
    '笑死，你是专业的',
    '奶蛙博物馆馆长本人'
  ];
  function verdict(score) {
    if (score <= 0) return VERDICTS[0];
    if (score < 5) return VERDICTS[1];
    if (score < 10) return VERDICTS[2];
    if (score < 20) return VERDICTS[3];
    return VERDICTS[4];
  }

  /* 奶蛙博物馆 · 世界名画奶蛙化系列 */
  const PAINTINGS = [
    '戴珍珠耳环的奶蛙', '奶蛙的晚餐', '蒙娜奶蛙', '呐喊的奶蛙', '星夜奶蛙',
    '奶蛙自画像', '睡莲奶蛙', '记忆的奶蛙', '奶蛙与向日葵', '最后的奶蛙'
  ];

  const pad2 = (n) => (n < 10 ? '0' : '') + n;

  function mount(el) {
    injectStyle();

    const root = document.createElement('div');
    root.className = 'g-spot';
    root.innerHTML = `
      <div class="sp-play">
        <div class="sp-hud">
          <div class="sp-lv"><span class="nw-kicker">Level</span><b data-lv>01</b></div>
          <div class="sp-time">
            <div class="sp-time-row"><span class="nw-kicker">剩余时间</span><span class="sp-secs" data-secs>30.0<small>s</small></span></div>
            <div class="sp-track"><div class="sp-bar" data-bar></div></div>
          </div>
          <button class="sp-hint" type="button" data-hint aria-label="提示：花费 ${HINT_COST} 奶豆，让一半的假奶蛙隐身">提示<i>${HINT_COST}</i></button>
        </div>
        <div class="sp-stagewrap">
          <div class="sp-frame"><div class="sp-mat"><div class="sp-art"><div class="sp-grid" data-grid></div></div></div></div>
          <div class="sp-label"><b data-no>No. 01 · 第 1 关</b><span data-cap>奶蛙立牌漂流企划 · 2 × 2 · 2026<em>有一只，偷偷转了身</em></span></div>
        </div>
      </div>
      <div class="nw-overlay" data-ov><div class="nw-panel sp-panel" data-panel></div></div>`;
    el.appendChild(root);

    const $ = (s) => root.querySelector(s);
    const grid = $('[data-grid]'), ov = $('[data-ov]'), panel = $('[data-panel]');
    const lvEl = $('[data-lv]'), secsEl = $('[data-secs]'), barEl = $('[data-bar]'), timeBox = $('.sp-time');
    const hintBtn = $('[data-hint]'), noEl = $('[data-no]'), capEl = $('[data-cap]');

    const timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };

    const st = { phase: 'intro', time: START_TIME, level: 1, score: 0, n: 2, odd: 0, hintUsed: false, levelStart: 0, lastTick: 0, kc: -1 };
    let raf = 0, lastTs = 0;

    /* ---------- layout ---------- */
    function layout() {
      const W = el.clientWidth, H = el.clientHeight;
      if (!W || !H) return;
      const compact = H < 520;
      root.classList.toggle('compact', compact);
      const chrome = 12 + 56 + 10 + 16 + (compact ? 0 : 16 + 58);
      const board = Math.max(180, Math.floor(Math.min(W - 28, H - chrome, 720)));
      const fw = Math.max(8, Math.round(board * 0.026));
      const mat = Math.max(12, Math.round(board * 0.055));
      const inner = board - 2 * fw - 2 * mat;
      root.style.setProperty('--board', board + 'px');
      root.style.setProperty('--fw', fw + 'px');
      root.style.setProperty('--mat', mat + 'px');
      root.style.setProperty('--cell', (inner / st.n).toFixed(2) + 'px');
    }
    const ro = new ResizeObserver(layout);
    ro.observe(el);

    /* ---------- HUD ---------- */
    function renderTime() {
      const t = Math.max(0, st.time);
      secsEl.innerHTML = t.toFixed(1) + '<small>s</small>';
      barEl.style.transform = 'scaleX(' + Math.min(1, t / START_TIME).toFixed(4) + ')';
      timeBox.classList.toggle('low', t <= 5 && st.phase !== 'intro');
    }
    function renderHint() {
      hintBtn.disabled = st.hintUsed || st.phase !== 'play';
    }
    function floatText(text, cls) {
      const f = document.createElement('span');
      f.className = 'sp-float ' + cls;
      f.textContent = text;
      f.addEventListener('animationend', () => f.remove());
      timeBox.appendChild(f);
    }

    /* ---------- level ---------- */
    function buildLevel() {
      const n = gridFor(st.level);
      st.n = n;
      const { base, odd } = anglesFor(st.level);
      st.odd = Math.floor(Math.random() * n * n);
      grid.style.setProperty('--n', n);
      grid.textContent = '';
      grid.classList.remove('solved', 'reveal', 'out');
      for (let i = 0; i < n * n; i++) {
        const cell = document.createElement('div');
        cell.className = 'sp-cell';
        cell.dataset.i = i;
        const r = Math.floor(i / n), c = i % n;
        cell.style.setProperty('--d', Math.round((r + c) * (220 / (2 * n - 1))) + 'ms');
        const frog = NW.makeFrog({ angle: i === st.odd ? odd : base });
        const body = frog.firstChild;
        body.style.setProperty('--bd', (-Math.random() * 4).toFixed(2) + 's');
        body.style.setProperty('--bdur', (3.6 + Math.random() * 1.2).toFixed(2) + 's');
        cell.appendChild(frog);
        grid.appendChild(cell);
      }
      st.kc = -1;
      layout();
      lvEl.textContent = pad2(st.level);
      noEl.textContent = 'No. ' + pad2(st.level) + ' · 第 ' + st.level + ' 关';
      const title = PAINTINGS[(st.level - 1) % PAINTINGS.length];
      const note = st.level <= 2 ? '有一只，偷偷转了身' : st.level <= 9 ? '有一只在偷偷看别处' : '左右翻面也算，别被它骗了';
      capEl.innerHTML = '《' + title + '》 · ' + n + ' × ' + n + '<em>' + note + '</em>';
      st.levelStart = performance.now();
      st.phase = 'play';
      grid.classList.add('live');
      renderHint();
    }

    function cellAt(i) { return grid.children[i]; }

    function choose(i) {
      if (st.phase !== 'play') return;
      const cell = cellAt(i);
      if (!cell || cell.classList.contains('dim')) return;
      if (i === st.odd) correct(cell);
      else wrong(cell);
    }

    function correct(cell) {
      const found = performance.now() - st.levelStart;
      st.phase = 'trans';
      st.score += 1;
      st.time += BONUS;
      floatText('+' + BONUS + 's', 'plus');
      grid.classList.remove('live');
      grid.classList.add('solved');
      cell.classList.add('win');
      const frog = cell.firstChild;
      if (typeof NW.laugh === 'function') NW.laugh(frog);
      else { frog.poke(); NW.sfx.play('squish'); }
      const r = frog.getBoundingClientRect();
      NW.fx.burst(r.left + r.width / 2, r.top + r.height * 0.45, { count: 22, shape: 'star', colors: ['#f8ce46', '#ec9e38', '#fff6d8', '#65c47b'], speed: 5 });
      NW.sfx.tone(520 + Math.min(st.score, 30) * 18, 0.12, 'sine', 0.06);
      renderHint();

      if (st.score === 10) NW.award('spot.10', '十连不眨眼', '「谁转身了」一局连过 10 关，齁齁齁');
      if (st.score === 20) NW.award('spot.20', '奶蛙博物馆馆长', '「谁转身了」一局连过 20 关');
      if (found < 1000 && st.n >= 3) NW.award('spot.fast', '一眼抓包', '3×3 以上的画框里，1 秒内揪出转身的奶蛙');

      later(() => {
        grid.classList.add('out');
        later(() => { st.level += 1; buildLevel(); }, 300);
      }, 720);
    }

    function wrong(cell) {
      st.time -= PENALTY;
      floatText('−' + PENALTY + 's', 'minus');
      NW.sfx.play('fail');
      cell.classList.remove('wrong');
      void cell.offsetWidth;
      cell.classList.add('wrong');
      const frog = cell.firstChild;
      if (typeof NW.floatText === 'function') {
        const r = frog.getBoundingClientRect();
        NW.floatText(r.left + r.width / 2, r.top + r.height * 0.2, pick(['无语', '不是我', '看啥呢', '齁…']));
      }
      const onEnd = (e) => { if (e.target === frog) { cell.classList.remove('wrong'); frog.removeEventListener('animationend', onEnd); } };
      frog.addEventListener('animationend', onEnd);
    }

    function useHint() {
      if (st.phase !== 'play' || st.hintUsed) return;
      if (!NW.spendCoins(HINT_COST)) {
        NW.toast('奶豆不够啦，提示要 ' + HINT_COST + ' 颗');
        NW.sfx.play('fail');
        return;
      }
      st.hintUsed = true;
      const wrongs = [];
      for (let i = 0; i < st.n * st.n; i++) if (i !== st.odd) wrongs.push(i);
      for (let i = wrongs.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = wrongs[i]; wrongs[i] = wrongs[j]; wrongs[j] = t; }
      wrongs.slice(0, Math.floor(wrongs.length / 2)).forEach((i) => cellAt(i).classList.add('dim'));
      if (st.kc >= 0 && cellAt(st.kc).classList.contains('dim')) setKc(-1);
      NW.sfx.play('whoosh');
      renderHint();
    }

    /* ---------- game flow ---------- */
    function loop(ts) {
      const dt = lastTs ? Math.min(0.1, (ts - lastTs) / 1000) : 0;
      lastTs = ts;
      if (st.phase === 'play') {
        st.time -= dt;
        const whole = Math.ceil(st.time);
        if (st.time <= 5 && st.time > 0 && whole !== st.lastTick) { st.lastTick = whole; NW.sfx.tone(880, 0.05, 'sine', 0.05); }
        if (st.time <= 0) gameOver();
      }
      renderTime();
      raf = st.phase === 'play' || st.phase === 'trans' ? requestAnimationFrame(loop) : 0;
    }

    function start() {
      NW.sfx.play('whoosh');
      hideOverlay();
      st.time = START_TIME; st.level = 1; st.score = 0; st.hintUsed = false; st.lastTick = 0;
      buildLevel();
      renderTime();
      lastTs = 0;
      if (!raf) raf = requestAnimationFrame(loop);
    }

    function gameOver() {
      if (st.phase === 'over') return;
      st.phase = 'over';
      st.time = 0;
      renderTime();
      renderHint();
      setKc(-1);
      grid.classList.remove('live');
      grid.classList.add('reveal');
      const ans = cellAt(st.odd);
      if (ans) { ans.classList.remove('dim'); ans.classList.add('answer'); }
      NW.sfx.play('fail');
      const rec = NW.recordScore(ID, st.score);
      if (st.score > 0) NW.addCoins(st.score);
      later(() => showResult(rec), 1500);
    }

    /* ---------- panels ---------- */
    function showOverlay() { ov.classList.add('on'); const b = panel.querySelector('[data-go]'); if (b) b.focus({ preventScroll: true }); }
    function hideOverlay() { ov.classList.remove('on'); }

    function showIntro() {
      st.phase = 'intro';
      panel.innerHTML = `
        <div class="nw-kicker">Hall 04 · Odd One Out</div>
        <h2 class="nw-title">谁转身了</h2>
        <div class="sp-preview" data-prev></div>
        <p>奶蛙博物馆整墙立牌，只有一只偷偷转了身。<br>戳中它 +${BONUS} 秒，点错 −${PENALTY} 秒，时间归零就闭馆。</p>
        <div class="sp-best">个人纪录 · ${NW.best(ID)} 关${NW.best(ID) >= 10 ? ' · 奶家人认证' : ''}</div>
        <div class="sp-actions"><button class="nw-btn mochi" type="button" data-go>进去找茬</button></div>`;
      const prev = panel.querySelector('[data-prev]');
      [0, 0, 67.5, 0].forEach((a) => {
        const f = NW.makeFrog({ angle: a, shadow: true });
        f.addEventListener('pointerdown', () => { if (typeof NW.laugh === 'function') NW.laugh(f); else f.poke(); });
        prev.appendChild(f);
      });
      renderHint();
      showOverlay();
    }

    function showResult(rec) {
      const score = st.score;
      if (rec.isNew && score > 0) { NW.fx.confetti(); NW.sfx.play('win'); }
      const name = NW.profile && NW.profile.name ? NW.profile.name + '，' : '';
      panel.innerHTML = `
        <div class="nw-kicker">Closing Time · 闭馆了</div>
        <h2 class="nw-title" data-v></h2>
        <p data-sub></p>
        <div class="sp-stats">
          <div><span class="nw-kicker">本局</span><b>${score}</b></div>
          <div><span class="nw-kicker">纪录</span><b>${rec.best}</b></div>
          <div><span class="nw-kicker">奶豆</span><b>+${score}</b></div>
        </div>
        <div class="sp-actions"><button class="nw-btn mochi" type="button" data-go>再战一局</button></div>`;
      const v = panel.querySelector('[data-v]');
      v.textContent = verdict(score);
      if (rec.isNew && score > 0) { const t = document.createElement('span'); t.className = 'sp-new'; t.textContent = 'NEW'; v.appendChild(t); }
      panel.querySelector('[data-sub]').textContent = name + (score > 0
        ? '你抓出了 ' + score + ' 只偷偷转身的奶蛙，剩下的在那儿齁齁齁。'
        : '一只都没抓住，奶蛙们在你背后齁齁齁。');
      panel.querySelector('[data-go]').addEventListener('click', start);
      showOverlay();
    }

    /* ---------- input ---------- */
    function onPointer(e) {
      if (e.button != null && e.button > 0) return;
      const cell = e.target.closest('.sp-cell');
      if (!cell || !grid.contains(cell)) return;
      e.preventDefault();
      setKc(-1);
      choose(+cell.dataset.i);
    }
    grid.addEventListener('pointerdown', onPointer);
    hintBtn.addEventListener('click', useHint);

    function setKc(i) {
      if (st.kc >= 0 && cellAt(st.kc)) cellAt(st.kc).classList.remove('kf');
      st.kc = i;
      if (i >= 0 && cellAt(i)) cellAt(i).classList.add('kf');
    }

    function onKey(e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (st.phase === 'intro' || st.phase === 'over') {
        if ((e.key === 'Enter' || e.key === ' ') && ov.classList.contains('on')) {
          if (document.activeElement && panel.contains(document.activeElement)) return; // button handles it
          e.preventDefault(); start();
        }
        return;
      }
      if (st.phase !== 'play') return;
      const n = st.n;
      const moves = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
      if (moves[e.key]) {
        e.preventDefault();
        if (st.kc < 0) { setKc(0); return; }
        const r = Math.floor(st.kc / n), c = st.kc % n;
        const nr = (r + moves[e.key][0] + n) % n, nc = (c + moves[e.key][1] + n) % n;
        setKc(nr * n + nc);
      } else if ((e.key === 'Enter' || e.key === ' ') && st.kc >= 0) {
        e.preventDefault();
        choose(st.kc);
      } else if (e.key === 'h' || e.key === 'H') {
        useHint();
      }
    }
    window.addEventListener('keydown', onKey);

    layout();
    renderTime();
    showIntro();

    return function cleanup() {
      st.phase = 'dead';
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      timers.forEach(clearTimeout);
      timers.clear();
      window.removeEventListener('keydown', onKey);
      ro.disconnect();
      root.remove();
    };
  }

  NW.register({
    id: ID, order: 4, name: '谁转身了', en: 'Odd One Out',
    desc: '满墙奶蛙立牌，揪出转身那只', angle: 67.5, accent: '#65c47b',
    mount,
  });
})();
