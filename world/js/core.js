/* 奶蛙宇宙 · core runtime. Shared API for every game module (window.NW). */
(function () {
  'use strict';

  const S = window.NW_SPRITES;
  // 9 original turntable frames, 0° = front, 180° = back. The 'side' frame faces screen-right.
  const ANGLE_KEYS = ['front', 't7', 't6', 't5', 'side', 't3', 't2', 't1', 'back'];

  /** Map any angle (deg, 0 = facing viewer, +90 = facing right) to {key, flip}. */
  function frameFor(angle) {
    let a = ((angle % 360) + 360) % 360;
    let flip = false;
    if (a > 180) { a = 360 - a; flip = true; }
    const idx = Math.round(a / 22.5);
    return { key: ANGLE_KEYS[idx], src: S[ANGLE_KEYS[idx]], flip };
  }

  /* ---------------- storage ---------------- */
  const PREFIX = 'naiwa.v1.';
  const store = {
    get(k, d) {
      try { const v = localStorage.getItem(PREFIX + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
    },
    set(k, v) { try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch (e) {} },
  };

  /* ---------------- event bus ---------------- */
  const listeners = {};
  function on(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); return () => off(ev, fn); }
  function off(ev, fn) { listeners[ev] = (listeners[ev] || []).filter((f) => f !== fn); }
  function emit(ev, data) { (listeners[ev] || []).slice().forEach((f) => { try { f(data); } catch (e) { console.error(e); } }); }

  /* ---------------- profile / economy ---------------- */
  const profile = {
    get name() { return store.get('name', ''); },
    set name(v) { store.set('name', String(v || '').slice(0, 16)); emit('profile'); },
  };

  function coins() { return store.get('coins', 30); }
  function addCoins(n) {
    const v = Math.max(0, coins() + Math.round(n));
    store.set('coins', v);
    emit('coins', v);
    if (v >= 500) award('rich', '奶豆富翁', '累计持有 500 颗奶豆');
    return v;
  }
  function spendCoins(n) {
    if (coins() < n) return false;
    addCoins(-n);
    return true;
  }

  function recordScore(gameId, score) {
    const bests = store.get('bests', {});
    const prev = bests[gameId] || 0;
    const isNew = score > prev;
    if (isNew) { bests[gameId] = score; store.set('bests', bests); }
    const plays = store.get('plays', {});
    plays[gameId] = (plays[gameId] || 0) + 1;
    store.set('plays', plays);
    emit('score', { gameId, score, best: Math.max(prev, score), isNew });
    const played = Object.keys(plays).length;
    if (played >= 3) award('explorer', '奶蛙探险家', '玩过 3 种不同玩法');
    if (played >= 6) award('master', '全能奶蛙', '玩过 6 种不同玩法');
    return { best: Math.max(prev, score), isNew };
  }
  function best(gameId) { return (store.get('bests', {})[gameId]) || 0; }

  /* ---------------- achievements ---------------- */
  function achievements() { return store.get('ach', {}); }
  function award(id, title, desc) {
    const a = achievements();
    if (a[id]) return false;
    a[id] = { title, desc, at: Date.now() };
    store.set('ach', a);
    toast('🏅 解锁成就 · ' + title);
    sfx.play('win');
    emit('achievement', { id, title, desc });
    return true;
  }

  /* ---------------- audio (WebAudio synth, no assets) ---------------- */
  const sfx = (() => {
    let ctx = null;
    let muted = store.get('muted', false);
    function ac() {
      if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (A) ctx = new A(); }
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }
    function tone(freq, dur, type, vol, slideTo, delay) {
      const c = ac(); if (!c) return;
      const t = c.currentTime + (delay || 0);
      const o = c.createOscillator(); const g = c.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(c.destination);
      o.start(t); o.stop(t + dur + 0.02);
    }
    const bank = {
      tap: () => tone(880, 0.06, 'sine', 0.12),
      pop: () => tone(520, 0.12, 'sine', 0.22, 1100),
      squish: () => { tone(220, 0.18, 'sine', 0.25, 120); tone(660, 0.1, 'triangle', 0.08, 300, 0.02); },
      boing: () => tone(180, 0.32, 'sine', 0.22, 520),
      coin: () => { tone(988, 0.08, 'square', 0.06); tone(1319, 0.18, 'square', 0.06, null, 0.07); },
      fail: () => { tone(330, 0.2, 'sawtooth', 0.07, 160); tone(220, 0.32, 'sawtooth', 0.06, 110, 0.15); },
      win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, null, i * 0.09)),
      whoosh: () => tone(1200, 0.25, 'sine', 0.05, 200),
      laugh: () => hohoho(),
    };
    /** 齁齁齁: breathy voiced "ho" pulses through a vowel formant, pitch wobbling downward. */
    function hohoho() {
      const c = ac(); if (!c) return;
      const n = 5 + Math.floor(Math.random() * 3);
      const base = 250 + Math.random() * 60;
      const out = c.createGain(); out.gain.value = 0.5; out.connect(c.destination);
      for (let i = 0; i < n; i++) {
        const t = c.currentTime + i * 0.115;
        const f0 = base * (1 - i * 0.035) * (i % 2 ? 0.94 : 1.04);
        const o = c.createOscillator(); o.type = 'sawtooth';
        o.frequency.setValueAtTime(f0 * 1.12, t); o.frequency.exponentialRampToValueAtTime(f0 * 0.82, t + 0.1);
        const f1 = c.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 520; f1.Q.value = 5;
        const f2 = c.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 900; f2.Q.value = 6;
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
        o.connect(f1); o.connect(f2); f1.connect(g); f2.connect(g); g.connect(out);
        o.start(t); o.stop(t + 0.12);
      }
    }
    return {
      play(name) { if (!muted && bank[name]) try { bank[name](); } catch (e) {} },
      tone(freq, dur, type, vol) { if (!muted) tone(freq, dur, type, vol); },
      get muted() { return muted; },
      set muted(v) { muted = !!v; store.set('muted', muted); emit('muted', muted); },
      unlock: ac,
    };
  })();

  /* ---------------- toast ---------------- */
  let toastTimer = 0;
  function toast(text, ms) {
    let el = document.getElementById('nwToast');
    if (!el) { el = document.createElement('div'); el.id = 'nwToast'; document.body.appendChild(el); }
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), ms || 2200);
  }

  /* ---------------- global particle layer ---------------- */
  const fx = (() => {
    let cv, cx, parts = [], raf = 0;
    function ensure() {
      if (cv) return;
      cv = document.createElement('canvas'); cv.id = 'nwFx';
      document.body.appendChild(cv);
      cx = cv.getContext('2d');
      const rs = () => { const d = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); };
      rs(); addEventListener('resize', rs);
    }
    function loop() {
      cx.clearRect(0, 0, innerWidth, innerHeight);
      parts = parts.filter((p) => p.life > 0);
      for (const p of parts) {
        p.vy += p.g; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= 1;
        const k = Math.min(1, p.life / 30);
        cx.save(); cx.globalAlpha = k; cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.c;
        if (p.shape === 'star') { star(cx, p.s); } else if (p.shape === 'heart') { heart(cx, p.s); } else { cx.beginPath(); cx.arc(0, 0, p.s / 2, 0, 7); cx.fill(); }
        cx.restore();
      }
      raf = parts.length ? requestAnimationFrame(loop) : 0;
    }
    function star(c, s) { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.22 : s * 0.55; const a = (i * Math.PI) / 5 - Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); }
    function heart(c, s) { const k = s / 16; c.beginPath(); c.moveTo(0, 4 * k); c.bezierCurveTo(-8 * k, -2 * k, -4 * k, -9 * k, 0, -4 * k); c.bezierCurveTo(4 * k, -9 * k, 8 * k, -2 * k, 0, 4 * k); c.fill(); }
    return {
      burst(x, y, o) {
        ensure(); o = o || {};
        const n = o.count || 18;
        const colors = o.colors || ['#f8ce46', '#65c47b', '#ec9e38', '#fff6d8', '#f46d85'];
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2; const sp = (o.speed || 5) * (0.4 + Math.random());
          parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (o.lift || 2), g: o.gravity == null ? 0.18 : o.gravity, s: (o.size || 9) * (0.6 + Math.random() * 0.8), c: colors[i % colors.length], life: 50 + Math.random() * 30, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, shape: o.shape || (i % 3 === 0 ? 'star' : 'dot') });
        }
        if (!raf) raf = requestAnimationFrame(loop);
      },
      confetti() {
        for (let i = 0; i < 6; i++) setTimeout(() => this.burst(innerWidth * (0.15 + Math.random() * 0.7), innerHeight * 0.35, { count: 30, speed: 9, lift: 4 }), i * 120);
      },
    };
  })();

  /* ---------------- frog helpers ---------------- */
  let imgCache = null;
  function loadImages() {
    if (imgCache) return imgCache;
    imgCache = Promise.all(Object.keys(S).map((k) => new Promise((res) => {
      const im = new Image(); im.onload = () => res([k, im]); im.onerror = () => res([k, im]); im.src = S[k];
    }))).then((arr) => Object.fromEntries(arr));
    return imgCache;
  }

  /** DOM frog: returns element with .setAngle(deg), .poke(). The sprite itself is never recoloured. */
  function makeFrog(opts) {
    opts = opts || {};
    const wrap = document.createElement('div');
    wrap.className = 'nw-frog ' + (opts.className || '');
    if (opts.size) wrap.style.setProperty('--size', opts.size + 'px');
    const body = document.createElement('div'); body.className = 'nw-frog-body';
    const img = document.createElement('img'); img.alt = '奶蛙'; img.draggable = false;
    body.appendChild(img); wrap.appendChild(body);
    if (opts.shadow !== false) { const sh = document.createElement('div'); sh.className = 'nw-frog-shadow'; wrap.appendChild(sh); }
    wrap.setAngle = (deg) => { const f = frameFor(deg); if (img.src !== f.src) img.src = f.src; img.style.transform = f.flip ? 'scaleX(-1)' : ''; wrap.angle = deg; };
    wrap.poke = () => { body.classList.remove('poked'); void body.offsetWidth; body.classList.add('poked'); };
    wrap.laugh = () => laugh(wrap);
    wrap.setAngle(opts.angle || 0);
    if (opts.pokeable) {
      wrap.addEventListener('pointerdown', () => { laugh(wrap); emit('poke'); });
    }
    return wrap;
  }

  /**
   * The 奶蛙 signature move: one tap → helpless 齁齁齁 laughter.
   * target: a makeFrog element (gets the tremble anim) or {x, y} client point (text + sound only).
   * Canvas games may use laughShake(t) to get {dx, dy, rot, squash} for t∈[0,1].
   */
  function laugh(target, opts) {
    opts = opts || {};
    let x, y;
    if (target && target.getBoundingClientRect) {
      const body = target.querySelector('.nw-frog-body') || target;
      body.classList.remove('laughing', 'poked'); void body.offsetWidth; body.classList.add('laughing');
      clearTimeout(body._lt); body._lt = setTimeout(() => body.classList.remove('laughing'), 1000);
      const r = target.getBoundingClientRect(); x = r.left + r.width * 0.5; y = r.top + r.height * 0.18;
    } else if (target) { x = target.x; y = target.y; }
    if (opts.sound !== false) sfx.play('laugh');
    if (x != null && opts.text !== false) floatText(x, y, opts.text || pickLaugh());
    emit('laugh');
  }
  const LAUGHS = ['齁齁齁', '齁齁齁齁', '齁齁', '笑死', '齁齁齁！'];
  function pickLaugh() { return LAUGHS[Math.floor(Math.random() * LAUGHS.length)]; }
  function floatText(x, y, text) {
    const el = document.createElement('div'); el.className = 'nw-hoho'; el.textContent = text;
    el.style.left = x + 'px'; el.style.top = y + 'px';
    el.style.setProperty('--tilt', (Math.random() * 16 - 8).toFixed(1) + 'deg');
    el.style.setProperty('--dx', (Math.random() * 60 - 30).toFixed(0) + 'px');
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1300);
  }
  function laughShake(t) {
    if (t <= 0 || t >= 1) return { dx: 0, dy: 0, rot: 0, squash: 1 };
    const k = 1 - t; const w = t * 46;
    return { dx: Math.sin(w) * 2.2 * k, dy: Math.abs(Math.sin(w * 0.5)) * -2 * k, rot: Math.sin(w * 0.9) * 0.035 * k, squash: 1 + Math.sin(w) * 0.05 * k };
  }

  /** Draw a frog into a canvas ctx centred-bottom at (x, y) with height h. squash: 1 = neutral. */
  function drawFrog(ctx, imgs, x, y, h, angle, squash) {
    const f = frameFor(angle || 0); const im = imgs[f.key]; if (!im) return;
    const sq = squash || 1; const w = h * (im.width / im.height);
    ctx.save(); ctx.translate(x, y); ctx.scale((f.flip ? -1 : 1) / Math.sqrt(sq), sq);
    ctx.drawImage(im, -w / 2, -h, w, h);
    ctx.restore();
  }

  /* ---------------- module registry ---------------- */
  const modules = [];
  function register(m) { modules.push(m); modules.sort((a, b) => (a.order || 99) - (b.order || 99)); emit('register', m); }

  function greeting() {
    const h = new Date().getHours();
    if (h < 5) return '夜深了';
    if (h < 11) return '早上好';
    if (h < 14) return '中午好';
    if (h < 18) return '下午好';
    return '晚上好';
  }

  /** Seeded RNG — mulberry32. */
  function rng(seed) {
    let a = typeof seed === 'number' ? seed : [...String(seed)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 2654435761) >>> 0, 1779033703);
    return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  window.NW = {
    sprites: S, ANGLE_KEYS, frameFor, store, on, off, emit, profile,
    coins, addCoins, spendCoins, recordScore, best, achievements, award,
    sfx, toast, fx, loadImages, makeFrog, drawFrog, register, modules, greeting, rng, laugh, laughShake, floatText,
  };
})();
