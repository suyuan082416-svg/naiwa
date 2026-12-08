/* 奶蛙宇宙 · 奶蛙美术馆 (Musée du Naiwa) — procedurally painted masterpiece homages, each starring the unaltered 奶蛙 sprite. */
(function () {
  'use strict';

  const ID = 'museum';
  const SERIF = '"Noto Serif SC", "Source Han Serif SC", "Songti SC", "STSong", serif';
  const SANS = '-apple-system, "PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif';
  const TAU = Math.PI * 2;
  const RES = 1.05e6; // pixels per cached painting

  /* ---------------- catalogue ---------------- */
  // frog: x = centre, y = feet, h = sprite height (all fractions of the painting); a = turntable angle (>180 mirrors).
  const WORKS = [
    { id: 'starry', hall: 'west', title: '星月夜', by: '仿自 梵高，1889 / 奶蛙化 2026', medium: '布面油画 · 程序化流线笔触', ar: 1.25, frame: 'gold',
      frog: { x: 0.69, y: 0.975, h: 0.43, a: 0, glow: 'rgba(255,214,90,.20)' },
      note: '奶蛙半夜不睡，跑到村口看星星打转。学界普遍认为天上的漩涡是它笑出来的——齁齁齁一声，整片夜空都跟着抖。' },
    { id: 'scream', hall: 'west', title: '呐喊', by: '仿自 蒙克，1893 / 奶蛙化 2026', medium: '纸板油彩与蛋彩 · 程序化', ar: 0.8, frame: 'black',
      frog: { x: 0.5, y: 0.985, h: 0.5, a: 0 },
      note: '原作在尖叫，奶蛙在偷笑。身后的天空烧成了橘子汽水，它只觉得：这晚霞，挺下饭。' },
    { id: 'mona', hall: 'west', title: '蒙娜丽莎', by: '仿自 达·芬奇，约1503–1519 / 奶蛙化 2026', medium: '杨木板油画 · 晕涂法', ar: 0.68, frame: 'gold',
      frog: { x: 0.5, y: 0.965, h: 0.6, a: 337.5 },
      note: '神秘的微笑？不，这是得意的微笑。无论你站在哪个角度，它都觉得你在看它——而且它是对的。' },
    { id: 'pearl', hall: 'west', title: '戴珍珠耳环的少女', by: '仿自 维米尔，约1665 / 奶蛙化 2026', medium: '布面油画 · 侧光', ar: 0.85, frame: 'black',
      frog: { x: 0.53, y: 0.985, h: 0.82, a: 292.5, glow: 'rgba(255,226,170,.24)', glowDx: -0.3 },
      note: '奶蛙没有耳朵，所以珍珠只好自己悬在旁边。它回头看你那一眼，大概意思是：看什么看，没见过侧脸啊。' },
    { id: 'sunflower', hall: 'west', title: '向日葵', by: '仿自 梵高，1888 / 奶蛙化 2026', medium: '布面油画 · 厚涂', ar: 0.78, frame: 'gold',
      frog: { x: 0.75, y: 0.94, h: 0.42, a: 22.5 },
      note: '十四朵向日葵朝着太阳，一只奶蛙朝着你。它坚持认为自己才是这幅画里最黄的那个。' },
    { id: 'lilies', hall: 'west', title: '睡莲', by: '仿自 莫奈，1906 / 奶蛙化 2026', medium: '布面油画 · 印象派点彩', ar: 1.2, frame: 'gold',
      frog: { x: 0.6, y: 0.74, h: 0.36, a: 0, shadow: 'rgba(20,50,30,.55)' },
      note: '莫奈画了两百多幅睡莲，没有一幅里有蛙。奶家人认为这是重大疏漏，于是它自己站了上去。' },
    { id: 'venus', hall: 'west', title: '维纳斯的诞生', by: '仿自 波提切利，约1485 / 奶蛙化 2026', medium: '画布蛋彩 · 程序化', ar: 1.55, frame: 'gold',
      frog: { x: 0.5, y: 0.885, h: 0.6, a: 0 },
      note: '从泡沫里诞生，站在贝壳上，双臂交叉，一脸得意。美神本人看了都沉默了。' },
    { id: 'wave', hall: 'east', title: '神奈川冲浪里', by: '仿自 葛饰北斋，约1831 / 奶蛙化 2026', medium: '木版画 · 程序化套色', ar: 1.47, frame: 'wood',
      frog: { x: 0.76, y: 0.93, h: 0.36, a: 0 },
      note: '巨浪的爪子已经伸到头顶，富士山在远处假装没看见。奶蛙：浪是挺大，但我先笑为敬。' },
    { id: 'qingming', hall: 'east', title: '清明上河图', by: '仿自 张择端，北宋 / 奶蛙化 2026', medium: '绢本淡设色 · 长卷局部', ar: 3.2, frame: 'scroll',
      frog: { x: 0.5, y: 0.6, h: 0.3, a: 0 },
      note: '虹桥上人来人往，挑担的、卖饼的、看热闹的。只有一位黄色游客站着不动，不买东西，只负责得意。' },
    { id: 'qianli', hall: 'east', title: '千里江山图', by: '仿自 王希孟，北宋 1113 / 奶蛙化 2026', medium: '绢本青绿设色 · 长卷局部', ar: 2.6, frame: 'scroll',
      frog: { x: 0.43, y: 0.88, h: 0.3, a: 0 },
      note: '十八岁的天才画了千里江山，九百年后一只奶蛙站在江边点评：这山真绿，跟我胳膊差不多一个色系。' },
    { id: 'fuchun', hall: 'east', title: '富春山居图', by: '仿自 黄公望，元 1350 / 奶蛙化 2026', medium: '纸本水墨 · 长卷局部', ar: 2.8, frame: 'scroll',
      frog: { x: 0.585, y: 0.86, h: 0.29, a: 22.5 },
      note: '这卷画曾被烧成两段。奶蛙认为问题不大——它往中间一站，两段就又连上了。齁齁齁，修复完成。' },
  ];
  const HALLS = {
    west: { name: '西洋馆', en: 'Salle Occidentale', intro: '七幅油画，七次奶蛙化。请勿触摸展品——除非你想听它笑。' },
    east: { name: '东方馆', en: 'Salle Orientale', intro: '绢本、纸本与木版。山水还是那个山水，只是多了一位黄色游客。' },
  };
  WORKS.forEach((w, i) => { w.no = i + 1; });

  /* ---------------- painting toolkit ---------------- */
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function hsl(h, s, l, a) { return 'hsla(' + h.toFixed(1) + ',' + clamp(s, 0, 100).toFixed(1) + '%,' + clamp(l, 0, 100).toFixed(1) + '%,' + (a == null ? 1 : a).toFixed(3) + ')'; }
  /** Jittered colour from an [h, s, l] base. */
  function jit(R, c, j, a) { j = j == null ? 1 : j; return hsl(c[0] + (R() - 0.5) * 10 * j, c[1] + (R() - 0.5) * 12 * j, c[2] + (R() - 0.5) * 12 * j, a); }
  function pick(R, arr) { return arr[(R() * arr.length) | 0]; }

  /** Seeded 2D value noise + fbm, output ≈ [-1, 1]. */
  function noise(seed) {
    const R = NW.rng(seed); const p = new Uint8Array(512); const g = new Float32Array(256);
    for (let i = 0; i < 256; i++) { p[i] = i; g[i] = R() * 2 - 1; }
    for (let i = 255; i > 0; i--) { const k = (R() * (i + 1)) | 0; const t = p[i]; p[i] = p[k]; p[k] = t; }
    for (let i = 0; i < 256; i++) p[i + 256] = p[i];
    function n(x, y) {
      const xi = Math.floor(x), yi = Math.floor(y); const xf = x - xi, yf = y - yi; const X = xi & 255, Y = yi & 255;
      const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
      const a = g[p[p[X] + Y]], b = g[p[p[X + 1] + Y]], c = g[p[p[X] + Y + 1]], d = g[p[p[X + 1] + Y + 1]];
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    }
    function fbm(x, y, o) { let s = 0, a = 0.6, f = 1; for (let i = 0; i < (o || 4); i++) { s += a * n(x * f, y * f); a *= 0.5; f *= 2.03; } return s; }
    return { n, fbm };
  }

  /** Paint a smooth colour field computed at low resolution, upscaled (gradients, sfumato, stains). fn(u, v) → [r, g, b, a?]. */
  function field(ctx, W, H, step, fn, alpha) {
    const w = Math.ceil(W / step) + 1, h = Math.ceil(H / step) + 1;
    const c = mkCanvas(w, h); const x = c.getContext('2d'); const img = x.createImageData(w, h); const d = img.data;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const o = (j * w + i) * 4; const v = fn((i * step) / W, (j * step) / H);
      d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = v.length > 3 ? v[3] : 255;
    }
    x.putImageData(img, 0, 0);
    ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(c, 0, 0, w * step, h * step); ctx.restore();
  }
  const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

  /** One loaded brush stroke with impasto ridge + groove. bend curves it (fraction of len). */
  function dab(c, x, y, ang, len, w, col, bend, flat) {
    const cs = Math.cos(ang), sn = Math.sin(ang); const dx = cs * len * 0.5, dy = sn * len * 0.5;
    const nx = -sn, ny = cs; const b = (bend || 0) * len;
    c.lineWidth = w; c.strokeStyle = col;
    c.beginPath(); c.moveTo(x - dx, y - dy); c.quadraticCurveTo(x + nx * b, y + ny * b, x + dx, y + dy); c.stroke();
    if (w > 3 && !flat) {
      const o = w * 0.27; c.lineWidth = w * 0.2;
      c.strokeStyle = 'rgba(255,250,232,.17)';
      c.beginPath(); c.moveTo(x - dx - nx * o, y - dy - ny * o); c.quadraticCurveTo(x + nx * (b - o), y + ny * (b - o), x + dx - nx * o, y + dy - ny * o); c.stroke();
      c.strokeStyle = 'rgba(25,14,4,.15)';
      c.beginPath(); c.moveTo(x - dx + nx * o, y - dy + ny * o); c.quadraticCurveTo(x + nx * (b + o), y + ny * (b + o), x + dx + nx * o, y + dy + ny * o); c.stroke();
    }
  }

  /** Trace a stroke along a flow field. angAt(x, y) → radians. */
  function trail(c, x, y, n, step, angAt, w, col, hi) {
    const pts = [x, y];
    for (let i = 0; i < n; i++) { const a = angAt(x, y); x += Math.cos(a) * step; y += Math.sin(a) * step; pts.push(x, y); }
    c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (let k = 2; k < pts.length; k += 2) c.lineTo(pts[k], pts[k + 1]);
    c.stroke();
    if (hi && w > 3) {
      const o = w * 0.22; c.lineWidth = w * 0.24; c.strokeStyle = hi; c.beginPath(); c.moveTo(pts[0] - o, pts[1] - o);
      for (let k = 2; k < pts.length; k += 2) c.lineTo(pts[k] - o, pts[k + 1] - o);
      c.stroke();
    }
  }

  let grainTile = null;
  function grainPat(c) {
    if (!grainTile) {
      grainTile = mkCanvas(180, 180); const g = grainTile.getContext('2d'); const im = g.createImageData(180, 180); const R = NW.rng(77);
      for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (R() - 0.5) * 130; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
      g.putImageData(im, 0, 0);
    }
    return c.createPattern(grainTile, 'repeat');
  }
  /** Surface finish: grain, canvas weave, varnish, vignette. Applied to the background only (never on the frog). */
  function finish(c, W, H, o) {
    o = o || {}; c.save();
    if (o.varnish) { c.globalCompositeOperation = 'multiply'; c.fillStyle = o.varnish; c.fillRect(0, 0, W, H); }
    c.globalCompositeOperation = 'overlay'; c.globalAlpha = o.grain == null ? 0.22 : o.grain; c.fillStyle = grainPat(c); c.fillRect(0, 0, W, H);
    if (o.weave) {
      c.globalCompositeOperation = 'multiply'; c.globalAlpha = o.weave; c.fillStyle = o.weaveCol || '#6d5c40';
      const s = Math.max(2, Math.round(W / 380));
      for (let x = 0; x < W; x += s * 2) c.fillRect(x, 0, 1, H);
      for (let y = 0; y < H; y += s * 2) c.fillRect(0, y, W, 1);
    }
    if (o.vignette) {
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.hypot(W, H) * 0.58);
      g.addColorStop(0, 'rgba(30,18,6,0)'); g.addColorStop(1, 'rgba(30,18,6,' + o.vignette + ')');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
    }
    c.restore();
  }

  /** Craquelure: fine aged-varnish crack network. */
  function* crackle(c, W, H, R, n, col) {
    c.save(); c.strokeStyle = col || 'rgba(30,18,6,.16)'; c.lineWidth = Math.max(0.6, W / 1400);
    for (let i = 0; i < n; i++) {
      let x = R() * W, y = R() * H, a = R() * TAU; c.beginPath(); c.moveTo(x, y);
      const segs = 4 + ((R() * 6) | 0); const L = W * 0.012;
      for (let k = 0; k < segs; k++) { a += (R() - 0.5) * 1.6; x += Math.cos(a) * L * (0.5 + R()); y += Math.sin(a) * L * (0.5 + R()); c.lineTo(x, y); }
      c.stroke(); if ((i & 63) === 63) yield;
    }
    c.restore();
  }

  /** Red seal (印章) with vertical characters. */
  function seal(c, x, y, s, text, round) {
    c.save(); c.translate(x, y);
    c.fillStyle = 'rgba(178,34,30,.86)';
    c.beginPath(); if (round) c.ellipse(0, 0, s * 0.5, s * 0.62, 0, 0, TAU); else c.rect(-s / 2, -s / 2, s, s * (text.length > 2 ? 1.3 : 1)); c.fill();
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = 'rgba(0,0,0,.9)';
    c.font = '700 ' + Math.round(s * 0.4) + 'px ' + SERIF; c.textAlign = 'center'; c.textBaseline = 'middle';
    const chars = text.split(''); const cols = chars.length > 2 ? 2 : 1; const rows = Math.ceil(chars.length / cols);
    chars.forEach((ch, i) => {
      const col = cols === 1 ? 0 : (i < rows ? 1 : 0); const row = i % rows;
      const cx = cols === 1 ? 0 : (col ? s * 0.21 : -s * 0.21); const h = s * (text.length > 2 ? 1.3 : 1);
      c.fillText(ch, cx, -s / 2 + (h / rows) * (row + 0.5));
    });
    c.restore();
  }

  /** Vertical calligraphy column(s), right to left. */
  function inscribe(c, x, y, size, lines, col) {
    c.save(); c.fillStyle = col || 'rgba(30,24,18,.78)'; c.font = '500 ' + Math.round(size) + 'px ' + SERIF; c.textAlign = 'center'; c.textBaseline = 'top';
    lines.forEach((ln, i) => { ln.split('').forEach((ch, k) => c.fillText(ch, x - i * size * 1.35, y + k * size * 1.12)); });
    c.restore();
  }

  /** Ridge line: returns [x, y] points across [x0, x1]. shape(t) ∈ [0, 1] peak profile. */
  function ridge(N, x0, x1, base, amp, shape, freq, off, steps) {
    const pts = []; steps = steps || 90;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps; const x = lerp(x0, x1, t);
      const y = base - amp * shape(t) * (0.78 + 0.32 * N.fbm(t * freq + off, off * 0.37, 4));
      pts.push([x, y]);
    }
    return pts;
  }
  function ridgePath(c, pts, bottom) {
    c.beginPath(); c.moveTo(pts[0][0], bottom);
    for (const p of pts) c.lineTo(p[0], p[1]);
    c.lineTo(pts[pts.length - 1][0], bottom); c.closePath();
  }
  const bump = (cx, w) => (t) => Math.max(0, 1 - Math.pow((t - cx) / w, 2));
  const peaks = (list) => (t) => list.reduce((m, p) => Math.max(m, p[2] * Math.max(0, 1 - Math.pow((t - p[0]) / p[1], 2))), 0);

  /* ---------------- painters (generators; yield = time-slice point) ---------------- */
  const P = {};
  P.fallback = function* (c, W, H) { c.fillStyle = '#3a2a1a'; c.fillRect(0, 0, W, H); };
  /* 星月夜 — flow-field sky, star vortices, flame cypress, sleeping village. */
  P.starry = function* (c, W, H, R) {
    const N = noise(11); const S = W / 1000;
    const stars = [[0.07, 0.14, 0.055], [0.27, 0.11, 0.05], [0.47, 0.07, 0.04], [0.6, 0.2, 0.045], [0.74, 0.09, 0.05], [0.36, 0.4, 0.04], [0.9, 0.38, 0.045], [0.16, 0.36, 0.035], [0.8, 0.27, 0.03]];
    const moon = [0.88, 0.12, 0.08];
    const vort = [[0.42, 0.3, 0.15, 1], [0.6, 0.36, 0.13, -1], [0.28, 0.27, 0.1, -1]];
    field(c, W, H, 8, (u, v) => {
      const k = clamp(v / 0.75, 0, 1);
      return mix3([22, 44, 110], [48, 84, 150], k).concat(255);
    });
    const glowAt = (u, v) => {
      let g = 0;
      for (const s of stars) { const d = Math.hypot(u - s[0], (v - s[1]) * H / W); g = Math.max(g, 1 - d / (s[2] * 1.9)); }
      const dm = Math.hypot(u - moon[0], (v - moon[1]) * H / W); g = Math.max(g, 1 - dm / (moon[2] * 1.9));
      return clamp(g, 0, 1);
    };
    const flow = (x, y) => {
      const u = x / W, v = y / H; let vx = 1, vy = 0.32 * Math.sin(u * 7 + v * 3) + N.fbm(u * 3, v * 3, 3) * 0.6;
      for (const o of vort) {
        const dx = u - o[0], dy = (v - o[1]) * H / W; const d = Math.hypot(dx, dy) + 1e-4;
        const f = Math.exp(-Math.pow(d / o[2], 2)) * 3.2 * o[3]; vx += (-dy / d) * f; vy += (dx / d) * f;
      }
      for (const s of stars.concat([moon])) {
        const dx = u - s[0], dy = (v - s[1]) * H / W; const d = Math.hypot(dx, dy) + 1e-4;
        const f = Math.exp(-Math.pow(d / (s[2] * 1.5), 2)) * 4; vx += (-dy / d) * f; vy += (dx / d) * f;
      }
      return Math.atan2(vy, vx);
    };
    const skyCols = [[222, 62, 26], [218, 56, 36], [210, 50, 46], [205, 42, 58], [198, 38, 70], [52, 40, 84]];
    const starCols = [[50, 92, 62], [46, 90, 56], [55, 70, 80], [190, 40, 80]];
    const skyH = H * 0.74;
    for (let i = 0; i < 9000; i++) {
      const x = R() * W, y = R() * skyH; const g = glowAt(x / W, y / H);
      let col;
      if (g > 0.05 && R() < g * 1.3) col = jit(R, starCols[g > 0.55 ? (R() < 0.7 ? 0 : 2) : (R() < 0.5 ? 1 : 3)], 1, 0.92);
      else { const base = skyCols[Math.min(skyCols.length - 1, (R() * (y < skyH * 0.5 ? 4 : 6)) | 0)]; col = jit(R, base, 1, 0.88); }
      trail(c, x, y, 5, 5.2 * S, flow, (5 + R() * 5) * S, col, 'rgba(255,255,240,.12)');
      if ((i & 255) === 255) yield;
    }
    for (const s of stars.concat([moon])) {
      const x = s[0] * W, y = s[1] * H, r = s[2] * W * 0.45;
      const g = c.createRadialGradient(x, y, 0, x, y, r * 2.6);
      g.addColorStop(0, 'rgba(255,246,190,.95)'); g.addColorStop(0.35, 'rgba(250,220,90,.55)'); g.addColorStop(1, 'rgba(250,220,90,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2.6, 0, TAU); c.fill();
      for (let k = 0; k < 70; k++) {
        const a = R() * TAU, rr = r * Math.sqrt(R()) * 1.2;
        dab(c, x + Math.cos(a) * rr, y + Math.sin(a) * rr, a + Math.PI / 2, (6 + R() * 8) * S, (3 + R() * 3) * S, jit(R, R() < 0.5 ? [52, 95, 70] : [45, 95, 58], 1, 0.9), 0.15);
      }
    }
    // moon crescent
    const mr = moon[2] * W * 0.3;
    c.save(); c.translate(moon[0] * W, moon[1] * H);
    c.beginPath(); c.rect(-2 * mr, -2 * mr, 4 * mr, 4 * mr); c.arc(mr * 0.5, -mr * 0.25, mr * 0.88, 0, TAU); c.clip('evenodd');
    c.fillStyle = 'rgba(246,176,42,.97)'; c.beginPath(); c.arc(0, 0, mr, 0, TAU); c.fill();
    for (let k = 0; k < 30; k++) { const a = Math.PI * (0.55 + R() * 0.9); dab(c, Math.cos(a) * mr * 0.8, Math.sin(a) * mr * 0.8, a + Math.PI / 2, 8 * S, 4 * S, jit(R, [40, 95, 58], 1, 0.9)); }
    c.restore();
    yield;
    // far hills
    const hills = ridge(N, 0, W, H * 0.79, H * 0.12, (t) => 0.35 + 0.65 * Math.pow(Math.sin(t * 2.2 + 0.4), 2) * (t > 0.3 ? 1 : 0.6), 2.5, 3);
    ridgePath(c, hills, H); c.fillStyle = '#25406e'; c.fill();
    c.save(); ridgePath(c, hills, H); c.clip();
    for (let i = 0; i < 1600; i++) {
      const x = R() * W, y = H * 0.66 + R() * H * 0.2;
      dab(c, x, y, (R() - 0.5) * 0.5, (14 + R() * 18) * S, (4 + R() * 4) * S, jit(R, pick(R, [[218, 45, 34], [210, 40, 42], [160, 25, 32], [228, 50, 26]]), 1, 0.85), (R() - 0.5) * 0.2);
      if ((i & 255) === 255) yield;
    }
    c.restore();
    // village ground
    const gnd = ridge(N, 0, W, H * 0.86, H * 0.04, () => 1, 3, 9);
    ridgePath(c, gnd, H); c.fillStyle = '#1c2c46'; c.fill();
    c.save(); ridgePath(c, gnd, H); c.clip();
    for (let i = 0; i < 1400; i++) {
      const x = R() * W, y = H * 0.8 + R() * H * 0.2;
      dab(c, x, y, (R() - 0.5) * 0.6, (12 + R() * 16) * S, (4 + R() * 4) * S, jit(R, pick(R, [[150, 30, 22], [210, 40, 26], [100, 25, 20], [215, 35, 40]]), 1, 0.85), (R() - 0.5) * 0.3);
      if ((i & 255) === 255) yield;
    }
    c.restore();
    // houses + church
    const houses = [];
    for (let i = 0; i < 26; i++) houses.push([0.26 + R() * 0.7, 0.83 + R() * 0.12, 0.02 + R() * 0.025]);
    houses.sort((a, b) => a[1] - b[1]);
    for (const hs of houses) {
      const x = hs[0] * W, y = hs[1] * H, w = hs[2] * W, h = w * 0.7;
      c.fillStyle = jit(R, [215, 30, 24]); c.fillRect(x - w / 2, y - h, w, h);
      c.fillStyle = jit(R, [220, 35, 14]); c.beginPath(); c.moveTo(x - w * 0.6, y - h); c.lineTo(x, y - h - w * 0.4); c.lineTo(x + w * 0.6, y - h); c.fill();
      c.strokeStyle = 'rgba(10,16,30,.8)'; c.lineWidth = 1.6 * S; c.strokeRect(x - w / 2, y - h, w, h);
      if (R() < 0.75) { c.fillStyle = jit(R, [46, 95, 60]); c.fillRect(x - w * 0.25, y - h * 0.6, w * 0.18, h * 0.28); if (R() < 0.5) c.fillRect(x + w * 0.1, y - h * 0.6, w * 0.18, h * 0.28); }
    }
    const cx = 0.52 * W, cy = 0.86 * H;
    c.fillStyle = '#1b2a4a'; c.fillRect(cx - 14 * S, cy - 60 * S, 28 * S, 60 * S);
    c.beginPath(); c.moveTo(cx - 9 * S, cy - 60 * S); c.lineTo(cx, cy - 180 * S); c.lineTo(cx + 9 * S, cy - 60 * S); c.fill();
    c.strokeStyle = 'rgba(120,160,210,.6)'; c.lineWidth = 2 * S; c.beginPath(); c.moveTo(cx + 2 * S, cy - 170 * S); c.lineTo(cx + 6 * S, cy - 62 * S); c.stroke();
    yield;
    // cypress — flame of dark strokes
    const cyX = 0.16 * W, top = 0.03 * H;
    const half = (y) => { const t = (y - top) / (H - top); return W * (0.012 + 0.11 * Math.pow(t, 0.75)) * (1 + 0.25 * Math.sin(t * 19)); };
    for (let i = 0; i < 2600; i++) {
      const y = top + Math.pow(R(), 0.8) * (H - top); const hw = half(y); const x = cyX + (R() - 0.5) * 2 * hw + Math.sin(y / H * 14) * W * 0.02;
      const col = R() < 0.14 ? jit(R, [95, 32, 36], 1, 0.9) : R() < 0.5 ? jit(R, [130, 30, 12], 1, 0.92) : jit(R, [30, 35, 14], 1, 0.92);
      trail(c, x, y, 4, 7 * S, (xx, yy) => -Math.PI / 2 + Math.sin(yy / H * 22 + xx / W * 30) * 0.55, (4 + R() * 5) * S, col, 'rgba(180,200,140,.12)');
      if ((i & 255) === 255) yield;
    }
    finish(c, W, H, { grain: 0.18, weave: 0.05, vignette: 0.35 });
  };

  /* 呐喊 — molten wavy sky bands, swirling fjord, diagonal bridge rail. */
  P.scream = function* (c, W, H, R) {
    const N = noise(23); const S = W / 1000;
    field(c, W, H, 8, (u, v) => (v < 0.5 ? mix3([214, 92, 40], [236, 170, 70], v / 0.5) : mix3([40, 60, 90], [120, 90, 60], (v - 0.5) / 0.5)).concat(255));
    const skyCols = [[14, 85, 48], [24, 90, 52], [36, 92, 56], [6, 75, 45], [44, 90, 62], [0, 70, 40]];
    const band = (u, v) => Math.sin(v * 26 + Math.sin(u * 5 + v * 4) * 2.2);
    const skyFlow = (x, y) => { const u = x / W, v = y / H; return Math.sin(u * 8 + v * 14) * 0.38 + N.n(u * 4, v * 4) * 0.4; };
    for (let i = 0; i < 6500; i++) {
      const x = R() * W * 1.1 - W * 0.05, y = R() * H * 0.5; const b = band(x / W, y / H);
      const ci = b > 0.4 ? (R() < 0.5 ? 4 : 2) : b > -0.3 ? (R() < 0.5 ? 1 : 0) : (R() < 0.6 ? 3 : 5);
      trail(c, x, y, 6, 6 * S, skyFlow, (5 + R() * 6) * S, jit(R, skyCols[ci], 1, 0.9), 'rgba(255,240,200,.1)');
      if ((i & 255) === 255) yield;
    }
    // fjord + hills (left/middle) and land (right)
    const shore = ridge(N, 0, W, H * 0.52, H * 0.06, (t) => 0.6 + 0.4 * Math.sin(t * 6), 3, 4);
    ridgePath(c, shore, H); c.fillStyle = '#2b3c63'; c.fill();
    c.save(); ridgePath(c, shore, H); c.clip();
    const water = (x, y) => { const u = x / W, v = y / H; const dx = u - 0.42, dy = v - 0.66; return Math.atan2(dx * 1.4, -dy) + Math.PI / 2 + N.n(u * 5, v * 5) * 0.5; };
    for (let i = 0; i < 3600; i++) {
      const x = R() * W, y = H * 0.48 + R() * H * 0.4; const land = x / W > 0.55 + Math.sin(y / H * 9) * 0.06;
      const col = land ? jit(R, pick(R, [[30, 45, 30], [80, 25, 30], [40, 55, 40], [100, 20, 22]]), 1, 0.9) : jit(R, pick(R, [[222, 40, 32], [225, 35, 42], [210, 30, 26], [240, 25, 50]]), 1, 0.9);
      trail(c, x, y, 6, 6 * S, land ? (xx, yy) => Math.PI * 0.5 + Math.sin(yy / H * 18) * 1.1 : water, (5 + R() * 6) * S, col, 'rgba(255,240,200,.08)');
      if ((i & 255) === 255) yield;
    }
    c.restore();
    // bridge deck: wedge from upper-left to the bottom
    c.save();
    c.beginPath(); c.moveTo(0, H * 0.5); c.lineTo(0, H * 0.62); c.lineTo(W * 0.62, H); c.lineTo(W, H); c.lineTo(W, H * 0.93); c.closePath(); c.fillStyle = '#9a6a3c'; c.fill(); c.clip();
    for (let i = 0; i < 2600; i++) {
      const x = R() * W, y = H * 0.45 + R() * H * 0.55; const a = Math.atan2(H * 0.44, W) + (R() - 0.5) * 0.25;
      dab(c, x, y, a, (18 + R() * 26) * S, (5 + R() * 5) * S, jit(R, pick(R, [[28, 55, 42], [20, 50, 34], [34, 60, 55], [15, 40, 28]]), 1, 0.85), (R() - 0.5) * 0.1);
      if ((i & 255) === 255) yield;
    }
    c.restore();
    // rails
    c.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      c.strokeStyle = k === 0 ? 'rgba(60,30,14,.9)' : 'rgba(240,170,90,.55)'; c.lineWidth = (k === 0 ? 14 : 4) * S;
      c.beginPath(); c.moveTo(-10, H * (0.47 + k * 0.012)); c.lineTo(W * 1.05, H * (0.86 + k * 0.015)); c.stroke();
    }
    c.strokeStyle = 'rgba(50,26,12,.85)'; c.lineWidth = 7 * S;
    c.beginPath(); c.moveTo(-10, H * 0.53); c.lineTo(W * 1.05, H * 0.95); c.stroke();
    for (let x = 0.04; x < 1; x += 0.07 + x * 0.03) { const y0 = 0.47 + x * 0.39; c.lineWidth = (3 + x * 8) * S; c.beginPath(); c.moveTo(x * W, y0 * H); c.lineTo(x * W, (y0 + 0.06 + x * 0.02) * H); c.stroke(); }
    // two distant strollers
    c.fillStyle = '#1d1712';
    for (const [fx, fy] of [[0.12, 0.45], [0.19, 0.47]]) {
      c.beginPath(); c.ellipse(fx * W, fy * H, 9 * S, 34 * S, 0, 0, TAU); c.fill();
      c.beginPath(); c.arc(fx * W, (fy - 0.045) * H, 7 * S, 0, TAU); c.fill();
    }
    yield;
    finish(c, W, H, { grain: 0.2, varnish: '#f3e2c4', weave: 0.07, vignette: 0.3 });
  };

  /* 蒙娜丽莎 — sfumato landscape, loggia, arched dark surround, cracked varnish. */
  P.mona = function* (c, W, H, R) {
    const N = noise(37); const S = W / 1000;
    field(c, W, H, 6, (u, v) => { const n = N.fbm(u * 4, v * 4, 4) * 10; return mix3([138, 150, 122], [214, 210, 168], clamp(v / 0.42, 0, 1)).map((x) => x + n).concat(255); });
    const blurred = (fn, px) => { c.save(); c.filter = 'blur(' + Math.max(1, Math.round(px * S)) + 'px)'; fn(); c.restore(); };
    // distant craggy ranges, left horizon lower than right (as in the original)
    const farL = ridge(N, -W * 0.02, W * 0.5, H * 0.45, H * 0.13, peaks([[0.15, 0.3, 0.8], [0.45, 0.22, 1], [0.8, 0.28, 0.6]]), 10, 2);
    const farR = ridge(N, W * 0.5, W * 1.02, H * 0.39, H * 0.14, peaks([[0.25, 0.25, 1], [0.6, 0.22, 0.7], [0.9, 0.28, 0.9]]), 10, 5);
    blurred(() => { ridgePath(c, farL, H * 0.5); c.fillStyle = 'rgba(128,148,128,.75)'; c.fill(); ridgePath(c, farR, H * 0.44); c.fill(); }, 7);
    // lakes catching the haze
    blurred(() => { c.fillStyle = 'rgba(206,212,182,.7)'; c.fillRect(0, H * 0.43, W * 0.5, H * 0.025); c.fillRect(W * 0.5, H * 0.37, W * 0.5, H * 0.02); }, 6);
    yield;
    // middle ground hills
    const mid = ridge(N, -W * 0.02, W * 1.02, H * 0.6, H * 0.12, (t) => 0.4 + 0.6 * Math.abs(Math.sin(t * 3.4)), 6, 8);
    blurred(() => { ridgePath(c, mid, H); const g = c.createLinearGradient(0, H * 0.45, 0, H * 0.7); g.addColorStop(0, 'rgba(110,116,82,.95)'); g.addColorStop(1, 'rgba(72,62,36,1)'); c.fillStyle = g; c.fill(); }, 2);
    // the winding road (left) and the bridge (right)
    c.strokeStyle = 'rgba(176,140,86,.8)'; c.lineWidth = 7 * S;
    c.beginPath(); c.moveTo(W * 0.04, H * 0.64); c.bezierCurveTo(W * 0.22, H * 0.6, W * 0.02, H * 0.54, W * 0.18, H * 0.5); c.bezierCurveTo(W * 0.26, H * 0.48, W * 0.14, H * 0.46, W * 0.2, H * 0.45); c.stroke();
    c.strokeStyle = 'rgba(150,120,74,.85)'; c.lineWidth = 4 * S;
    c.beginPath(); c.moveTo(W * 0.74, H * 0.52); c.lineTo(W * 0.96, H * 0.515); c.stroke();
    for (let k = 0; k < 4; k++) { const x = W * (0.765 + k * 0.05); c.beginPath(); c.arc(x, H * 0.54, W * 0.02, Math.PI, 0); c.stroke(); }
    yield;
    // feathered strokes, no hard edges (sfumato)
    for (let i = 0; i < 2600; i++) {
      const x = R() * W, y = R() * H * 0.72; const sky = y < H * 0.36;
      c.globalAlpha = 0.12 + R() * 0.1;
      dab(c, x, y, (R() - 0.5) * 0.4, (30 + R() * 50) * S, (8 + R() * 14) * S, jit(R, sky ? [70, 22, 72] : y < H * 0.5 ? [160, 14, 50] : [55, 26, 30], 1.2, 1), 0.08, true);
      if ((i & 255) === 255) yield;
    }
    c.globalAlpha = 1;
    // loggia parapet + column bases
    const pg = c.createLinearGradient(0, H * 0.66, 0, H);
    pg.addColorStop(0, 'rgba(70,52,28,.55)'); pg.addColorStop(0.15, 'rgba(52,36,18,.95)'); pg.addColorStop(1, 'rgba(26,16,8,1)');
    c.fillStyle = pg; c.fillRect(0, H * 0.68, W, H * 0.32);
    c.fillStyle = 'rgba(120,92,56,.35)'; c.fillRect(0, H * 0.68, W, 3 * S);
    // arched dark surround (evenodd)
    const m = W * 0.05, top = H * 0.05, r = (W - 2 * m) / 2;
    c.save(); c.beginPath(); c.rect(0, 0, W, H);
    c.moveTo(m, H); c.lineTo(m, top + r); c.arc(W / 2, top + r, r, Math.PI, 0); c.lineTo(W - m, H); c.closePath();
    c.fillStyle = '#1e140b'; c.fill('evenodd'); c.restore();
    const vg = c.createRadialGradient(W / 2, H * 0.45, W * 0.3, W / 2, H * 0.5, H * 0.7);
    vg.addColorStop(0, 'rgba(24,14,6,0)'); vg.addColorStop(1, 'rgba(24,14,6,.5)');
    c.fillStyle = vg; c.fillRect(0, 0, W, H);
    yield* crackle(c, W, H, R, 900, 'rgba(26,16,6,.16)');
    finish(c, W, H, { grain: 0.22, varnish: '#f0dfb4', weave: 0.05, vignette: 0.15 });
  };

  /* 戴珍珠耳环的少女 — velvet black ground, raking light from the left. */
  P.pearl = function* (c, W, H, R) {
    const N = noise(41);
    field(c, W, H, 6, (u, v) => {
      const l = clamp(0.62 - Math.hypot((u - 0.28) * 1.2, v - 0.38), 0, 1); const n = N.fbm(u * 5, v * 5, 4);
      return [12 + l * 40 + n * 7, 14 + l * 36 + n * 7, 10 + l * 20 + n * 5, 255];
    });
    for (let i = 0; i < 1400; i++) {
      const x = R() * W, y = R() * H; c.globalAlpha = 0.16;
      dab(c, x, y, R() * TAU, (40 + R() * 50) * W / 1000, (14 + R() * 18) * W / 1000, jit(R, [80, 20, 6 + R() * 8], 1, 1), 0.2, true);
      if ((i & 255) === 255) yield;
    }
    c.globalAlpha = 1;
    yield* crackle(c, W, H, R, 500, 'rgba(0,0,0,.25)');
    finish(c, W, H, { grain: 0.14, weave: 0.03, vignette: 0.45 });
  };
  /** Foreground decor drawn after the frog (never on it): the floating pearl. */
  const FRONT = {
    pearl(c, W, H) {
      const x = W * 0.15, y = H * 0.42, r = W * 0.032;
      const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, '#e7e3d8'); g.addColorStop(0.8, '#7d7a72'); g.addColorStop(1, '#3a3933');
      c.save(); c.shadowColor = 'rgba(255,240,210,.35)'; c.shadowBlur = r * 1.4; c.fillStyle = g; c.beginPath(); c.ellipse(x, y, r * 0.9, r, 0, 0, TAU); c.fill(); c.restore();
      c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.35, r * 0.18, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(200,190,160,.5)'; c.lineWidth = W / 900; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * 0.2, y - r * 2.2); c.stroke();
    },
  };

  /* 向日葵 — chrome-yellow wall, impasto heads, signed ochre vase. */
  P.sunflower = function* (c, W, H, R) {
    const S = W / 1000; const N = noise(53); const table = H * 0.7;
    field(c, W, H, 8, (u, v) => (v < 0.7 ? [226 + N.n(u * 6, v * 6) * 10, 196, 92, 255] : [208, 146, 58, 255]));
    for (let i = 0; i < 5200; i++) {
      const x = R() * W, y = R() * H; const wall = y < table;
      const a = wall ? (R() < 0.5 ? Math.PI / 4 : -Math.PI / 4) + (R() - 0.5) * 0.6 : (R() - 0.5) * 0.3;
      dab(c, x, y, a, (16 + R() * 18) * S, (6 + R() * 6) * S, jit(R, wall ? pick(R, [[48, 80, 66], [46, 75, 72], [52, 70, 62], [44, 85, 60]]) : pick(R, [[34, 72, 52], [30, 70, 46], [38, 75, 58]]), 1, 0.88), (R() - 0.5) * 0.3);
      if ((i & 255) === 255) yield;
    }
    c.strokeStyle = 'rgba(60,90,160,.85)'; c.lineWidth = 6 * S; c.beginPath(); c.moveTo(0, table); c.lineTo(W, table + 4 * S); c.stroke();
    // vase
    const vx = W * 0.4, vt = H * 0.6, vb = H * 0.92, vw = W * 0.16;
    c.save(); c.beginPath(); c.moveTo(vx - vw * 0.7, vt); c.bezierCurveTo(vx - vw * 1.25, vt + (vb - vt) * 0.5, vx - vw * 1.05, vb, vx - vw * 0.8, vb);
    c.lineTo(vx + vw * 0.8, vb); c.bezierCurveTo(vx + vw * 1.05, vb, vx + vw * 1.25, vt + (vb - vt) * 0.5, vx + vw * 0.7, vt); c.closePath();
    c.fillStyle = '#e0a640'; c.fill(); c.clip();
    for (let i = 0; i < 900; i++) dab(c, vx + (R() - 0.5) * vw * 2.4, vt + R() * (vb - vt), Math.PI / 2 + (R() - 0.5) * 0.8, (14 + R() * 12) * S, (5 + R() * 5) * S, jit(R, pick(R, [[40, 75, 55], [32, 70, 45], [46, 80, 66]]), 1, 0.85), 0.3);
    c.fillStyle = '#f2d77a'; c.fillRect(0, vt, W, (vb - vt) * 0.42);
    for (let i = 0; i < 400; i++) dab(c, vx + (R() - 0.5) * vw * 2.4, vt + R() * (vb - vt) * 0.42, (R() - 0.5) * 0.4, 14 * S, 5 * S, jit(R, [50, 80, 70], 1, 0.8), 0.2);
    c.restore();
    c.strokeStyle = 'rgba(40,70,150,.9)'; c.lineWidth = 7 * S; c.beginPath(); c.moveTo(vx - vw * 1.18, vt + (vb - vt) * 0.42); c.quadraticCurveTo(vx, vt + (vb - vt) * 0.47, vx + vw * 1.18, vt + (vb - vt) * 0.42); c.stroke();
    c.fillStyle = 'rgba(40,70,150,.9)'; c.font = 'italic 600 ' + Math.round(34 * S) + 'px ' + SERIF; c.textAlign = 'center'; c.fillText('Naiwa', vx, vt + (vb - vt) * 0.7);
    yield;
    // flowers
    const heads = [];
    for (let i = 0; i < 14; i++) heads.push([0.12 + R() * 0.56, 0.1 + R() * 0.46, 0.05 + R() * 0.035, R() < 0.3]);
    heads.sort((a, b) => a[2] - b[2]);
    c.lineCap = 'round';
    for (const h of heads) { c.strokeStyle = jit(R, [85, 40, 34]); c.lineWidth = 6 * S; c.beginPath(); c.moveTo(h[0] * W, h[1] * H); c.quadraticCurveTo(h[0] * W + (R() - 0.5) * 80 * S, (h[1] + 0.6) * H / 2 + H * 0.2, vx + (R() - 0.5) * vw, vt + 10 * S); c.stroke(); }
    for (const h of heads) {
      const x = h[0] * W, y = h[1] * H, r = h[2] * W, wilt = h[3];
      const np = wilt ? 16 : 26;
      for (let k = 0; k < np; k++) {
        const a = (k / np) * TAU + R() * 0.2; const len = r * (wilt ? 0.9 : 1.05) * (0.8 + R() * 0.4);
        const ax = wilt ? a * 0.5 + Math.PI * 0.25 : a;
        dab(c, x + Math.cos(ax) * r * 0.55, y + Math.sin(ax) * r * 0.55 + (wilt ? r * 0.2 : 0), ax, len, r * 0.26, jit(R, wilt ? [28, 70, 40] : pick(R, [[44, 95, 56], [40, 92, 50], [48, 95, 62], [34, 88, 48]]), 1, 0.95), (R() - 0.5) * 0.5);
      }
      for (let k = 0; k < 60; k++) {
        const a = R() * TAU, rr = Math.sqrt(R()) * r * 0.45;
        dab(c, x + Math.cos(a) * rr, y + Math.sin(a) * rr, R() * TAU, r * 0.14, r * 0.1, jit(R, pick(R, [[25, 60, 22], [80, 40, 30], [30, 75, 36], [20, 50, 14]]), 1, 0.95));
      }
      yield;
    }
    finish(c, W, H, { grain: 0.18, weave: 0.06, vignette: 0.28 });
  };

  /* 睡莲 — dappled pond, willow reflections, floating pads. */
  P.lilies = function* (c, W, H, R) {
    const S = W / 1000; const N = noise(61);
    field(c, W, H, 8, (u, v) => { const n = N.fbm(u * 3, v * 5, 4); return [52 + n * 30 + v * 30, 92 + n * 30 + v * 20, 118 + n * 34, 255]; });
    for (let i = 0; i < 7000; i++) {
      const x = R() * W, y = R() * H; const refl = Math.sin(x / W * 11 + N.n(x / W * 3, 1) * 2) > 0.3;
      const col = refl ? pick(R, [[150, 35, 28], [120, 30, 30], [90, 25, 36], [170, 30, 22]]) : pick(R, [[205, 40, 52], [200, 35, 62], [270, 25, 62], [190, 30, 70], [45, 50, 75]]);
      dab(c, x, y, refl ? Math.PI / 2 + (R() - 0.5) * 0.3 : (R() - 0.5) * 0.35, (refl ? 22 : 14) * S * (0.7 + R() * 0.6), (5 + R() * 5) * S, jit(R, col, 1.3, 0.72), (R() - 0.5) * 0.3);
      if ((i & 255) === 255) yield;
    }
    const pads = [[0.6, 0.74, 0.17]];
    for (let i = 0; i < 22; i++) pads.push([R(), 0.18 + Math.pow(R(), 0.8) * 0.82, 0.035 + R() * 0.07]);
    pads.sort((a, b) => a[1] - b[1]);
    for (const p of pads) {
      const x = p[0] * W, y = p[1] * H, rx = p[2] * W * (0.5 + p[1] * 0.6), ry = rx * (0.28 + p[1] * 0.12);
      c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0.15, TAU - 0.15); c.lineTo(x, y); c.closePath();
      c.fillStyle = 'rgba(64,110,64,.9)'; c.fill(); c.clip();
      for (let k = 0; k < rx * ry / (40 * S * S) + 10; k++) dab(c, x + (R() - 0.5) * rx * 2, y + (R() - 0.5) * ry * 2, (R() - 0.5) * 0.4, rx * 0.25, Math.max(2, ry * 0.18), jit(R, pick(R, [[100, 35, 38], [80, 40, 30], [70, 40, 46], [120, 30, 50]]), 1, 0.85));
      c.restore();
      if (R() < 0.45 && p[2] < 0.1) {
        const fx = x + (R() - 0.5) * rx, fy = y - ry * 0.2;
        for (let k = 0; k < 14; k++) { const a = -Math.PI / 2 + (R() - 0.5) * 2.2; dab(c, fx + Math.cos(a) * rx * 0.12, fy + Math.sin(a) * rx * 0.08, a, rx * 0.25, rx * 0.09, jit(R, pick(R, [[345, 70, 78], [350, 60, 85], [40, 60, 90], [330, 50, 70]]), 1, 0.95)); }
        c.fillStyle = 'rgba(250,210,90,.9)'; c.beginPath(); c.arc(fx, fy, rx * 0.05, 0, TAU); c.fill();
      }
      yield;
    }
    finish(c, W, H, { grain: 0.18, weave: 0.06, vignette: 0.25 });
  };

  /* 维纳斯的诞生 — tempera sea of V-ripples, scallop shell, falling roses. */
  P.venus = function* (c, W, H, R) {
    const S = W / 1000; const N = noise(71); const hz = H * 0.38;
    field(c, W, H, 8, (u, v) => {
      const n = N.fbm(u * 3, v * 3, 3) * 8;
      return (v < 0.38 ? mix3([206, 220, 206], [172, 200, 194], v / 0.38) : mix3([112, 150, 140], [72, 118, 112], (v - 0.38) / 0.62)).map((x) => x + n).concat(255);
    });
    // far shore + right grove
    const shore = new Path2D(); shore.moveTo(W * 0.72, hz); shore.quadraticCurveTo(W * 0.85, hz - H * 0.05, W, hz - H * 0.08); shore.lineTo(W, H * 0.75); shore.quadraticCurveTo(W * 0.9, H * 0.6, W * 0.78, hz + H * 0.08); shore.closePath();
    c.fillStyle = '#7d8a6c'; c.fill(shore);
    c.save(); c.clip(shore);
    for (let k = 0; k < 500; k++) dab(c, W * (0.72 + R() * 0.28), hz - H * 0.08 + R() * H * 0.45, (R() - 0.5) * 0.6, 18 * S, 6 * S, jit(R, pick(R, [[80, 16, 46], [60, 22, 40], [90, 14, 56]]), 1, 0.8), 0.1, true);
    c.restore();
    for (let i = 0; i < 6; i++) {
      const tx = W * (0.83 + i * 0.035), ty = H * (0.05 + R() * 0.05);
      c.strokeStyle = '#4a3a26'; c.lineWidth = 7 * S; c.beginPath(); c.moveTo(tx, H * 0.55); c.lineTo(tx + (R() - 0.5) * 20 * S, ty + H * 0.08); c.stroke();
      for (let k = 0; k < 120; k++) dab(c, tx + (R() - 0.5) * W * 0.09, ty + R() * H * 0.25, R() * TAU, 10 * S, 6 * S, jit(R, pick(R, [[120, 30, 26], [110, 35, 34], [40, 80, 60]]), 1, 0.9));
    }
    // sea (kept clear of the right-hand shore)
    const seaOK = (x, y) => y > H * 0.76 || x < W * (0.7 + clamp((y / H - 0.38) / 0.37, 0, 1) * 0.2);
    for (let i = 0; i < 1500; i++) {
      const x = R() * W, y = hz + R() * (H - hz); if (!seaOK(x, y)) continue; c.globalAlpha = 0.35;
      dab(c, x, y, (R() - 0.5) * 0.15, (30 + R() * 40) * S, (5 + R() * 6) * S, jit(R, pick(R, [[170, 30, 42], [165, 25, 36], [180, 22, 50]]), 1, 1), 0.04, true);
      if ((i & 255) === 255) yield;
    }
    c.globalAlpha = 1; c.lineCap = 'round';
    for (let i = 0; i < 620; i++) {
      const x = R() * W * 0.86, y = hz + Math.pow(R(), 1.25) * (H - hz); if (!seaOK(x + 20 * S, y)) continue; const s = (5 + (y - hz) / H * 26) * S * (0.7 + R() * 0.6);
      c.strokeStyle = 'rgba(244,246,232,' + (0.3 + R() * 0.45).toFixed(2) + ')'; c.lineWidth = Math.max(1, s * 0.16);
      c.beginPath(); c.moveTo(x - s, y - s * 0.3); c.quadraticCurveTo(x - s * 0.4, y - s * 0.05, x, y); c.quadraticCurveTo(x + s * 0.4, y - s * 0.05, x + s, y - s * 0.3); c.stroke();
      if ((i & 255) === 255) yield;
    }
    // shell
    const sx = W * 0.5, sy = H * 0.9, sr = W * 0.21;
    c.save(); c.translate(sx, sy);
    c.beginPath(); c.moveTo(-sr * 0.25, 0);
    for (let k = 0; k <= 14; k++) { const a = Math.PI + (k / 14) * Math.PI; c.quadraticCurveTo(Math.cos(a - Math.PI / 28) * sr * 1.06, Math.sin(a - Math.PI / 28) * sr * 0.42 * 1.06, Math.cos(a) * sr, Math.sin(a) * sr * 0.42); }
    c.lineTo(sr * 0.25, 0); c.closePath();
    const sg = c.createLinearGradient(0, -sr * 0.42, 0, 0); sg.addColorStop(0, '#f3dcb4'); sg.addColorStop(1, '#c98f58');
    c.fillStyle = sg; c.fill(); c.strokeStyle = 'rgba(120,70,30,.55)'; c.lineWidth = 3 * S; c.stroke();
    for (let k = 1; k < 14; k++) { const a = Math.PI + (k / 14) * Math.PI; c.beginPath(); c.moveTo(0, sr * 0.03); c.lineTo(Math.cos(a) * sr * 0.97, Math.sin(a) * sr * 0.41); c.stroke(); }
    c.fillStyle = '#b77b46'; c.fillRect(-sr * 0.28, -sr * 0.02, sr * 0.56, sr * 0.08);
    c.restore();
    // roses in the wind
    for (let i = 0; i < 14; i++) {
      const x = W * (0.08 + R() * 0.35), y = H * (0.1 + R() * 0.4);
      for (let k = 0; k < 6; k++) dab(c, x + (R() - 0.5) * 10 * S, y + (R() - 0.5) * 10 * S, R() * TAU, 10 * S, 6 * S, jit(R, [350, 60, 80], 1, 0.95));
      c.strokeStyle = 'rgba(90,110,60,.8)'; c.lineWidth = 2 * S; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14 * S, y + 12 * S); c.stroke();
    }
    // wind breath streaks from the upper left
    c.save(); c.filter = 'blur(' + Math.max(1, Math.round(3 * S)) + 'px)'; c.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const y = H * (0.1 + i * 0.022); c.strokeStyle = 'rgba(255,255,250,' + (0.1 + R() * 0.12).toFixed(2) + ')'; c.lineWidth = (6 + R() * 8) * S; c.beginPath(); c.moveTo(W * 0.0, y); c.quadraticCurveTo(W * 0.18, y + H * 0.08, W * 0.34, y + H * 0.2); c.stroke(); }
    c.restore();
    yield* crackle(c, W, H, R, 600, 'rgba(80,60,30,.12)');
    finish(c, W, H, { grain: 0.2, varnish: '#f1e4c6', weave: 0.05, vignette: 0.22 });
  };

  /* 神奈川冲浪里 — Prussian-blue great wave, foam claws, tiny Fuji, woodblock outlines. */
  P.wave = function* (c, W, H, R) {
    const S = W / 1000; const N = noise(83);
    field(c, W, H, 6, (u, v) => { const n = N.fbm(u * 8, v * 8, 3) * 8; const top = clamp(1 - v / 0.35, 0, 1); return [231 - top * 70 + n, 219 - top * 66 + n, 192 - top * 58 + n, 255]; });
    const ink = 'rgba(22,34,62,.9)';
    // Fuji
    const fx = W * 0.56, fy = H * 0.72, fw = W * 0.12, fh = H * 0.13;
    c.beginPath(); c.moveTo(fx - fw, fy); c.quadraticCurveTo(fx - fw * 0.3, fy - fh * 0.55, fx - fw * 0.12, fy - fh); c.lineTo(fx + fw * 0.12, fy - fh); c.quadraticCurveTo(fx + fw * 0.3, fy - fh * 0.55, fx + fw, fy); c.closePath();
    c.fillStyle = '#5c6f8c'; c.fill(); c.strokeStyle = ink; c.lineWidth = 2 * S; c.stroke();
    c.save(); c.clip(); c.fillStyle = '#f6f1e4'; c.beginPath(); c.moveTo(fx - fw, fy - fh * 0.55);
    for (let k = 0; k <= 8; k++) c.lineTo(fx - fw + (k / 8) * fw * 2, fy - fh * (0.55 + (k % 2 ? 0.12 : 0)));
    c.lineTo(fx + fw, fy - fh * 1.2); c.lineTo(fx - fw, fy - fh * 1.2); c.closePath(); c.fill(); c.restore();
    // sea swells
    const swell = (y0, amp, ph) => { c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= 60; i++) { const t = i / 60; c.lineTo(t * W, y0 + Math.sin(t * 9 + ph) * amp + Math.sin(t * 23 + ph) * amp * 0.3); } c.lineTo(W, H); c.closePath(); };
    swell(H * 0.74, H * 0.02, 0.5); c.fillStyle = '#2c5383'; c.fill(); c.strokeStyle = ink; c.stroke();
    // small right wave
    c.beginPath(); c.moveTo(W * 0.55, H); c.quadraticCurveTo(W * 0.66, H * 0.74, W * 0.8, H * 0.76); c.quadraticCurveTo(W * 0.9, H * 0.77, W, H * 0.84); c.lineTo(W, H); c.closePath();
    c.fillStyle = '#1f3f72'; c.fill(); c.stroke();
    // great wave body
    const wave = new Path2D();
    wave.moveTo(0, H); wave.lineTo(0, H * 0.55); wave.bezierCurveTo(W * 0.03, H * 0.3, W * 0.15, H * 0.1, W * 0.32, H * 0.07);
    wave.bezierCurveTo(W * 0.44, H * 0.05, W * 0.52, H * 0.16, W * 0.5, H * 0.3);
    wave.bezierCurveTo(W * 0.46, H * 0.22, W * 0.4, H * 0.24, W * 0.37, H * 0.33);
    wave.bezierCurveTo(W * 0.33, H * 0.46, W * 0.38, H * 0.66, W * 0.48, H * 0.8);
    wave.bezierCurveTo(W * 0.54, H * 0.88, W * 0.62, H * 0.92, W * 0.7, H); wave.closePath();
    c.fillStyle = '#1d3c70'; c.fill(wave);
    c.save(); c.clip(wave);
    for (let k = 0; k < 14; k++) {
      c.strokeStyle = k % 2 ? 'rgba(120,160,200,.55)' : 'rgba(230,236,240,.45)'; c.lineWidth = (2 + (k % 3)) * S;
      const o = k * W * 0.012;
      c.beginPath(); c.moveTo(-o * 0.2, H * 0.98); c.bezierCurveTo(W * 0.04 + o, H * 0.4 + o * 0.6, W * 0.16 + o * 0.6, H * 0.17 + o * 0.6, W * 0.32, H * 0.12 + o * 0.7); c.stroke();
    }
    c.restore();
    c.strokeStyle = ink; c.lineWidth = 3 * S; c.stroke(wave);
    yield;
    // foam claws along the lip
    const claw = (x, y, s, a) => {
      c.save(); c.translate(x, y); c.rotate(a);
      c.beginPath(); c.moveTo(-s, 0);
      for (let k = 0; k < 4; k++) { const bx = -s + k * s * 0.55; c.quadraticCurveTo(bx + s * 0.1, s * 0.9, bx + s * 0.32, s * 0.55); c.quadraticCurveTo(bx + s * 0.25, s * 0.2, bx + s * 0.55, 0); }
      c.closePath(); c.fillStyle = '#f7f4ea'; c.fill(); c.strokeStyle = ink; c.lineWidth = 1.6 * S; c.stroke(); c.restore();
    };
    const lip = [[0.14, 0.17], [0.2, 0.12], [0.27, 0.085], [0.34, 0.075], [0.41, 0.09], [0.46, 0.13], [0.495, 0.2], [0.5, 0.28], [0.06, 0.3], [0.1, 0.22]];
    for (const p of lip) for (let k = 0; k < 3; k++) claw((p[0] + (R() - 0.5) * 0.02) * W, (p[1] + (R() - 0.5) * 0.02) * H, (14 + R() * 12) * S, Math.atan2(p[1] - 0.25, p[0] - 0.3) + Math.PI / 2 + (R() - 0.5) * 0.4);
    for (let k = 0; k < 6; k++) claw(W * (0.7 + k * 0.05), H * (0.77 + Math.sin(k) * 0.01), 12 * S, 0.2);
    // spray
    c.fillStyle = '#fbf8ef';
    for (let i = 0; i < 240; i++) { const x = W * (0.38 + R() * 0.22), y = H * (0.12 + R() * 0.4); c.beginPath(); c.arc(x, y, (1.5 + R() * 3.5) * S, 0, TAU); c.fill(); }
    // boats
    const boat = (x, y, l, a) => {
      c.save(); c.translate(x, y); c.rotate(a);
      c.beginPath(); c.moveTo(-l, -4 * S); c.quadraticCurveTo(0, 18 * S, l, -10 * S); c.lineTo(l * 0.9, 2 * S); c.quadraticCurveTo(0, 26 * S, -l * 0.95, 6 * S); c.closePath();
      c.fillStyle = '#e8d8a8'; c.fill(); c.strokeStyle = ink; c.lineWidth = 2 * S; c.stroke();
      c.fillStyle = '#1c2a4a'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(-l * 0.6 + k * l * 0.22, -2 * S, 5 * S, 0, TAU); c.fill(); }
      c.restore();
    };
    boat(W * 0.4, H * 0.66, W * 0.1, -0.5);
    boat(W * 0.18, H * 0.86, W * 0.12, 0.25);
    boat(W * 0.76, H * 0.95, W * 0.13, -0.05);
    // cartouche
    c.fillStyle = 'rgba(236,224,196,.95)'; c.fillRect(W * 0.03, H * 0.04, W * 0.075, H * 0.3); c.strokeStyle = ink; c.lineWidth = 1.5 * S; c.strokeRect(W * 0.03, H * 0.04, W * 0.075, H * 0.3);
    inscribe(c, W * 0.085, H * 0.06, W * 0.019, ['奶蛙三十六景', '神奈川冲浪里'], 'rgba(24,30,50,.85)');
    finish(c, W, H, { grain: 0.26, weave: 0.03, weaveCol: '#9b8a62', vignette: 0.18 });
  };

  /* 清明上河图 — ink & pale colour on aged silk: willows, rainbow bridge, boats, crowds. */
  P.qingming = function* (c, W, H, R) {
    const S = H / 400; const N = noise(97);
    field(c, W, H, 6, (u, v) => { const n = N.fbm(u * 10, v * 3, 4); return [205 + n * 14, 182 + n * 12, 140 + n * 10, 255]; });
    // river band
    c.save(); c.beginPath(); c.moveTo(0, H * 0.58); c.bezierCurveTo(W * 0.3, H * 0.48, W * 0.6, H * 0.72, W, H * 0.6); c.lineTo(W, H * 0.98); c.bezierCurveTo(W * 0.6, H * 1.02, W * 0.3, H * 0.86, 0, H * 0.92); c.closePath();
    c.fillStyle = 'rgba(140,150,130,.35)'; c.fill(); c.clip();
    c.strokeStyle = 'rgba(70,70,60,.35)'; c.lineWidth = 0.8 * S;
    for (let i = 0; i < 260; i++) { const x = R() * W, y = H * (0.5 + R() * 0.5), l = (8 + R() * 18) * S; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 2 * S, x + l, y); c.stroke(); }
    c.restore();
    yield;
    // willows + trees on banks
    const tree = (x, y, h, willow) => {
      c.strokeStyle = 'rgba(52,40,28,.85)'; c.lineWidth = h * 0.05; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + h * 0.08, y - h * 0.4, x - h * 0.1, y - h * 0.7, x + h * 0.05, y - h); c.stroke();
      if (willow) { c.lineWidth = 0.9 * S; for (let k = 0; k < 34; k++) { const bx = x + (R() - 0.5) * h * 0.7, by = y - h * (0.6 + R() * 0.45); c.strokeStyle = 'rgba(70,90,50,' + (0.35 + R() * 0.4).toFixed(2) + ')'; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + h * 0.06, by + h * 0.25, bx + h * 0.02, by + h * (0.3 + R() * 0.3)); c.stroke(); } }
      else for (let k = 0; k < 70; k++) { const a = R() * TAU, r = Math.sqrt(R()) * h * 0.28; c.fillStyle = 'rgba(40,45,30,' + (0.3 + R() * 0.5).toFixed(2) + ')'; c.beginPath(); c.ellipse(x + Math.cos(a) * r, y - h * 0.85 + Math.sin(a) * r * 0.7, 2.4 * S, 1.4 * S, R(), 0, TAU); c.fill(); }
    };
    for (let i = 0; i < 22; i++) { const x = R() * W, near = R() < 0.5; tree(x, near ? H * (0.3 + R() * 0.15) : H * (0.95 + R() * 0.04), (60 + R() * 70) * S, R() < 0.5); if ((i & 3) === 3) yield; }
    // houses on banks
    const house = (x, y, w) => {
      c.fillStyle = 'rgba(214,196,160,.9)'; c.fillRect(x - w / 2, y - w * 0.45, w, w * 0.45);
      c.strokeStyle = 'rgba(40,32,24,.85)'; c.lineWidth = 1.1 * S; c.strokeRect(x - w / 2, y - w * 0.45, w, w * 0.45);
      c.fillStyle = 'rgba(70,64,56,.8)'; c.beginPath(); c.moveTo(x - w * 0.62, y - w * 0.42); c.quadraticCurveTo(x, y - w * 0.58, x + w * 0.62, y - w * 0.42); c.lineTo(x + w * 0.4, y - w * 0.72); c.lineTo(x - w * 0.4, y - w * 0.72); c.closePath(); c.fill();
      for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x - w / 2 + k * w / 4, y - w * 0.45); c.lineTo(x - w / 2 + k * w / 4, y); c.stroke(); }
    };
    for (let i = 0; i < 16; i++) { const x = (0.02 + i * 0.065 + R() * 0.02) * W; if (Math.abs(x / W - 0.5) < 0.16) continue; house(x, H * (0.44 + Math.sin(i) * 0.03), (38 + R() * 26) * S); }
    yield;
    // boats
    const boat = (x, y, l, flip) => {
      c.save(); c.translate(x, y); if (flip) c.scale(-1, 1);
      c.fillStyle = 'rgba(150,120,80,.9)'; c.strokeStyle = 'rgba(40,30,20,.9)'; c.lineWidth = 1.2 * S;
      c.beginPath(); c.moveTo(-l, -l * 0.12); c.quadraticCurveTo(0, l * 0.12, l, -l * 0.18); c.lineTo(l * 0.85, 0); c.quadraticCurveTo(0, l * 0.2, -l * 0.9, 0); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(190,170,130,.95)'; c.beginPath(); c.moveTo(-l * 0.5, -l * 0.06); c.quadraticCurveTo(0, -l * 0.32, l * 0.5, -l * 0.08); c.closePath(); c.fill(); c.stroke();
      c.restore();
    };
    boat(W * 0.18, H * 0.72, 70 * S); boat(W * 0.8, H * 0.78, 80 * S, true); boat(W * 0.36, H * 0.86, 60 * S, true); boat(W * 0.66, H * 0.66, 55 * S);
    // rainbow bridge
    const bx = W * 0.5, by = H * 0.55, bw = W * 0.17;
    c.lineCap = 'round';
    for (let k = 0; k < 9; k++) { c.strokeStyle = 'rgba(70,50,30,.75)'; c.lineWidth = 2 * S; c.beginPath(); c.moveTo(bx - bw + k * 3 * S, H * 0.82 - k * S); c.quadraticCurveTo(bx, by - H * 0.1 + k * 2 * S, bx + bw - k * 3 * S, H * 0.82 - k * S); c.stroke(); }
    c.fillStyle = 'rgba(150,110,70,.92)'; c.beginPath(); c.moveTo(bx - bw * 1.1, H * 0.78); c.quadraticCurveTo(bx, by - H * 0.14, bx + bw * 1.1, H * 0.78); c.lineTo(bx + bw * 1.1, H * 0.8); c.quadraticCurveTo(bx, by - H * 0.1, bx - bw * 1.1, H * 0.8); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(40,28,18,.9)'; c.lineWidth = 1.4 * S; c.stroke();
    c.beginPath(); for (let k = 0; k <= 26; k++) { const t = k / 26; const x = lerp(bx - bw * 1.05, bx + bw * 1.05, t); const y = (1 - t) * (1 - t) * H * 0.775 + 2 * t * (1 - t) * (by - H * 0.14) + t * t * H * 0.775; c.moveTo(x, y); c.lineTo(x, y - 9 * S); } c.stroke();
    // crowd: ink-dot figures
    for (let i = 0; i < 130; i++) {
      let x, y; if (i < 50) { const t = R(); x = lerp(bx - bw, bx + bw, t); if (Math.abs(t - 0.5) < 0.09) continue; y = (1 - t) * (1 - t) * H * 0.78 + 2 * t * (1 - t) * (by - H * 0.14) + t * t * H * 0.78; } else { x = R() * W; y = H * (R() < 0.5 ? 0.46 + R() * 0.04 : 0.95 + R() * 0.03); }
      c.fillStyle = 'rgba(' + pick(R, ['40,34,28', '120,60,40', '70,80,90', '200,190,170']) + ',.9)'; c.fillRect(x - 1.6 * S, y - 8 * S, 3.2 * S, 7 * S);
      c.fillStyle = 'rgba(30,26,22,.9)'; c.beginPath(); c.arc(x, y - 10 * S, 1.8 * S, 0, TAU); c.fill();
    }
    yield;
    inscribe(c, W * 0.965, H * 0.06, 15 * S, ['清明上河', '奶蛙游记'], 'rgba(40,32,24,.7)');
    seal(c, W * 0.93, H * 0.32, 24 * S, '奶蛙');
    seal(c, W * 0.05, H * 0.88, 22 * S, '齁齁', true);
    finish(c, W, H, { grain: 0.28, varnish: '#e7d3a6', weave: 0.08, weaveCol: '#7a6440', vignette: 0.3 });
  };

  /** Mountain mass: fill ridge with a vertical gradient + cun texture strokes. */
  function* massif(c, R, pts, base, stops, cun, density) {
    let top = Infinity; for (const p of pts) top = Math.min(top, p[1]);
    const g = c.createLinearGradient(0, top, 0, base); stops.forEach((s) => g.addColorStop(s[0], s[1]));
    c.save(); ridgePath(c, pts, base); c.fillStyle = g; c.fill(); c.clip();
    const x0 = pts[0][0], x1 = pts[pts.length - 1][0];
    const n = Math.round((x1 - x0) * (base - top) * (density || 1) / 900);
    c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const t = R(); const k = Math.min(pts.length - 1, Math.round(t * (pts.length - 1))); const p = pts[k];
      const x = p[0] + (R() - 0.5) * 6, y = p[1] + Math.pow(R(), 1.6) * (base - p[1]);
      const prev = pts[Math.max(0, k - 1)], next = pts[Math.min(pts.length - 1, k + 1)];
      const slope = Math.atan2(next[1] - prev[1], next[0] - prev[0]);
      const a = Math.PI / 2 + slope * 0.8 + (R() - 0.5) * 0.3; const l = 10 + R() * 26;
      c.strokeStyle = cun(R, (y - top) / (base - top)); c.lineWidth = 0.8 + R() * 1.4;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 3, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
      if ((i & 511) === 511) yield;
    }
    c.restore();
  }
  const dots = (c, R, x, y, r, n, col, s) => { c.fillStyle = col; for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * r; c.beginPath(); c.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6, s * (0.6 + R()), s * 0.6, R() * 3, 0, TAU); c.fill(); } };

  /* 千里江山图 — azurite & malachite peaks over a silk river. */
  P.qianli = function* (c, W, H, R) {
    const S = H / 400; const N = noise(103);
    field(c, W, H, 6, (u, v) => { const n = N.fbm(u * 9, v * 3, 4); return [214 + n * 12, 198 + n * 10, 160 + n * 10, 255]; });
    // water
    c.fillStyle = 'rgba(150,180,160,.45)'; c.fillRect(0, H * 0.55, W, H * 0.45);
    c.strokeStyle = 'rgba(60,100,100,.28)'; c.lineWidth = 0.7 * S;
    for (let y = H * 0.56; y < H; y += 4 * S) { c.beginPath(); for (let x = 0; x <= W; x += 6 * S) c.lineTo(x, y + Math.sin(x / (9 * S) + y) * 1.4 * S); c.stroke(); }
    yield;
    const blueGreen = [[0, '#2c5f86'], [0.35, '#3f8a8a'], [0.7, '#5d9a6a'], [1, '#b08852']];
    const cunBG = (R2, t) => (t < 0.5 ? 'rgba(20,50,80,.4)' : 'rgba(40,70,40,.35)');
    // far range
    yield* massif(c, R, ridge(N, 0, W, H * 0.58, H * 0.2, peaks([[0.15, 0.1, 0.7], [0.32, 0.12, 0.9], [0.55, 0.15, 0.6], [0.76, 0.1, 1], [0.92, 0.1, 0.7]]), 14, 1), H * 0.6, [[0, '#7d9fb4'], [1, '#b7c3a8']], () => 'rgba(60,90,110,.25)', 0.6);
    // main peaks left & right
    yield* massif(c, R, ridge(N, -W * 0.02, W * 0.42, H * 0.72, H * 0.6, peaks([[0.18, 0.18, 0.9], [0.42, 0.2, 1], [0.7, 0.14, 0.6], [0.9, 0.1, 0.35]]), 10, 3), H * 0.74, blueGreen, cunBG, 1.3);
    yield* massif(c, R, ridge(N, W * 0.55, W * 1.02, H * 0.74, H * 0.55, peaks([[0.12, 0.1, 0.45], [0.35, 0.16, 1], [0.6, 0.14, 0.8], [0.85, 0.14, 0.95]]), 10, 7), H * 0.76, blueGreen, cunBG, 1.3);
    // foreground shore (frog stands here)
    yield* massif(c, R, ridge(N, W * 0.18, W * 0.74, H * 0.92, H * 0.1, (t) => Math.sin(t * Math.PI), 6, 12), H * 1.01, [[0, '#4f9a72'], [0.45, '#7aa268'], [1, '#a5804c']], () => 'rgba(40,70,40,.3)', 1);
    // pines + houses + bridge
    for (let i = 0; i < 40; i++) {
      const x = R() * W, y = H * (0.66 + R() * 0.08); if (x > W * 0.4 && x < W * 0.56) continue;
      c.strokeStyle = 'rgba(50,40,30,.8)'; c.lineWidth = 1 * S; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 14 * S); c.stroke();
      dots(c, R, x, y - 15 * S, 6 * S, 10, 'rgba(30,70,50,.75)', 1.6 * S);
    }
    for (let i = 0; i < 9; i++) {
      const x = W * (0.05 + R() * 0.9), y = H * (0.7 + R() * 0.05), w = (14 + R() * 10) * S; if (x > W * 0.38 && x < W * 0.58) continue;
      c.fillStyle = 'rgba(236,226,200,.95)'; c.fillRect(x - w / 2, y - w * 0.5, w, w * 0.5);
      c.fillStyle = 'rgba(60,60,60,.85)'; c.beginPath(); c.moveTo(x - w * 0.65, y - w * 0.45); c.lineTo(x, y - w * 0.85); c.lineTo(x + w * 0.65, y - w * 0.45); c.fill();
    }
    c.strokeStyle = 'rgba(80,60,40,.9)'; c.lineWidth = 1.6 * S;
    c.beginPath(); c.moveTo(W * 0.4, H * 0.73); c.lineTo(W * 0.57, H * 0.75); c.stroke();
    for (let k = 0; k <= 12; k++) { const x = lerp(W * 0.4, W * 0.57, k / 12); c.beginPath(); c.moveTo(x, H * 0.73 + k * 0.17 * S); c.lineTo(x, H * 0.79); c.stroke(); }
    // tiny boats
    for (let i = 0; i < 5; i++) { const x = W * (0.08 + R() * 0.84), y = H * (0.8 + R() * 0.15); if (x > W * 0.15 && x < W * 0.76) continue; c.fillStyle = 'rgba(90,60,40,.9)'; c.beginPath(); c.ellipse(x, y, 12 * S, 2.5 * S, 0, 0, Math.PI); c.fill(); }
    seal(c, W * 0.97, H * 0.88, 22 * S, '奶蛙');
    finish(c, W, H, { grain: 0.26, varnish: '#ecdab2', weave: 0.08, weaveCol: '#7a6440', vignette: 0.3 });
  };

  /* 富春山居图 — monochrome ink: hemp-fibre strokes, moss dots, sparse trees, a lone boat. */
  P.fuchun = function* (c, W, H, R) {
    const S = H / 400; const N = noise(113);
    field(c, W, H, 6, (u, v) => { const n = N.fbm(u * 12, v * 4, 4); return [228 + n * 10, 216 + n * 10, 188 + n * 10, 255]; });
    const ink = (a) => 'rgba(34,32,28,' + a.toFixed(3) + ')';
    const wash = (pts, base, a) => { c.save(); ridgePath(c, pts, base); c.filter = 'blur(' + Math.round(3 * S) + 'px)'; c.fillStyle = ink(a); c.fill(); c.restore(); };
    // distant washed hills
    const far = ridge(N, 0, W, H * 0.55, H * 0.2, peaks([[0.1, 0.12, 0.6], [0.3, 0.16, 0.9], [0.62, 0.2, 0.7], [0.9, 0.14, 0.8]]), 9, 2);
    wash(far, H * 0.6, 0.12); yield;
    const ridgeCun = (t) => ink(0.15 + (1 - t) * 0.35);
    yield* massif(c, R, ridge(N, -W * 0.02, W * 0.48, H * 0.66, H * 0.48, peaks([[0.15, 0.22, 0.7], [0.45, 0.25, 1], [0.8, 0.2, 0.55]]), 7, 5), H * 0.7, [[0, 'rgba(120,112,94,.5)'], [1, 'rgba(200,190,160,.2)']], (R2, t) => ridgeCun(t), 2);
    yield* massif(c, R, ridge(N, W * 0.62, W * 1.02, H * 0.6, H * 0.4, peaks([[0.25, 0.25, 1], [0.6, 0.2, 0.7], [0.9, 0.16, 0.8]]), 7, 9), H * 0.64, [[0, 'rgba(120,112,94,.5)'], [1, 'rgba(200,190,160,.2)']], (R2, t) => ridgeCun(t), 2);
    // moss dots on crests
    for (let i = 0; i < 260; i++) { const x = R() * W, y = H * (0.22 + R() * 0.3); c.fillStyle = ink(0.4 + R() * 0.4); c.beginPath(); c.ellipse(x, y, (1.4 + R() * 2) * S, (0.8 + R()) * S, R() * 3, 0, TAU); c.fill(); }
    // foreground bank
    yield* massif(c, R, ridge(N, W * 0.32, W * 0.9, H * 0.9, H * 0.12, (t) => Math.sin(t * Math.PI) * (0.6 + 0.4 * Math.sin(t * 7)), 5, 13), H * 1.01, [[0, 'rgba(150,140,118,.55)'], [1, 'rgba(210,200,170,.3)']], (R2, t) => ridgeCun(t), 2.4);
    // trees on the bank
    const tree = (x, y, h) => {
      c.strokeStyle = ink(0.85); c.lineWidth = h * 0.045; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - h * 0.08, y - h * 0.4, x + h * 0.1, y - h * 0.7, x, y - h); c.stroke();
      c.lineWidth = h * 0.015; for (let k = 0; k < 5; k++) { const by = y - h * (0.5 + k * 0.1); c.beginPath(); c.moveTo(x, by); c.lineTo(x + (R() - 0.5) * h * 0.6, by - h * 0.15); c.stroke(); }
      const kind = (R() * 3) | 0;
      for (let k = 0; k < 90; k++) {
        const a = R() * TAU, r = Math.sqrt(R()) * h * 0.3, px = x + Math.cos(a) * r, py = y - h * 0.82 + Math.sin(a) * r * 0.7;
        c.fillStyle = ink(0.35 + R() * 0.5);
        if (kind === 0) { c.beginPath(); c.ellipse(px, py, 3.2 * S, 1.4 * S, 0, 0, TAU); c.fill(); }
        else if (kind === 1) { c.beginPath(); c.arc(px, py, 1.6 * S, 0, TAU); c.fill(); }
        else { c.strokeStyle = c.fillStyle; c.lineWidth = 0.8 * S; c.beginPath(); c.moveTo(px - 3 * S, py); c.lineTo(px + 3 * S, py - 1.5 * S); c.stroke(); }
      }
    };
    for (let i = 0; i < 9; i++) { const x = W * (0.34 + i * 0.03 + R() * 0.02); if (Math.abs(x / W - 0.585) < 0.05) continue; tree(x, H * (0.86 + R() * 0.06), (90 + R() * 50) * S); }
    yield;
    // pavilion + fisherman's boat
    const px = W * 0.74, py = H * 0.86;
    c.strokeStyle = ink(0.8); c.lineWidth = 1.2 * S; c.strokeRect(px - 16 * S, py - 18 * S, 32 * S, 18 * S);
    c.fillStyle = ink(0.6); c.beginPath(); c.moveTo(px - 24 * S, py - 18 * S); c.quadraticCurveTo(px, py - 34 * S, px + 24 * S, py - 18 * S); c.fill();
    c.fillStyle = ink(0.75); c.beginPath(); c.moveTo(W * 0.2, H * 0.78); c.quadraticCurveTo(W * 0.225, H * 0.8, W * 0.25, H * 0.775); c.lineTo(W * 0.2, H * 0.78); c.fill();
    c.fillRect(W * 0.222, H * 0.74, 2 * S, 10 * S); c.beginPath(); c.arc(W * 0.223, H * 0.735, 2.6 * S, 0, TAU); c.fill();
    c.strokeStyle = ink(0.5); c.lineWidth = 0.8 * S; c.beginPath(); c.moveTo(W * 0.225, H * 0.745); c.lineTo(W * 0.27, H * 0.69); c.stroke();
    c.strokeStyle = ink(0.15); for (let i = 0; i < 40; i++) { const x = R() * W * 0.3, y = H * (0.7 + R() * 0.25); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 18 * S, y); c.stroke(); }
    inscribe(c, W * 0.12, H * 0.08, 14 * S, ['富春山居', '子久笔意', '奶蛙补之'], ink(0.75));
    seal(c, W * 0.05, H * 0.5, 22 * S, '奶家人');
    seal(c, W * 0.95, H * 0.15, 20 * S, '齁', true);
    seal(c, W * 0.47, H * 0.92, 18 * S, '得意');
    seal(c, W * 0.88, H * 0.9, 22 * S, '奶蛙');
    finish(c, W, H, { grain: 0.24, varnish: '#efe2c4', weave: 0.04, weaveCol: '#7a6440', vignette: 0.24 });
  };

  /* ---------------- render cache (module-level: paintings are deterministic, survive remounts) ---------------- */
  const cache = {}; // id → { cv, gen, done }
  function job(w) {
    let j = cache[w.id];
    if (!j) {
      const Wd = Math.round(Math.sqrt(RES * w.ar)), Hd = Math.round(Wd / w.ar);
      const cv = mkCanvas(Wd, Hd); const ctx = cv.getContext('2d');
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      j = cache[w.id] = { cv, gen: (P[w.id] || P.fallback)(ctx, Wd, Hd, NW.rng('museum-' + w.id)), done: false };
    }
    return j;
  }
  /** Advance one painting until the time budget runs out. Returns true when finished. */
  function step(w, until) {
    const j = job(w);
    while (!j.done && performance.now() < until) {
      let r; try { r = j.gen.next(); } catch (e) { console.error(e); r = { done: true }; }
      if (r.done) j.done = true;
    }
    return j.done;
  }
  const ready = (w) => !!(cache[w.id] && cache[w.id].done);

  /** Frog geometry in painting pixels (sprite frog occupies y 20..450, x 80..370 of 450×460). */
  function frogGeo(w, W, H) {
    const f = w.frog; const x = f.x * W, y = f.y * H, h = f.h * H;
    return { x, y, h, cx: x, cy: y - h * 0.489, rx: h * 0.315, ry: h * 0.468, headY: y - h * 0.8 };
  }
  /** Composite painting + 奶蛙 (sprite unaltered: only position/scale/rotation/mirror) + light/shadow around it. ctx is in painting units. */
  function compose(ctx, w, imgs, shake) {
    const bg = cache[w.id].cv; const W = bg.width, H = bg.height; const g = frogGeo(w, W, H); const f = w.frog;
    ctx.drawImage(bg, 0, 0);
    if (f.glow) {
      const gx = g.x + (f.glowDx || 0) * g.h, gy = g.y - g.h * 0.5;
      const rg = ctx.createRadialGradient(gx, gy, 0, gx, gy, g.h * 0.7); rg.addColorStop(0, f.glow); rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg; ctx.fillRect(gx - g.h, gy - g.h, g.h * 2, g.h * 2);
    }
    ctx.save(); ctx.translate(g.x, g.y - g.h * 0.012); ctx.scale(1, 0.22);
    const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, g.h * 0.26); sg.addColorStop(0, f.shadow || 'rgba(20,12,4,.5)'); sg.addColorStop(1, 'rgba(20,12,4,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, g.h * 0.26, 0, TAU); ctx.fill(); ctx.restore();
    if (imgs) {
      const s = shake || { dx: 0, dy: 0, rot: 0, squash: 1 }; const k = g.h / 110;
      ctx.save(); ctx.translate(g.x + s.dx * k, g.y + s.dy * k); ctx.rotate(s.rot);
      NW.drawFrog(ctx, imgs, 0, 0, g.h, f.a, s.squash); ctx.restore();
    }
    if (FRONT[w.id]) FRONT[w.id](ctx, W, H);
  }

  /* ---------------- postcard ---------------- */
  function wrapText(ctx, text, maxW) {
    const out = []; let line = '';
    for (const ch of text) { if (ctx.measureText(line + ch).width > maxW && line) { out.push(line); line = ch; } else line += ch; }
    if (line) out.push(line); return out;
  }
  function postcard(w, imgs) {
    const PW = 1200, PH = 1500; const cv = mkCanvas(PW, PH); const c = cv.getContext('2d');
    c.fillStyle = '#f5efe3'; c.fillRect(0, 0, PW, PH);
    c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.08; c.fillStyle = grainPat(c); c.fillRect(0, 0, PW, PH); c.restore();
    const bg = cache[w.id].cv; const maxW = 980, maxH = 900;
    const s = Math.min(maxW / bg.width, maxH / bg.height); const dw = bg.width * s, dh = bg.height * s;
    const fx = (PW - dw) / 2, fy = 90 + (maxH - dh) / 2; const fw = 34;
    c.save(); c.shadowColor = 'rgba(60,40,10,.35)'; c.shadowBlur = 50; c.shadowOffsetY = 24;
    const fg = c.createLinearGradient(fx - fw, fy - fw, fx + dw + fw, fy + dh + fw);
    if (w.frame === 'black') { fg.addColorStop(0, '#2a2622'); fg.addColorStop(0.5, '#0d0c0b'); fg.addColorStop(1, '#25211d'); }
    else if (w.frame === 'scroll') { fg.addColorStop(0, '#53606a'); fg.addColorStop(1, '#3c4850'); }
    else if (w.frame === 'wood') { fg.addColorStop(0, '#6d4a2c'); fg.addColorStop(1, '#4a301c'); }
    else { fg.addColorStop(0, '#8a6420'); fg.addColorStop(0.25, '#f0d27c'); fg.addColorStop(0.5, '#a17a2c'); fg.addColorStop(0.75, '#f3da90'); fg.addColorStop(1, '#7c581a'); }
    c.fillStyle = fg; c.fillRect(fx - fw, fy - fw, dw + fw * 2, dh + fw * 2); c.restore();
    c.strokeStyle = 'rgba(255,240,200,.5)'; c.lineWidth = 2; c.strokeRect(fx - fw + 8, fy - fw + 8, dw + fw * 2 - 16, dh + fw * 2 - 16);
    c.fillStyle = 'rgba(30,20,8,.6)'; c.fillRect(fx - 4, fy - 4, dw + 8, dh + 8);
    c.save(); c.beginPath(); c.rect(fx, fy, dw, dh); c.clip(); c.translate(fx, fy); c.scale(s, s); compose(c, w, imgs); c.restore();
    let y = 90 + maxH + 110; const L = 110;
    c.fillStyle = '#9a917f'; c.font = '600 20px ' + SANS; c.textBaseline = 'alphabetic';
    c.fillText(('NO. ' + String(w.no).padStart(2, '0') + '  ·  ' + HALLS[w.hall].en + '  ·  MUSÉE DU NAIWA').split('').join(String.fromCharCode(8202)), L, y - 62);
    c.fillStyle = '#1c1a15'; c.font = '700 58px ' + SERIF; c.fillText('奶蛙 · ' + w.title, L, y);
    c.fillStyle = '#5b554a'; c.font = '400 24px ' + SERIF; c.fillText(w.by, L, y + 44); c.fillText(w.medium, L, y + 78);
    c.strokeStyle = 'rgba(28,26,21,.18)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(L, y + 106); c.lineTo(PW - L, y + 106); c.stroke();
    c.fillStyle = '#1c1a15'; c.font = 'italic 400 26px ' + SERIF;
    wrapText(c, '「' + w.note + '」', PW - L * 2 - 180).slice(0, 4).forEach((ln, i) => c.fillText(ln, L, y + 150 + i * 40));
    // postmark
    const mx = PW - L - 70, my = y + 180;
    c.save(); c.translate(mx, my); c.rotate(-0.18); c.strokeStyle = 'rgba(178,34,30,.75)'; c.fillStyle = 'rgba(178,34,30,.8)'; c.lineWidth = 3;
    c.beginPath(); c.arc(0, 0, 66, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, 56, 0, TAU); c.stroke();
    c.textAlign = 'center'; c.font = '700 22px ' + SERIF; c.fillText('奶蛙美术馆', 0, -12);
    const d = new Date(); c.font = '600 16px ' + SANS; c.fillText(d.getFullYear() + '.' + (d.getMonth() + 1) + '.' + d.getDate(), 0, 14);
    c.font = 'italic 700 18px ' + SERIF; c.fillText('齁齁齁', 0, 38); c.restore();
    c.fillStyle = '#9a917f'; c.font = '600 18px ' + SANS; c.textAlign = 'left';
    c.fillText('奶蛙宇宙 · NAIWA WORLD', L, PH - 56); c.textAlign = 'right'; c.fillText('寄自 ' + (NW.profile.name || '奶家人'), PW - L, PH - 56);
    return cv;
  }
  function download(cv, name, done) {
    const go = (href, revoke) => { const a = document.createElement('a'); a.href = href; a.download = name; a.click(); if (revoke) setTimeout(() => URL.revokeObjectURL(href), 4000); done(); };
    if (cv.toBlob) cv.toBlob((b) => (b ? go(URL.createObjectURL(b), true) : go(cv.toDataURL('image/png'))), 'image/png');
    else go(cv.toDataURL('image/png'));
  }

  const CSS = `
.g-museum { position: absolute; inset: 0; overflow: hidden; color: #f3ead8; font-family: var(--sans); user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent;
  --wall: #4a2a2c; --wall-2: #2e1a1c; --lamp: rgba(255, 214, 150, .34); background: var(--wall); transition: background .8s var(--ease); }
.g-museum.east { --wall: #24302b; --wall-2: #151d1a; --lamp: rgba(255, 228, 180, .28); }
.g-museum .mu-wall { position: absolute; inset: 0;
  background: radial-gradient(120% 70% at 50% 0%, rgba(255, 230, 190, .07), transparent 60%),
    repeating-linear-gradient(90deg, rgba(0, 0, 0, .05) 0 1px, transparent 1px 3px),
    repeating-linear-gradient(0deg, rgba(255, 255, 255, .025) 0 1px, transparent 1px 4px),
    linear-gradient(180deg, var(--wall) 0%, var(--wall) 62%, var(--wall-2) 100%); transition: background .8s var(--ease); }
.g-museum .mu-wall::before { content: ""; position: absolute; left: 0; right: 0; top: 46px; height: 8px; background: linear-gradient(180deg, rgba(0,0,0,.25), rgba(255,255,255,.05) 40%, rgba(0,0,0,.2)); }
.g-museum .mu-floor { position: absolute; left: 0; right: 0; bottom: 0; height: var(--floor, 60px);
  background: linear-gradient(180deg, #1b1310 0 6px, #5a3c26 6px, #3a2516 100%), #3a2516;
  box-shadow: 0 -1px 0 rgba(255, 220, 160, .15); }
.g-museum .mu-floor::after { content: ""; position: absolute; inset: 6px 0 0; background: repeating-linear-gradient(90deg, rgba(0,0,0,.18) 0 2px, transparent 2px 140px), linear-gradient(180deg, rgba(255,220,160,.12), transparent); }
.g-museum .mu-top { position: absolute; left: 0; right: 0; top: 0; height: 56px; display: flex; align-items: center; gap: 12px; padding: 0 16px; z-index: 3; }
.g-museum .mu-tabs { display: flex; padding: 4px; border-radius: 999px; background: rgba(0, 0, 0, .28); border: 1px solid rgba(255, 255, 255, .1); backdrop-filter: blur(10px); }
.g-museum .mu-tabs button { border: 0; background: transparent; color: rgba(243, 234, 216, .7); font: 600 14px var(--serif); padding: 7px 16px; border-radius: 999px; cursor: pointer; transition: background .3s, color .3s; letter-spacing: .06em; }
.g-museum .mu-tabs button.on { background: #f3ead8; color: #1c1a15; }
.g-museum .mu-prog { margin-left: auto; display: flex; align-items: center; gap: 10px; font-size: 12px; letter-spacing: .14em; color: rgba(243, 234, 216, .7); font-variant-numeric: tabular-nums; }
.g-museum .mu-prog i { display: block; width: 84px; height: 3px; border-radius: 3px; background: rgba(255, 255, 255, .14); overflow: hidden; }
.g-museum .mu-prog i b { display: block; height: 100%; background: linear-gradient(90deg, var(--amber), var(--mochi)); transform-origin: 0 50%; transition: transform .6s var(--ease); }
.g-museum .mu-cur { border: 1px solid rgba(255, 255, 255, .18); background: rgba(0, 0, 0, .2); color: #f3ead8; font: 600 13px var(--serif); padding: 8px 14px; border-radius: 999px; cursor: pointer; }
.g-museum .mu-cur:hover { background: rgba(255, 255, 255, .1); }
.g-museum .mu-view { position: absolute; left: 0; right: 0; top: 56px; bottom: 0; cursor: grab; touch-action: pan-y; outline: none; }
.g-museum .mu-view.drag { cursor: grabbing; }
.g-museum .mu-track { position: absolute; left: 0; top: 0; bottom: 0; display: flex; align-items: flex-start; will-change: transform; }
.g-museum .mu-item { position: relative; flex: none; display: flex; flex-direction: column; align-items: center; padding-top: var(--padTop, 40px); }
.g-museum .mu-item::before { content: ""; position: absolute; left: 50%; top: -40px; width: calc(var(--fwid) * 1.6); height: calc(var(--fhgt) * 1.5 + 80px); transform: translateX(-50%); pointer-events: none;
  background: radial-gradient(50% 55% at 50% 38%, var(--lamp), transparent 72%); mix-blend-mode: screen; }
.g-museum .mu-lamp { position: absolute; top: 0; left: 50%; width: 46px; height: 12px; transform: translateX(-50%); border-radius: 0 0 14px 14px; background: linear-gradient(180deg, #1c1612, #3b302a); box-shadow: 0 6px 16px rgba(255, 220, 150, .3); }
.g-museum .mu-frame { position: relative; padding: var(--fw); cursor: pointer; transition: transform .6s var(--ease); box-shadow: 0 30px 50px -18px rgba(0, 0, 0, .75), 0 6px 14px rgba(0, 0, 0, .35); }
.g-museum .mu-frame:hover { transform: translateY(-4px); }
.g-museum .mu-frame canvas { display: block; width: var(--pw); height: var(--ph); background: #2a211b; }
.g-museum .mu-frame.gold { background:
    repeating-linear-gradient(45deg, rgba(90, 60, 10, .25) 0 2px, transparent 2px 6px),
    linear-gradient(135deg, #7a5a1e, #e9c66c 18%, #9c7428 36%, #f5dc8e 52%, #8a6420 70%, #d6af58 86%, #6f4f16);
  box-shadow: inset 0 0 0 2px rgba(60, 40, 10, .7), inset 0 0 0 calc(var(--fw) * .45) rgba(255, 236, 170, .12), inset 0 0 calc(var(--fw) * .6) rgba(60, 40, 10, .6), 0 30px 50px -18px rgba(0, 0, 0, .75), 0 6px 14px rgba(0, 0, 0, .35); }
.g-museum .mu-frame.gold canvas { box-shadow: 0 0 0 3px #5b4217, 0 0 0 5px #e7c873; }
.g-museum .mu-frame.black { background: linear-gradient(135deg, #2b2621, #0c0b0a 40%, #1d1a17 70%, #0a0908); }
.g-museum .mu-frame.black canvas { box-shadow: 0 0 0 3px #c9a654, 0 0 0 4px #4a3a1a; }
.g-museum .mu-frame.wood { background: linear-gradient(90deg, #5a3b22, #7a5434 30%, #5e3f25 60%, #74502f); }
.g-museum .mu-frame.wood canvas { box-shadow: 0 0 0 6px #efe4cb, 0 0 0 7px rgba(0, 0, 0, .3); }
.g-museum .mu-frame.scroll { padding: calc(var(--fw) * .7) calc(var(--fw) * 1.3); background:
    repeating-linear-gradient(60deg, rgba(255, 255, 255, .06) 0 3px, transparent 3px 9px), linear-gradient(180deg, #5c6a72, #43505a); border-radius: 3px; }
.g-museum .mu-frame.scroll::before, .g-museum .mu-frame.scroll::after { content: ""; position: absolute; top: -6px; bottom: -6px; width: calc(var(--fw) * .55); border-radius: 6px;
  background: linear-gradient(90deg, #2a1d14, #6b4a30 45%, #2a1d14); }
.g-museum .mu-frame.scroll::before { left: calc(var(--fw) * -.3); } .g-museum .mu-frame.scroll::after { right: calc(var(--fw) * -.3); }
.g-museum .mu-frame.scroll canvas { box-shadow: 0 0 0 4px #d9c9a2; }
.g-museum .mu-wait { position: absolute; inset: var(--fw); display: grid; place-items: center; font: italic 500 13px var(--serif); letter-spacing: .2em; color: rgba(243, 234, 216, .55);
  background: linear-gradient(110deg, transparent 30%, rgba(255, 255, 255, .06) 50%, transparent 70%) 0 0 / 300% 100%, #2a211b; animation: muShimmer 1.8s linear infinite; pointer-events: none; }
.g-museum .mu-frame.scroll .mu-wait { inset: calc(var(--fw) * .7) calc(var(--fw) * 1.3); }
@keyframes muShimmer { to { background-position: -150% 0, 0 0; } }
.g-museum .mu-label { width: var(--lw); margin-top: var(--gap, 26px); padding: 12px 14px 12px; background: #f7f1e4; color: #1c1a15; box-shadow: 0 10px 20px -10px rgba(0, 0, 0, .6); border-radius: 2px; position: relative; }
.g-museum .mu-label .k { font-size: 9.5px; letter-spacing: .22em; color: #9a917f; font-weight: 600; display: flex; justify-content: space-between; }
.g-museum .mu-label .k em { font-style: normal; color: #65a874; }
.g-museum .mu-label h4 { font: 700 17px/1.25 var(--serif); margin: 4px 0 3px; }
.g-museum .mu-label .by { font: 400 11.5px/1.45 var(--serif); color: #5b554a; }
.g-museum .mu-label .note { font: italic 400 12px/1.55 var(--serif); color: #3b372f; margin-top: 7px; padding-top: 7px; border-top: 1px solid rgba(28, 26, 21, .1); display: -webkit-box; -webkit-line-clamp: var(--clamp, 3); -webkit-box-orient: vertical; overflow: hidden; }
.g-museum .mu-stars { display: inline-flex; gap: 1px; margin-top: 6px; }
.g-museum .mu-stars button { border: 0; background: none; padding: 2px 3px; font-size: 15px; line-height: 1; cursor: pointer; color: rgba(28, 26, 21, .2); transition: color .2s, transform .3s var(--spring); }
.g-museum .mu-stars button.on { color: var(--amber); }
.g-museum .mu-stars button:hover { transform: scale(1.25); }
.g-museum .mu-intro { justify-content: center; padding: 0 40px; }
.g-museum .mu-intro .nw-kicker { color: rgba(243, 234, 216, .55); }
.g-museum .mu-intro h2 { font: 700 clamp(40px, 7vh, 76px)/1.05 var(--serif); letter-spacing: .04em; margin: 12px 0 6px; color: #f6ecd6; }
.g-museum .mu-intro .en { font: italic 400 16px var(--serif); color: rgba(243, 234, 216, .6); letter-spacing: .06em; }
.g-museum .mu-intro p { max-width: 280px; margin-top: 22px; font: 400 14px/1.8 var(--serif); color: rgba(243, 234, 216, .82); }
.g-museum .mu-intro .hint { margin-top: 26px; font-size: 11px; letter-spacing: .24em; color: rgba(243, 234, 216, .45); }
.g-museum .mu-intro { align-items: flex-start; }
.g-museum .mu-arrow { position: absolute; top: 50%; z-index: 2; width: 44px; height: 44px; margin-top: -22px; border-radius: 50%; border: 1px solid rgba(255, 255, 255, .2); background: rgba(0, 0, 0, .25); color: #f3ead8; font-size: 18px; cursor: pointer; backdrop-filter: blur(8px); transition: opacity .3s, background .3s; }
.g-museum .mu-arrow:hover { background: rgba(0, 0, 0, .45); }
.g-museum .mu-arrow.l { left: 12px; } .g-museum .mu-arrow.r { right: 12px; }
.g-museum .mu-arrow[disabled] { opacity: 0; pointer-events: none; }
/* fullscreen */
.g-museum .mu-full { position: absolute; inset: 0; z-index: 20; background: radial-gradient(80% 70% at 50% 40%, #1c1916, #0b0a09); opacity: 0; pointer-events: none; transition: opacity .5s var(--ease); }
.g-museum .mu-full.open { opacity: 1; pointer-events: auto; }
.g-museum .mu-full canvas { position: absolute; inset: 0; width: 100%; height: 100%; cursor: crosshair; }
.g-museum .mu-fbar { position: absolute; left: 0; right: 0; top: 0; display: flex; align-items: center; gap: 8px; padding: 12px 14px; z-index: 2; }
.g-museum .mu-fbar .sp { flex: 1; }
.g-museum .mu-ghost { border: 1px solid rgba(255, 255, 255, .2); background: rgba(255, 255, 255, .06); color: #f3ead8; font: 600 13px var(--sans); padding: 9px 14px; border-radius: 999px; cursor: pointer; backdrop-filter: blur(10px); transition: background .3s, border-color .3s; white-space: nowrap; }
.g-museum .mu-ghost:hover { background: rgba(255, 255, 255, .14); }
.g-museum .mu-ghost.on { background: #f3ead8; color: #1c1a15; }
.g-museum .mu-ghost[disabled] { opacity: .4; cursor: not-allowed; }
.g-museum .mu-fpanel { position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%); width: min(720px, calc(100% - 24px)); z-index: 2; display: grid; grid-template-columns: 1fr auto; gap: 6px 18px; align-items: end;
  padding: 16px 20px; border-radius: 20px; background: rgba(20, 18, 15, .62); border: 1px solid rgba(255, 255, 255, .1); backdrop-filter: blur(18px) saturate(1.2); -webkit-backdrop-filter: blur(18px) saturate(1.2); }
.g-museum .mu-fpanel .k { font-size: 10px; letter-spacing: .24em; color: rgba(243, 234, 216, .5); font-weight: 600; }
.g-museum .mu-fpanel h3 { font: 700 22px/1.2 var(--serif); margin: 3px 0 2px; }
.g-museum .mu-fpanel .by { font: 400 12px/1.5 var(--serif); color: rgba(243, 234, 216, .65); }
.g-museum .mu-fpanel .note { grid-column: 1 / -1; font: italic 400 13.5px/1.7 var(--serif); color: rgba(243, 234, 216, .88); border-top: 1px solid rgba(255, 255, 255, .1); padding-top: 8px; margin-top: 4px; }
.g-museum .mu-fpanel .mu-stars button { color: rgba(243, 234, 216, .25); font-size: 18px; }
.g-museum .mu-fpanel .mu-stars button.on { color: var(--mochi); }
.g-museum .mu-fpanel .acts { display: flex; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
.g-museum .mu-fhint { position: absolute; left: 50%; top: 24px; transform: translateX(-50%); font: italic 500 12px var(--serif); letter-spacing: .2em; color: rgba(243, 234, 216, .5); z-index: 2; pointer-events: none; white-space: nowrap; transition: opacity .6s var(--ease); }
.g-museum .mu-cpanel { max-width: 440px; text-align: left; max-height: calc(100% - 40px); overflow: auto; }
.g-museum .mu-cpanel h3 { font: 700 26px var(--serif); margin: 6px 0 4px; }
.g-museum .mu-cpanel .sub { font: 400 13px/1.6 var(--serif); color: var(--ink-2); }
.g-museum .mu-cpanel ol { list-style: none; margin: 16px 0; padding: 0; display: grid; gap: 2px; }
.g-museum .mu-cpanel li { display: flex; align-items: center; gap: 12px; padding: 10px 8px; border-radius: 12px; cursor: pointer; transition: background .2s; }
.g-museum .mu-cpanel li:hover { background: rgba(28, 26, 21, .05); }
.g-museum .mu-cpanel li b { font: italic 700 15px var(--serif); color: var(--ink-3); width: 22px; font-variant-numeric: tabular-nums; }
.g-museum .mu-cpanel li span { flex: 1; font: 600 15px var(--serif); }
.g-museum .mu-cpanel li i { font-style: normal; color: var(--amber); letter-spacing: 1px; }
.g-museum .mu-cpanel .nw-overlay-bg { position: absolute; inset: 0; }
.g-museum .mu-cov { background: rgba(10, 8, 6, .5); backdrop-filter: blur(4px); z-index: 30; }
@media (max-width: 560px) {
  .g-museum .mu-top { padding: 0 10px; gap: 8px; }
  .g-museum .mu-tabs button { padding: 7px 11px; font-size: 13px; }
  .g-museum .mu-prog i { display: none; }
  .g-museum .mu-arrow { display: none; }
  .g-museum .mu-fpanel { grid-template-columns: 1fr; padding: 12px 14px; bottom: 10px; }
  .g-museum .mu-fpanel h3 { font-size: 18px; }
  .g-museum .mu-fpanel .note { font-size: 12.5px; max-height: 5.2em; overflow: auto; }
  .g-museum .mu-fpanel .acts { justify-content: flex-start; }
  .g-museum .mu-ghost { padding: 8px 11px; font-size: 12px; }
}
`;

  /* ---------------- mount ---------------- */
  const RATE_LINES = ['一颗？行，奶蛙记仇了。', '两颗。它假装没看见。', '三颗，中规中矩，跟你一样。', '四颗！眼光不错嘛奶家人。', '五颗 ✦ 齁齁齁，懂行！'];
  const ric = window.requestIdleCallback ? (fn) => ({ id: requestIdleCallback(fn, { timeout: 120 }), idle: true }) : (fn) => ({ id: setTimeout(fn, 16), idle: false });
  const cic = (h) => { if (!h) return; if (h.idle) cancelIdleCallback(h.id); else clearTimeout(h.id); };
  const canSpeak = !!(window.speechSynthesis && window.SpeechSynthesisUtterance);

  function mount(el) {
    if (!document.getElementById('style-' + ID)) { const st = document.createElement('style'); st.id = 'style-' + ID; st.textContent = CSS; document.head.appendChild(st); }
    const root = document.createElement('div'); root.className = 'g-' + ID;
    root.innerHTML = `
      <div class="mu-wall"></div><div class="mu-floor"></div>
      <div class="mu-top">
        <div class="mu-tabs" role="tablist"><button data-hall="west">西洋馆</button><button data-hall="east">东方馆</button></div>
        <div class="mu-prog"><span class="pv">已参观 0 / ${WORKS.length}</span><i><b></b></i></div>
        <button class="mu-cur">我的策展</button>
      </div>
      <div class="mu-view" tabindex="0" aria-label="展厅，可拖动或用方向键浏览"><div class="mu-track"></div></div>
      <button class="mu-arrow l" aria-label="上一件">←</button><button class="mu-arrow r" aria-label="下一件">→</button>
      <div class="mu-full" aria-hidden="true">
        <canvas></canvas>
        <div class="mu-fbar"><button class="mu-ghost x">← 返回展厅</button><span class="sp"></span>
          <button class="mu-ghost prev" aria-label="上一件">‹</button><button class="mu-ghost next" aria-label="下一件">›</button></div>
        <div class="mu-fhint">点一下画里的奶蛙</div>
        <div class="mu-fpanel">
          <div><div class="k"></div><h3></h3><div class="by"></div><div class="mu-stars-slot"></div></div>
          <div class="acts"><button class="mu-ghost guide">语音导览</button><button class="mu-ghost card">带走明信片</button></div>
          <div class="note"></div>
        </div>
      </div>`;
    el.appendChild(root);
    const $ = (s) => root.querySelector(s);
    const view = $('.mu-view'), track = $('.mu-track'), full = $('.mu-full'), fcv = $('.mu-full canvas'), fctx = fcv.getContext('2d');
    const btnL = $('.mu-arrow.l'), btnR = $('.mu-arrow.r'), guideBtn = $('.guide'), fpanel = $('.mu-fpanel'), fhint = $('.mu-fhint');

    let dead = false, imgs = null, hall = NW.store.get('museum.hall', 'west');
    if (!HALLS[hall]) hall = 'west';
    const ratings = NW.store.get('museum.ratings', {});
    const visited = new Set(NW.store.get('museum.visited', []).filter((id) => WORKS.some((w) => w.id === id)));
    const dwell = {};
    let items = []; // { w?, el, cv?, center, width }
    let vw = 0, vh = 0, dpr = 1, pos = 0, vel = 0, target = null, maxPos = 0;
    let raf = 0, fraf = 0, idle = null, cur = null, guideOn = false, utter = null, shakeAt = 0, openAt = 0, xf = null, cov = null;
    const timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };

    /* ---- stars ---- */
    function makeStars(id) {
      const s = document.createElement('div'); s.className = 'mu-stars'; s.dataset.id = id;
      for (let i = 1; i <= 5; i++) { const b = document.createElement('button'); b.textContent = '✦'; b.dataset.n = i; b.setAttribute('aria-label', i + ' 星'); s.appendChild(b); }
      paintStars(s); return s;
    }
    function paintStars(s) { const n = ratings[s.dataset.id] || 0; s.querySelectorAll('button').forEach((b) => b.classList.toggle('on', +b.dataset.n <= n)); }
    function rate(id, n, x, y) {
      ratings[id] = n; NW.store.set('museum.ratings', ratings);
      root.querySelectorAll('.mu-stars[data-id="' + id + '"]').forEach(paintStars);
      NW.sfx.tone(520 + n * 90, 0.12, 'triangle', 0.1);
      if (n === 5) NW.fx.burst(x, y, { count: 14, speed: 4, colors: ['#f8ce46', '#ec9e38', '#fff6d8'], shape: 'star' });
      NW.toast(RATE_LINES[n - 1]);
    }
    root.addEventListener('click', (e) => {
      const b = e.target.closest('.mu-stars button'); if (!b) return;
      e.stopPropagation(); rate(b.parentNode.dataset.id, +b.dataset.n, e.clientX, e.clientY);
    });

    /* ---- progress ---- */
    function paintProgress() {
      $('.pv').textContent = '已参观 ' + visited.size + ' / ' + WORKS.length;
      $('.mu-prog b').style.transform = 'scaleX(' + (visited.size / WORKS.length) + ')';
    }
    function markVisited(w) {
      if (visited.has(w.id)) return;
      visited.add(w.id); NW.store.set('museum.visited', [...visited]); paintProgress();
      const it = items.find((i) => i.w === w); if (it) it.el.querySelector('.k em').textContent = '已观';
      if (visited.size === WORKS.length) { NW.award('museum.visit', '参观全部展品', '十一件奶蛙化名作，一件不落地看完了'); NW.fx.confetti(); }
    }

    /* ---- hall / track ---- */
    function build() {
      root.classList.toggle('east', hall === 'east');
      root.querySelectorAll('.mu-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.hall === hall));
      track.textContent = ''; items = [];
      const H = HALLS[hall]; const intro = document.createElement('div'); intro.className = 'mu-item mu-intro';
      intro.innerHTML = '<div class="nw-kicker">Musée du Naiwa · ' + (hall === 'west' ? 'I' : 'II') + '</div><h2>' + H.name + '</h2><div class="en">' + H.en + '</div><p>' + H.intro + '</p><div class="hint">拖动 · 滚轮 · ← → 浏览</div>';
      track.appendChild(intro); items.push({ el: intro });
      WORKS.filter((w) => w.hall === hall).forEach((w) => {
        const it = document.createElement('div'); it.className = 'mu-item';
        it.innerHTML = '<div class="mu-lamp"></div><div class="mu-frame ' + w.frame + '" role="button" tabindex="-1" aria-label="查看 ' + w.title + '"><canvas></canvas><div class="mu-wait">布展中</div></div>' +
          '<div class="mu-label"><div class="k"><span>NO. ' + String(w.no).padStart(2, '0') + '</span><em>' + (visited.has(w.id) ? '已观' : '') + '</em></div><h4>奶蛙 · ' + w.title + '</h4><div class="by">' + w.by + '<br>' + w.medium + '</div><div class="note">' + w.note + '</div></div>';
        it.querySelector('.mu-label').appendChild(makeStars(w.id));
        it.querySelector('.mu-frame').addEventListener('click', () => { if (!suppress) open(w); });
        track.appendChild(it); items.push({ w, el: it, cv: it.querySelector('canvas'), wait: it.querySelector('.mu-wait') });
      });
      layout(); pos = 0; target = null; vel = 0; apply(); schedule();
    }
    function layout() {
      const keep = items.length && vw ? centeredIndex() : -1;
      const r = root.getBoundingClientRect(); vw = r.width; vh = Math.max(200, r.height - 56); dpr = Math.min(2, window.devicePixelRatio || 1);
      const floor = clamp(vh * 0.1, 36, 70); root.style.setProperty('--floor', floor + 'px');
      const small = vh < 560; const labelH = small ? 150 : 182; const gap = small ? 18 : 26; const padTop = clamp(vh * 0.07, 22, 56);
      track.style.setProperty('--padTop', padTop + 'px'); track.style.setProperty('--gap', gap + 'px'); track.style.setProperty('--clamp', small ? 2 : 3);
      const avail = Math.max(120, vh - floor - padTop - gap - labelH - 14);
      const lw = Math.min(300, vw * 0.8); const spacing = clamp(vw * 0.12, 56, 170);
      let x = 0;
      items.forEach((it, i) => {
        let width;
        if (!it.w) { width = Math.min(vw * 0.86, 380); it.el.style.width = width + 'px'; it.el.style.height = (vh - floor) + 'px'; }
        else {
          const fw = clamp(avail * 0.055, 9, 28); const padX = it.w.frame === 'scroll' ? fw * 1.3 : fw, padY = it.w.frame === 'scroll' ? fw * 0.7 : fw;
          let ph = avail - padY * 2, pw = ph * it.w.ar; const maxW = vw * (vw < 640 ? 0.8 : 0.6) - padX * 2;
          if (pw > maxW) { pw = maxW; ph = pw / it.w.ar; }
          pw = Math.round(pw); ph = Math.round(ph);
          const fr = it.el.querySelector('.mu-frame');
          fr.style.setProperty('--fw', fw + 'px'); fr.style.setProperty('--pw', pw + 'px'); fr.style.setProperty('--ph', ph + 'px');
          it.el.style.setProperty('--fwid', (pw + padX * 2) + 'px'); it.el.style.setProperty('--fhgt', (ph + padY * 2) + 'px'); it.el.style.setProperty('--lw', lw + 'px');
          // centre frames vertically within the available band so short/wide works hang at eye level
          fr.style.marginTop = Math.max(0, (avail - ph - padY * 2) * 0.5) + 'px';
          width = Math.max(pw + padX * 2, lw);
          it.el.style.width = width + 'px'; it.el.style.height = '';
          it.cv.width = Math.round(pw * dpr); it.cv.height = Math.round(ph * dpr);
          paintWall(it);
        }
        if (i === 0) x = Math.max(20, (vw - width) / 2);
        it.left = x; it.width = width; it.center = x + width / 2; it.el.style.marginRight = (i < items.length - 1 ? spacing : 0) + 'px';
        x += width + spacing;
      });
      track.style.paddingLeft = items.length ? items[0].left + 'px' : '0';
      const last = items[items.length - 1]; const total = last ? last.left + last.width + Math.max(20, (vw - last.width) / 2) : vw;
      track.style.width = total + 'px'; maxPos = Math.max(0, total - vw);
      pos = keep >= 0 && items[keep] ? clamp(items[keep].center - vw / 2, 0, maxPos) : clamp(pos, 0, maxPos); target = null; apply();
      if (cur) sizeFull();
    }
    function paintWall(it) {
      if (!it.w || !ready(it.w)) return;
      const c = it.cv.getContext('2d'); const bg = cache[it.w.id].cv; const k = it.cv.width / bg.width;
      c.setTransform(k, 0, 0, k, 0, 0); c.imageSmoothingQuality = 'high'; compose(c, it.w, imgs); c.setTransform(1, 0, 0, 1, 0, 0);
      it.wait.style.display = 'none';
    }

    /* ---- motion ---- */
    function apply() {
      track.style.transform = 'translate3d(' + (-pos).toFixed(2) + 'px,0,0)';
      btnL.disabled = pos <= 2; btnR.disabled = pos >= maxPos - 2;
    }
    function kick() { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(tick); } }
    let last = 0;
    function tick(now) {
      raf = 0; const dt = Math.min(3, (now - last) / 16.67); last = now;
      if (dragging) return;
      if (target != null) { const d = target - pos; pos += d * (1 - Math.pow(0.84, dt)); if (Math.abs(d) < 0.5) { pos = target; target = null; } }
      else if (Math.abs(vel) > 0.1) { pos += vel * dt; vel *= Math.pow(0.93, dt); }
      else vel = 0;
      if (target == null && (pos < 0 || pos > maxPos)) { const edge = pos < 0 ? 0 : maxPos; pos += (edge - pos) * (1 - Math.pow(0.8, dt)); vel *= 0.5; if (Math.abs(edge - pos) < 0.5) pos = edge; }
      apply();
      if (target != null || vel !== 0 || pos < 0 || pos > maxPos) raf = requestAnimationFrame(tick);
    }
    function centeredIndex() { const c = pos + vw / 2; let best = 0, bd = Infinity; items.forEach((it, i) => { const d = Math.abs(it.center - c); if (d < bd) { bd = d; best = i; } }); return best; }
    function goTo(i) { i = clamp(i, 0, items.length - 1); target = clamp(items[i].center - vw / 2, 0, maxPos); vel = 0; kick(); }
    function nav(d) { const i = centeredIndex(); const c = pos + vw / 2; let n = i + d; if (d > 0 && items[i].center > c + 4) n = i; if (d < 0 && items[i].center < c - 4) n = i; goTo(n); NW.sfx.play('tap'); }
    btnL.addEventListener('click', () => nav(-1)); btnR.addEventListener('click', () => nav(1));

    let dragging = false, down = null, suppress = false;
    view.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('.mu-stars')) return;
      down = { x: e.clientX, y: e.clientY, pos, id: e.pointerId, t: performance.now(), lx: e.clientX }; suppress = false; vel = 0; target = null;
    });
    view.addEventListener('pointermove', (e) => {
      if (!down || e.pointerId !== down.id) return;
      const dx = e.clientX - down.x;
      if (!dragging && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(e.clientY - down.y)) { dragging = true; suppress = true; view.classList.add('drag'); try { view.setPointerCapture(e.pointerId); } catch (_) {} }
      if (dragging) {
        const now = performance.now(); const ddx = e.clientX - down.lx; const dtm = Math.max(1, now - down.t);
        vel = vel * 0.6 + (-ddx / dtm) * 16.67 * 0.4; down.lx = e.clientX; down.t = now;
        let p = down.pos - dx; if (p < 0) p *= 0.35; else if (p > maxPos) p = maxPos + (p - maxPos) * 0.35;
        pos = p; apply();
      }
    });
    const endDrag = (e) => {
      if (!down || (e && e.pointerId !== down.id)) return;
      down = null; if (!dragging) return;
      dragging = false; view.classList.remove('drag'); kick();
      later(() => { suppress = false; }, 60);
    };
    view.addEventListener('pointerup', endDrag); view.addEventListener('pointercancel', endDrag); view.addEventListener('lostpointercapture', endDrag);
    view.addEventListener('wheel', (e) => {
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (!d) return;
      e.preventDefault(); target = null; vel = 0;
      pos = clamp(pos + d * (e.deltaMode === 1 ? 32 : 1), 0, maxPos); apply();
    }, { passive: false });

    /* ---- dwell = visit ---- */
    const dwellTimer = setInterval(() => {
      if (dead || cur || dragging || Math.abs(vel) > 0.5 || target != null || document.hidden) return;
      const it = items[centeredIndex()]; if (!it || !it.w || visited.has(it.w.id) || !ready(it.w)) return;
      if (Math.abs(it.center - (pos + vw / 2)) > vw * 0.2) return;
      dwell[it.w.id] = (dwell[it.w.id] || 0) + 0.5; if (dwell[it.w.id] >= 1.5) markVisited(it.w);
    }, 500);

    /* ---- render scheduler ---- */
    function nextJob() {
      if (cur && !ready(cur)) return cur;
      const c = pos + vw / 2;
      const here = items.filter((it) => it.w && !ready(it.w)).sort((a, b) => Math.abs(a.center - c) - Math.abs(b.center - c));
      if (here.length) return here[0].w;
      return WORKS.find((w) => !ready(w)) || null;
    }
    function pump(deadline) {
      idle = null; if (dead) return;
      const rem = deadline && deadline.timeRemaining ? deadline.timeRemaining() : 10;
      const until = performance.now() + clamp(rem, 6, 14);
      while (performance.now() < until) {
        const w = nextJob(); if (!w) break;
        if (step(w, until)) { const it = items.find((i) => i.w === w); if (it) paintWall(it); }
      }
      schedule();
    }
    function schedule() { if (!dead && !idle && nextJob()) idle = ric(pump); }

    /* ---- fullscreen ---- */
    function sizeFull() { const r = full.getBoundingClientRect(); fcv.width = Math.round(r.width * dpr); fcv.height = Math.round(r.height * dpr); }
    function fillPanel(w) {
      fpanel.querySelector('.k').textContent = 'NO. ' + String(w.no).padStart(2, '0') + ' · ' + HALLS[w.hall].name;
      fpanel.querySelector('h3').textContent = '奶蛙 · ' + w.title;
      fpanel.querySelector('.by').textContent = w.by + ' · ' + w.medium;
      fpanel.querySelector('.note').textContent = '策展人说：' + w.note;
      const slot = fpanel.querySelector('.mu-stars-slot'); slot.textContent = ''; slot.appendChild(makeStars(w.id));
    }
    function open(w) {
      cur = w; openAt = performance.now(); shakeAt = 0; xf = null;
      fillPanel(w); full.classList.add('open'); full.setAttribute('aria-hidden', 'false');
      fhint.style.opacity = '1'; later(() => { fhint.style.opacity = '0'; }, 3200);
      sizeFull(); markVisited(w); NW.sfx.play('whoosh');
      if (guideOn) speak(w); else stopSpeech();
      if (!fraf) fraf = requestAnimationFrame(drawFull);
      schedule();
    }
    function close() {
      if (!cur) return;
      const w = cur; cur = null; stopSpeech(); full.classList.remove('open'); full.setAttribute('aria-hidden', 'true');
      if (fraf) { cancelAnimationFrame(fraf); fraf = 0; }
      const i = items.findIndex((it) => it.w === w); if (i >= 0) goTo(i);
      view.focus({ preventScroll: true });
    }
    function step2(d) {
      if (!cur) return; const list = WORKS.filter((w) => w.hall === cur.hall); const i = list.indexOf(cur);
      open(list[(i + d + list.length) % list.length]);
    }
    $('.mu-fbar .x').addEventListener('click', close);
    $('.mu-fbar .prev').addEventListener('click', () => step2(-1));
    $('.mu-fbar .next').addEventListener('click', () => step2(1));
    function drawFull(now) {
      fraf = 0; if (dead || !cur) return;
      const c = fctx; const CW = fcv.width / dpr, CH = fcv.height / dpr;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, CW, CH);
      const pr = fpanel.getBoundingClientRect(), fr = full.getBoundingClientRect();
      const top = 64, bottom = Math.max(top + 120, pr.top - fr.top - 16); const ax = 16, aw = CW - 32, ah = bottom - top;
      if (!ready(cur)) {
        xf = null; c.fillStyle = 'rgba(243,234,216,.55)'; c.font = 'italic 500 15px ' + SERIF; c.textAlign = 'center';
        c.fillText('奶蛙正在作画' + '.'.repeat(1 + ((now / 400) | 0) % 3), CW / 2, top + ah / 2);
      } else {
        const bg = cache[cur.id].cv; const W = bg.width, H = bg.height;
        const s0 = Math.min(aw / W, ah / H); const dw = W * s0, dh = H * s0; const rx = ax + (aw - dw) / 2, ry = top + (ah - dh) / 2;
        const t = (now - openAt) / 1000; const e = 0.5 - 0.5 * Math.cos(t * TAU / 30); const z = 1 + 0.14 * e;
        const g = frogGeo(cur, W, H);
        let fx = lerp(W / 2, g.cx, e * 0.85), fy = lerp(H / 2, g.cy, e * 0.85);
        fx = clamp(fx, W / (2 * z), W - W / (2 * z)); fy = clamp(fy, H / (2 * z), H - H / (2 * z));
        c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 40; c.shadowOffsetY = 18; c.fillStyle = '#000'; c.fillRect(rx, ry, dw, dh); c.restore();
        c.save(); c.beginPath(); c.rect(rx, ry, dw, dh); c.clip();
        const k = s0 * z; c.translate(rx + dw / 2, ry + dh / 2); c.scale(k, k); c.translate(-fx, -fy);
        const st = shakeAt ? (now - shakeAt) / 1000 : 1; const sh = st < 1 ? NW.laughShake(st) : null; if (st >= 1) shakeAt = 0;
        compose(c, cur, imgs, sh);
        c.restore();
        c.strokeStyle = 'rgba(231,200,115,.35)'; c.lineWidth = 1; c.strokeRect(rx - 6.5, ry - 6.5, dw + 13, dh + 13);
        xf = { ox: rx + dw / 2, oy: ry + dh / 2, k, fx, fy, rx, ry, dw, dh, g };
      }
      fraf = requestAnimationFrame(drawFull);
    }
    fcv.addEventListener('pointerdown', (e) => {
      if (!xf || !cur) return;
      const r = fcv.getBoundingClientRect(); const lx = e.clientX - r.left, ly = e.clientY - r.top;
      if (lx < xf.rx || lx > xf.rx + xf.dw || ly < xf.ry || ly > xf.ry + xf.dh) return;
      const px = (lx - xf.ox) / xf.k + xf.fx, py = (ly - xf.oy) / xf.k + xf.fy; const g = xf.g;
      if (Math.pow((px - g.cx) / g.rx, 2) + Math.pow((py - g.cy) / g.ry, 2) <= 1) {
        shakeAt = performance.now(); fhint.style.opacity = '0';
        NW.laugh({ x: r.left + xf.ox + (g.cx - xf.fx) * xf.k, y: r.top + xf.oy + (g.headY - xf.fy) * xf.k });
      } else NW.sfx.play('tap');
    });

    /* ---- audio guide ---- */
    function pickVoice() {
      const vs = window.speechSynthesis.getVoices() || [];
      return vs.find((v) => /zh[-_]CN/i.test(v.lang)) || vs.find((v) => /^zh/i.test(v.lang)) || null;
    }
    function stopSpeech() { utter = null; if (canSpeak) try { window.speechSynthesis.cancel(); } catch (_) {} }
    function speak(w) {
      if (!canSpeak) return;
      stopSpeech();
      const u = new SpeechSynthesisUtterance('奶蛙，' + w.title + '。' + w.by.replace(' / ', '，').replace(/，(\d{4})/g, '，$1年') + '。' + w.note);
      u.lang = 'zh-CN'; u.rate = 0.98; u.pitch = 1.05; const v = pickVoice(); if (v) u.voice = v;
      u.onend = () => { if (utter !== u || dead) return; utter = null; NW.award('museum.guide', '听一段语音导览', '让奶蛙的策展人在你耳边念完一整段'); };
      utter = u; window.speechSynthesis.speak(u);
    }
    function setGuide(on) {
      guideOn = on; guideBtn.classList.toggle('on', on); guideBtn.textContent = on ? '导览播放中 · 关' : '语音导览';
      if (on && cur) speak(cur); else stopSpeech();
    }
    if (!canSpeak) { guideBtn.disabled = true; guideBtn.title = '这台设备不会说中文，奶蛙也没办法'; }
    guideBtn.addEventListener('click', () => setGuide(!guideOn));

    /* ---- postcard ---- */
    $('.card').addEventListener('click', () => {
      if (!cur) return;
      if (!ready(cur) || !imgs) { NW.toast('还在画，别催。奶蛙画画很慢的。'); return; }
      const w = cur; NW.sfx.play('pop');
      download(postcard(w, imgs), 'naiwa-museum-' + w.id + '.png', () => {
        if (dead) return;
        NW.toast('明信片已带走。记得寄给别的奶家人。');
        NW.award('museum.postcard', '带走一张馆藏明信片', '把奶蛙化名作装进口袋，1200×1500 高清');
      });
    });

    /* ---- curation list ---- */
    function curation() {
      if (cov) { cov.remove(); cov = null; return; }
      cov = document.createElement('div'); cov.className = 'nw-overlay mu-cov';
      const rated = WORKS.filter((w) => ratings[w.id]).sort((a, b) => ratings[b.id] - ratings[a.id] || a.no - b.no);
      const avg = rated.length ? (rated.reduce((s, w) => s + ratings[w.id], 0) / rated.length).toFixed(1) : '—';
      cov.innerHTML = '<div class="nw-panel mu-cpanel"><div class="nw-kicker">Curated by ' + (NW.profile.name || '奶家人') + '</div><h3 class="nw-title">我的策展</h3>' +
        '<div class="sub">已评 ' + rated.length + ' / ' + WORKS.length + ' 件 · 平均 ' + avg + ' ✦<br>' + (rated.length ? '按你的口味重新排了展。点一件直接过去。' : '还没打分。去给每只奶蛙一点颜色看看（不是真的上色）。') + '</div>' +
        '<ol>' + rated.map((w, i) => '<li data-id="' + w.id + '"><b>' + (i + 1) + '</b><span>奶蛙 · ' + w.title + '</span><i>' + '✦'.repeat(ratings[w.id]) + '</i></li>').join('') + '</ol>' +
        '<button class="nw-btn ghost">回展厅</button></div>';
      cov.addEventListener('click', (e) => {
        const li = e.target.closest('li');
        if (li) { const w = WORKS.find((x) => x.id === li.dataset.id); curation(); if (w.hall !== hall) { hall = w.hall; NW.store.set('museum.hall', hall); build(); } goTo(items.findIndex((it) => it.w === w)); return; }
        if (e.target === cov || e.target.closest('.nw-btn')) curation();
      });
      root.appendChild(cov);
    }
    $('.mu-cur').addEventListener('click', curation);

    /* ---- tabs + keys ---- */
    root.querySelectorAll('.mu-tabs button').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.hall === hall) return; hall = b.dataset.hall; NW.store.set('museum.hall', hall); NW.sfx.play('whoosh'); build();
    }));
    function onKey(e) {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (cov) { if (e.key === 'Escape') curation(); return; }
      if (cur) {
        if (e.key === 'Escape') close();
        else if (e.key === 'ArrowLeft') step2(-1);
        else if (e.key === 'ArrowRight') step2(1);
        else if (e.key === 'g' || e.key === 'G') setGuide(!guideOn);
        else return;
        e.preventDefault(); return;
      }
      if (e.key === 'ArrowLeft') nav(-1);
      else if (e.key === 'ArrowRight') nav(1);
      else if (e.key === 'Enter') { const it = items[centeredIndex()]; if (it.w) open(it.w); else nav(1); }
      else return;
      e.preventDefault();
    }
    window.addEventListener('keydown', onKey);
    const ro = new ResizeObserver(() => { if (!dead) layout(); }); ro.observe(root);

    NW.loadImages().then((im) => { if (dead) return; imgs = im; items.forEach(paintWall); });
    paintProgress(); build();
    later(() => view.focus({ preventScroll: true }), 50);

    return () => {
      dead = true;
      stopSpeech();
      cic(idle); idle = null;
      if (raf) cancelAnimationFrame(raf); if (fraf) cancelAnimationFrame(fraf); raf = fraf = 0;
      clearInterval(dwellTimer); timers.forEach(clearTimeout); timers.clear();
      window.removeEventListener('keydown', onKey);
      ro.disconnect();
      root.remove();
      const st = document.getElementById('style-' + ID); if (st) st.remove();
    };
  }

  NW.register({
    id: ID, order: 15, name: '奶蛙美术馆', en: 'Musée du Naiwa',
    desc: '名画都被奶蛙站进去了', angle: 0, accent: '#c9a654',
    mount,
  });
})();
