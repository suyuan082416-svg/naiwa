/* 奶蛙许愿树 · MochiTree — night tree hung with 奶蛙 ornaments and wish notes. Module id: tree */
(function () {
  'use strict';
  const NW = window.NW;
  if (!NW) return;

  const ID = 'tree';
  const NOTES_KEY = 'tree.notes';
  const PREFS_KEY = 'tree.prefs';
  const MAX_NOTES = 30;
  const MAX_MSG = 80;

  /* Scene palettes — tree, lights, background only. Never applied to the frog. */
  const PALETTES = [
    { id: 'emerald', name: '皇家祖母绿', en: 'Imperial Emerald', sky: ['#0d211b', '#14161f', '#08090e'], glow: '255,196,110', tiers: ['#2a9a6f', '#0a4433'], rim: '#e3bd68', lights: ['#ffe9b0', '#ffd36b', '#fff6dc'], dais: ['#d6ad5c', '#5e4419'], sw: '#127454' },
    { id: 'rouge', name: '绯红鎏金', en: 'Cartier Rouge', sky: ['#2b0c15', '#17111a', '#0b0709'], glow: '255,178,120', tiers: ['#c22c47', '#560d1c'], rim: '#ecc874', lights: ['#ffdf9a', '#ffeec8', '#ffc06b'], dais: ['#e0b863', '#5f3f13'], sw: '#a01d35' },
    { id: 'sakura', name: '冰晶粉钻', en: 'Sakura Rosé', sky: ['#2c1a27', '#18141d', '#0c0a10'], glow: '255,190,208', tiers: ['#f6cdd7', '#a9637d'], rim: '#f3d9b0', lights: ['#fff2f5', '#ffd0dc', '#fff8e8'], dais: ['#f0d3b4', '#6f4d47'], sw: '#eab0c0' },
    { id: 'celadon', name: '冰川青金', en: 'Nordic Celadon', sky: ['#0f2126', '#121821', '#080b10'], glow: '190,235,225', tiers: ['#a6d4c8', '#356a66'], rim: '#e0cc93', lights: ['#effbf6', '#c8ece2', '#fff4d6'], dais: ['#d8c48e', '#43504a'], sw: '#86bdb1' },
    { id: 'kinpaku', name: '京都金箔', en: 'Kyoto Kinpaku', sky: ['#1e1810', '#15130f', '#0a0907'], glow: '255,205,120', tiers: ['#e8bd5c', '#6e4914'], rim: '#ffe08f', lights: ['#fff3c4', '#ffd36b', '#ffe7a0'], dais: ['#f2cf78', '#5f430f'], sw: '#d8a940' },
  ];
  const WEATHERS = [
    { id: 'none', name: '晴夜' },
    { id: 'snow', name: '雪' },
    { id: 'amber', name: '琥珀' },
    { id: 'firefly', name: '萤火' },
  ];
  const PAPERS = [
    { id: 'custard', name: '卡仕达', bg: '#fbefc8', ink: '#3a2f1c', line: 'rgba(120,90,30,.16)' },
    { id: 'blush', name: '腮红', bg: '#f8dcd8', ink: '#4a2428', line: 'rgba(150,60,70,.14)' },
    { id: 'mint', name: '薄荷', bg: '#dbefe1', ink: '#1f3a2a', line: 'rgba(40,110,70,.14)' },
    { id: 'night', name: '夜蓝', bg: '#232838', ink: '#f3ead6', line: 'rgba(255,240,210,.12)' },
  ];
  const paperOf = (id) => PAPERS.find((p) => p.id === id) || PAPERS[0];

  /* ---------------------------------- CSS ---------------------------------- */
  const CSS = `
.g-tree{position:absolute;inset:0;overflow:hidden;background:#14161f;color:#f5efe3;font-family:var(--sans);user-select:none;-webkit-user-select:none}
.g-tree *{box-sizing:border-box}
.g-tree button{font:inherit;color:inherit;cursor:pointer}
.g-tree .tr-cv{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.g-tree .tr-head{position:absolute;left:clamp(16px,3vw,40px);top:clamp(14px,2.6vw,32px);z-index:3;pointer-events:none;max-width:44%}
.g-tree .tr-head .nw-kicker{color:rgba(245,239,227,.55)}
.g-tree .tr-title{font-family:var(--serif);font-weight:700;font-size:clamp(24px,3.2vw,44px);line-height:1.08;letter-spacing:-.02em;margin-top:8px}
.g-tree .tr-title i{font-style:italic;font-weight:600;color:#f8ce46}
.g-tree .tr-sub{margin-top:8px;font-size:13px;line-height:1.6;color:rgba(245,239,227,.62);max-width:300px}
.g-tree .tr-tools{position:absolute;right:clamp(12px,2.4vw,32px);top:clamp(14px,2.6vw,32px);z-index:4;display:flex;flex-direction:column;align-items:flex-end;gap:10px}
.g-tree .tr-group{display:flex;align-items:center;gap:4px;padding:4px;border-radius:999px;background:rgba(20,22,31,.46);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
.g-tree .tr-lbl{font-size:10px;letter-spacing:.24em;color:rgba(245,239,227,.45);padding:0 8px 0 10px;font-weight:600;white-space:nowrap}
.g-tree .tr-sw{width:26px;height:26px;border-radius:50%;border:0;background:var(--c);box-shadow:inset 0 0 0 1px rgba(255,255,255,.25);transition:transform .35s var(--spring),box-shadow .3s}
.g-tree .tr-sw:hover{transform:scale(1.12)}
.g-tree .tr-sw.on{box-shadow:inset 0 0 0 1px rgba(255,255,255,.4),0 0 0 2px #14161f,0 0 0 3.5px #f3d28a}
.g-tree .tr-chip{height:30px;padding:0 13px;border-radius:999px;border:0;background:transparent;font-size:12.5px;font-weight:600;color:rgba(245,239,227,.7);white-space:nowrap;transition:background .3s,color .3s}
.g-tree .tr-chip:hover{color:#fff}
.g-tree .tr-chip.on{background:rgba(245,239,227,.92);color:#1c1a15}
.g-tree .tr-ic{display:inline-flex;align-items:center;gap:7px}
.g-tree .tr-ic svg{width:14px;height:14px;flex:none}
.g-tree .tr-chip.on .tr-eq i{animation:trEq .9s var(--ease) infinite alternate}
.g-tree .tr-eq{display:inline-flex;gap:2px;align-items:flex-end;height:11px}
.g-tree .tr-eq i{display:block;width:2px;height:4px;background:currentColor;border-radius:1px}
.g-tree .tr-eq i:nth-child(2){animation-delay:.25s!important;height:8px}
.g-tree .tr-eq i:nth-child(3){animation-delay:.5s!important;height:6px}
@keyframes trEq{from{height:3px}to{height:11px}}
.g-tree .tr-palname{font-family:var(--serif);font-style:italic;font-size:12px;color:rgba(245,239,227,.55);padding-right:6px;text-align:right}
.g-tree .tr-foot{position:absolute;left:0;right:0;bottom:clamp(14px,2.4vw,28px);z-index:4;display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;pointer-events:none;padding:0 14px}
.g-tree .tr-foot>*{pointer-events:auto}
.g-tree .tr-count{font-family:var(--serif);font-variant-numeric:tabular-nums;font-size:13px;color:rgba(245,239,227,.6)}
.g-tree .tr-count b{color:#f5efe3;font-size:16px}
.g-tree .tr-hint{position:absolute;left:50%;bottom:clamp(64px,9vh,92px);transform:translateX(-50%);z-index:3;font-size:12px;letter-spacing:.12em;color:rgba(245,239,227,.5);white-space:nowrap;pointer-events:none;transition:opacity 1.2s var(--ease)}
.g-tree .tr-hint.off{opacity:0}
.g-tree .tr-flash{position:absolute;inset:0;z-index:20;background:#fff;opacity:0;pointer-events:none}
.g-tree .tr-flash.go{animation:trFlash .7s var(--ease)}
@keyframes trFlash{0%{opacity:.85}100%{opacity:0}}
.g-tree .tr-ov{z-index:30;background:rgba(8,9,14,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);animation:trFade .35s var(--ease)}
@keyframes trFade{from{opacity:0}}
.g-tree .tr-paper{--pb:#fbefc8;--pi:#3a2f1c;--pl:rgba(120,90,30,.16);position:relative;width:min(420px,100%);max-height:100%;overflow:auto;border-radius:6px 6px 22px 22px;padding:26px 26px 22px;color:var(--pi);
  background:repeating-linear-gradient(180deg,transparent 0 31px,var(--pl) 31px 32px),radial-gradient(120% 80% at 20% 0%,rgba(255,255,255,.35),transparent 60%),var(--pb);
  box-shadow:0 40px 80px -30px rgba(0,0,0,.7),0 0 0 1px rgba(255,255,255,.08);animation:trRise .5s var(--spring);transition:background-color .4s}
.g-tree .tr-paper::before{content:"";position:absolute;left:50%;top:10px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:rgba(0,0,0,.18);box-shadow:inset 0 1px 2px rgba(0,0,0,.3)}
@keyframes trRise{from{opacity:0;transform:translateY(24px) rotate(-1.5deg) scale(.96)}}
.g-tree .tr-ptop{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}
.g-tree .tr-ptop .nw-kicker{color:inherit;opacity:.55}
.g-tree .tr-x{width:32px;height:32px;border-radius:50%;border:0;background:rgba(0,0,0,.07);font-size:18px;line-height:1}
.g-tree .tr-papers{display:flex;gap:8px;margin-bottom:16px}
.g-tree .tr-pp{flex:1;height:34px;border-radius:10px;border:0;background:var(--c);font-size:11.5px;font-weight:600;color:var(--k);box-shadow:inset 0 0 0 1px rgba(0,0,0,.1);transition:transform .3s var(--spring),box-shadow .3s}
.g-tree .tr-pp.on{box-shadow:inset 0 0 0 1px rgba(0,0,0,.1),0 0 0 2px var(--pb),0 0 0 3.5px currentColor;transform:translateY(-2px)}
.g-tree .tr-field{display:flex;align-items:baseline;gap:10px;font-family:var(--serif);font-style:italic;font-size:14px;opacity:.95;margin:4px 0}
.g-tree .tr-field span{opacity:.55;min-width:40px}
.g-tree .tr-field input{flex:1;min-width:0;border:0;border-bottom:1px dashed currentColor;background:transparent;color:inherit;font:600 16px var(--serif);font-style:normal;padding:6px 2px;outline:none}
.g-tree .tr-paper textarea{display:block;width:100%;height:128px;margin:10px 0 0;border:0;resize:none;background:transparent;color:inherit;font:600 18px/32px var(--serif);outline:none;padding:0 2px}
.g-tree .tr-paper ::placeholder{color:currentColor;opacity:.35}
.g-tree .tr-cnt{text-align:right;font-size:11px;font-variant-numeric:tabular-nums;opacity:.5;margin-bottom:6px}
.g-tree .tr-acts{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:18px}
.g-tree .tr-paper .nw-btn.ghost{color:inherit;border-color:currentColor;opacity:.75}
.g-tree .tr-seal{display:inline-flex;align-items:center;gap:12px;border:0;background:transparent;padding:0;font:700 14px var(--serif);color:inherit}
.g-tree .tr-wax{width:54px;height:54px;border-radius:47% 53% 50% 50%;display:grid;place-items:center;color:#f7d9a6;font-size:20px;
  background:radial-gradient(circle at 34% 30%,#d8475c,#9c1f33 55%,#6d1222);box-shadow:inset 0 -3px 6px rgba(0,0,0,.35),inset 0 2px 3px rgba(255,255,255,.25),0 8px 16px -6px rgba(110,18,34,.8);transition:transform .45s var(--spring)}
.g-tree .tr-seal:hover .tr-wax{transform:rotate(-14deg) scale(1.08)}
.g-tree .tr-seal.press .tr-wax{transform:scale(.8)}
.g-tree .tr-shake{animation:trShake .45s}
@keyframes trShake{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}
.g-tree .tr-to{font-family:var(--serif);font-style:italic;font-size:15px;opacity:.7}
.g-tree .tr-msg{font:600 clamp(19px,2.4vw,23px)/32px var(--serif);margin:12px 0 18px;min-height:96px;white-space:pre-wrap;word-break:break-word}
.g-tree .tr-from{font-family:var(--serif);font-style:italic;font-size:15px;text-align:right;opacity:.8}
.g-tree .tr-date{font-size:11px;letter-spacing:.2em;opacity:.45;text-align:right;margin-top:4px;font-variant-numeric:tabular-nums}
.g-tree .tr-rwax{position:absolute;left:22px;bottom:84px;transform:rotate(-12deg) scale(.8);opacity:.95;pointer-events:none}
.g-tree .tr-nav{display:flex;gap:8px}
.g-tree .tr-rb{height:38px;min-width:38px;padding:0 14px;border-radius:999px;border:1.5px solid currentColor;background:transparent;font-weight:600;font-size:13px;opacity:.78;transition:opacity .2s,background .2s}
.g-tree .tr-rb:hover{opacity:1}
.g-tree .tr-rb:disabled{opacity:.25;cursor:default}
.g-tree .tr-rb.warn{background:#9c1f33;border-color:#9c1f33;color:#fff;opacity:1}
@media (max-width:720px){
  .g-tree .tr-head{max-width:calc(100% - 32px)}
  .g-tree .tr-sub{display:none}
  .g-tree .tr-tools{left:12px;right:12px;top:auto;bottom:74px;align-items:center;gap:7px}
  .g-tree .tr-palname{display:none}
  .g-tree .tr-hint{bottom:auto;top:clamp(84px,14vh,110px)}
  .g-tree .tr-chip{padding:0 10px}
  .g-tree .tr-lbl{display:none}
}
`;

  /* ------------------------------- helpers ------------------------------- */
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CROWN = 20 / 460; // sprite crown offset as a fraction of sprite height
  const SPR_W = 450 / 460;
  function shakeAt(t) {
    if (typeof NW.laughShake === 'function') return NW.laughShake(t);
    if (t <= 0 || t >= 1) return { dx: 0, dy: 0, rot: 0, squash: 1 };
    const k = 1 - t; const w = t * 46;
    return { dx: Math.sin(w) * 2.2 * k, dy: 0, rot: Math.sin(w * 0.9) * 0.035 * k, squash: 1 + Math.sin(w) * 0.05 * k };
  }
  function loadNotes() {
    const n = NW.store.get(NOTES_KEY, []);
    return Array.isArray(n) ? n.filter((x) => x && typeof x.msg === 'string').slice(0, MAX_NOTES) : [];
  }
  function fmtDate(ts) {
    const d = new Date(ts || Date.now());
    const p = (x) => String(x).padStart(2, '0');
    return d.getFullYear() + ' · ' + p(d.getMonth() + 1) + ' · ' + p(d.getDate());
  }
  function rgba(hex, a) {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  /* Tree silhouette in normalised space: v 0 (crown) → 1 (lowest tier hem); w = half-width multiplier. */
  const TIERS = [
    { t: 0.0, b: 0.25, w: 0.3 },
    { t: 0.12, b: 0.43, w: 0.48 },
    { t: 0.27, b: 0.62, w: 0.66 },
    { t: 0.44, b: 0.81, w: 0.83 },
    { t: 0.62, b: 1.0, w: 1.0 },
  ];
  /* Silhouette half-width at normalised height v, following the same quadratic curve tierPath() draws. */
  function halfAt(v) {
    let best = 0;
    for (const T of TIERS) {
      if (v < T.t || v > T.b) continue;
      const k = clamp((v - T.t) / (T.b - T.t), 0, 1);
      const s = clamp((-0.84 + Math.sqrt(0.7056 + 0.64 * k)) / 0.32, 0, 1); // invert y(s) of the Bézier edge
      const tp = T.t === 0 ? 0 : 0.3;
      const rel = (1 - s) * (1 - s) * tp + 1.24 * s * (1 - s) + s * s;
      best = Math.max(best, T.w * rel);
    }
    return best;
  }
  /* Hanging rows. Frog rows (f) alternate with pure wish-note rows (nt), spaced ≥0.06·treeHeight apart so the
     ornaments never collide vertically; horizontal pitch comes from the live tier width in layoutItems.
     f totals 24, nt totals 30 = MAX_NOTES. Deterministic. */
  const ROWS = [
    { v: 0.19, f: 2, nt: 0 }, { v: 0.26, f: 0, nt: 6 }, { v: 0.33, f: 3, nt: 0 },
    { v: 0.40, f: 0, nt: 7 }, { v: 0.47, f: 4, nt: 0 }, { v: 0.54, f: 0, nt: 6 },
    { v: 0.61, f: 4, nt: 0 }, { v: 0.68, f: 0, nt: 6 }, { v: 0.75, f: 5, nt: 0 },
    { v: 0.82, f: 0, nt: 5 }, { v: 0.88, f: 6, nt: 0 },
  ];
  function buildSlots() {
    const r = NW.rng(20231224);
    const frogs = [], notes = [];
    ROWS.forEach((row, ri) => {
      for (let k = 0; k < row.f; k++) {
        frogs.push({ v: row.v + (r() - 0.5) * 0.012, i: k, n: row.f, row: ri, len: 0.02 + r() * 0.024, r: r() });
      }
      for (let k = 0; k < row.nt; k++) {
        notes.push({ v: row.v + (r() - 0.5) * 0.012, i: k, n: row.nt, row: ri, len: 0.018 + r() * 0.022, r: r() });
      }
    });
    // the first wishes land scattered over the whole tree instead of clustering at the hem
    notes.sort((a, b) => a.r - b.r);
    return { frogs, notes };
  }
  const SLOTS = buildSlots();

  /* -------------------------------- mount -------------------------------- */
  function mount(el) {
    if (!document.getElementById('style-' + ID)) {
      const st = document.createElement('style'); st.id = 'style-' + ID; st.textContent = CSS; document.head.appendChild(st);
    }
    const prefs = Object.assign({ pal: 0, weather: 'snow' }, NW.store.get(PREFS_KEY, {}));
    prefs.pal = clamp(prefs.pal | 0, 0, PALETTES.length - 1);
    if (!WEATHERS.some((w) => w.id === prefs.weather)) prefs.weather = 'snow';
    let notes = loadNotes();

    const root = document.createElement('div');
    root.className = 'g-tree';
    root.innerHTML = `
      <canvas class="tr-cv" aria-label="奶蛙许愿树"></canvas>
      <div class="tr-head">
        <div class="nw-kicker">MochiTree · 夜间限定展出</div>
        <div class="tr-title">奶蛙<i>许愿树</i></div>
        <div class="tr-sub">二十四只奶蛙倒挂营业，抱着手也照样得意。拖一只甩一甩，点一下——它会笑到停不下来。</div>
      </div>
      <div class="tr-tools">
        <div class="tr-group tr-pals"><span class="tr-lbl">色调</span>${PALETTES.map((p, i) => `<button class="tr-sw" data-pal="${i}" style="--c:${p.sw}" title="${p.name} · ${p.en}" aria-label="${p.name}"></button>`).join('')}</div>
        <div class="tr-palname"></div>
        <div class="tr-group tr-wx"><span class="tr-lbl">天气</span>${WEATHERS.map((w) => `<button class="tr-chip" data-wx="${w.id}">${w.name}</button>`).join('')}</div>
        <div class="tr-group"><button class="tr-chip tr-music"><span class="tr-ic"><span class="tr-eq"><i></i><i></i><i></i></span>八音盒</span></button><button class="tr-chip tr-cam" title="拍一张"><span class="tr-ic"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 5.5h2.6L6 3.5h4l1.4 2H14v7H2z"/><circle cx="8" cy="9" r="2.4"/></svg>拍照</span></button></div>
      </div>
      <div class="tr-hint">拖住奶蛙甩一甩 · 点一下它会狂笑 · 空格起风</div>
      <div class="tr-foot">
        <button class="nw-btn mochi tr-wish">挂一张愿望</button>
        <button class="nw-btn ghost tr-read" style="color:#f5efe3;border-color:rgba(245,239,227,.3)">读愿望</button>
        <span class="tr-count">树上 <b>0</b> / ${MAX_NOTES} 张</span>
      </div>
      <div class="tr-flash"></div>`;
    el.appendChild(root);
    const $ = (s) => root.querySelector(s);
    const cv = $('.tr-cv');
    const ctx = cv.getContext('2d');
    const bg = document.createElement('canvas');
    const bctx = bg.getContext('2d');

    let W = 0, H = 0, DPR = 1;
    const G = { cx: 0, top: 0, bot: 0, th: 0, maxHalf: 0, narrow: false };
    let imgs = null;
    let alive = true;
    let raf = 0;
    const timers = new Set();
    const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
    const pal = () => PALETTES[prefs.pal];
    const savePrefs = () => NW.store.set(PREFS_KEY, { pal: prefs.pal, weather: prefs.weather });

    /* ---------- items: frogs + note tags hanging on threads ---------- */
    const frogs = SLOTS.frogs.map((s, i) => ({ kind: 'frog', slot: s, phi: (s.r - 0.5) * 0.3, w: 0, st: 1, sv: 0, rot: (s.r * 360 + i * 47) % 360, spin: (s.r > 0.5 ? 1 : -1) * (5 + s.r * 9), spinBase: 0, laughT: 0, ax: 0, ay: 0, len: 0, h: 0, bx: 0, by: 0, rad: 0 }));
    frogs.forEach((f) => { f.spinBase = f.spin; });
    let tags = [];
    function syncTags(dropId) {
      const old = new Map(tags.map((t) => [t.note.id, t]));
      tags = notes.map((n, i) => {
        const s = SLOTS.notes[i % SLOTS.notes.length];
        const prev = old.get(n.id);
        if (prev) { prev.slot = s; prev.note = n; return prev; }
        const drop = n.id === dropId;
        return { kind: 'tag', note: n, slot: s, phi: drop ? 1.1 : (s.r - 0.5) * 0.2, w: drop ? -2 : 0, st: drop ? 1.4 : 1, sv: 0, rot: 0, laughT: 0, ax: 0, ay: 0, len: 0, h: 0, bx: 0, by: 0, rad: 0, tilt: (s.r - 0.5) * 0.3 };
      });
      layoutItems();
      $('.tr-count b').textContent = notes.length;
    }
    const allItems = () => frogs.concat(tags);

    /* ---------- layout ---------- */
    function layoutItems() {
      for (const it of allItems()) {
        const s = it.slot;
        const half = halfAt(s.v) * G.maxHalf;
        it.ay = G.top + s.v * G.th;
        it.len = s.len * G.th;
        // Split this row's span between its slots: each item is centred in its own cell, so neighbours are
        // exactly (2·span/n) apart and the whole row stays inside the silhouette at every tree size.
        const span = half * 0.86; // usable half-width: inset from the drawn edge so ornaments never poke out
        const cell = (span * 2) / s.n;
        it.ax = G.cx + (2 * s.i + 1 - s.n) * (cell / 2);
        if (it.kind === 'frog') {
          const base = G.th * (0.08 + s.v * 0.024);
          it.h = clamp(Math.min(base, (cell * 0.9) / SPR_W), G.th * 0.05, base);
          it.rad = it.h * 0.36;
        } else {
          const base = G.th * 0.062;
          it.h = clamp(Math.min(base, (cell * 0.9) / 0.78), G.th * 0.036, base);
          it.rad = it.h * 0.42;
        }
      }
    }
    function layout() {
      const r = el.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      DPR = Math.min(2, window.devicePixelRatio || 1);
      cv.width = bg.width = Math.round(W * DPR); cv.height = bg.height = Math.round(H * DPR);
      G.narrow = W < 720;
      const top = G.narrow ? H * 0.21 : H * 0.12;
      const bot = G.narrow ? H * 0.66 : H * 0.8;
      G.top = top; G.bot = bot; G.th = bot - top;
      G.maxHalf = Math.min(W * 0.45, G.th * 0.46);
      G.cx = W * 0.5;
      layoutItems();
      renderBg();
      seedWeather(true);
    }

    /* ---------- static scene (sky + tree) pre-rendered per resize / palette ---------- */
    let lights = [];
    function tierPath(c, T, inset) {
      const apexY = G.top + T.t * G.th + inset;
      const baseY = G.top + T.b * G.th;
      const hw = T.w * G.maxHalf - inset;
      const topHw = T.t === 0 ? 0 : hw * 0.3;
      const scallops = Math.max(3, Math.round(T.w * 7));
      c.beginPath();
      c.moveTo(G.cx - topHw, apexY);
      if (topHw === 0) c.lineTo(G.cx, apexY);
      else c.quadraticCurveTo(G.cx, apexY - G.th * 0.03, G.cx + topHw, apexY);
      c.quadraticCurveTo(G.cx + hw * 0.62, apexY + (baseY - apexY) * 0.42, G.cx + hw, baseY - G.th * 0.012);
      for (let i = scallops; i > 0; i--) {
        const x0 = G.cx - hw + (2 * hw * i) / scallops;
        const x1 = G.cx - hw + (2 * hw * (i - 1)) / scallops;
        c.quadraticCurveTo((x0 + x1) / 2, baseY + G.th * 0.022, x1, baseY - G.th * 0.012);
      }
      c.quadraticCurveTo(G.cx - hw * 0.62, apexY + (baseY - apexY) * 0.42, G.cx - topHw, apexY);
      c.closePath();
    }
    function renderBg() {
      const P = pal();
      const c = bctx;
      c.setTransform(DPR, 0, 0, DPR, 0, 0);
      // sky
      const sky = c.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, P.sky[0]); sky.addColorStop(0.55, P.sky[1]); sky.addColorStop(1, P.sky[2]);
      c.fillStyle = sky; c.fillRect(0, 0, W, H);
      // warm halo behind the tree
      const gy = G.top + G.th * 0.55;
      const halo = c.createRadialGradient(G.cx, gy, 0, G.cx, gy, Math.max(W, H) * 0.62);
      halo.addColorStop(0, 'rgba(' + P.glow + ',.26)'); halo.addColorStop(0.35, 'rgba(' + P.glow + ',.09)'); halo.addColorStop(1, 'rgba(' + P.glow + ',0)');
      c.fillStyle = halo; c.fillRect(0, 0, W, H);
      // distant bokeh + stars
      const r = NW.rng(prefs.pal * 97 + 11);
      for (let i = 0; i < 70; i++) {
        const x = r() * W, y = r() * H * 0.9, s = r();
        c.fillStyle = s > 0.86 ? 'rgba(' + P.glow + ',' + (0.05 + r() * 0.07) + ')' : 'rgba(255,248,230,' + (0.18 + r() * 0.45) + ')';
        c.beginPath(); c.arc(x, y, s > 0.86 ? 8 + r() * 26 : 0.5 + r() * 1.1, 0, TAU); c.fill();
      }
      // floor + dais
      const floorY = G.bot + G.th * 0.1;
      const fl = c.createLinearGradient(0, floorY - 20, 0, H);
      fl.addColorStop(0, 'rgba(0,0,0,0)'); fl.addColorStop(1, 'rgba(0,0,0,.45)');
      c.fillStyle = fl; c.fillRect(0, floorY - 20, W, H);
      const dw = G.maxHalf * 0.56, dh = G.th * 0.035;
      const pool = c.createRadialGradient(G.cx, floorY, 0, G.cx, floorY, G.maxHalf * 1.3);
      pool.addColorStop(0, 'rgba(' + P.glow + ',.22)'); pool.addColorStop(1, 'rgba(' + P.glow + ',0)');
      c.fillStyle = pool; c.beginPath(); c.ellipse(G.cx, floorY, G.maxHalf * 1.3, G.maxHalf * 0.22, 0, 0, TAU); c.fill();
      // trunk
      const tw = G.maxHalf * 0.075;
      const tg = c.createLinearGradient(G.cx - tw, 0, G.cx + tw, 0);
      tg.addColorStop(0, '#2a1d12'); tg.addColorStop(0.45, '#6b4a2c'); tg.addColorStop(1, '#22170e');
      c.fillStyle = tg; c.fillRect(G.cx - tw, G.bot - G.th * 0.04, tw * 2, floorY - G.bot + G.th * 0.02);
      // dais (gilded drum)
      const dg = c.createLinearGradient(G.cx - dw, 0, G.cx + dw, 0);
      dg.addColorStop(0, P.dais[1]); dg.addColorStop(0.35, P.dais[0]); dg.addColorStop(0.6, P.dais[0]); dg.addColorStop(1, P.dais[1]);
      c.fillStyle = dg;
      c.beginPath(); c.ellipse(G.cx, floorY + dh * 1.6, dw, dh, 0, 0, Math.PI); c.lineTo(G.cx - dw, floorY); c.ellipse(G.cx, floorY, dw, dh, 0, Math.PI, 0, true); c.closePath(); c.fill();
      c.fillStyle = rgba(P.dais[0], 1); c.globalAlpha = 0.9;
      c.beginPath(); c.ellipse(G.cx, floorY, dw, dh, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.beginPath(); c.ellipse(G.cx, floorY, dw * 0.96, dh * 0.86, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
      // tiers back → front (lowest tier first so upper tiers overlap it)
      for (let k = TIERS.length - 1; k >= 0; k--) {
        const T = TIERS[k];
        const y0 = G.top + T.t * G.th, y1 = G.top + T.b * G.th;
        // soft drop shadow
        c.save(); c.translate(0, G.th * 0.012); tierPath(c, T, 0); c.fillStyle = 'rgba(0,0,0,.32)'; c.filter = 'blur(6px)'; c.fill(); c.restore();
        c.filter = 'none';
        tierPath(c, T, 0);
        const g = c.createLinearGradient(G.cx - T.w * G.maxHalf, y0, G.cx + T.w * G.maxHalf * 0.6, y1);
        g.addColorStop(0, P.tiers[0]); g.addColorStop(1, P.tiers[1]);
        c.fillStyle = g; c.fill();
        // inner sheen
        c.save(); c.clip();
        const sh = c.createRadialGradient(G.cx - T.w * G.maxHalf * 0.35, y0 + (y1 - y0) * 0.35, 0, G.cx - T.w * G.maxHalf * 0.35, y0 + (y1 - y0) * 0.35, (y1 - y0) * 0.9);
        sh.addColorStop(0, 'rgba(255,255,255,.16)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = sh; c.fillRect(0, y0 - 10, W, y1 - y0 + 30);
        const dk = c.createLinearGradient(0, y0, 0, y1 + G.th * 0.02);
        dk.addColorStop(0, 'rgba(0,0,0,0)'); dk.addColorStop(0.7, 'rgba(0,0,0,0)'); dk.addColorStop(1, 'rgba(0,0,0,.28)');
        c.fillStyle = dk; c.fillRect(0, y0 - 10, W, y1 - y0 + 30);
        // fine needle strokes
        const nr = NW.rng(k * 131 + 7);
        c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 1;
        for (let i = 0; i < 70 * T.w; i++) {
          const v = T.t + (T.b - T.t) * (0.15 + nr() * 0.85);
          const x = G.cx + (nr() * 2 - 1) * halfAt(v) * G.maxHalf * 0.95, y = G.top + v * G.th;
          c.beginPath(); c.moveTo(x, y); c.lineTo(x + (x - G.cx) * 0.05, y + G.th * 0.018); c.stroke();
        }
        c.restore();
        // gilt hem
        tierPath(c, T, 0);
        c.strokeStyle = rgba(P.rim, 0.55); c.lineWidth = 1.1; c.stroke();
      }
      // golden wire garlands (static wire; bulbs twinkle per-frame)
      lights = [];
      c.strokeStyle = rgba(P.rim, 0.5); c.lineWidth = 0.9;
      const lr = NW.rng(4242);
      for (let g = 0; g < 5; g++) {
        const v0 = 0.14 + g * 0.18, v1 = v0 + 0.13;
        c.beginPath();
        for (let i = 0; i <= 40; i++) {
          const k = i / 40; const v = v0 + (v1 - v0) * k;
          const hw = halfAt(v) * G.maxHalf * 0.92;
          const x = G.cx - hw + 2 * hw * k;
          const y = G.top + v * G.th + Math.sin(k * Math.PI) * G.th * 0.025;
          if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
          if (i % 3 === 1) lights.push({ x, y, ph: lr() * TAU, sp: 1.2 + lr() * 2.2, c: P.lights[(i + g) % P.lights.length], s: 0.8 + lr() * 0.7 });
        }
        c.stroke();
      }
    }

    /* ---------- glow sprites (cached radial gradients) ---------- */
    const glowCache = new Map();
    function glow(color) {
      let g = glowCache.get(color);
      if (g) return g;
      g = document.createElement('canvas'); g.width = g.height = 64;
      const c = g.getContext('2d');
      const rg = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      rg.addColorStop(0, rgba(color, 1)); rg.addColorStop(0.18, rgba(color, 0.75)); rg.addColorStop(0.45, rgba(color, 0.18)); rg.addColorStop(1, rgba(color, 0));
      c.fillStyle = rg; c.fillRect(0, 0, 64, 64);
      glowCache.set(color, g);
      return g;
    }

    /* ---------- weather ---------- */
    let parts = [];
    function spawn(kind, anywhere) {
      const r = Math.random;
      if (kind === 'snow') {
        const z = 0.35 + r() * 0.65;
        return { x: r() * W, y: anywhere ? r() * H : -10, z, vy: (18 + r() * 26) * z + 8, ph: r() * TAU, sw: 0.5 + r() * 1.2 };
      }
      if (kind === 'amber') {
        return { x: r() * W, y: anywhere ? r() * H : H + 10, z: 0.4 + r() * 0.6, vy: -(6 + r() * 16), ph: r() * TAU, sw: 0.3 + r() * 0.8, c: r() < 0.5 ? '#ffc35c' : '#ec9e38' };
      }
      const a = r() * TAU;
      return { x: G.cx + (r() - 0.5) * W * 0.9, y: G.top + r() * (H - G.top) * 0.9, z: 0.5 + r() * 0.5, hd: a, sp: 12 + r() * 20, ph: r() * TAU, bl: 0.6 + r() * 1.4 };
    }
    function seedWeather(keep) {
      const k = prefs.weather;
      if (k === 'none') { parts = []; return; }
      const area = W * H;
      const n = k === 'snow' ? Math.min(170, area / 7000) : k === 'amber' ? Math.min(90, area / 13000) : Math.min(46, area / 22000 + 10);
      if (keep && parts.length && parts[0].kind === k) {
        parts.length = Math.min(parts.length, Math.round(n));
      } else parts = [];
      while (parts.length < n) { const p = spawn(k, true); p.kind = k; parts.push(p); }
    }
    function stepWeather(dt, t) {
      const k = prefs.weather;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        if (k === 'snow') {
          p.y += p.vy * dt; p.x += (Math.sin(t * p.sw + p.ph) * 14 + wind * 40) * p.z * dt;
          if (p.y > H + 8) { parts[i] = Object.assign(spawn(k), { kind: k }); }
        } else if (k === 'amber') {
          p.y += p.vy * dt; p.x += (Math.sin(t * p.sw + p.ph) * 10 + wind * 30) * dt;
          if (p.y < -12) { parts[i] = Object.assign(spawn(k), { kind: k }); }
        } else {
          p.hd += (Math.sin(t * 0.9 + p.ph) * 1.6 + (Math.random() - 0.5) * 2) * dt;
          // fireflies drift back toward the tree's glow
          const dx = G.cx - p.x, dy = G.top + G.th * 0.55 - p.y;
          const d = Math.hypot(dx, dy) || 1;
          const pull = d > G.maxHalf * 1.4 ? 0.9 : 0;
          p.x += (Math.cos(p.hd) * p.sp + (dx / d) * p.sp * pull + wind * 30) * dt;
          p.y += (Math.sin(p.hd) * p.sp * 0.7 + (dy / d) * p.sp * pull) * dt;
        }
        if (p.x < -20) p.x = W + 10; else if (p.x > W + 20) p.x = -10;
      }
    }
    function drawWeather(t) {
      const k = prefs.weather;
      if (k === 'none' || !parts.length) return;
      if (k === 'snow') {
        ctx.fillStyle = '#fffaf0';
        for (const p of parts) {
          ctx.globalAlpha = 0.35 + p.z * 0.55;
          ctx.beginPath(); ctx.arc(p.x, p.y, 0.6 + p.z * 2.1, 0, TAU); ctx.fill();
        }
        ctx.globalAlpha = 1;
        return;
      }
      ctx.globalCompositeOperation = 'lighter';
      for (const p of parts) {
        if (k === 'amber') {
          const s = 6 + p.z * 12;
          ctx.globalAlpha = (0.35 + 0.35 * Math.sin(t * 1.3 + p.ph)) * p.z + 0.15;
          ctx.drawImage(glow(p.c), p.x - s / 2, p.y - s / 2, s, s);
        } else {
          const b = Math.max(0, Math.sin(t * p.bl + p.ph));
          const s = 10 + p.z * 16;
          ctx.globalAlpha = b * b * (0.5 + p.z * 0.5);
          ctx.drawImage(glow('#d8f27a'), p.x - s / 2, p.y - s / 2, s, s);
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    /* ---------- physics: damped spring-pendulums ---------- */
    let wind = 0, gust = 0;
    const drag = { it: null, id: -1, px: 0, py: 0, moved: 0, t0: 0, buzzed: false };
    const ptr = { x: -1e4, y: -1e4, vx: 0, vy: 0, in: false };
    function bodyCenter(it) {
      const L = it.len * it.st + it.h * (it.kind === 'frog' ? 0.5 - CROWN : 0.55);
      return { x: it.ax + Math.sin(it.phi) * L, y: it.ay + Math.cos(it.phi) * L, L };
    }
    function step(dt, t) {
      const g = G.th * 2.4;
      wind += (gust - wind) * Math.min(1, dt * 1.6);
      gust *= Math.pow(0.35, dt);
      const ambient = Math.sin(t * 0.37) * 0.25 + Math.sin(t * 0.91 + 1.3) * 0.12;
      const items = allItems();
      for (const it of items) {
        if (it === drag.it) continue;
        const Le = it.len * it.st + it.h * 0.5;
        // gravity + damping + ambient air + wind gust
        let acc = -(g / Le) * Math.sin(it.phi) - 0.9 * it.w + (ambient * 0.35 + wind * 3.2) * (0.6 + it.slot.r * 0.8);
        // pointer breeze: a moving cursor fans nearby ornaments
        if (ptr.in && !drag.it) {
          const b = bodyCenter(it);
          const d = Math.hypot(ptr.x - b.x, ptr.y - b.y);
          const R = it.h * 1.6;
          if (d < R) acc += clamp(ptr.vx, -2500, 2500) * 0.004 * (1 - d / R);
        }
        it.w += acc * dt;
        it.phi += it.w * dt;
        if (it.phi > 1.45) { it.phi = 1.45; it.w *= -0.4; } else if (it.phi < -1.45) { it.phi = -1.45; it.w *= -0.4; }
        // thread elasticity → squishy bounce
        const sacc = -95 * (it.st - 1) - 7 * it.sv + (Math.cos(it.phi) - 1) * 0.4 + it.w * it.w * 0.02;
        it.sv += sacc * dt; it.st += it.sv * dt;
        it.st = clamp(it.st, 0.55, 2.2);
        if (it.kind === 'frog') {
          it.spin += (it.spinBase - it.spin) * Math.min(1, dt * 0.5);
          it.rot = (it.rot + it.spin * dt) % 360;
        }
        if (it.laughT > 0) it.laughT = Math.max(0, it.laughT - dt / 0.9);
      }
      // neighbours jostle: soft collision between bodies
      for (let i = 0; i < items.length; i++) {
        const a = items[i]; const ca = bodyCenter(a);
        for (let j = i + 1; j < items.length; j++) {
          const b = items[j];
          if (Math.abs(a.ax - b.ax) > (a.h + b.h) * 1.2 || Math.abs(a.ay - b.ay) > (a.h + b.h) * 1.4) continue;
          const cb = bodyCenter(b);
          const dx = cb.x - ca.x, dy = cb.y - ca.y;
          const min = a.rad + b.rad;
          const d2 = dx * dx + dy * dy;
          if (d2 >= min * min || d2 < 1e-6) continue;
          const d = Math.sqrt(d2);
          const push = ((min - d) / min) * 26 * dt;
          const nx = dx / d;
          if (a !== drag.it) a.w -= (push * nx * 60) / ca.L;
          if (b !== drag.it) b.w += (push * nx * 60) / cb.L;
          if (b !== drag.it && Math.abs(a.w) > 2 && b.kind === 'frog') b.spin += (Math.random() - 0.5) * 30 * dt;
        }
      }
      // achievement: 10 frogs swinging at once
      if (!achSwing) {
        let n = 0;
        for (const f of frogs) if (Math.abs(f.phi) > 0.22 || Math.abs(f.w) > 1.6) n++;
        if (n >= 10) { achSwing = true; NW.award('tree.swing', '集体蹦迪', '让 10 只奶蛙同时摇摆'); }
      }
    }
    let achSwing = !!(NW.achievements && NW.achievements()['tree.swing']);

    /* ---------- frame rendering ---------- */
    /** Anchor (bottom of the thread) for an item: where the clasp ring sits. */
    function anchorOf(it) {
      const L = it.len * it.st;
      return { x: it.ax + Math.sin(it.phi) * L, y: it.ay + Math.cos(it.phi) * L };
    }
    function drawFrogItem(it, t) {
      const a = anchorOf(it);
      const P = pal();
      const shake = it.laughT > 0 ? shakeAt(1 - it.laughT) : null;
      // thin gold thread + clasp ring
      ctx.strokeStyle = 'rgba(' + P.glow + ',.55)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(it.ax, it.ay); ctx.lineTo(a.x, a.y); ctx.stroke();
      ctx.fillStyle = 'rgba(' + P.rim + ',.9)';
      ctx.beginPath(); ctx.arc(it.ax, it.ay, 1.7, 0, TAU); ctx.fill();
      ctx.strokeStyle = rgba(P.rim, 0.85); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(a.x, a.y, Math.max(2, it.h * 0.04), 0, TAU); ctx.stroke();
      // warm halo behind the frog so it reads against the tree
      const gs = it.h * 1.4;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.18 + (it.laughT > 0 ? 0.34 * Math.sin(it.laughT * Math.PI) : 0);
      ctx.drawImage(glow(P.lights[0]), a.x - gs / 2, a.y + it.h * 0.12 - gs / 2, gs, gs);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      // sprite hangs from its crown at the anchor
      const h = it.h * (shake ? shake.squash : 1);
      const w = h * SPR_W;
      const f = NW.frameFor(it.rot);
      const im = imgs && imgs[f.key];
      ctx.save();
      ctx.translate(a.x + (shake ? shake.dx : 0), a.y + (shake ? shake.dy : 0));
      ctx.rotate(it.phi * 0.55 + (shake ? shake.rot : 0));
      if (im) {
        ctx.save();
        ctx.scale(f.flip ? -1 : 1, 1);
        // crown of the sprite sits just under the ring: shift up by CROWN*h
        ctx.drawImage(im, -w / 2, -h * CROWN + h * 0.045, w, h);
        ctx.restore();
      }
      ctx.restore();
    }
    function drawTag(it, t) {
      const a = anchorOf(it);
      const P = pal();
      const pp = paperOf(it.note.paper);
      ctx.strokeStyle = 'rgba(' + P.glow + ',.45)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(it.ax, it.ay); ctx.lineTo(a.x, a.y); ctx.stroke();
      ctx.fillStyle = rgba(P.rim, 0.9);
      ctx.beginPath(); ctx.arc(it.ax, it.ay, 1.6, 0, TAU); ctx.fill();
      const w = it.h * 0.78, h = it.h;
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(it.phi * 0.55 + it.tilt + Math.sin(t * 0.8 + it.slot.r * 9) * 0.04);
      // paper card
      ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = it.h * 0.3; ctx.shadowOffsetY = it.h * 0.08;
      ctx.fillStyle = pp.bg;
      const r = Math.min(w, h) * 0.08;
      ctx.beginPath();
      ctx.moveTo(-w / 2 + r, -h * 0.05);
      ctx.lineTo(w / 2 - r, -h * 0.05); ctx.quadraticCurveTo(w / 2, -h * 0.05, w / 2, -h * 0.05 + r);
      ctx.lineTo(w / 2, h * 0.92 - r); ctx.quadraticCurveTo(w / 2, h * 0.92, w / 2 - r, h * 0.92);
      ctx.lineTo(-w / 2 + r, h * 0.92); ctx.quadraticCurveTo(-w / 2, h * 0.92, -w / 2, h * 0.92 - r);
      ctx.lineTo(-w / 2, -h * 0.05 + r); ctx.quadraticCurveTo(-w / 2, -h * 0.05, -w / 2 + r, -h * 0.05);
      ctx.closePath(); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      // gilt border + ruled lines
      ctx.strokeStyle = rgba(P.rim, 0.35); ctx.lineWidth = 0.9; ctx.stroke();
      ctx.strokeStyle = pp.line; ctx.lineWidth = 0.8;
      for (let i = 1; i <= 3; i++) {
        const y = h * 0.08 + h * 0.2 * i;
        ctx.beginPath(); ctx.moveTo(-w * 0.32, y); ctx.lineTo(w * 0.32, y); ctx.stroke();
      }
      // hole + wax dot
      ctx.fillStyle = 'rgba(0,0,0,.3)';
      ctx.beginPath(); ctx.arc(0, h * 0.04, it.h * 0.042, 0, TAU); ctx.fill();
      ctx.fillStyle = '#9c1f33';
      ctx.beginPath(); ctx.arc(0, h * 0.74, it.h * 0.07, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(247,217,166,.85)';
      ctx.beginPath(); ctx.arc(0, h * 0.74, it.h * 0.018, 0, TAU); ctx.fill();
      ctx.restore();
    }
    function drawLights(t) {
      ctx.globalCompositeOperation = 'lighter';
      for (const l of lights) {
        const tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * l.sp + l.ph));
        const s = 7 * l.s * tw;
        ctx.globalAlpha = 0.5 * tw;
        ctx.drawImage(glow(l.c), l.x - s / 2, l.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    let hover = null;
    function render(t) {
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(bg, 0, 0, W, H);
      drawLights(t);
      const order = tags.concat(frogs); // tags behind frogs
      for (const it of order) {
        if (it.kind === 'frog') drawFrogItem(it, t); else drawTag(it, t);
      }
      // hover ring
      if (hover && !drag.it) {
        const b = bodyCenter(hover);
        ctx.strokeStyle = 'rgba(248,206,70,.55)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(b.x, b.y + hover.h * 0.48, hover.h * 0.3, hover.h * 0.1, 0, 0, TAU); ctx.stroke();
      }
      drawWeather(t);
      // vignette on top
      const vg = ctx.createRadialGradient(W / 2, H * 0.5, Math.min(W, H) * 0.28, W / 2, H * 0.5, Math.max(W, H) * 0.78);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.52)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    }

    /* ---------- main loop ---------- */
    let last = 0, clock = 0;
    function loop(ts) {
      if (!alive) return;
      const t = ts / 1000;
      let dt = last ? Math.min(0.05, t - last) : 0.016;
      last = t; clock += dt;
      // pointer velocity decay
      ptr.vx *= 0.86; ptr.vy *= 0.86;
      step(dt, clock);
      stepWeather(dt, clock);
      render(clock);
      if (mus) mus.tick(dt);
      raf = requestAnimationFrame(loop);
    }

    /* ---------- pointer: drag ornaments, tap to laugh, breeze ---------- */
    function pick(x, y) {
      let best = null, bd = 1e9;
      for (const it of allItems()) {
        const b = bodyCenter(it);
        const rw = it.h * (it.kind === 'frog' ? 0.46 : 0.42), rh = it.h * (it.kind === 'frog' ? 0.52 : 0.56);
        const dx = (x - b.x) / rw, dy = (y - (b.y + it.h * (it.kind === 'frog' ? 0.04 : 0.4))) / rh;
        const d = dx * dx + dy * dy;
        if (d < 1 && d < bd) { bd = d; best = it; }
      }
      return best;
    }
    function localPos(e) {
      const r = cv.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }
    function setDrag(dt, x, y) {
      const dx = x - dt.ax, dy = Math.max(0, y - dt.ay) + dt.len * 0.4;
      const L = Math.max(10, Math.hypot(dx, dy));
      const phi = clamp(Math.atan2(dx, Math.max(1, dy)), -1.4, 1.4);
      dt.w = (phi - dt.phi) * 12;
      dt.phi = phi;
      const st = clamp(L / Math.max(1, dt.len), 0.7, 2.0);
      dt.sv = (st - dt.st) * 6; dt.st = st;
    }
    function onDown(e) {
      if (e.button != null && e.button !== 0) return;
      const p = localPos(e);
      const it = pick(p.x, p.y);
      if (!it) { gust += 0.8; NW.sfx.play('whoosh'); return; }
      try { cv.setPointerCapture(e.pointerId); } catch (err) {}
      drag.it = it; drag.id = e.pointerId; drag.moved = 0; drag.t0 = performance.now();
      drag.px = p.x; drag.py = p.y;
      it.w *= 0.2;
      e.preventDefault();
    }
    function onMove(e) {
      const p = localPos(e);
      if (drag.it && e.pointerId === drag.id) {
        const dx = p.x - drag.px, dy = p.y - drag.py;
        ptr.vx = dx * 60; ptr.vy = dy * 60;
        drag.moved += Math.abs(dx) + Math.abs(dy);
        drag.px = p.x; drag.py = p.y;
        setDrag(drag.it, p.x, p.y);
        if (drag.moved > 26 && !drag.buzzed) { drag.buzzed = true; }
      } else {
        const dx = p.x - ptr.x, dy = p.y - ptr.y;
        if (ptr.in) { ptr.vx = dx * 55; ptr.vy = dy * 55; }
        ptr.x = p.x; ptr.y = p.y; ptr.in = true;
        hover = pick(p.x, p.y);
        cv.style.cursor = hover ? 'grab' : 'default';
      }
    }
    function onUp(e) {
      if (!drag.it) return;
      if (e && e.pointerId != null && e.pointerId !== drag.id) return;
      const it = drag.it;
      const dtm = performance.now() - drag.t0;
      const moved = drag.moved;
      try { if (drag.id >= 0) cv.releasePointerCapture(drag.id); } catch (err) {}
      drag.it = null; drag.buzzed = false;
      if (moved < 14 && dtm < 620) {
        if (it.kind === 'tag') {
          NW.sfx.play('tap');
          openReader(notes.indexOf(it.note));
          return;
        }
        // tap → helpless laughter
        it.laughT = 1;
        it.w += (Math.random() - 0.5) * 3;
        if (typeof NW.laugh === 'function') NW.laugh({ x: e && e.clientX != null ? e.clientX : it.ax, y: e && e.clientY != null ? e.clientY : it.ay });
        else NW.sfx.play('squish');
        jostle(it, 2.4);
      } else {
        NW.sfx.play('tap');
        jostle(it, 1.2);
      }
    }
    function onLeave() { ptr.in = false; ptr.x = ptr.y = -1e4; hover = null; if (drag.it) onUp(null); }
    function jostle(src, k) {
      const bs = bodyCenter(src);
      for (const it of frogs) {
        if (it === src) continue;
        const b = bodyCenter(it);
        const d = Math.hypot(b.x - bs.x, b.y - bs.y);
        const R = src.h * 2.6;
        if (d < R) it.w += (Math.random() - 0.5) * k * (1 - d / R) * 3 + src.w * 0.3 * (1 - d / R);
      }
    }

    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', onUp);
    cv.addEventListener('pointercancel', onUp);
    cv.addEventListener('pointerleave', onLeave);
    cv.addEventListener('contextmenu', (e) => e.preventDefault());

    /* ---------- keyboard ---------- */
    function onKey(e) {
      if (overlay) {
        if (e.key === 'Escape') { closeOverlay(); NW.sfx.play('tap'); return; }
        if (readerOpen) {
          if (e.key === 'ArrowLeft' && readIdx > 0) { e.preventDefault(); openReader(readIdx - 1); }
          else if (e.key === 'ArrowRight' && readIdx < notes.length - 1) { e.preventDefault(); openReader(readIdx + 1); }
        }
        return;
      }
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault(); gust += 1.6; NW.sfx.play('whoosh');
        for (const f of frogs) f.w += (Math.random() - 0.5) * 2.4;
      } else if (e.key === 'm' || e.key === 'M') setMusic(!musicOn());
      else if (e.key === 'w' || e.key === 'W') openComposer();
    }
    window.addEventListener('keydown', onKey);

    /* ---------- resize ---------- */
    let ro = new ResizeObserver(() => { layout(); });
    ro.observe(el);
    window.addEventListener('orientationchange', layout);

    /* ---------- palette + weather + music toggles ---------- */
    const palBtns = Array.from(root.querySelectorAll('[data-pal]'));
    const wxBtns = Array.from(root.querySelectorAll('[data-wx]'));
    const musicBtn = $('.tr-music');
    const palName = $('.tr-palname');
    function syncToggles() {
      palBtns.forEach((b, i) => b.classList.toggle('on', i === prefs.pal));
      wxBtns.forEach((b) => b.classList.toggle('on', b.dataset.wx === prefs.weather));
      palName.textContent = pal().name + ' · ' + pal().en;
    }
    palBtns.forEach((b, i) => b.addEventListener('click', () => {
      prefs.pal = i; savePrefs(); syncToggles(); renderBg(); seedWeather(true);
      NW.sfx.play('tap');
    }));
    wxBtns.forEach((b) => b.addEventListener('click', () => {
      prefs.weather = b.dataset.wx; savePrefs(); syncToggles(); seedWeather(false);
      if (prefs.weather === 'amber') NW.sfx.tone(1320, 0.3, 'sine', 0.05);
      else NW.sfx.play('tap');
    }));

    /* ---------- music box (procedural pentatonic) ---------- */
    const mus = (function () {
      const SCALE = [0, 2, 4, 7, 9]; // C major pentatonic
      const ROOT = 523.25; // C5
      let ctx = null, master = null, playing = false, next = 0, step = 0, timer = 0;
      function freq(semi) { return ROOT * Math.pow(2, semi / 12); }
      function note(t, semi, vol, dur) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.value = freq(semi);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 1.5));
        o.connect(g); g.connect(master);
        o.start(t); o.stop(t + (dur || 1.5) + 0.05);
      }
      function schedule() {
        if (!ctx) return;
        const beat = 0.30;
        while (next < ctx.currentTime + 0.6) {
          // melody: gentle wandering pentatonic sequence
          const oct = step % 16 < 8 ? 0 : 12;
          const idx = (step * 3 + ((step / 8) | 0)) % 5;
          const semi = SCALE[idx] + oct;
          note(next, semi, 0.10, 1.7);
          if (step % 4 === 0) note(next, semi - 12, 0.07, 2.2);
          if (step % 8 === 4) note(next, semi + 7, 0.05, 1.4);
          next += beat; step++;
        }
      }
      return {
        get playing() { return playing; },
        start() {
          const A = window.AudioContext || window.webkitAudioContext;
          if (!A) return false;
          if (!ctx) { ctx = new A(); master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination); }
          if (ctx.state === 'suspended') ctx.resume().catch(() => {});
          playing = true; next = ctx.currentTime + 0.1; step = 0;
          master.gain.cancelScheduledValues(ctx.currentTime);
          master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
          master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 1.2);
          clearInterval(timer); timer = setInterval(schedule, 220); schedule();
          // ornaments sway in time
          frogs.forEach((f, i) => { f.spinBase = (i % 2 ? 1 : -1) * (7 + (i % 5) * 2.4); });
          return true;
        },
        stop() {
          playing = false;
          clearInterval(timer); timer = 0;
          if (ctx) {
            master.gain.cancelScheduledValues(ctx.currentTime);
            master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
            master.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
          }
          frogs.forEach((f) => { f.spinBase = f.baseSpin; });
        },
        tick() { /* scheduling runs on its interval */ },
        dispose() {
          clearInterval(timer); timer = 0; playing = false;
          if (ctx) { try { master.disconnect(); ctx.close(); } catch (e) {} }
          ctx = null; master = null;
        },
      };
    })();
    frogs.forEach((f) => { f.baseSpin = f.spinBase; });
    const musicOn = () => mus.playing;
    function setMusic(on) {
      if (on === mus.playing) { syncMusic(); return; }
      if (on) { if (!mus.start()) { NW.toast('这台机器没有声音'); return; } NW.sfx.play('tap'); }
      else mus.stop();
      syncMusic();
    }
    function syncMusic() { musicBtn.classList.toggle('on', mus.playing); }
    musicBtn.addEventListener('click', () => setMusic(!mus.playing));

    /* ---------- camera ---------- */
    const flash = $('.tr-flash');
    function capture() {
      flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go');
      NW.sfx.play('pop');
      render(clock); // make sure the current frame is on screen
      const out = document.createElement('canvas');
      const s = Math.min(2, DPR);
      out.width = Math.round(W * s); out.height = Math.round(H * s);
      const oc = out.getContext('2d');
      oc.fillStyle = '#14161f'; oc.fillRect(0, 0, out.width, out.height);
      oc.drawImage(cv, 0, 0, out.width, out.height);
      // signature plate
      const fs = Math.max(11, Math.round(out.width * 0.011));
      oc.font = '600 ' + fs + 'px "Noto Serif SC", serif';
      oc.fillStyle = 'rgba(245,239,227,.72)'; oc.textAlign = 'right';
      oc.fillText('奶蛙宇宙 · 许愿树 · ' + fmtDate(Date.now()), out.width - fs * 1.6, out.height - fs * 1.6);
      let url = '';
      try { url = out.toDataURL('image/png'); } catch (e) { NW.toast('这张照片存不下来'); return; }
      const a = document.createElement('a');
      a.href = url; a.download = 'naiwa-tree-' + Date.now() + '.png';
      document.body.appendChild(a); a.click(); a.remove();
      NW.toast('照片已保存');
      NW.addCoins(1);
    }
    $('.tr-cam').addEventListener('click', capture);

    /* ---------- wish composer ---------- */
    let overlay = null, readerOpen = false;
    function closeOverlay() {
      if (!overlay) return;
      readerOpen = false;
      overlay.remove(); overlay = null;
    }
    function openPanel(html, cls) {
      closeOverlay();
      overlay = document.createElement('div');
      overlay.className = 'nw-overlay tr-ov';
      overlay.innerHTML = html;
      root.appendChild(overlay);
      overlay.addEventListener('pointerdown', (e) => { if (e.target === overlay) closeOverlay(); });
      return overlay;
    }
    function openComposer() {
      if (notes.length >= MAX_NOTES) { NW.toast('树上已经挂满了 · 先取下一张吧'); openReader(0); return; }
      let paper = 'custard';
      const p = openPanel('');
      p.innerHTML = `
        <div class="tr-paper" role="dialog" aria-label="写一张愿望">
          <div class="tr-ptop"><span class="nw-kicker">Wish Note · 一张手写</span><button class="tr-x" aria-label="关闭">×</button></div>
          <div class="tr-papers">${PAPERS.map((x) => `<button class="tr-pp" data-pp="${x.id}" style="--c:${x.bg};--k:${x.ink}">${x.name}</button>`).join('')}</div>
          <label class="tr-field"><span>致</span><input class="tr-to" maxlength="16" placeholder="写给谁（可以留空）"></label>
          <textarea class="tr-m" maxlength="${MAX_MSG}" placeholder="写下你的愿望——奶蛙抱着手看完了，说：齁齁齁，记下了。"></textarea>
          <div class="tr-cnt">0 / ${MAX_MSG}</div>
          <label class="tr-field"><span>从</span><input class="tr-from" maxlength="12" placeholder="${esc(NW.profile.name || '一位奶家人')}" value="${esc(NW.profile.name || '')}"></label>
          <div class="tr-acts">
            <button class="nw-btn ghost tr-cancel">算了</button>
            <button class="tr-seal"><span class="tr-wax">✦</span>挂上树</button>
          </div>
        </div>`;
      const paperEl = p.querySelector('.tr-paper');
      const ta = p.querySelector('.tr-m');
      const cnt = p.querySelector('.tr-cnt');
      const ppBtns = Array.from(p.querySelectorAll('[data-pp]'));
      const applyPaper = () => {
        const x = paperOf(paper);
        paperEl.style.setProperty('--pb', x.bg);
        paperEl.style.setProperty('--pi', x.ink);
        paperEl.style.setProperty('--pl', x.line);
        ppBtns.forEach((b) => b.classList.toggle('on', b.dataset.pp === paper));
      };
      applyPaper();
      ppBtns.forEach((b) => b.addEventListener('click', () => { paper = b.dataset.pp; applyPaper(); NW.sfx.play('tap'); }));
      ta.addEventListener('input', () => { cnt.textContent = ta.value.length + ' / ' + MAX_MSG; });
      p.querySelector('.tr-x').addEventListener('click', () => { closeOverlay(); NW.sfx.play('tap'); });
      p.querySelector('.tr-cancel').addEventListener('click', () => { closeOverlay(); NW.sfx.play('tap'); });
      p.querySelector('.tr-seal').addEventListener('click', (e) => {
        const btn = e.currentTarget;
        const msg = ta.value.trim();
        if (!msg) {
          ta.focus(); paperEl.classList.remove('tr-shake'); void paperEl.offsetWidth; paperEl.classList.add('tr-shake');
          NW.sfx.play('fail'); return;
        }
        btn.classList.add('press');
        const note = {
          id: 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
          to: (p.querySelector('.tr-to').value || '').trim().slice(0, 16),
          msg: msg.slice(0, MAX_MSG),
          from: (p.querySelector('.tr-from').value || '').trim().slice(0, 12),
          paper, at: Date.now(),
        };
        notes = [note].concat(notes).slice(0, MAX_NOTES);
        persist(); syncTags(note.id);
        NW.sfx.play('pop'); NW.sfx.play('laugh');
        NW.fx.burst(window.innerWidth / 2, window.innerHeight * 0.42, { count: 26, shape: 'star', colors: ['#f8ce46', '#ffe9b0', '#f46d85', '#fff6d8'], speed: 7 });
        closeOverlay();
        NW.toast('愿望挂上去了 · 齁齁齁');
        checkAch();
        later(() => NW.addCoins(2), 240);
      });
      setTimeout(() => ta.focus(), 60);
    }
    function persist() { NW.store.set(NOTES_KEY, notes); }
    function checkAch() {
      if (notes.length >= 1) NW.award('tree.wish', '第一个愿望', '在许愿树上挂上第一张愿望');
      if (notes.length >= 10) NW.award('tree.wish10', '愿望满枝', '在许愿树上挂满 10 张愿望');
    }
    /* ---------- reader ---------- */
    let readIdx = 0;
    function openReader(i) {
      if (!notes.length) { NW.toast('树上还没有愿望 · 写一张？'); openComposer(); return; }
      readerOpen = true;
      readIdx = clamp(i | 0, 0, notes.length - 1);
      const n = notes[readIdx];
      const pp = paperOf(n.paper);
      const p = openPanel('');
      p.innerHTML = `
        <div class="tr-paper" role="dialog" aria-label="读愿望">
          <div class="tr-ptop"><span class="nw-kicker">Wish Note · 第 ${readIdx + 1} / ${notes.length} 张</span><button class="tr-x" aria-label="关闭">×</button></div>
          ${n.to ? `<div class="tr-to">致 ${esc(n.to)}</div>` : ''}
          <div class="tr-msg">${esc(n.msg)}</div>
          <div class="tr-from">—— ${esc(n.from || '一位奶家人')}</div>
          <div class="tr-date">${fmtDate(n.at)}</div>
          <div class="tr-rwax tr-wax" aria-hidden="true">✦</div>
          <div class="tr-acts">
            <div class="tr-nav">
              <button class="tr-rb tr-prev" ${readIdx === 0 ? 'disabled' : ''}>←</button>
              <button class="tr-rb tr-next" ${readIdx >= notes.length - 1 ? 'disabled' : ''}>→</button>
            </div>
            <button class="tr-rb tr-del">取下</button>
          </div>
        </div>`;
      const paperEl = p.querySelector('.tr-paper');
      paperEl.style.setProperty('--pb', pp.bg);
      paperEl.style.setProperty('--pi', pp.ink);
      paperEl.style.setProperty('--pl', pp.line);
      p.querySelector('.tr-x').addEventListener('click', () => { closeOverlay(); NW.sfx.play('tap'); });
      const prev = p.querySelector('.tr-prev'), next = p.querySelector('.tr-next');
      if (prev) prev.addEventListener('click', () => { if (readIdx > 0) { openReader(readIdx - 1); NW.sfx.play('tap'); } });
      if (next) next.addEventListener('click', () => { if (readIdx < notes.length - 1) { openReader(readIdx + 1); NW.sfx.play('tap'); } });
      const del = p.querySelector('.tr-del');
      del.addEventListener('click', () => {
        if (del.dataset.arm !== '1') {
          del.dataset.arm = '1'; del.classList.add('warn'); del.textContent = '确定取下';
          NW.sfx.play('tap');
          later(() => { if (del.isConnected) { del.dataset.arm = ''; del.classList.remove('warn'); del.textContent = '取下'; } }, 2600);
          return;
        }
        const id = notes[readIdx].id;
        notes = notes.filter((x) => x.id !== id);
        persist(); syncTags();
        NW.sfx.play('whoosh');
        closeOverlay();
        if (notes.length) openReader(Math.min(readIdx, notes.length - 1));
        NW.toast('愿望收好了');
      });
    }
    $('.tr-wish').addEventListener('click', () => { NW.sfx.unlock && NW.sfx.unlock(); openComposer(); });
    $('.tr-read').addEventListener('click', () => openReader(0));
    /* ---------- boot ---------- */
    syncToggles(); syncMusic(); syncTags();
    layout();
    NW.loadImages().then((m) => { if (alive) imgs = m; });
    const startLoop = () => { if (alive && !raf) { last = 0; raf = requestAnimationFrame(loop); } };
    startLoop();
    let hintT = later(() => $('.tr-hint').classList.add('off'), 9000);
    // greet
    later(() => {
      if (!notes.length) NW.toast('树上空的 · 挂一张愿望试试');
      else { checkAch(); }
    }, 700);

    /* ---------- cleanup ---------- */
    return function cleanup() {
      alive = false;
      cancelAnimationFrame(raf); raf = 0;
      clearTimeout(hintT);
      timers.forEach((id) => clearTimeout(id)); timers.clear();
      mus.dispose();
      if (ro) { ro.disconnect(); ro = null; }
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('orientationchange', layout);
      cv.removeEventListener('pointerdown', onDown);
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('pointerup', onUp);
      cv.removeEventListener('pointercancel', onUp);
      cv.removeEventListener('pointerleave', onLeave);
      closeOverlay();
      root.remove();
    };
  }

  /* ------------------------------- register ------------------------------- */
  NW.register({
    id: ID, order: 9, name: '奶蛙许愿树', en: 'MochiTree',
    desc: '二十四只奶蛙倒挂等一个愿望',
    angle: 0, accent: '#d8a940',
    mount,
  });
})();
