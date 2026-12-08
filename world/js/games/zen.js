/* 奶蛙冥想 · Mochi Zen — breathing guide, focus pomodoro, generative ambience. */
(function () {
  'use strict';

  var ID = 'zen';
  var SERIF = '"Noto Serif SC","Source Han Serif SC","Songti SC",STSong,serif';
  var SANS = '-apple-system,"PingFang SC","Microsoft YaHei","Segoe UI",sans-serif';

  /* ---------------- data ---------------- */

  var SCENES = [
    { id: 'mist', name: '晨雾', en: 'MORNING MIST' },
    { id: 'window', name: '午后', en: 'AFTERNOON' },
    { id: 'dusk', name: '黄昏', en: 'DUSK' },
    { id: 'night', name: '星夜', en: 'STARRY NIGHT' },
  ];

  var PATTERNS = [
    { id: '478', tag: '4-7-8', name: '助眠', phases: [['吸气', 4], ['屏息', 7], ['呼气', 8]] },
    { id: 'box', tag: '4·4·4·4', name: '方形', phases: [['吸气', 4], ['屏息', 4], ['呼气', 4], ['屏息', 4]] },
    { id: 'free', tag: '5·5', name: '自然', phases: [['吸气', 5], ['呼气', 5]] },
  ];

  var SOUNDS = [
    { id: 'off', name: '静音' },
    { id: 'pad', name: '环境音' },
    { id: 'rain', name: '雨声' },
    { id: 'brown', name: '棕噪' },
  ];

  var ART = {
    mist: {
      sky: ['#f3f7f2', '#e6ede6', '#d6e1d8', '#c5d4ca'],
      glow: { x: .46, y: .2, r: .62, c: 'rgba(255,255,255,.72)' },
      disc: null, rays: 0, stars: 0, firefly: 0,
      hills: [
        { b: .58, a: .028, f: .8, p: .6, c: '#cbd8cf' },
        { b: .68, a: .04, f: 1.15, p: 2.4, c: '#b6c6bb' },
        { b: .8, a: .046, f: 1.7, p: 4.1, c: '#a2b5a9' },
        { b: .95, a: .034, f: 2.5, p: 5.6, c: '#8ba193' },
      ],
      cloud: 'rgba(255,255,255,.62)', mote: 'rgba(255,255,255,.92)', mist: 'rgba(245,249,245,.5)',
    },
    window: {
      sky: ['#fdf6e6', '#f9ecd2', '#f2dfbe', '#e8d3ab'],
      glow: { x: .76, y: .14, r: .55, c: 'rgba(255,228,168,.85)' },
      disc: { x: .78, y: .16, r: .05, c: 'rgba(255,248,226,.95)' }, rays: 1, stars: 0, firefly: 0,
      hills: [
        { b: .62, a: .024, f: .9, p: 1.1, c: '#e6d3ad' },
        { b: .72, a: .036, f: 1.3, p: 3, c: '#d9c39a' },
        { b: .84, a: .042, f: 1.8, p: 4.6, c: '#c9b088' },
        { b: .97, a: .03, f: 2.4, p: 6.1, c: '#b79c74' },
      ],
      cloud: 'rgba(255,250,236,.66)', mote: 'rgba(255,238,196,.95)', mist: 'rgba(255,241,214,.45)',
    },
    dusk: {
      sky: ['#f8dcba', '#eeb89f', '#c68f9c', '#8b7a94', '#6b6584'],
      glow: { x: .5, y: .62, r: .5, c: 'rgba(255,206,150,.8)' },
      disc: { x: .5, y: .66, r: .045, c: 'rgba(255,238,200,.95)' }, rays: 0, stars: 26, firefly: 0,
      hills: [
        { b: .66, a: .028, f: .85, p: .9, c: '#a98a9b' },
        { b: .75, a: .038, f: 1.2, p: 2.7, c: '#8d7289' },
        { b: .86, a: .044, f: 1.75, p: 4.4, c: '#6f5c78' },
        { b: .99, a: .03, f: 2.35, p: 5.9, c: '#554764' },
      ],
      cloud: 'rgba(255,226,206,.52)', mote: 'rgba(255,226,168,.6)', mist: 'rgba(255,214,180,.24)',
    },
    night: {
      sky: ['#2a3352', '#1a2138', '#101527', '#0a0d18'],
      glow: { x: .66, y: .18, r: .42, c: 'rgba(206,222,255,.44)' },
      disc: { x: .68, y: .18, r: .038, c: 'rgba(238,244,255,.95)' }, rays: 0, stars: 1, firefly: 1,
      hills: [
        { b: .64, a: .03, f: .8, p: .7, c: '#232b45' },
        { b: .73, a: .04, f: 1.15, p: 2.2, c: '#1b2237' },
        { b: .85, a: .045, f: 1.7, p: 4, c: '#141a2b' },
        { b: .99, a: .03, f: 2.3, p: 5.5, c: '#0e1220' },
      ],
      cloud: 'rgba(180,200,255,.18)', mote: 'rgba(255,206,90,.9)', mist: 'rgba(120,160,220,.14)',
    },
  };

  /* ---------------- css ---------------- */

  var CSS = [
    '.g-zen{position:absolute;inset:0;overflow:hidden;display:block;',
    '  --zn-ink:#1c1a15;--zn-paper:#f7f1e3;--zn-sub:rgba(28,26,21,.55);--zn-line:rgba(28,26,21,.14);',
    '  --zn-glass:rgba(252,247,236,.6);--zn-accent:#ec9e38;--zn-box:320px;--zn-frog:180px;',
    '  background:#0d0f18;color:var(--zn-ink);font-family:' + SANS + ';',
    '  -webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;}',
    '.g-zen[data-scene="mist"]{--zn-accent:#799e8c;}',
    '.g-zen[data-scene="window"]{--zn-accent:#d99a3e;}',
    '.g-zen[data-scene="dusk"]{--zn-accent:#c9715f;}',
    '.g-zen[data-scene="night"]{--zn-ink:#f2ebdb;--zn-paper:#14161f;--zn-sub:rgba(242,235,219,.62);',
    '  --zn-line:rgba(242,235,219,.18);--zn-glass:rgba(16,20,32,.55);--zn-accent:#f8ce46;}',

    '.g-zen canvas.zn-bg{position:absolute;inset:0;z-index:0;display:block;width:100%;height:100%;}',
    '.g-zen .zn-veil{position:absolute;inset:0;z-index:1;pointer-events:none;',
    '  background:radial-gradient(120% 88% at 50% 44%,rgba(255,255,255,0) 34%,rgba(52,42,24,.1) 70%,rgba(52,42,24,.26) 100%);}',
    '.g-zen[data-scene="night"] .zn-veil{background:radial-gradient(120% 88% at 50% 40%,rgba(255,255,255,0) 28%,rgba(3,5,14,.36) 66%,rgba(3,5,14,.74) 100%);}',
    '.g-zen .zn-grain{position:absolute;inset:0;z-index:1;pointer-events:none;opacity:.45;',
    '  background-image:radial-gradient(rgba(60,44,18,.14) .5px,transparent .7px);background-size:4px 4px;}',
    '.g-zen[data-scene="night"] .zn-grain{opacity:.22;background-image:radial-gradient(rgba(255,240,210,.18) .5px,transparent .7px);}',

    /* top bar */
    '.g-zen .zn-top{position:absolute;left:0;right:0;top:0;z-index:3;display:flex;align-items:flex-start;',
    '  justify-content:space-between;gap:12px;padding:16px 20px;pointer-events:none;',
    '  transition:opacity .55s cubic-bezier(.22,1,.36,1);}',
    '.g-zen.zn-idle .zn-top{opacity:0;}',
    '.g-zen .zn-k{font-size:9.5px;letter-spacing:.26em;text-transform:uppercase;color:var(--zn-sub);opacity:.85;}',
    '.g-zen .zn-time{font-family:' + SERIF + ';font-size:22px;line-height:1.2;margin-top:3px;',
    '  font-variant-numeric:tabular-nums;letter-spacing:.02em;color:var(--zn-ink);}',
    '.g-zen .zn-r{text-align:right;}',
    '.g-zen .zn-streak{font-size:11.5px;letter-spacing:.06em;line-height:1.5;color:var(--zn-sub);margin-top:4px;}',

    /* stage */
    '.g-zen .zn-stage{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;',
    '  align-items:center;justify-content:center;padding:58px 18px 176px;pointer-events:none;}',
    '.g-zen .zn-guide{display:flex;align-items:baseline;gap:9px;height:34px;margin-bottom:8px;',
    '  color:var(--zn-ink);opacity:.92;transition:opacity .5s cubic-bezier(.22,1,.36,1);}',
    '.g-zen .zn-guide b{font-family:' + SERIF + ';font-size:20px;font-weight:600;letter-spacing:.34em;text-indent:.34em;}',
    '.g-zen .zn-guide i{font-style:normal;font-family:' + SANS + ';font-size:11.5px;letter-spacing:.1em;',
    '  opacity:.45;font-variant-numeric:tabular-nums;}',
    '.g-zen.zn-idle .zn-guide,.g-zen.zn-focus .zn-guide{opacity:0;}',

    '.g-zen .zn-rig{position:relative;flex:0 0 auto;width:var(--zn-box);height:var(--zn-box);}',
    '.g-zen .zn-rig>*{position:absolute;}',
    '.g-zen .zn-arc{left:0;top:0;width:100%;height:100%;overflow:visible;}',
    '.g-zen .zn-arc circle{fill:none;}',
    '.g-zen .zn-arcbg{stroke:var(--zn-line);stroke-width:.45;}',
    '.g-zen .zn-arcfg{stroke:var(--zn-accent);stroke-width:.8;stroke-linecap:round;opacity:.85;',
    '  stroke-dasharray:295.31;stroke-dashoffset:295.31;transform:rotate(-90deg);transform-origin:50% 50%;',
    '  transition:stroke-dashoffset .3s linear;}',
    '.g-zen .zn-glow{left:50%;top:50%;width:74%;height:74%;border-radius:50%;transform:translate(-50%,-50%);',
    '  background:radial-gradient(closest-side,var(--zn-accent),transparent 72%);opacity:.16;filter:blur(8px);}',
    '.g-zen .zn-ring{left:0;top:0;width:100%;height:100%;border-radius:50%;',
    '  border:1px solid var(--zn-line);will-change:transform;transform:scale(.6);}',
    '.g-zen .zn-r1{opacity:.5;}',
    '.g-zen .zn-r2{opacity:.3;}',
    '.g-zen .zn-r3{opacity:.18;}',
    '.g-zen .zn-cushion{left:50%;top:calc(50% + var(--zn-frog) * .55);width:calc(var(--zn-frog) * 1.02);',
    '  height:calc(var(--zn-frog) * .19);transform:translate(-50%,0);border-radius:50%;filter:blur(3px);',
    '  background:radial-gradient(closest-side,rgba(48,34,10,.3),rgba(48,34,10,0) 78%);}',
    '.g-zen[data-scene="night"] .zn-cushion{background:radial-gradient(closest-side,rgba(0,0,0,.45),rgba(0,0,0,0) 78%);}',
    '.g-zen .zn-frogwrap{left:50%;top:calc(50% + var(--zn-frog) * .06);transform:translate(-50%,-50%);',
    '  pointer-events:auto;cursor:pointer;}',
    '.g-zen .zn-jit{display:block;transform-origin:50% 97%;}',
    '.g-zen .zn-jit .nw-frog{transform-origin:50% 97%;will-change:transform;backface-visibility:hidden;}',
    '.g-zen .zn-jit .nw-frog-body img{pointer-events:none;}',

    /* floating 齁齁齁 */
    '.g-zen .zn-ho{position:absolute;z-index:6;font-family:' + SERIF + ';font-size:15px;letter-spacing:.18em;',
    '  color:var(--zn-ink);pointer-events:none;text-shadow:0 2px 12px rgba(255,255,255,.55);',
    '  animation:znHo 1.15s cubic-bezier(.22,1,.36,1) forwards;}',
    '@keyframes znHo{0%{opacity:0;transform:translate(-50%,6px) scale(.9);}22%{opacity:1;}100%{opacity:0;transform:translate(-50%,-46px) scale(1.04);}}',
    '@keyframes znShake{0%,100%{transform:translate(0,0) rotate(0) scale(1,1);}',
    '  12%{transform:translate(-2px,1px) rotate(-2deg) scale(1.03,.96);}',
    '  24%{transform:translate(2px,-1px) rotate(2deg) scale(.97,1.04);}',
    '  38%{transform:translate(-2px,0) rotate(-1.4deg) scale(1.02,.98);}',
    '  52%{transform:translate(2px,1px) rotate(1.6deg) scale(.98,1.03);}',
    '  68%{transform:translate(-1px,-1px) rotate(-1deg) scale(1.02,.98);}',
    '  84%{transform:translate(1px,1px) rotate(.8deg) scale(1.01,.99);}}',
    '.g-zen .zn-jit.zn-shake{animation:znShake .78s cubic-bezier(.36,.07,.19,.97);}',

    /* dock */
    '.g-zen .zn-dock{position:absolute;left:0;right:0;bottom:0;z-index:3;display:flex;flex-direction:column;',
    '  gap:8px;align-items:center;padding:12px 14px calc(14px + env(safe-area-inset-bottom,0px));',
    '  transition:opacity .45s cubic-bezier(.22,1,.36,1),transform .45s cubic-bezier(.22,1,.36,1);}',
    '.g-zen.zn-idle .zn-dock{opacity:0;transform:translateY(12px);pointer-events:none;}',
    '.g-zen .zn-dockrow{display:flex;flex-wrap:wrap;gap:7px;align-items:center;justify-content:center;}',

    /* controls */
    '.g-zen .zn-chip{appearance:none;border:1px solid var(--zn-line);background:var(--zn-glass);color:var(--zn-sub);',
    '  font:inherit;font-size:12px;letter-spacing:.06em;padding:8px 13px;border-radius:99px;cursor:pointer;',
    '  -webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);',
    '  transition:background .3s,color .3s,border-color .3s,transform .3s cubic-bezier(.22,1,.36,1);}',
    '.g-zen .zn-chip:hover{transform:translateY(-1px);}',
    '.g-zen .zn-chip:active{transform:scale(.96);}',
    '.g-zen .zn-chip[aria-pressed="true"]{background:var(--zn-ink);color:var(--zn-paper);border-color:transparent;}',
    '.g-zen .zn-chip.zn-tiny{padding:6px 10px;font-size:11px;letter-spacing:.08em;}',
    '.g-zen .zn-btn{appearance:none;border:0;font:inherit;font-size:12.5px;letter-spacing:.12em;padding:11px 22px;',
    '  border-radius:99px;cursor:pointer;color:var(--zn-paper);background:var(--zn-ink);',
    '  box-shadow:0 14px 26px -18px rgba(20,16,6,.9);transition:transform .3s cubic-bezier(.34,1.56,.64,1),opacity .3s;}',
    '.g-zen .zn-btn:active{transform:scale(.96);}',
    '.g-zen .zn-btn.zn-ghost{background:var(--zn-glass);color:var(--zn-sub);border:1px solid var(--zn-line);box-shadow:none;}',

    /* overlay + panel */
    '.g-zen .zn-ov{position:absolute;inset:0;z-index:5;display:grid;place-items:center;padding:16px;',
    '  background:radial-gradient(120% 90% at 50% 8%,rgba(255,255,255,.16),rgba(20,18,12,.2));',
    '  transition:opacity .55s cubic-bezier(.22,1,.36,1),visibility 0s .55s;}',
    '.g-zen[data-scene="night"] .zn-ov{background:radial-gradient(120% 90% at 50% 8%,rgba(120,150,220,.08),rgba(4,6,14,.45));}',
    '.g-zen .zn-ov.zn-gone{opacity:0;visibility:hidden;pointer-events:none;}',
    '.g-zen .zn-panel{width:min(430px,100%);max-height:100%;overflow:auto;-webkit-overflow-scrolling:touch;',
    '  border-radius:26px;padding:22px 20px 20px;background:var(--zn-glass);border:1px solid var(--zn-line);',
    '  color:var(--zn-ink);-webkit-backdrop-filter:blur(22px) saturate(120%);backdrop-filter:blur(22px) saturate(120%);',
    '  box-shadow:0 34px 70px -44px rgba(20,14,0,.65);transform:translateY(10px) scale(.985);',
    '  transition:transform .6s cubic-bezier(.34,1.56,.64,1);}',
    '.g-zen .zn-ov.zn-in .zn-panel{transform:none;}',
    '.g-zen .zn-kick{font-size:9.5px;letter-spacing:.3em;text-transform:uppercase;color:var(--zn-sub);opacity:.85;}',
    '.g-zen .zn-ttl{font-family:' + SERIF + ';font-weight:600;font-size:clamp(22px,6.2vw,28px);line-height:1.25;',
    '  letter-spacing:.02em;margin:9px 0 7px;}',
    '.g-zen .zn-desc{font-size:12.5px;line-height:1.75;color:var(--zn-sub);margin:0;}',
    '.g-zen .zn-lab{font-size:9.5px;letter-spacing:.24em;text-transform:uppercase;color:var(--zn-sub);',
    '  opacity:.8;margin:15px 0 7px;}',
    '.g-zen .zn-row{display:flex;flex-wrap:wrap;gap:7px;}',
    '.g-zen .zn-start{display:block;width:100%;margin-top:18px;padding:14px;border-radius:99px;border:0;cursor:pointer;',
    '  font:inherit;font-size:14px;letter-spacing:.2em;color:#3a2c07;',
    '  background:linear-gradient(180deg,#f9d766,#efbd36);box-shadow:0 18px 34px -22px rgba(180,130,20,.95);',
    '  transition:transform .3s cubic-bezier(.34,1.56,.64,1);}',
    '.g-zen .zn-start:active{transform:scale(.98);}',
    '.g-zen .zn-stats{display:flex;gap:22px;margin-top:16px;padding-top:14px;border-top:1px dashed var(--zn-line);}',
    '.g-zen .zn-stat span{font-size:9.5px;letter-spacing:.18em;text-transform:uppercase;color:var(--zn-sub);opacity:.85;}',
    '.g-zen .zn-stat b{display:block;font-family:' + SERIF + ';font-size:19px;font-variant-numeric:tabular-nums;margin-top:3px;}',
    '.g-zen .zn-big{font-family:' + SERIF + ';font-size:clamp(40px,13vw,54px);line-height:1;letter-spacing:.01em;',
    '  font-variant-numeric:tabular-nums;margin:6px 0 2px;}',
    '.g-zen .zn-big em{font-style:normal;font-size:.4em;letter-spacing:.18em;margin-left:8px;opacity:.55;}',
    '.g-zen .zn-tags{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px;}',
    '.g-zen .zn-tag{font-size:11.5px;letter-spacing:.06em;color:var(--zn-sub);border:1px solid var(--zn-line);',
    '  border-radius:99px;padding:5px 11px;}',
    '.g-zen .zn-again{display:flex;gap:9px;margin-top:18px;}',
    '.g-zen .zn-again .zn-btn{flex:1;padding:13px 12px;text-align:center;}',

    '@media (max-width:430px){',
    '  .g-zen .zn-panel{padding:18px 16px 16px;border-radius:22px;}',
    '  .g-zen .zn-chip{font-size:11.5px;padding:7px 11px;}',
    '  .g-zen .zn-time{font-size:19px;}',
    '  .g-zen .zn-desc{font-size:12px;}',
    '}',
    '@media (max-height:560px){',
    '  .g-zen .zn-guide{height:24px;margin-bottom:2px;}',
    '  .g-zen .zn-guide b{font-size:16px;}',
    '  .g-zen .zn-top{padding:10px 14px;}',
    '}',
    '@media (prefers-reduced-motion:reduce){',
    '  .g-zen .zn-jit.zn-shake{animation-duration:.4s;}',
    '}',
  ].join('\n');

  function injectStyle() {
    if (document.getElementById('style-' + ID)) return;
    var s = document.createElement('style');
    s.id = 'style-' + ID;
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ---------------- small helpers ---------------- */

  function easeSine(f) { return 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, f))); }

  function mmss(ms) {
    var t = Math.max(0, Math.ceil(ms / 1000));
    var m = Math.floor(t / 60);
    var s = t % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function ymd(d) {
    return d.getFullYear() + '-' + (d.getMonth() + 1 < 10 ? '0' : '') + (d.getMonth() + 1) + '-' + (d.getDate() < 10 ? '0' : '') + d.getDate();
  }

  function patternById(id) {
    for (var i = 0; i < PATTERNS.length; i++) if (PATTERNS[i].id === id) return PATTERNS[i];
    return PATTERNS[0];
  }

  function sceneById(id) {
    for (var i = 0; i < SCENES.length; i++) if (SCENES[i].id === id) return SCENES[i];
    return SCENES[2];
  }

  function soundById(id) {
    for (var i = 0; i < SOUNDS.length; i++) if (SOUNDS[i].id === id) return SOUNDS[i];
    return SOUNDS[0];
  }

  /** Breathing phase at a point in time (ms into session). */
  function breathAt(ms, pattern) {
    var ph = pattern.phases, cycle = 0, i;
    for (i = 0; i < ph.length; i++) cycle += ph[i][1];
    var t = (ms / 1000) % cycle;
    if (t < 0) t += cycle;
    var acc = 0, idx = 0;
    for (i = 0; i < ph.length; i++) {
      if (t < acc + ph[i][1]) { idx = i; break; }
      acc += ph[i][1];
      if (i === ph.length - 1) { idx = ph.length - 1; acc = cycle - ph[i][1]; }
    }
    var dur = ph[idx][1];
    var frac = Math.max(0, Math.min(1, (t - acc) / dur));
    return { i: idx, label: ph[idx][0], dur: dur, frac: frac, left: Math.ceil(dur * (1 - frac)), cycle: cycle };
  }

  /* ---------------- mount ---------------- */

  function mount(el) {
    injectStyle();

    var NW = window.NW;
    var root = document.createElement('div');
    root.className = 'g-zen zn-idle';
    el.appendChild(root);

    /* ---- settings (persisted) ---- */
    var s = {
      mode: NW.store.get('zen.mode', 'breath') === 'focus' ? 'focus' : 'breath',
      scene: sceneById(NW.store.get('zen.scene', 'dusk')).id,
      pattern: patternById(NW.store.get('zen.pattern', '478')).id,
      len: [1, 3, 5].indexOf(NW.store.get('zen.len', 3)) >= 0 ? NW.store.get('zen.len', 3) : 3,
      focusLen: [25, 50].indexOf(NW.store.get('zen.focusLen', 25)) >= 0 ? NW.store.get('zen.focusLen', 25) : 25,
      sound: soundById(NW.store.get('zen.sound', 'pad')).id,
    };
    function save(k, v) { NW.store.set('zen.' + k, v); }

    /* ---- runtime ---- */
    var rt = {
      playing: false, paused: false, raf: 0, last: 0, t0: 0, acc: 0, total: 0,
      angle: 0, angleTarget: 0, mountAt: performance.now(), clock: '', arcP: -1,
    };
    var par = { x: 0, y: 0, tx: 0, ty: 0 };
    var dead = false;
    var timers = [];
    function later(fn, ms) {
      var id = setTimeout(function () {
        var at = timers.indexOf(id);
        if (at >= 0) timers.splice(at, 1);
        if (!dead) fn();
      }, ms);
      timers.push(id);
      return id;
    }

    /* ---- dom ---- */
    root.innerHTML = [
      '<canvas class="zn-bg"></canvas>',
      '<div class="zn-veil"></div>',
      '<div class="zn-grain"></div>',
      '<div class="zn-top">',
      '  <div><div class="zn-k" data-kicker>呼吸中</div><div class="zn-time" data-time>03:00</div></div>',
      '  <div class="zn-r"><div class="zn-k">Mindful</div><div class="zn-streak" data-streak></div></div>',
      '</div>',
      '<div class="zn-stage">',
      '  <div class="zn-guide" data-guide><b data-glabel>吸气</b><i data-gleft>4</i></div>',
      '  <div class="zn-rig">',
      '    <svg class="zn-arc" viewBox="0 0 100 100" aria-hidden="true">',
      '      <circle class="zn-arcbg" cx="50" cy="50" r="47"></circle>',
      '      <circle class="zn-arcfg" data-arc cx="50" cy="50" r="47"></circle>',
      '    </svg>',
      '    <div class="zn-glow"></div>',
      '    <i class="zn-ring zn-r1"></i><i class="zn-ring zn-r2"></i><i class="zn-ring zn-r3"></i>',
      '    <div class="zn-cushion"></div>',
      '    <div class="zn-frogwrap"><div class="zn-jit"></div></div>',
      '  </div>',
      '</div>',
      '<div class="zn-dock" data-dock></div>',
      '<div class="zn-ov" data-ov><div class="zn-panel" data-panel></div></div>',
    ].join('');

    var cv = root.querySelector('.zn-bg');
    var cx = cv.getContext('2d');
    var stage = root.querySelector('.zn-stage');
    var dock = root.querySelector('[data-dock]');
    var arcEl = root.querySelector('[data-arc]');
    var guideB = root.querySelector('[data-glabel]');
    var guideI = root.querySelector('[data-gleft]');
    var timeEl = root.querySelector('[data-time]');
    var kickEl = root.querySelector('[data-kicker]');
    var streakEl = root.querySelector('[data-streak]');
    var ov = root.querySelector('[data-ov]');
    var panel = root.querySelector('[data-panel]');
    var jit = root.querySelector('.zn-jit');
    var frogWrap = root.querySelector('.zn-frogwrap');
    var ring1 = root.querySelector('.zn-r1');
    var ring2 = root.querySelector('.zn-r2');
    var ring3 = root.querySelector('.zn-r3');

    var frog = NW.makeFrog({ angle: 0, size: 180, shadow: false });
    jit.appendChild(frog);

    root.setAttribute('data-scene', s.scene);
    root.classList.toggle('zn-focus', s.mode === 'focus');

    /* ---- audio ---- */
    function makeAudio() {
      var c = null, master = null, padBus = null, padNodes = [], rainNode = null, brownNode = null, disposed = false;

      function ensure() {
        if (c || disposed) return c;
        var A = window.AudioContext || window.webkitAudioContext;
        if (!A) return null;
        try { c = new A(); } catch (e) { c = null; return null; }
        master = c.createGain(); master.gain.value = 0.0001; master.connect(c.destination);
        padBus = c.createGain(); padBus.gain.value = 0.0001; padBus.connect(master);
        var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 760; lp.Q.value = 0.5;
        lp.connect(padBus);
        var base = [110, 164.81, 220, 277.18, 329.63];
        var vols = [0.34, 0.22, 0.2, 0.13, 0.08];
        for (var i = 0; i < base.length; i++) {
          var o = c.createOscillator();
          o.type = (i % 2) ? 'triangle' : 'sine';
          o.frequency.value = base[i];
          o.detune.value = (i - 2) * 5;
          var g = c.createGain(); g.gain.value = vols[i];
          o.connect(g); g.connect(lp); o.start();
          padNodes.push(o);
          var lfo = c.createOscillator(); lfo.frequency.value = 0.028 + i * 0.011;
          var lg = c.createGain(); lg.gain.value = vols[i] * 0.6;
          lfo.connect(lg); lg.connect(g.gain); lfo.start();
          padNodes.push(lfo);
        }
        var fl = c.createOscillator(); fl.frequency.value = 0.019;
        var fg = c.createGain(); fg.gain.value = 240;
        fl.connect(fg); fg.connect(lp.frequency); fl.start(); padNodes.push(fl);
        return c;
      }

      function ramp(param, target, sec) {
        if (!param || !c) return;
        try {
          var now = c.currentTime;
          param.cancelScheduledValues(now);
          param.setTargetAtTime(target, now, Math.max(0.02, sec / 3));
        } catch (e) {}
      }

      function noiseBuffer(kind) {
        var len = Math.floor(c.sampleRate * 4);
        var b = c.createBuffer(1, len, c.sampleRate);
        var d = b.getChannelData(0);
        var i;
        if (kind === 'brown') {
          var last = 0;
          for (i = 0; i < len; i++) { var w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.4; }
        } else {
          for (i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        }
        return b;
      }

      function makeNoise(kind) {
        if (!c) return null;
        var src = c.createBufferSource();
        src.buffer = noiseBuffer(kind);
        src.loop = true;
        var g = c.createGain(); g.gain.value = 0.0001;
        if (kind === 'rain') {
          var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 0.6;
          var hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 520;
          src.connect(bp); bp.connect(hp); hp.connect(g);
        } else {
          var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; lp.Q.value = 0.4;
          src.connect(lp); lp.connect(g);
        }
        g.connect(master);
        try { src.start(); } catch (e) { return null; }
        return { src: src, g: g };
      }

      function apply(sound) {
        if (!c) return;
        ramp(padBus.gain, sound === 'off' ? 0.0001 : 0.7, 1.8);
        if (sound === 'rain' && !rainNode) rainNode = makeNoise('rain');
        if (sound === 'brown' && !brownNode) brownNode = makeNoise('brown');
        if (rainNode) ramp(rainNode.g.gain, sound === 'rain' ? 0.5 : 0.0001, 1.4);
        if (brownNode) ramp(brownNode.g.gain, sound === 'brown' ? 0.8 : 0.0001, 1.4);
      }

      return {
        start: function (sound) {
          try {
            if (!ensure()) return;
            if (c.state === 'suspended') c.resume().catch(function () {});
            var now = c.currentTime;
            master.gain.cancelScheduledValues(now);
            master.gain.setTargetAtTime(0.55, now, 1.1);
            apply(sound);
          } catch (e) {}
        },
        apply: apply,
        dispose: function () {
          if (disposed) return;
          disposed = true;
          if (!c) return;
          var ctx = c;
          try {
            master.gain.cancelScheduledValues(ctx.currentTime);
            master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), ctx.currentTime);
            master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.28);
          } catch (e) {}
          setTimeout(function () {
            for (var i = 0; i < padNodes.length; i++) {
              try { padNodes[i].stop(); } catch (e) {}
              try { padNodes[i].disconnect(); } catch (e) {}
            }
            var ns = [rainNode, brownNode];
            for (var j = 0; j < ns.length; j++) {
              if (!ns[j]) continue;
              try { ns[j].src.stop(); } catch (e) {}
              try { ns[j].g.disconnect(); } catch (e) {}
            }
            padNodes = []; rainNode = null; brownNode = null;
            try { ctx.close(); } catch (e) {}
          }, 1200);
        },
      };
    }
    var audio = makeAudio();

    /* ---- scene canvas ---- */
    var W = 0, H = 0, DPR = 1;
    var motes = [], stars = [], clouds = [];
    var cache = { key: '', sky: null, glow: null, disc: null, cloud: null, mist: null, rays: null };

    function seedWorld() {
      var rnd = NW.rng(20260207);
      motes = []; stars = []; clouds = [];
      var n = Math.round((W * H) / 24000);
      n = Math.max(16, Math.min(64, n));
      var i;
      for (i = 0; i < n; i++) {
        motes.push({
          x: rnd() * W, y: rnd() * H, r: 0.6 + rnd() * 1.7,
          vy: -(3 + rnd() * 9), vx: (rnd() - 0.5) * 7,
          a: 0.16 + rnd() * 0.5, ph: rnd() * 6.283, sp: 0.4 + rnd() * 0.9, sw: 3 + rnd() * 7,
        });
      }
      for (i = 0; i < 130; i++) {
        stars.push({ x: rnd() * W, y: rnd() * H * 0.78, r: 0.35 + rnd() * 1.15, ph: rnd() * 6.283, sp: 0.3 + rnd() * 1.4 });
      }
      for (i = 0; i < 7; i++) {
        clouds.push({ x: rnd() * W, y: H * (0.08 + rnd() * 0.42), w: W * (0.24 + rnd() * 0.42), h: H * (0.045 + rnd() * 0.06), v: 2 + rnd() * 5, a: 0.05 + rnd() * 0.13 });
      }
    }

    function resizeCanvas() {
      var w = el.clientWidth || 360;
      var h = el.clientHeight || 640;
      if (w === W && h === H) return;
      W = w; H = h;
      DPR = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * DPR);
      cv.height = Math.round(H * DPR);
      cx.setTransform(DPR, 0, 0, DPR, 0, 0);
      seedWorld();
      cache.key = '';
    }

    function ensureCache() {
      var key = s.scene + '|' + W + 'x' + H;
      if (cache.key === key) return;
      cache.key = key;
      var art = ART[s.scene];
      var i;
      var sky = cx.createLinearGradient(0, 0, W * 0.1, H);
      for (i = 0; i < art.sky.length; i++) sky.addColorStop(i / (art.sky.length - 1), art.sky[i]);
      cache.sky = sky;
      var gx = art.glow.x * W, gy = art.glow.y * H;
      var gl = cx.createRadialGradient(gx, gy, 0, gx, gy, art.glow.r * Math.max(W, H));
      gl.addColorStop(0, art.glow.c);
      gl.addColorStop(1, 'rgba(0,0,0,0)');
      cache.glow = gl;
      if (art.disc) {
        var dx = art.disc.x * W, dy = art.disc.y * H;
        var dg = cx.createRadialGradient(dx, dy, 0, dx, dy, Math.max(W, H) * 0.36);
        dg.addColorStop(0, art.disc.c);
        dg.addColorStop(0.12, art.disc.c.replace(/[\d.]+\)$/, '0.35)'));
        dg.addColorStop(1, 'rgba(0,0,0,0)');
        cache.disc = dg;
      } else cache.disc = null;
      var cg = cx.createRadialGradient(0, 0, 0, 0, 0, 1);
      cg.addColorStop(0, art.cloud);
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      cache.cloud = cg;
      var mg = cx.createLinearGradient(0, H * 0.34, 0, H);
      mg.addColorStop(0, 'rgba(0,0,0,0)');
      mg.addColorStop(1, art.mist);
      cache.mist = mg;
      var rg = cx.createLinearGradient(W, -H * 0.1, W * 0.1, H);
      rg.addColorStop(0, 'rgba(255,242,208,.5)');
      rg.addColorStop(1, 'rgba(255,242,208,0)');
      cache.rays = rg;
    }

    function drawScene(t, dt) {
      var art = ART[s.scene];
      ensureCache();
      var i;

      cx.fillStyle = cache.sky;
      cx.fillRect(0, 0, W, H);
      cx.fillStyle = cache.glow;
      cx.fillRect(0, 0, W, H);

      if (art.stars) {
        var count = art.stars === 1 ? stars.length : Math.round(stars.length * 0.24);
        for (i = 0; i < count; i++) {
          var st = stars[i];
          var tw = 0.5 + 0.5 * Math.sin(t * st.sp + st.ph);
          cx.globalAlpha = (0.2 + 0.7 * tw) * (art.stars === 1 ? 1 : 0.8);
          cx.fillStyle = '#fbf7ec';
          cx.beginPath();
          cx.arc(st.x + par.x * 9 * st.r, st.y + par.y * 7 * st.r, st.r, 0, 6.2832);
          cx.fill();
        }
        cx.globalAlpha = 1;
      }

      if (cache.disc) {
        cx.fillStyle = cache.disc;
        cx.fillRect(0, 0, W, H);
      }

      if (art.rays) {
        cx.save();
        cx.globalCompositeOperation = 'lighter';
        cx.fillStyle = cache.rays;
        for (i = 0; i < 3; i++) {
          cx.save();
          cx.translate(W * (0.46 + i * 0.14), -H * 0.12);
          cx.rotate(0.5 + i * 0.07);
          cx.globalAlpha = 0.24 + 0.16 * (0.5 + 0.5 * Math.sin(t * 0.18 + i));
          cx.fillRect(-W * 0.05, 0, W * 0.1, H * 1.7);
          cx.restore();
        }
        cx.restore();
      }

      /* clouds */
      for (i = 0; i < clouds.length; i++) {
        var cl = clouds[i];
        var span = W + cl.w * 2;
        var cxp = ((cl.x + t * cl.v + par.x * 12) % span + span) % span - cl.w;
        cx.save();
        cx.globalAlpha = cl.a;
        cx.translate(cxp, cl.y + par.y * 9);
        cx.scale(cl.w, cl.h);
        cx.fillStyle = cache.cloud;
        cx.beginPath();
        cx.arc(0, 0, 1, 0, 6.2832);
        cx.fill();
        cx.restore();
      }

      /* hills */
      for (var L = 0; L < art.hills.length; L++) {
        var hl = art.hills[L];
        var shift = -par.x * 11 * hl.f;
        cx.beginPath();
        cx.moveTo(shift - 40, H + 4);
        for (var x = -40; x <= W + 40; x += 14) {
          var nx = x / Math.max(1, W);
          var y = H * hl.b
            - H * hl.a * (Math.sin(nx * hl.f * 6.283 + hl.p + t * 0.02) * 0.68
              + Math.sin(nx * hl.f * 2.3 + hl.p * 1.9 - t * 0.014) * 0.32)
            + par.y * 11 * hl.f;
          cx.lineTo(x + shift, y);
        }
        cx.lineTo(W + shift + 40, H + 4);
        cx.closePath();
        cx.fillStyle = hl.c;
        cx.fill();
      }

      cx.fillStyle = cache.mist;
      cx.fillRect(0, 0, W, H);

      /* motes / fireflies */
      for (i = 0; i < motes.length; i++) {
        var m = motes[i];
        m.y += m.vy * dt;
        m.x += (m.vx + Math.sin(t * m.sp + m.ph) * m.sw) * dt;
        if (m.y < -14) { m.y = H + 14; m.x = Math.random() * W; }
        if (m.x < -14) m.x = W + 14;
        else if (m.x > W + 14) m.x = -14;
        var a = (art.firefly ? (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * m.sp * 1.8 + m.ph))) : 1) * m.a;
        var px = m.x + par.x * 16;
        var py = m.y + par.y * 12;
        if (art.firefly) {
          cx.globalAlpha = a * 0.24;
          cx.fillStyle = 'rgba(255,198,84,.9)';
          cx.beginPath();
          cx.arc(px, py, m.r * 4.6, 0, 6.2832);
          cx.fill();
        }
        cx.globalAlpha = a;
        cx.fillStyle = art.mote;
        cx.beginPath();
        cx.arc(px, py, m.r, 0, 6.2832);
        cx.fill();
      }
      cx.globalAlpha = 1;
    }

    /* ---- layout ---- */
    function layout() {
      if (dead) return;
      var w = el.clientWidth || 360;
      var h = el.clientHeight || 640;
      var dockH = dock.offsetHeight || 0;
      var topPad = h < 560 ? 46 : 58;
      var botPad = dockH + 20;
      var avail = Math.max(140, h - topPad - botPad - 42);
      var box = Math.min(avail, w * 0.84, 430);
      box = Math.max(132, Math.round(box));
      var frogH = Math.round(Math.min(box * 0.56, 240));
      root.style.setProperty('--zn-box', box + 'px');
      root.style.setProperty('--zn-frog', frogH + 'px');
      frog.style.setProperty('--size', frogH + 'px');
      stage.style.paddingTop = topPad + 'px';
      stage.style.paddingBottom = botPad + 'px';
      resizeCanvas();
    }

    /* ---- stat helpers ---- */
    function minutesTotal() { return NW.store.get('zen.minutes', 0) || 0; }
    function sessionsTotal() { return NW.store.get('zen.sessions', 0) || 0; }

    function currentStreak() {
      var st = NW.store.get('zen.streak', null);
      if (!st || !st.last || !st.n) return 0;
      var today = ymd(new Date());
      if (st.last === today) return st.n;
      var y = new Date(); y.setDate(y.getDate() - 1);
      if (st.last === ymd(y)) return st.n;
      return 0;
    }

    function touchStreak() {
      var today = ymd(new Date());
      var st = NW.store.get('zen.streak', null);
      if (!st || !st.last) st = { last: today, n: 1 };
      else if (st.last !== today) {
        var prev = new Date(st.last + 'T00:00:00');
        var now = new Date(today + 'T00:00:00');
        var diff = Math.round((now - prev) / 86400000);
        st = { last: today, n: diff === 1 ? (st.n || 1) + 1 : 1 };
      }
      NW.store.set('zen.streak', st);
      return st.n;
    }

    function addMinutes(n) {
      if (n <= 0) return;
      NW.store.set('zen.minutes', minutesTotal() + n);
      NW.store.set('zen.sessions', sessionsTotal() + 1);
    }

    function streakText() {
      var mins = minutesTotal();
      var st = currentStreak();
      return '累计 ' + mins + ' 分钟' + (st > 0 ? ' · 连续 ' + st + ' 天' : '');
    }
    function updateTop() {
      streakEl.textContent = streakText();
      if (!rt.playing) {
        timeEl.textContent = mmss((s.mode === 'focus' ? s.focusLen : s.len) * 60000);
        kickEl.textContent = s.mode === 'focus' ? '专注' : '呼吸';
      }
    }

    /* ---- dock ---- */
    function soundLabel() { return soundById(s.sound).name; }
    function sceneChipsHTML(tiny) {
      var cls = 'zn-chip' + (tiny ? ' zn-tiny' : '');
      var out = '';
      for (var i = 0; i < SCENES.length; i++) {
        out += '<button class="' + cls + '" data-scene="' + SCENES[i].id + '" aria-pressed="'
          + (s.scene === SCENES[i].id ? 'true' : 'false') + '">' + SCENES[i].name + '</button>';
      }
      return out;
    }
    function renderDock() {
      dock.innerHTML = [
        '<div class="zn-dockrow">' + sceneChipsHTML(true) + '</div>',
        '<div class="zn-dockrow">',
        '  <button class="zn-btn" data-pause>' + (rt.paused ? '继续' : '暂停') + '</button>',
        '  <button class="zn-btn zn-ghost" data-end>结束</button>',
        '  <button class="zn-chip zn-tiny" data-cycle-sound>' + soundLabel() + '</button>',
        '</div>',
      ].join('');
    }

    /* ---- overlays ---- */
    function chipRow(attr, items, isOn, val) {
      var out = '';
      for (var i = 0; i < items.length; i++) {
        out += '<button class="zn-chip" ' + attr + '="' + items[i].id + '" aria-pressed="'
          + (isOn(items[i].id) ? 'true' : 'false') + '">' + (val ? val(items[i]) : items[i].name) + '</button>';
      }
      return out;
    }
    function soundOptions() {
      var out = '';
      for (var i = 0; i < SOUNDS.length; i++) {
        out += '<button class="zn-chip" data-sound="' + SOUNDS[i].id + '" aria-pressed="'
          + (s.sound === SOUNDS[i].id ? 'true' : 'false') + '">' + SOUNDS[i].name + '</button>';
      }
      return out;
    }

    function renderIntro() {
      var isFocus = s.mode === 'focus';
      var sc = sceneById(s.scene);
      panel.innerHTML = [
        '<div class="zn-kick">NAIWA ZEN · 抱手手模式</div>',
        '<h2 class="zn-ttl">吸气，憋住，别笑</h2>',
        '<p class="zn-desc">奶蛙坐上垫子，抱着手手，一脸得意。<br>看着像入定了，其实在憋笑，憋到发抖。</p>',

        '<div class="zn-lab">模式</div>',
        '<div class="zn-row">',
        '  <button class="zn-chip" data-mode="breath" aria-pressed="' + (!isFocus) + '">呼吸</button>',
        '  <button class="zn-chip" data-mode="focus" aria-pressed="' + isFocus + '">专注</button>',
        '</div>',

        isFocus ? '' : '<div class="zn-lab">呼吸节奏</div><div class="zn-row">' + chipRow('data-pattern', PATTERNS, function (id) { return s.pattern === id; }, function (p) { return p.tag + ' ' + p.name; }) + '</div>',

        '<div class="zn-lab">' + (isFocus ? '番茄长度' : '时长') + '</div>',
        '<div class="zn-row">',
        isFocus
          ? '<button class="zn-chip" data-flen="25" aria-pressed="' + (s.focusLen === 25) + '">25 分钟</button>'
            + '<button class="zn-chip" data-flen="50" aria-pressed="' + (s.focusLen === 50) + '">50 分钟</button>'
          : '<button class="zn-chip" data-len="1" aria-pressed="' + (s.len === 1) + '">1 分钟</button>'
            + '<button class="zn-chip" data-len="3" aria-pressed="' + (s.len === 3) + '">3 分钟</button>'
            + '<button class="zn-chip" data-len="5" aria-pressed="' + (s.len === 5) + '">5 分钟</button>',
        '</div>',

        '<div class="zn-lab">场景 · ' + sc.en + '</div>',
        '<div class="zn-row">' + sceneChipsHTML(false) + '</div>',

        '<div class="zn-lab">声音</div>',
        '<div class="zn-row">' + soundOptions() + '</div>',

        '<button class="zn-start" data-start>' + (isFocus ? '开始专注' : '开始呼吸') + '</button>',

        '<div class="zn-stats">',
        '  <div class="zn-stat"><span>累计</span><b>' + minutesTotal() + ' 分</b></div>',
        '  <div class="zn-stat"><span>连续</span><b>' + currentStreak() + ' 天</b></div>',
        '  <div class="zn-stat"><span>坐过</span><b>' + sessionsTotal() + ' 次</b></div>',
        '</div>',
      ].join('');
    }

    function renderResult(o) {
      var title = o.completed
        ? (s.mode === 'focus' ? '专注完了，可以摸奶蛙了' : '这一坐，稳得离谱')
        : (o.mins > 0 ? '提前收工，也算数' : '这一坐，短得离谱');
      var line = o.completed
        ? (s.mode === 'focus' ? '奶蛙背对你 ' + o.mins + ' 分钟，一次都没回头。' : '呼吸这件事，奶蛙抱着手手就做完了。')
        : (o.mins > 0
          ? '奶蛙说：坐下就不亏，这一坐记 ' + o.mins + ' 分钟。'
          : '奶蛙说：满一分钟才记账，下次多坐一会儿。');
      var tags = [
        o.coins > 0 ? '+' + o.coins + ' 奶豆' : '没有奶豆',
        '累计 ' + minutesTotal() + ' 分钟',
        '连续 ' + currentStreak() + ' 天',
      ];
      panel.innerHTML = [
        '<div class="zn-kick">' + (o.completed ? 'COMPLETED · 抱手手完毕' : 'PAUSED · 提前结束') + '</div>',
        '<h2 class="zn-ttl">' + title + '</h2>',
        '<div class="zn-big">' + o.mins + '<em>分钟</em></div>',
        '<p class="zn-desc">' + line + '</p>',
        '<div class="zn-tags">' + tags.map(function (x) { return '<span class="zn-tag">' + x + '</span>'; }).join('') + '</div>',
        '<div class="zn-again">',
        '  <button class="zn-btn" data-again>再来一次</button>',
        '  <button class="zn-btn zn-ghost" data-settings>回到设置</button>',
        '</div>',
      ].join('');
    }

    function hideOverlay() {
      ov.classList.remove('zn-in');
      ov.classList.add('zn-gone');
    }

    /* ---- breathing visuals ---- */
    var lastGuide = '', lastLeft = -1;
    function applyBreath(b, pat) {
      var prevLabel = b.i > 0 ? pat.phases[b.i - 1][0] : pat.phases[pat.phases.length - 1][0];
      var v;
      if (b.label === '吸气') v = 0.62 + 0.38 * easeSine(b.frac);
      else if (b.label === '呼气') v = 1 - 0.38 * easeSine(b.frac);
      else v = prevLabel === '吸气' ? 1 : 0.62;
      var k = (v - 0.62) / 0.38;
      var sy = 0.97 + 0.08 * k;
      var sx = 1.06 - 0.09 * k;
      frog.style.transform = 'scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')';
      ring1.style.transform = 'scale(' + (v * 1).toFixed(3) + ')';
      ring2.style.transform = 'scale(' + (v * 0.86).toFixed(3) + ')';
      ring3.style.transform = 'scale(' + (v * 0.7).toFixed(3) + ')';
      if (b.label !== lastGuide || b.left !== lastLeft) {
        lastGuide = b.label;
        lastLeft = b.left;
        guideB.textContent = b.label;
        guideI.textContent = String(b.left);
      }
    }

    function applyIdleVisual(t) {
      var s0 = 0.9 + 0.1 * (0.5 + 0.5 * Math.sin(t * 0.7));
      frog.style.transform = 'scale(1,1)';
      ring1.style.transform = 'scale(' + s0.toFixed(3) + ')';
      ring2.style.transform = 'scale(' + (s0 * 0.88).toFixed(3) + ')';
      ring3.style.transform = 'scale(' + (s0 * 0.74).toFixed(3) + ')';
    }

    /* ---- session control ---- */
    function elapsedNow() {
      if (!rt.playing) return rt.acc;
      return rt.paused ? rt.acc : rt.acc + (performance.now() - rt.t0);
    }
    function totalMs() { return (s.mode === 'focus' ? s.focusLen : s.len) * 60000; }

    function start() {
      NW.sfx.unlock && NW.sfx.unlock();
      audio.start(s.sound);
      rt.playing = true;
      rt.paused = false;
      rt.acc = 0;
      rt.t0 = performance.now();
      rt.total = totalMs();
      rt.angleTarget = s.mode === 'focus' ? 180 : 0;
      rt.clock = '';
      rt.arcP = -1;
      root.classList.remove('zn-idle');
      root.classList.toggle('zn-focus', s.mode === 'focus');
      hideOverlay();
      renderDock();
      updateTop();
      timeEl.textContent = mmss(rt.total);
      kickEl.textContent = s.mode === 'focus' ? '专注中' : '呼吸中';
      if (!rt.raf) rt.raf = requestAnimationFrame(loop);
    }

    function togglePause() {
      if (!rt.playing) return;
      if (rt.paused) {
        rt.paused = false;
        rt.t0 = performance.now();
        kickEl.textContent = s.mode === 'focus' ? '专注中' : '呼吸中';
      } else {
        rt.acc = elapsedNow();
        rt.paused = true;
        kickEl.textContent = '已暂停';
      }
      renderDock();
    }

    function finish(completed) {
      if (!rt.playing) return;
      var elapsed = Math.min(elapsedNow(), rt.total);
      rt.playing = false;
      rt.paused = false;

      var fullMins = Math.round(rt.total / 60000);
      var mins = completed ? fullMins : Math.floor(elapsed / 60000);
      var coins = 0;
      if (s.mode === 'breath') coins = completed ? fullMins * 2 : mins * 2;
      else coins = completed ? 10 : 0;

      rt.angleTarget = 0;

      if (completed) {
        touchStreak();
        chime();
      }
      addMinutes(mins);
      if (coins > 0) NW.addCoins(coins);
      NW.recordScore(ID, mins);

      var total = minutesTotal();
      if (sessionsTotal() > 0) NW.award('zen.first', '第一次冥想', '抱着手手坐进呼吸里，一次都没笑出声');
      if (total >= 30) NW.award('zen.30', '累计冥想 30 分钟', '奶蛙陪你坐满半小时，腿都麻了');
      if (completed && s.mode === 'focus') NW.award('zen.focus', '完成一个专注番茄', '奶蛙背对你整整一个番茄，一声不吭');

      updateTop();
      root.classList.add('zn-idle');
      rt.acc = 0;
      var reveal = function () {
        if (dead) return;
        renderResult({ mins: mins, coins: coins, completed: completed });
        ov.classList.remove('zn-gone');
        requestAnimationFrame(function () { if (!dead) ov.classList.add('zn-in'); });
      };
      if (completed && s.mode === 'focus') later(reveal, 2600);
      else reveal();
    }

    function chime() {
      if (NW.sfx.muted) return;
      var notes = [659.25, 830.61, 987.77, 1318.51];
      for (var i = 0; i < notes.length; i++) {
        (function (f, d) {
          later(function () { NW.sfx.tone(f, 1.8, 'sine', 0.085); }, d);
        })(notes[i], i * 170);
      }
    }

    /* ---- laugh (IP: 点一下就狂笑) ---- */
    function pokeLaugh() {
      if (dead) return;
      if (typeof NW.laugh === 'function') {
        try { NW.laugh(frog); return; } catch (e) {}
      }
      jit.classList.remove('zn-shake');
      void jit.offsetWidth;
      jit.classList.add('zn-shake');
      floatHo();
      NW.sfx.play('laugh');
      later(function () { if (!dead) jit.classList.remove('zn-shake'); }, 820);
    }

    function floatHo() {
      var fr = frog.getBoundingClientRect();
      var rr = root.getBoundingClientRect();
      var node = document.createElement('div');
      node.className = 'zn-ho';
      node.textContent = Math.random() < 0.25 ? '齁齁齁齁' : '齁齁齁';
      node.style.left = (fr.left - rr.left + fr.width / 2) + 'px';
      node.style.top = (fr.top - rr.top + fr.height * 0.12) + 'px';
      root.appendChild(node);
      later(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 1250);
    }

    /* ---- main loop ---- */
    function loop(ts) {
      if (dead) return;
      rt.raf = requestAnimationFrame(loop);
      var now = (ts || performance.now());
      var dt = Math.min(0.06, (now - (rt.last || now)) / 1000);
      rt.last = now;
      var t = now / 1000;

      par.x += (par.tx - par.x) * Math.min(1, dt * 3);
      par.y += (par.ty - par.y) * Math.min(1, dt * 3);

      drawScene(t, dt);

      var elapsed = elapsedNow();
      if (rt.playing && !rt.paused && elapsed >= rt.total) {
        finish(true);
      }

      var playingBreath = rt.playing && s.mode === 'breath';
      if (playingBreath) {
        var pat = patternById(s.pattern);
        applyBreath(breathAt(rt.paused ? rt.acc : elapsed, pat), pat);
      } else if (!rt.playing) {
        applyIdleVisual(t);
      } else {
        applyIdleVisual(t * 0.6);
      }

      /* frog turntable */
      if (Math.abs(rt.angleTarget - rt.angle) > 0.01) {
        var speed = rt.angleTarget === 180 ? 30 : 70;
        var step = speed * dt;
        if (Math.abs(rt.angleTarget - rt.angle) <= step) rt.angle = rt.angleTarget;
        else rt.angle += (rt.angleTarget > rt.angle ? 1 : -1) * step;
        frog.setAngle(rt.angle);
      }

      /* clock + arc */
      if (rt.playing) {
        var left = Math.max(0, rt.total - (rt.paused ? rt.acc : elapsed));
        var txt = mmss(left);
        if (txt !== rt.clock) { rt.clock = txt; timeEl.textContent = txt; }
        var p = Math.min(1, (rt.paused ? rt.acc : elapsed) / rt.total);
        if (Math.abs(p - rt.arcP) > 0.0015) {
          rt.arcP = p;
          arcEl.style.strokeDashoffset = (295.31 * (1 - p)).toFixed(1);
        }
      } else if (rt.arcP !== 0) {
        rt.arcP = 0;
        arcEl.style.strokeDashoffset = '295.3';
      }
    }

    /* ---- interactions ---- */
    function onRootClick(e) {
      var el2 = e.target;
      while (el2 && el2 !== root && !el2.getAttribute) el2 = el2.parentNode;
      if (!el2 || el2 === root) return;
      var ds = el2.dataset || {};

      if (ds.scene) {
        s.scene = sceneById(ds.scene).id;
        save('scene', s.scene);
        root.setAttribute('data-scene', s.scene);
        cache.key = '';
        syncPressed('data-scene', s.scene);
        NW.sfx.play('tap');
        return;
      }
      if (ds.mode) {
        s.mode = ds.mode === 'focus' ? 'focus' : 'breath';
        save('mode', s.mode);
        root.classList.toggle('zn-focus', s.mode === 'focus');
        var sc = panel.scrollTop;
        renderIntro();
        panel.scrollTop = sc;
        NW.sfx.play('tap');
        return;
      }
      if (ds.pattern) {
        s.pattern = patternById(ds.pattern).id;
        save('pattern', s.pattern);
        syncPressed('data-pattern', s.pattern);
        NW.sfx.play('tap');
        return;
      }
      if (ds.len) {
        s.len = parseInt(ds.len, 10) || 3;
        save('len', s.len);
        syncPressed('data-len', s.len);
        NW.sfx.play('tap');
        return;
      }
      if (ds.flen) {
        s.focusLen = parseInt(ds.flen, 10) === 50 ? 50 : 25;
        save('focusLen', s.focusLen);
        syncPressed('data-flen', s.focusLen);
        NW.sfx.play('tap');
        return;
      }
      if (ds.sound) {
        s.sound = soundById(ds.sound).id;
        save('sound', s.sound);
        syncPressed('data-sound', s.sound);
        audio.apply(s.sound);
        renderDockLabel();
        NW.sfx.play('tap');
        return;
      }
      if (el2.hasAttribute('data-cycle-sound')) {
        var idx = 0;
        for (var si = 0; si < SOUNDS.length; si++) if (SOUNDS[si].id === s.sound) idx = si;
        s.sound = SOUNDS[(idx + 1) % SOUNDS.length].id;
        save('sound', s.sound);
        syncPressed('data-sound', s.sound);
        audio.apply(s.sound);
        renderDockLabel();
        NW.sfx.play('tap');
        return;
      }
      if (el2.hasAttribute('data-start')) {
        start();
        return;
      }
      if (el2.hasAttribute('data-pause')) { togglePause(); return; }
      if (el2.hasAttribute('data-end')) { finish(false); return; }
      if (el2.hasAttribute('data-again')) {
        ov.classList.add('zn-gone');
        ov.classList.remove('zn-in');
        start();
        return;
      }
      if (el2.hasAttribute('data-settings')) {
        renderIntro();
        ov.classList.remove('zn-gone');
        root.classList.add('zn-idle');
        requestAnimationFrame(function () { if (!dead) ov.classList.add('zn-in'); });
        return;
      }
    }

    function syncPressed(attr, val) {
      var list = panel.querySelectorAll('[' + attr + ']');
      for (var i = 0; i < list.length; i++) {
        list[i].setAttribute('aria-pressed', String(list[i].getAttribute(attr) === String(val)));
      }
      var dl = dock.querySelectorAll('[' + attr + ']');
      for (var j = 0; j < dl.length; j++) {
        dl[j].setAttribute('aria-pressed', String(dl[j].getAttribute(attr) === String(val)));
      }
    }

    function renderDockLabel() {
      var btn = dock.querySelector('[data-cycle-sound]');
      if (btn) btn.textContent = soundLabel();
    }

    function onPointerMove(e) {
      var r = root.getBoundingClientRect();
      if (!r.width || !r.height) return;
      par.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      par.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    }
    function onPointerLeave() { par.tx = 0; par.ty = 0; }

    function onKey(e) {
      var tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
      if (e.key === ' ' || e.key === 'Spacebar') {
        if (rt.playing) { e.preventDefault(); togglePause(); }
      } else if (e.key === 'Escape') {
        if (rt.playing) finish(false);
      }
    }

    root.addEventListener('click', onRootClick);
    root.addEventListener('pointermove', onPointerMove);
    root.addEventListener('pointerleave', onPointerLeave);
    frogWrap.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      pokeLaugh();
    });
    document.addEventListener('keydown', onKey);

    /* ---- boot ---- */
    renderIntro();
    renderDock();
    updateTop();
    ov.classList.remove('zn-gone');
    requestAnimationFrame(function () { if (!dead) ov.classList.add('zn-in'); });
    layout();
    requestAnimationFrame(function () { if (!dead) layout(); });
    rt.raf = requestAnimationFrame(loop);

    var ro = null;
    if (window.ResizeObserver) {
      ro = new ResizeObserver(function () { layout(); });
      ro.observe(el);
    }
    window.addEventListener('resize', layout);

    return function cleanup() {
      dead = true;
      cancelAnimationFrame(rt.raf);
      rt.raf = 0;
      for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]);
      timers.length = 0;
      if (ro) ro.disconnect();
      window.removeEventListener('resize', layout);
      document.removeEventListener('keydown', onKey);
      root.removeEventListener('click', onRootClick);
      root.removeEventListener('pointermove', onPointerMove);
      root.removeEventListener('pointerleave', onPointerLeave);
      audio.dispose();
      if (root.parentNode) root.parentNode.removeChild(root);
    };
  }

  window.NW.register({
    id: ID,
    order: 11,
    name: '奶蛙冥想',
    en: 'Mochi Zen',
    desc: '抱手手入定，憋笑憋到发抖',
    angle: 0,
    accent: '#7fa392',
    mount: mount,
  });
})();
