/* 奶蛙跳跳 · Bouncy Ascent — endless vertical mochi jumper. */
(function () {
  'use strict';
  const NW = window.NW;
  if (!NW) return;

  /* ------------------------------------------------------------------ *
   * World model — y = 0 at the starting pedestal, y grows UPWARD.
   * Screen: sx = x, sy = H - (y - camY).
   * ------------------------------------------------------------------ */

  const GRAV = 2350;            // px/s^2
  const BOUNCE = 1150;          // launch speed after a normal landing
  const SPRING = 1880;          // launch speed off a spring platform
  const MAXV = 640;             // horizontal speed cap
  const ACC = 3400;             // horizontal accel (keys / pointer)
  const AIR_DRAG = 2.1;         // per second with no input
  const FROG_H = 78;
  const FROG_HALF = 25;         // half collision width
  const PLAT_H = 20;
  const SIDE = 14;              // horizontal margin for platforms

  const SKY = [
    { h: 0, top: '#f8ecd2', bot: '#fbdcb8' },
    { h: 1200, top: '#f6dbc4', bot: '#f1c6b1' },
    { h: 2400, top: '#e8c6c8', bot: '#c7aed3' },
    { h: 3600, top: '#9a92bd', bot: '#5d6394' },
    { h: 4800, top: '#454d78', bot: '#252c49' },
    { h: 6000, top: '#1b2138', bot: '#0f1220' },
    { h: 7600, top: '#121628', bot: '#080a13' },
  ];
  const STARS_FROM = 2000, STARS_FULL = 4000;

  const PLAT_INKS = [
    { fill: '#f8e8ca', edge: '#e2caa0' },  // cream mochi
    { fill: '#fbd6dc', edge: '#eeb0bb' },  // pink mochi
    { fill: '#d9edc5', edge: '#b2cf98' },  // matcha mochi
  ];

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;

  function hex2rgb(h) {
    return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  }
  function mix(a, b, t) {
    const A = hex2rgb(a), B = hex2rgb(b);
    return 'rgb(' + Math.round(lerp(A[0], B[0], t)) + ',' + Math.round(lerp(A[1], B[1], t)) + ',' + Math.round(lerp(A[2], B[2], t)) + ')';
  }
  function roundRect(c, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    c.beginPath();
    c.moveTo(x + rr, y);
    c.lineTo(x + w - rr, y);
    c.quadraticCurveTo(x + w, y, x + w, y + rr);
    c.lineTo(x + w, y + h - rr);
    c.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    c.lineTo(x + rr, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - rr);
    c.lineTo(x, y + rr);
    c.quadraticCurveTo(x, y, x + rr, y);
    c.closePath();
  }

  /* --------------------------- styles (once) --------------------------- */
  const CSS = [
    '.g-jump{position:absolute;inset:0;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;font-family:var(--sans)}',
    '.g-jump.dragging{cursor:grabbing}',
    '.g-jump canvas{position:absolute;inset:0;width:100%;height:100%;display:block}',
    '.g-jump .jg-hud{position:absolute;left:0;right:0;top:0;padding:16px 20px;display:flex;align-items:flex-start;justify-content:space-between;pointer-events:none;z-index:4}',
    '.g-jump .jg-col{display:flex;flex-direction:column;gap:3px}',
    '.g-jump .jg-col.right{align-items:flex-end}',
    '.g-jump .jg-label{font-size:10px;letter-spacing:.24em;text-transform:uppercase;font-weight:700;color:rgba(28,26,21,.45);transition:color .7s var(--ease)}',
    '.g-jump .jg-val{font-family:var(--serif);font-weight:700;font-size:27px;line-height:1;font-variant-numeric:tabular-nums;color:var(--ink);transition:color .7s var(--ease);text-shadow:0 2px 12px rgba(255,250,240,.55)}',
    '.g-jump .jg-beans{display:flex;align-items:center;gap:7px;font-size:15px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--ink);transition:color .7s var(--ease)}',
    '.g-jump .jg-beans i{width:13px;height:16px;border-radius:50%;display:block;background:linear-gradient(160deg,#ffe783,#ecab2c 62%,#c9821b);box-shadow:inset -2px -2px 4px rgba(120,70,0,.32),0 2px 6px rgba(200,140,20,.42)}',
    '.g-jump.jg-night .jg-label{color:rgba(245,239,227,.5)}',
    '.g-jump.jg-night .jg-val,.g-jump.jg-night .jg-beans{color:#f7f2e6;text-shadow:0 2px 14px rgba(0,0,0,.5)}',
    '.g-jump .jg-hint{position:absolute;left:0;right:0;bottom:20px;text-align:center;font-size:11.5px;letter-spacing:.16em;color:rgba(28,26,21,.4);pointer-events:none;z-index:4;transition:opacity .9s var(--ease),color .7s var(--ease)}',
    '.g-jump.jg-night .jg-hint{color:rgba(245,239,227,.44)}',
    '.g-jump .jg-hint.jg-fade{opacity:0}',
    '.g-jump .nw-overlay{background:radial-gradient(130% 90% at 50% 0%,rgba(20,22,31,.10),rgba(20,22,31,.42))}',
    '.g-jump .nw-panel{padding:30px 28px 26px}',
    '.g-jump .jg-mark{font-family:var(--serif);font-weight:700;font-size:44px;line-height:1;margin:2px 0 8px;letter-spacing:-.02em;color:var(--ink)}',
    '.g-jump .jg-mark em{font-style:normal;font-size:15px;letter-spacing:.16em;margin-left:6px;color:var(--ink-3);vertical-align:6px}',
    '.g-jump .jg-sub{font-size:13px;color:var(--ink-2);margin:0 0 20px;letter-spacing:.03em;line-height:1.6}',
    '.g-jump .jg-rules{list-style:none;margin:0 0 20px;padding:0;display:grid;gap:10px;font-size:12.5px;color:var(--ink-2);text-align:left;line-height:1.5}',
    '.g-jump .jg-rules li{display:flex;gap:11px;align-items:flex-start}',
    '.g-jump .jg-rules b{flex:0 0 27px;height:26px;border-radius:9px;display:grid;place-items:center;background:rgba(248,206,70,.26);color:#8a5a12;font-size:11.5px;font-weight:700;letter-spacing:.02em}',
    '.g-jump .jg-stats{display:flex;gap:9px;justify-content:center;margin:0 0 22px;flex-wrap:wrap}',
    '.g-jump .jg-stat{flex:1 1 82px;padding:11px 8px 10px;border-radius:16px;background:rgba(28,26,21,.05);border:1px solid rgba(28,26,21,.06)}',
    '.g-jump .jg-stat span{display:block;font-size:9.5px;letter-spacing:.2em;text-transform:uppercase;color:var(--ink-3);font-weight:700;margin-bottom:5px}',
    '.g-jump .jg-stat strong{font-family:var(--serif);font-size:21px;font-variant-numeric:tabular-nums;color:var(--ink);letter-spacing:-.01em}',
    '.g-jump .jg-toggle{display:inline-flex;align-items:center;gap:9px;margin:16px 0 0;font-size:11.5px;letter-spacing:.1em;color:var(--ink-3);cursor:pointer;background:none;border:0;padding:0;font-family:inherit}',
    '.g-jump .jg-toggle i{width:30px;height:17px;border-radius:999px;background:rgba(28,26,21,.16);position:relative;transition:background .3s var(--ease)}',
    '.g-jump .jg-toggle i::after{content:"";position:absolute;top:2.5px;left:2.5px;width:12px;height:12px;border-radius:50%;background:#fff;transition:transform .35s var(--spring)}',
    '.g-jump .jg-toggle.on i{background:var(--jade)}',
    '.g-jump .jg-toggle.on i::after{transform:translateX(13px)}',
    '.g-jump .jg-btnrow{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}',
    '.g-jump .jg-newbest{display:inline-block;margin:0 0 16px;padding:5px 14px;border-radius:999px;background:var(--ink);color:var(--paper);font-size:10px;letter-spacing:.22em;font-weight:700}',
    '.g-jump .jg-frogslot{display:flex;justify-content:center;margin:-6px 0 14px;min-height:96px;align-items:center}',
    '.g-jump .jg-frogslot .jg-introfrog{cursor:pointer;animation:jgBob 2.8s ease-in-out infinite}',
    '.g-jump .jg-frogslot .jg-introfrog:focus-visible{outline:2px solid var(--amber);outline-offset:6px;border-radius:24px}',
    '@keyframes jgBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}',
    '@media (max-width:380px){.g-jump .nw-panel{padding:24px 20px 22px}.g-jump .jg-mark{font-size:36px}.g-jump .jg-rules{font-size:12px}}',
  ].join('');

  if (!document.getElementById('style-jump')) {
    const s = document.createElement('style');
    s.id = 'style-jump';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ------------------------------ module ------------------------------ */
  NW.register({
    id: 'jump',
    order: 3,
    name: '奶蛙跳跳',
    en: 'Bouncy Ascent',
    desc: '踩着麻薯台阶一路上天，越跳越得意',
    angle: 68,
    accent: '#ec9e38',

    mount(el) {
      const root = document.createElement('div');
      root.className = 'g-jump';
      const cv = document.createElement('canvas');
      root.appendChild(cv);
      const ctx = cv.getContext('2d');

      /* ---------------------------- HUD ---------------------------- */
      const hud = document.createElement('div');
      hud.className = 'jg-hud';
      hud.innerHTML =
        '<div class="jg-col"><div class="jg-label">高度</div><div class="jg-val" data-h>0</div></div>' +
        '<div class="jg-col right"><div class="jg-beans"><i></i><span data-b>0</span></div>' +
        '<div class="jg-label" data-best>最佳 0</div></div>';
      root.appendChild(hud);
      const elH = hud.querySelector('[data-h]');
      const elB = hud.querySelector('[data-b]');
      const elBest = hud.querySelector('[data-best]');

      const hint = document.createElement('div');
      hint.className = 'jg-hint';
      hint.textContent = '← → / A D · 拖动屏幕 · 倾斜手机 · 戳一下它就笑';
      root.appendChild(hint);

      el.appendChild(root);

      /* ---------------------------- state ---------------------------- */
      let W = 0, H = 0, dpr = 1;
      let imgs = null;
      let overlay = null;
      let tiltOn = NW.store.get('jump.tilt', true) !== false;
      let tiltAsked = false;
      let tiltLive = false;
      let lastNight = null;
      let lastHudH = -1, lastHudB = -1;

      const G = {
        phase: 'intro',            // intro | play | over
        t: 0, raf: 0, last: 0,
        camY: 0, maxH: 0,
        x: 0, y: 0, prevY: 0, vx: 0, vy: 0, dir: 0,
        ang: 0, angTarget: 0,
        sq: 1, sqV: 0,
        plat: [], beans: [], parts: [], stars: [], base: null,
        nextY: 0, nextCoinY: 0,
        score: 0, beansGot: 0, height: 0,
        tilt: 0,
        input: { left: false, right: false, ptr: 0, ptrDown: false },
        shake: 0, hintTimer: 0, laughT: 0, laughDur: 0.7, pops: [],
      };

      /* --------------------------- helpers --------------------------- */
      const rand = (a, b) => a + Math.random() * (b - a);
      const diff = () => clamp(G.height / 4200, 0, 1);

      function addPart(p) { if (G.parts.length < 240) G.parts.push(p); }
      function puff(x, y, n, color) {
        for (let i = 0; i < n; i++) {
          const a = rand(-Math.PI * 0.85, -Math.PI * 0.15);
          const sp = rand(40, 165);
          addPart({ x: x + rand(-12, 12), y: y + rand(-3, 3), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * -1 + rand(0, 40), life: rand(0.3, 0.62), max: 0.62, r: rand(1.8, 4.4), c: color, g: 560 });
        }
      }
      function sparkle(x, y, n) {
        for (let i = 0; i < n; i++) {
          const a = rand(0, TAU), sp = rand(45, 170);
          addPart({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rand(0.28, 0.55), max: 0.55, r: rand(1.5, 3.2), c: i % 3 ? '#ffd964' : '#fff5cf', g: 120 });
        }
      }

      /* ------------------------------ laugh ------------------------------ *
       * 得意款奶蛙：命中 / 吃到奶豆时整只精灵小幅狂颤（平移 + 旋转 + squash
       * 交替），旁边飘出衬线体「齁齁齁」。精灵图本身不改色、不重绘。       */
      let serifFont = '"Noto Serif SC","Source Han Serif SC","Songti SC",STSong,serif';
      try {
        const v = getComputedStyle(document.documentElement).getPropertyValue('--serif').trim();
        if (v) serifFont = v;
      } catch (err) { /* keep fallback */ }

      function spawnPop(text, x, y, size) {
        if (G.pops.length > 8) G.pops.shift();
        G.pops.push({ text, x, y, size: size || 20, vx: rand(-10, 10), vy: rand(46, 72), rot: rand(-0.1, 0.1), life: 1, max: 1 });
      }

      /** Client-space point just above the frog head, for NW.laugh's floating text. */
      function frogClientPoint() {
        try {
          const r = root.getBoundingClientRect();
          return { x: r.left + G.x, y: r.top + (H - (G.y - G.camY)) - FROG_H * 0.78 };
        } catch (err) { return null; }
      }

      /**
       * 得意款奶蛙狂笑：canvas 里整只精灵小幅颤抖（laughShake + squash），
       * 同时交给 core 播放「齁齁齁」并飘出衬线体文字。精灵图不改色、不重绘。
       */
      function laugh(opts) {
        opts = opts || {};
        const dur = opts.dur || 0.7;
        if (G.laughT <= 0) G.laughDur = dur;
        G.laughT = Math.max(G.laughT, dur);
        const p = frogClientPoint();
        if (typeof NW.laugh === 'function' && p) {
          try { NW.laugh({ x: p.x, y: p.y }, opts.text ? { text: opts.text } : undefined); }
          catch (err) { spawnPop(opts.text || '齁齁齁', G.x + rand(-10, 10), G.y + FROG_H * 0.72, opts.size || 21); }
        } else {
          spawnPop(opts.text || '齁齁齁', G.x + rand(-10, 10), G.y + FROG_H * 0.72, opts.size || 21);
          try { NW.sfx.play('laugh'); } catch (err) { NW.sfx.play('squish'); }
        }
      }

      /* --------------------------- world build --------------------------- */
      function spawnPlatform(y) {
        const d = diff();
        const wMax = lerp(124, 92, d);
        const w = rand(wMax * 0.74, wMax);
        let type = 'normal';
        const r = Math.random();
        const pSpring = 0.055 + 0.03 * d;
        const pCrumble = 0.10 + 0.16 * d;
        const pMove = 0.15 + 0.26 * d;
        if (r < pSpring) type = 'spring';
        else if (r < pSpring + pCrumble) type = 'crumble';
        else if (r < pSpring + pCrumble + pMove) type = 'move';
        const m = SIDE + w / 2;
        const p = {
          x: rand(m, W - m), y, w, h: PLAT_H, type,
          pal: PLAT_INKS[(Math.random() * PLAT_INKS.length) | 0],
          vx: type === 'move' ? (Math.random() < 0.5 ? -1 : 1) * rand(34, 60 + 36 * d) : 0,
          hills: [], dead: false, deadT: 0, hitT: 0, seed: Math.random() * 100,
        };
        for (let i = 0; i < 3; i++) p.hills.push({ t: rand(0.16, 0.84), r: rand(0.16, 0.3), d: rand(-1.5, 1.5) });
        G.plat.push(p);
        return p;
      }

      function generate() {
        const ceil = G.camY + H + 280;
        let guard = 0;
        while (G.nextY < ceil && guard++ < 40) {
          const d = diff();
          G.nextY += rand(lerp(98, 118, d), lerp(134, 172, d));
          spawnPlatform(G.nextY);
          if (G.nextY > G.nextCoinY) {
            G.nextCoinY = G.nextY + rand(48, 80);
            if (Math.random() < 0.46 + 0.1 * d) G.beans.push({ x: rand(SIDE + 20, W - SIDE - 20), y: G.nextCoinY, got: 0, seed: Math.random() * 10 });
          }
        }
      }

      function resetWorld() {
        G.plat.length = 0; G.beans.length = 0; G.parts.length = 0;
        G.x = W / 2; G.y = PLAT_H / 2; G.prevY = G.y; G.vx = 0; G.vy = BOUNCE * 0.5;
        G.dir = 0; G.ang = 0; G.angTarget = 0;
        G.sq = 1; G.sqV = 0;
        G.maxH = G.y;
        G.camY = -H * 0.5;
        G.score = 0; G.height = 0; G.beansGot = 0;
        G.shake = 0; G.hintTimer = 5.4;
        G.input.left = false; G.input.right = false; G.input.ptrDown = false;
        root.classList.remove('dragging');
        hint.classList.remove('jg-fade');
        lastHudH = -1; lastHudB = -1;
        G.pops.length = 0;
        G.laughT = 0; G.laughDur = 0.7;

        G.base = {
          x: W / 2, y: 0, w: Math.min(196, W * 0.54), h: PLAT_H, type: 'normal',
          pal: PLAT_INKS[2], vx: 0, dead: false, deadT: 0, hitT: 0, seed: 3,
          hills: [{ t: 0.3, r: 0.22, d: -1 }, { t: 0.7, r: 0.26, d: 1 }],
        };
        G.plat.push(G.base);
        G.nextY = 0;
        G.nextCoinY = 96;
        generate();
        elBest.textContent = '最佳 ' + NW.best('jump');
      }

      function makeStars() {
        const R = NW.rng(90210);
        G.stars = [];
        for (let i = 0; i < 90; i++) {
          G.stars.push({ x: R(), y: R() * (H + 240), sp: 0.3 + R() * 0.46, r: 0.7 + R() * 1.7, ph: R() * 6.28, tw: 0.7 + R() * 2.2 });
        }
      }

      /* ----------------------------- resize ----------------------------- */
      function resize() {
        const r = el.getBoundingClientRect();
        const nw = Math.max(280, Math.round(r.width || 360));
        const nh = Math.max(320, Math.round(r.height || 640));
        if (nw === W && nh === H) return;
        W = nw; H = nh;
        dpr = Math.min(2, window.devicePixelRatio || 1);
        cv.width = Math.round(W * dpr);
        cv.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        makeStars();
        for (const p of G.plat) { const m = SIDE + p.w / 2; p.x = clamp(p.x, m, Math.max(m, W - m)); }
        for (const b of G.beans) b.x = clamp(b.x, SIDE + 10, Math.max(SIDE + 10, W - SIDE - 10));
        if (G.base) { G.base.x = W / 2; G.base.w = Math.min(196, W * 0.54); }
        if (G.phase !== 'play') G.camY = -H * 0.5;
        G.x = clamp(G.x, 0, W);
      }
      const ro = new ResizeObserver(() => resize());
      ro.observe(el);
      resize();

      /* ----------------------------- input ----------------------------- */
      function onKey(e, down) {
        if (G.phase !== 'play') return;
        const k = e.key;
        if (k === 'ArrowLeft' || k === 'a' || k === 'A') { G.input.left = down; e.preventDefault(); }
        else if (k === 'ArrowRight' || k === 'd' || k === 'D') { G.input.right = down; e.preventDefault(); }
      }
      const kd = (e) => onKey(e, true);
      const ku = (e) => onKey(e, false);
      window.addEventListener('keydown', kd);
      window.addEventListener('keyup', ku);

      function localX(e) { return e.clientX - root.getBoundingClientRect().left; }

      const pd = (e) => {
        if (G.phase !== 'play') return;
        e.preventDefault();
        G.input.ptrDown = true;
        G.input.ptr = localX(e);
        root.classList.add('dragging');
        if (e.pointerId != null && root.setPointerCapture) {
          try { root.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        }
      };
      const pm = (e) => { if (G.input.ptrDown) G.input.ptr = localX(e); };
      const pu = () => { G.input.ptrDown = false; root.classList.remove('dragging'); };
      root.addEventListener('pointerdown', pd);
      root.addEventListener('pointermove', pm);
      root.addEventListener('pointerup', pu);
      root.addEventListener('pointercancel', pu);

      /* ------------------------------ tilt ------------------------------ */
      function onOrient(e) {
        if (e.gamma == null) return;
        tiltLive = true;
        let g = e.gamma;
        const o = window.orientation || 0;
        if (Math.abs(o) === 90 && e.beta != null) g = e.beta * (o === 90 ? 1 : -1);
        G.tilt = clamp(g / 26, -1, 1);
      }
      const attachTilt = () => { window.removeEventListener('deviceorientation', onOrient); window.addEventListener('deviceorientation', onOrient); };
      const detachTilt = () => { window.removeEventListener('deviceorientation', onOrient); tiltLive = false; G.tilt = 0; };

      function requestTilt() {
        const DOE = window.DeviceOrientationEvent;
        if (!DOE) return;
        if (tiltAsked) { attachTilt(); return; }
        tiltAsked = true;
        if (typeof DOE.requestPermission === 'function') {
          try {
            DOE.requestPermission().then((r) => { if (r === 'granted') attachTilt(); }).catch(() => {});
          } catch (err) { /* fail silently */ }
        } else {
          attachTilt();
        }
      }

      /* ----------------------------- physics ----------------------------- */
      function bounceOn(p) {
        const spring = p.type === 'spring';
        G.y = p.y + p.h / 2;
        G.vy = spring ? SPRING : BOUNCE;
        G.sq = spring ? 0.60 : 0.66;
        G.sqV = spring ? 22 : 15;
        p.hitT = 0.0001;
        if (spring) {
          NW.sfx.play('boing');
          puff(p.x, p.y + 8, 12, 'rgba(101,196,123,.9)');
          for (let i = 0; i < 4; i++) sparkle(p.x + rand(-22, 22), p.y + rand(0, 16), 2);
          G.shake = 5;
        } else {
          NW.sfx.play(Math.random() < 0.5 ? 'squish' : 'tap');
          puff(p.x, p.y + 6, 7, p.pal.edge);
        }
        if (p.type === 'crumble') { p.dead = true; p.deadT = 0; }
        // 奶蛙弹一下就得意：普通落点偶尔哼一声，弹簧则必笑
        if (spring) laugh({ text: '齁齁齁！', dur: 0.95 });
        else if (Math.random() < 0.14) laugh({ dur: 0.4 });
      }

      function checkAch() {
        if (G.score >= 1000) NW.award('jump.1000', '云雾之上', '奶蛙跳跳一局高度到达 1000');
        if (G.score >= 5000) NW.award('jump.5000', '笑到外太空', '奶蛙跳跳一局高度到达 5000');
        if (G.beansGot >= 20) NW.award('jump.beans20', '奶豆扫荡机', '一局收集 20 颗奶豆');
      }

      /* ----------------------------- update ----------------------------- */
      function step(dt) {
        G.t += dt;

        if (G.phase === 'play') {
          /* --- steering intent --- */
          let target = 0;
          if (G.input.left && !G.input.right) target = -1;
          else if (G.input.right && !G.input.left) target = 1;
          else if (G.input.ptrDown) {
            const dx = G.input.ptr - G.x;
            target = Math.abs(dx) < 12 ? 0 : clamp(dx / Math.max(70, W * 0.16), -1, 1);
          } else if (tiltLive && Math.abs(G.tilt) > 0.15) {
            target = clamp((Math.abs(G.tilt) - 0.15) / 0.55, 0, 1) * (G.tilt > 0 ? 1 : -1);
          }

          if (target !== 0) {
            G.vx = clamp(G.vx + target * ACC * dt, -MAXV, MAXV);
            G.dir = target > 0 ? 1 : -1;
          } else {
            G.vx *= Math.max(0, 1 - AIR_DRAG * dt);
            if (Math.abs(G.vx) < 6) G.vx = 0;
            if (Math.abs(G.vx) < 40) G.dir = 0;
          }

          /* --- horizontal with wrap --- */
          G.x += G.vx * dt;
          if (G.x < -FROG_HALF) G.x = W + FROG_HALF;
          else if (G.x > W + FROG_HALF) G.x = -FROG_HALF;

          /* --- vertical --- */
          G.prevY = G.y;
          G.vy -= GRAV * dt;
          G.y += G.vy * dt;

          /* --- facing angle, smoothly interpolated --- */
          if (G.dir > 0) G.angTarget = Math.abs(G.vx) > 250 ? 88 : 62;
          else if (G.dir < 0) G.angTarget = Math.abs(G.vx) > 250 ? 272 : 298;
          else G.angTarget = 0;

          const want = G.y - H * 0.46;
          if (want > G.camY) G.camY += (want - G.camY) * Math.min(1, dt * 13);
          if (G.y > G.maxH) G.maxH = G.y;
          const floorCam = G.maxH - H * 0.54;
          if (G.camY < floorCam) G.camY = floorCam;

          /* --- moving platforms --- */
          for (const p of G.plat) {
            if (p.dead) { p.deadT += dt; continue; }
            if (p.type === 'move') {
              p.x += p.vx * dt;
              const m = SIDE + p.w / 2;
              if (p.x < m) { p.x = m; p.vx = Math.abs(p.vx); }
              else if (p.x > W - m) { p.x = W - m; p.vx = -Math.abs(p.vx); }
            }
          }

          if (G.vy <= 0) {
            for (const p of G.plat) {
              if (p.dead) continue;
              const top = p.y + p.h / 2;
              if (G.prevY >= top - 2 && G.y <= top + 2 &&
                  G.x + FROG_HALF > p.x - p.w / 2 && G.x - FROG_HALF < p.x + p.w / 2) {
                bounceOn(p);
                break;
              }
            }
          }

          /* --- beans --- */
          const cy = G.y - FROG_H * 0.45;
          for (const b of G.beans) {
            if (b.got) continue;
            const dx = b.x - G.x, dy = b.y - cy;
            if (dx * dx + dy * dy < 42 * 42) {
              b.got = 1;
              G.beansGot++;
              NW.sfx.play('coin');
              sparkle(b.x, b.y, 8);
              checkAch();
              if (G.beansGot % 4 === 0) laugh({ text: '奶豆！', size: 17, dur: 0.38 });
            }
          }

          const hgt = Math.max(0, Math.floor(G.maxH - PLAT_H / 2));
          if (hgt !== G.height) {
            G.height = hgt;
            if (hgt > G.score) {
              const before = G.score;
              G.score = hgt;
              if (Math.floor(before / 500) !== Math.floor(hgt / 500) && hgt >= 1000) NW.sfx.tone(1180, 0.09, 'sine', 0.05);
              if ((before < 1000 && hgt >= 1000) || (before < 5000 && hgt >= 5000)) {
                laugh({ text: '齁齁齁齁齁', size: 27, dur: 1.15 });
              }
            }
          }

          generate();
          const floorY = G.camY - 300;
          G.plat = G.plat.filter((p) => p.y > floorY && !(p.dead && p.deadT > 0.9));
          G.beans = G.beans.filter((b) => b.y > floorY && !b.got);

          if (G.y < G.camY - 24) gameOver();
        } else if (G.phase === 'intro') {
          G.prevY = G.y;
          G.vy -= GRAV * dt;
          G.y += G.vy * dt;
          if (G.y <= PLAT_H / 2) {
            G.y = PLAT_H / 2;
            G.vy = BOUNCE * 0.5;
            G.sq = 0.72; G.sqV = 13;
          }
        } else if (G.phase === 'over') {
          G.vy -= GRAV * dt * 0.7;
          G.y += G.vy * dt;
          const want = G.y - H * 0.44;
          if (want > G.camY) G.camY += (want - G.camY) * Math.min(1, dt * 8);
        }

        G.sqV += ((1 - G.sq) * 430 - G.sqV * 8.5) * dt;
        G.sq = clamp(G.sq + G.sqV * dt, 0.5, 1.42);

        /* --- angle easing (shortest path) --- */
        const da = ((G.angTarget - G.ang + 540) % 360) - 180;
        G.ang += da * Math.min(1, dt * 10);

        /* --- particles --- */
        for (const p of G.parts) {
          p.vy -= p.g * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= dt;
        }
        if (G.parts.length) G.parts = G.parts.filter((p) => p.life > 0);
        for (const p of G.pops) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 0.85; }
        if (G.pops.length) G.pops = G.pops.filter((p) => p.life > 0);
        for (const p of G.plat) if (p.hitT > 0) { p.hitT += dt; if (p.hitT > 0.42) p.hitT = 0; }

        G.shake *= Math.max(0, 1 - dt * 8);
        if (G.laughT > 0) G.laughT = Math.max(0, G.laughT - dt);
        if (G.hintTimer > 0) {
          G.hintTimer -= dt;
          if (G.hintTimer <= 0) hint.classList.add('jg-fade');
        }
      }

      /* ----------------------------- drawing ----------------------------- */
      function skyColors() {
        const hgt = Math.max(0, G.height);
        let i = 0;
        while (i < SKY.length - 2 && hgt > SKY[i + 1].h) i++;
        const a = SKY[i], b = SKY[i + 1];
        const t = clamp((hgt - a.h) / (b.h - a.h), 0, 1);
        return {
          top: mix(a.top, b.top, t),
          bot: mix(a.bot, b.bot, t),
          night: clamp((hgt - STARS_FROM) / (STARS_FULL - STARS_FROM), 0, 1),
        };
      }

      function drawSky(sc) {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, sc.top);
        g.addColorStop(1, sc.bot);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        if (sc.night < 0.95) {
          const rg = ctx.createRadialGradient(W * 0.5, H * 1.06, 0, W * 0.5, H * 1.06, H * 0.9);
          rg.addColorStop(0, 'rgba(255,237,192,' + (0.6 * (1 - sc.night)).toFixed(3) + ')');
          rg.addColorStop(1, 'rgba(255,237,192,0)');
          ctx.fillStyle = rg;
          ctx.fillRect(0, 0, W, H);
        }

        if (sc.night > 0.01) {
          const span = H + 240;
          ctx.fillStyle = '#fff8e2';
          for (const s of G.stars) {
            const sy = ((s.y - G.camY * s.sp) % span + span) % span - 110;
            const tw = 0.55 + 0.45 * Math.sin(G.t * s.tw + s.ph);
            ctx.globalAlpha = sc.night * tw * 0.95;
            ctx.beginPath();
            ctx.arc(s.x * W, sy, s.r, 0, TAU);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }

        const cloudA = 0.62 * (1 - sc.night);
        if (cloudA > 0.02) {
          ctx.fillStyle = '#fffaf0';
          for (let i = 0; i < 6; i++) {
            const sp = 0.1 + i * 0.035;
            const span = H + 460;
            const cy = ((i * 263 + 90 - G.camY * sp) % span + span) % span - 180;
            const cx = ((i * 0.29 + 0.14) % 1) * W;
            const cw = 86 + (i % 3) * 44;
            ctx.globalAlpha = cloudA * (0.5 + (i % 3) * 0.16);
            roundRect(ctx, cx - cw / 2, cy, cw, cw * 0.3, cw * 0.15);
            ctx.fill();
            roundRect(ctx, cx - cw * 0.3, cy - cw * 0.13, cw * 0.56, cw * 0.24, cw * 0.12);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
      }

      function drawPlatform(p, sx, sy) {
        const w = p.w, h = p.h;
        let ox = 0, oy = 0, alpha = 1, scale = 1;
        if (p.dead) {
          const k = clamp(p.deadT / 0.9, 0, 1);
          alpha = 1 - k;
          oy = k * 70;
          ox = Math.sin(p.seed * 9 + p.deadT * 7) * 20 * k;
          scale = 1 - k * 0.2;
        }
        if (p.hitT > 0) scale *= 1 - Math.sin((p.hitT / 0.42) * Math.PI) * 0.07;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(sx + ox, sy + oy);
        ctx.scale(1 / Math.sqrt(scale), scale);

        ctx.fillStyle = 'rgba(70,45,20,.09)';
        roundRect(ctx, -w / 2 + 3, -h / 2 + 5, w, h, h / 2);
        ctx.fill();

        const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
        g.addColorStop(0, p.type === 'crumble' ? '#f1ded0' : p.pal.fill);
        g.addColorStop(1, p.pal.edge);
        ctx.fillStyle = g;
        roundRect(ctx, -w / 2, -h / 2, w, h, h * 0.48);
        ctx.fill();

        ctx.fillStyle = 'rgba(255,255,255,.55)';
        roundRect(ctx, -w / 2 + 8, -h / 2 + 3.2, w - 16, h * 0.3, h * 0.15);
        ctx.fill();

        ctx.fillStyle = 'rgba(255,255,255,.3)';
        for (const hl of p.hills) {
          ctx.beginPath();
          ctx.arc(-w / 2 + w * hl.t, -h / 2 + 1.6 + hl.d, w * hl.r * 0.2, 0, TAU);
          ctx.fill();
        }

        if (p.type === 'spring') {
          ctx.strokeStyle = '#4fae66';
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          const cw = Math.min(w * 0.5, 46), n = 8;
          ctx.beginPath();
          for (let i = 0; i <= n; i++) {
            const px = -cw / 2 + (cw * i) / n;
            const py = -h / 2 - 4 + (i % 2 ? 4 : -4);
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
          ctx.fillStyle = 'rgba(101,196,123,.85)';
          roundRect(ctx, -w / 2 + 6, h / 2 - 5.6, w - 12, 2.6, 1.3);
          ctx.fill();
        } else if (p.type === 'move') {
          ctx.fillStyle = 'rgba(255,255,255,.8)';
          const ay = h / 2 - 5.5;
          for (const s of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(s * (w / 2 - 12), ay - 3.2);
            ctx.lineTo(s * (w / 2 - 7), ay);
            ctx.lineTo(s * (w / 2 - 12), ay + 3.2);
            ctx.closePath();
            ctx.fill();
          }
        } else if (p.type === 'crumble') {
          ctx.strokeStyle = 'rgba(150,118,92,.5)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(-w * 0.26, -h * 0.34);
          ctx.lineTo(-w * 0.18, -h * 0.06);
          ctx.lineTo(-w * 0.23, h * 0.12);
          ctx.moveTo(w * 0.15, -h * 0.34);
          ctx.lineTo(w * 0.21, h * 0.04);
          ctx.stroke();
        }
        ctx.restore();
      }

      function drawBean(b, sx, sy) {
        const pulse = 1 + Math.sin(G.t * 3.4 + b.seed) * 0.07;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(Math.sin(G.t * 1.6 + b.seed) * 0.2);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = 'rgba(255,226,140,.26)';
        ctx.beginPath(); ctx.arc(0, 0, 15, 0, TAU); ctx.fill();
        const g = ctx.createLinearGradient(-6, -9, 6, 9);
        g.addColorStop(0, '#ffe98d');
        g.addColorStop(0.55, '#f6c93c');
        g.addColorStop(1, '#d9962a');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(0, 0, 6.4, 8.6, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.78)';
        ctx.beginPath();
        ctx.ellipse(-2, -3.2, 1.9, 2.7, -0.5, 0, TAU);
        ctx.fill();
        ctx.restore();
      }

      function drawFrogSprite() {
        if (!imgs) return;
        const sy = H - (G.y - G.camY);
        const sx = G.x;
        const stretch = G.vy > 0 ? 1 + clamp(G.vy / 3000, 0, 0.09) : 1;
        const squash = clamp(G.sq * stretch, 0.5, 1.45);
        let tremX = 0, tremY = 0, tremRot = 0, laughSq = 1;
        if (G.laughT > 0) {
          const total = G.laughDur || 0.7;
          const k = clamp(1 - G.laughT / total, 0, 1);
          const sh = typeof NW.laughShake === 'function'
            ? NW.laughShake(k)
            : { dx: Math.sin(G.t * 32) * 2.2 * (1 - k), dy: 0, rot: 0, squash: 1 };
          tremX = sh.dx; tremY = sh.dy || 0; tremRot = sh.rot; laughSq = sh.squash;
        }
        const drawSq = clamp(squash * laughSq, 0.5, 1.42);
        const ang = G.ang + (tremRot * 180) / Math.PI;
        const fy = sy + tremY;
        ctx.save();
        ctx.shadowColor = 'rgba(60,40,10,.20)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 8;
        NW.drawFrog(ctx, imgs, sx + tremX, fy, FROG_H, ang, drawSq);
        if (sx < 76) NW.drawFrog(ctx, imgs, sx + W + tremX, fy, FROG_H, ang, drawSq);
        else if (sx > W - 76) NW.drawFrog(ctx, imgs, sx - W + tremX, fy, FROG_H, ang, drawSq);
        ctx.restore();
      }

      function render() {
        const sc = skyColors();
        const night = sc.night > 0.55;
        if (night !== lastNight) {
          lastNight = night;
          root.classList.toggle('jg-night', night);
        }

        ctx.save();
        if (G.shake > 0.4) ctx.translate(rand(-G.shake, G.shake) * 0.4, rand(-G.shake, G.shake) * 0.4);

        drawSky(sc);

        const toSy = (wy) => H - (wy - G.camY);
        for (const p of G.plat) {
          const sy = toSy(p.y);
          if (sy < -80 || sy > H + 100) continue;
          drawPlatform(p, p.x, sy);
        }
        for (const b of G.beans) {
          if (b.got) continue;
          const sy = toSy(b.y);
          if (sy < -40 || sy > H + 40) continue;
          drawBean(b, b.x, sy);
        }

        for (const p of G.parts) {
          const sy = toSy(p.y);
          ctx.globalAlpha = clamp(p.life / p.max, 0, 1);
          ctx.fillStyle = p.c;
          ctx.beginPath();
          ctx.arc(p.x, sy, p.r, 0, TAU);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        drawFrogSprite();

        // 衬线体「齁齁齁」飘字
        for (const p of G.pops) {
          const k = clamp(p.life, 0, 1);
          const sy = H - (p.y - G.camY);
          if (sy < -60 || sy > H + 60) continue;
          ctx.save();
          ctx.globalAlpha = Math.min(1, k * 1.6);
          ctx.translate(p.x, sy);
          ctx.rotate(p.rot);
          ctx.font = '700 ' + p.size + 'px ' + serifFont;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.lineWidth = 4;
          ctx.strokeStyle = night ? 'rgba(10,12,20,.55)' : 'rgba(255,250,240,.85)';
          ctx.strokeText(p.text, 0, 0);
          ctx.fillStyle = night ? '#ffd964' : '#3a2f18';
          ctx.fillText(p.text, 0, 0);
          ctx.restore();
        }
        ctx.globalAlpha = 1;

        const vg = ctx.createRadialGradient(W / 2, H * 0.46, Math.min(W, H) * 0.34, W / 2, H * 0.46, Math.max(W, H) * 0.8);
        vg.addColorStop(0, 'rgba(0,0,0,0)');
        vg.addColorStop(1, night ? 'rgba(0,0,0,.36)' : 'rgba(96,64,24,.12)');
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, W, H);

        ctx.restore();
      }

      function updateHud() {
        if (lastHudH !== G.score) { lastHudH = G.score; elH.textContent = String(G.score); }
        if (lastHudB !== G.beansGot) { lastHudB = G.beansGot; elB.textContent = String(G.beansGot); }
      }

      /* ------------------------------ loop ------------------------------ */
      function frame(ts) {
        G.raf = 0;
        if (!G.last) G.last = ts;
        let dt = (ts - G.last) / 1000;
        G.last = ts;
        if (dt > 0.05) dt = 0.05;
        if (dt < 0) dt = 0;
        step(dt);
        render();
        updateHud();
        G.raf = requestAnimationFrame(frame);
      }
      function startLoop() { if (!G.raf) { G.last = 0; G.raf = requestAnimationFrame(frame); } }
      function stopLoop() { if (G.raf) cancelAnimationFrame(G.raf); G.raf = 0; }

      /* ---------------------------- overlays ---------------------------- */
      function clearOverlay() {
        if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
        overlay = null;
      }
      function buildOverlay(panel) {
        clearOverlay();
        overlay = document.createElement('div');
        overlay.className = 'nw-overlay';
        overlay.appendChild(panel);
        root.appendChild(overlay);
      }

      function showIntro() {
        resetWorld();
        const panel = document.createElement('div');
        panel.className = 'nw-panel';
        const hasTilt = typeof window.DeviceOrientationEvent !== 'undefined';
        panel.innerHTML =
          '<div class="nw-kicker">Bouncy Ascent</div>' +
          '<h2 class="jg-mark">奶蛙跳跳</h2>' +
          '<p class="jg-sub">麻薯台阶一路往上弹，奶蛙笑得比谁都高。</p>' +
          '<div class="jg-frogslot" data-slot></div>' +
          '<ul class="jg-rules">' +
            '<li><b>← →</b><span>方向键 / A D，或按住屏幕左右半边拖动</span></li>' +
            '<li><b>绿</b><span>弹簧麻薯弹到飞起；浅白的碎麻薯踩一次就塌</span></li>' +
            '<li><b>金</b><span>奶豆顺手收，掉出画面就等着被奶家人笑</span></li>' +
          '</ul>' +
          '<div class="jg-stats">' +
            '<div class="jg-stat"><span>最佳</span><strong>' + NW.best('jump') + '</strong></div>' +
            '<div class="jg-stat"><span>奶豆</span><strong>' + NW.coins() + '</strong></div>' +
          '</div>' +
          '<div class="jg-btnrow"><button class="nw-btn mochi" data-go>开跳，齁齁齁</button></div>' +
          (hasTilt
            ? '<button class="jg-toggle' + (tiltOn ? ' on' : '') + '" data-tilt type="button"><i></i><span>倾斜设备操控</span></button>'
            : '');
        const slot = panel.querySelector('[data-slot]');
        // 点一下就狂笑：core 的 pokeable 已绑定 pointerdown → NW.laugh(元素)
        const pf = NW.makeFrog({ angle: 0, size: 104, shadow: true, pokeable: true });
        pf.classList.add('jg-introfrog');
        pf.setAttribute('role', 'button');
        pf.setAttribute('tabindex', '0');
        pf.setAttribute('aria-label', '戳一下奶蛙，它会狂笑');
        slot.appendChild(pf);
        pf.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (typeof pf.laugh === 'function') pf.laugh(); else pf.poke();
          }
        });
        buildOverlay(panel);

        const go = panel.querySelector('[data-go]');
        go.addEventListener('click', () => beginRun());
        const tg = panel.querySelector('[data-tilt]');
        if (tg) {
          tg.addEventListener('click', () => {
            tiltOn = !tiltOn;
            NW.store.set('jump.tilt', tiltOn);
            tg.classList.toggle('on', tiltOn);
            NW.sfx.play('tap');
            if (tiltOn) requestTilt(); else detachTilt();
          });
        }
        try { go.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      }

      function showResult(earned, res) {
        const panel = document.createElement('div');
        panel.className = 'nw-panel';
        panel.innerHTML =
          '<div class="nw-kicker">' + (res.isNew ? '新纪录' : '本次飞行') + '</div>' +
          '<h2 class="jg-mark">' + G.score + '<em>高度</em></h2>' +
          '<p class="jg-sub">' + (res.isNew ? '笑得这么嚣张，结果还真的破纪录了。' : '最佳成绩 ' + res.best + '，奶家人还在下面笑。') + '</p>' +
          (res.isNew ? '<div class="jg-newbest">NEW BEST</div>' : '') +
          '<div class="jg-stats">' +
            '<div class="jg-stat"><span>高度</span><strong>' + G.score + '</strong></div>' +
            '<div class="jg-stat"><span>奶豆</span><strong>' + G.beansGot + '</strong></div>' +
            '<div class="jg-stat"><span>收获</span><strong>+' + earned + '</strong></div>' +
          '</div>' +
          '<div class="jg-btnrow">' +
            '<button class="nw-btn mochi" data-again>再跳一次</button>' +
            '<button class="nw-btn ghost" data-back>看看规则</button>' +
          '</div>';
        buildOverlay(panel);
        if (res.isNew) NW.fx.confetti();
        const again = panel.querySelector('[data-again]');
        again.addEventListener('click', () => beginRun());
        panel.querySelector('[data-back]').addEventListener('click', () => { NW.sfx.play('tap'); showIntro(); });
        try { again.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      }

      /* --------------------------- run control --------------------------- */
      function gameOver() {
        if (G.phase !== 'play') return;
        G.phase = 'over';
        G.shake = 8;
        G.input.ptrDown = false;
        G.input.left = G.input.right = false;
        root.classList.remove('dragging');
        NW.sfx.play('fail');
        spawnPop(['笑死了', '齁齁齁…', '摔了'][(Math.random() * 3) | 0], G.x, G.y + FROG_H * 0.7, 20);

        const earned = G.beansGot + Math.floor(G.score / 500);
        const res = NW.recordScore('jump', G.score);
        if (earned > 0) NW.addCoins(earned);
        checkAch();
        elBest.textContent = '最佳 ' + NW.best('jump');
        showResult(earned, res);
      }

      function beginRun() {
        clearOverlay();
        NW.sfx.unlock();
        if (tiltOn) requestTilt(); else detachTilt();
        resetWorld();
        elBest.textContent = '最佳 ' + NW.best('jump');
        G.phase = 'play';
        G.last = 0;
        startLoop();
        NW.sfx.play('whoosh');
      }

      /* ------------------------------ boot ------------------------------ */
      NW.loadImages().then((map) => { imgs = map; render(); })
        .catch(() => { /* sprites unavailable: keep drawing the rest */ });
      makeStars();
      resetWorld();
      render();
      startLoop();
      showIntro();

      /* ----------------------------- cleanup ----------------------------- */
      return function cleanup() {
        stopLoop();
        clearOverlay();
        ro.disconnect();
        window.removeEventListener('keydown', kd);
        window.removeEventListener('keyup', ku);
        window.removeEventListener('deviceorientation', onOrient);
        root.removeEventListener('pointerdown', pd);
        root.removeEventListener('pointermove', pm);
        root.removeEventListener('pointerup', pu);
        root.removeEventListener('pointercancel', pu);
        G.plat.length = 0;
        G.beans.length = 0;
        G.parts.length = 0;
        G.pops.length = 0;
        G.stars.length = 0;
        imgs = null;
        if (root.parentNode) root.parentNode.removeChild(root);
      };
    },
  });
})();
