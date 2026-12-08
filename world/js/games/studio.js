/* 奶蛙相馆 · Postcard Atelier — compose postcards with original 奶蛙 sprites. */
(function () {
  'use strict';
  const NW = window.NW;
  const ID = 'studio';
  const W = 800, H = 1000; // logical postcard size (4:5); export = 2x
  const SERIF = '"Noto Serif SC","Source Han Serif SC","Songti SC","STSong",serif';
  const SANS = '-apple-system,"PingFang SC","Microsoft YaHei","Segoe UI",sans-serif';
  const SWATCHES = ['#1c1a15', '#fffdf7', '#f8ce46', '#ec9e38', '#f46d85', '#65c47b', '#6b8fd6', '#9a6b3a'];
  const FONTS = { serif: '600 {s}px ' + SERIF, hand: 'italic 500 {s}px ' + SERIF, sans: '700 {s}px ' + SANS };
  const FONT_NAMES = { serif: '宋体', hand: '手写', sans: '黑体' };
  const DECO_DEF = { star: '#f8ce46', heart: '#f46d85', sparkle: '#ec9e38', bubble: '#1c1a15' };
  const mctx = document.createElement('canvas').getContext('2d');

  /* ---------------- geometry helpers ---------------- */
  function rr(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function font(o) { return FONTS[o.font || 'serif'].replace('{s}', Math.round(o.s)); }
  function boxOf(o) {
    if (o.t === 'frog') return { w: o.s * 0.64, h: o.s * 0.94 };
    if (o.t === 'text') { mctx.font = font(o); return { w: Math.max(o.s, mctx.measureText(o.text || ' ').width) + o.s * 0.2, h: o.s * 1.25 }; }
    if (o.kind === 'bubble') { mctx.font = '600 ' + Math.round(o.s) + 'px ' + SANS; const tw = mctx.measureText(o.text || ' ').width; return { w: tw + o.s * 1.3, h: o.s * 2.4 }; }
    return { w: o.s, h: o.s };
  }
  function toLocal(o, px, py) {
    const dx = px - o.x, dy = py - o.y, c = Math.cos(-o.r), s = Math.sin(-o.r);
    return { x: dx * c - dy * s, y: dx * s + dy * c };
  }
  function corners(o, pad) {
    const b = boxOf(o), hw = b.w / 2 + pad, hh = b.h / 2 + pad, c = Math.cos(o.r), s = Math.sin(o.r);
    return [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([x, y]) => ({ x: o.x + x * c - y * s, y: o.y + x * s + y * c }));
  }

  /* ---------------- backgrounds ---------------- */
  function grain(c, rand, n, color, a) {
    c.fillStyle = color;
    for (let i = 0; i < n; i++) { c.globalAlpha = a * rand(); c.fillRect(rand() * W, rand() * H, 1.6, 1.6); }
    c.globalAlpha = 1;
  }
  function lin(c, stops, x0, y0, x1, y1) {
    const g = c.createLinearGradient(x0 || 0, y0 || 0, x1 == null ? 0 : x1, y1 == null ? H : y1);
    stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g;
  }
  function glow(c, x, y, r, col) {
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  const BGS = [
    { id: 'cream', name: '奶油纸', draw(c) {
      c.fillStyle = lin(c, ['#fbf5ea', '#f2e7d2']); c.fillRect(0, 0, W, H);
      glow(c, 560, 260, 520, 'rgba(248,206,70,.16)'); grain(c, NW.rng(11), 5000, '#7a5a2a', 0.18);
    } },
    { id: 'sunset', name: '落日', draw(c) {
      c.fillStyle = lin(c, ['#f4b183', '#f29b8c', '#f6c486', '#fbe3b0']); c.fillRect(0, 0, W, H);
      glow(c, 400, 640, 360, 'rgba(255,240,190,.75)');
      c.fillStyle = 'rgba(255,246,220,.9)'; c.beginPath(); c.arc(400, 640, 120, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(236,158,56,.18)'; for (let i = 0; i < 5; i++) c.fillRect(0, 700 + i * 36, W, 8 + i * 3);
      grain(c, NW.rng(3), 2500, '#5a2a10', 0.12);
    } },
    { id: 'night', name: '星夜', dark: true, draw(c) {
      c.fillStyle = lin(c, ['#0f1119', '#1b1f33', '#2a2c48']); c.fillRect(0, 0, W, H);
      glow(c, 600, 220, 420, 'rgba(248,206,70,.22)');
      c.fillStyle = '#fff3cf'; c.beginPath(); c.arc(600, 220, 58, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#1b1f33'; c.beginPath(); c.arc(626, 200, 52, 0, Math.PI * 2); c.fill();
      const r = NW.rng(42);
      for (let i = 0; i < 190; i++) {
        const x = r() * W, y = r() * H * 0.85, s = r() * 1.8 + 0.4; c.globalAlpha = 0.3 + r() * 0.7;
        c.fillStyle = r() > 0.85 ? '#f8ce46' : '#fffaf0'; c.beginPath(); c.arc(x, y, s, 0, Math.PI * 2); c.fill();
      }
      c.globalAlpha = 1; grain(c, NW.rng(5), 2000, '#ffffff', 0.06);
    } },
    { id: 'matcha', name: '抹茶', draw(c) {
      c.fillStyle = lin(c, ['#e3edd0', '#c2d9a6', '#9fc185']); c.fillRect(0, 0, W, H);
      const r = NW.rng(8);
      for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(255,255,240,' + (0.08 + r() * 0.12) + ')'; c.beginPath(); c.arc(r() * W, r() * H, 60 + r() * 160, 0, Math.PI * 2); c.fill(); }
      grain(c, NW.rng(9), 4000, '#2f4a1f', 0.16);
    } },
    { id: 'sakura', name: '樱花', draw(c) {
      c.fillStyle = lin(c, ['#fdf0ef', '#f9d9de', '#f3c3cd']); c.fillRect(0, 0, W, H);
      const r = NW.rng(21);
      for (let i = 0; i < 46; i++) {
        c.save(); c.translate(r() * W, r() * H); c.rotate(r() * 6.28); const s = 8 + r() * 14;
        c.fillStyle = r() > 0.5 ? 'rgba(244,109,133,.35)' : 'rgba(255,255,255,.7)';
        c.beginPath(); c.ellipse(0, 0, s, s * 0.55, 0, 0, Math.PI * 2); c.fill(); c.restore();
      }
      grain(c, NW.rng(22), 2500, '#8a3a4a', 0.1);
    } },
    { id: 'picnic', name: '野餐格', draw(c) {
      c.fillStyle = '#fbf3e4'; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(232,96,96,.28)'; const st = 66;
      for (let x = 0; x < W; x += st * 2) c.fillRect(x, 0, st, H);
      for (let y = 0; y < H; y += st * 2) c.fillRect(0, y, W, st);
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1;
      for (let x = 0; x < W; x += 11) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
      grain(c, NW.rng(31), 3000, '#5a2a1a', 0.14);
    } },
    { id: 'film', name: '胶片灰', dark: true, draw(c) {
      c.fillStyle = lin(c, ['#8f8c85', '#77746e', '#5e5c57']); c.fillRect(0, 0, W, H);
      grain(c, NW.rng(51), 14000, '#ffffff', 0.16); grain(c, NW.rng(52), 14000, '#000000', 0.2);
      const g = c.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 700); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.42)');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
    } },
    { id: 'gold', name: '金箔', draw(c) {
      c.fillStyle = lin(c, ['#a97a2c', '#f2d27c', '#c3913a', '#f8e3a6', '#b07f2e'], 0, 0, W, H); c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'soft-light';
      for (let i = -H; i < W; i += 46) { c.fillStyle = i % 92 ? 'rgba(255,255,255,.14)' : 'rgba(80,50,0,.1)'; c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 30, 0); c.lineTo(i + 30 + H, H); c.lineTo(i + H, H); c.fill(); }
      c.globalCompositeOperation = 'source-over';
      const r = NW.rng(61);
      for (let i = 0; i < 320; i++) { c.globalAlpha = r() * 0.6; c.fillStyle = r() > 0.5 ? '#fff6d6' : '#7a5418'; c.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 3); }
      c.globalAlpha = 1;
    } },
    { id: 'sky', name: '晴空', draw(c) {
      c.fillStyle = lin(c, ['#b9dcf0', '#d9ebf2', '#f5efe3']); c.fillRect(0, 0, W, H);
      const r = NW.rng(71); c.fillStyle = 'rgba(255,255,255,.85)';
      for (let i = 0; i < 5; i++) {
        const x = r() * W, y = 80 + r() * 420, s = 30 + r() * 40;
        c.beginPath(); c.arc(x, y, s, 0, 7); c.arc(x + s, y - s * 0.4, s * 1.1, 0, 7); c.arc(x + s * 2.1, y, s * 0.9, 0, 7); c.fill();
      }
      grain(c, NW.rng(72), 2000, '#2a4a6a', 0.08);
    } },
  ];
  const bgById = (id) => BGS.find((b) => b.id === id) || BGS[0];
  const bgCache = {};
  function bgCanvas(id, scale) {
    const key = id + '@' + scale;
    if (bgCache[key]) return bgCache[key];
    Object.keys(bgCache).forEach((kk) => { if (kk.split('@')[1] !== '0.25' && kk.split('@')[1] !== '2') delete bgCache[kk]; });
    const cv = document.createElement('canvas'); cv.width = Math.round(W * scale); cv.height = Math.round(H * scale);
    const c = cv.getContext('2d'); c.scale(scale, scale); bgById(id).draw(c);
    return (bgCache[key] = cv);
  }

  /* ---------------- deco drawing (local coords, centred) ---------------- */
  function drawDeco(c, o, k) {
    const s = o.s;
    c.fillStyle = o.color || DECO_DEF[o.kind];
    c.shadowColor = 'rgba(60,40,10,.22)'; c.shadowBlur = 10 * k; c.shadowOffsetY = 4 * k;
    if (o.kind === 'star') {
      c.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? s * 0.22 : s * 0.5; c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad + s * 0.04); }
      c.closePath(); c.lineJoin = 'round'; c.fill();
    } else if (o.kind === 'heart') {
      const h = s * 0.5;
      c.beginPath(); c.moveTo(0, h * 0.9);
      c.bezierCurveTo(-h * 1.5, -h * 0.1, -h * 0.8, -h * 1.3, 0, -h * 0.45);
      c.bezierCurveTo(h * 0.8, -h * 1.3, h * 1.5, -h * 0.1, 0, h * 0.9); c.fill();
    } else if (o.kind === 'sparkle') {
      const h = s * 0.5, q = s * 0.09;
      c.beginPath(); c.moveTo(0, -h); c.quadraticCurveTo(q, -q, h, 0); c.quadraticCurveTo(q, q, 0, h);
      c.quadraticCurveTo(-q, q, -h, 0); c.quadraticCurveTo(-q, -q, 0, -h); c.fill();
    } else if (o.kind === 'bubble') {
      const b = boxOf(o), bw = b.w, bh = s * 1.9, x = -bw / 2, y = -b.h / 2;
      c.fillStyle = '#fffdf7'; rr(c, x, y, bw, bh, bh * 0.42); c.fill();
      c.beginPath(); c.moveTo(x + bw * 0.22, y + bh - 2); c.lineTo(x + bw * 0.14, y + b.h); c.lineTo(x + bw * 0.38, y + bh - 2); c.fill();
      c.shadowColor = 'transparent';
      c.strokeStyle = 'rgba(28,26,21,.85)'; c.lineWidth = Math.max(2, s * 0.07); c.lineJoin = 'round';
      rr(c, x, y, bw, bh, bh * 0.42); c.stroke();
      c.fillStyle = '#fffdf7'; c.fillRect(x + bw * 0.22 + 1, y + bh - c.lineWidth, bw * 0.16 - 2, c.lineWidth * 1.5);
      c.beginPath(); c.moveTo(x + bw * 0.22, y + bh); c.lineTo(x + bw * 0.14, y + b.h); c.lineTo(x + bw * 0.38, y + bh); c.stroke();
      c.fillStyle = o.color || '#1c1a15'; c.font = '600 ' + Math.round(s) + 'px ' + SANS; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(o.text || '', 0, y + bh / 2 + s * 0.04);
    }
    c.shadowColor = 'transparent';
  }

  /* ---------------- frames ---------------- */
  function drawFrame(c, doc) {
    if (doc.frame === 'polaroid') {
      c.fillStyle = '#fcf9f2'; c.beginPath(); c.rect(0, 0, W, H); c.rect(44, 44, W - 88, 760); c.fill('evenodd');
      c.strokeStyle = 'rgba(28,26,21,.14)'; c.lineWidth = 2; c.strokeRect(44, 44, W - 88, 760);
      c.fillStyle = '#5b554a'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = 'italic 500 50px ' + SERIF; c.fillText(doc.caption || '', W / 2, 892, W - 120);
      c.font = '600 14px ' + SANS; c.fillStyle = '#9a917f'; c.textAlign = 'right'; c.fillText('NAIWA WORLD · 奶蛙相馆', W - 52, 966);
    } else if (doc.frame === 'film') {
      c.fillStyle = '#16140f'; c.fillRect(0, 0, 78, H); c.fillRect(W - 78, 0, 78, H); c.fillRect(0, 0, W, 22); c.fillRect(0, H - 22, W, 22);
      c.fillStyle = 'rgba(245,239,227,.88)';
      for (let y = 34; y < H - 40; y += 66) { rr(c, 24, y, 30, 40, 6); c.fill(); rr(c, W - 54, y, 30, 40, 6); c.fill(); }
      c.save(); c.fillStyle = '#ec9e38'; c.font = '700 15px ' + SANS; c.translate(68, H - 40); c.rotate(-Math.PI / 2);
      c.fillText('NAIWA 400  ▸ 07A', 0, 0); c.restore();
    }
  }

  /* ---------------- render ---------------- */
  function wobbleOf(o, now) {
    if (!o._wob || !now) return 1;
    const t = Math.max(0, (now - o._wob) / 1000); if (t > 0.9) { o._wob = 0; return 1; }
    return 1 + 0.13 * Math.exp(-t * 5) * Math.sin(t * 24);
  }
  const LAUGH_MS = 900;
  /** 狂笑: fast tiny shake of the whole sprite (±2px, ±2°) with alternating squash; null when idle. */
  function laughOf(o, now) {
    if (!o._laugh || !now) return null;
    const t = (now - o._laugh) / LAUGH_MS; if (t < 0) return null; if (t > 1) { o._laugh = 0; return null; }
    const env = 1 - t * t * 0.6, ph = t * LAUGH_MS / 1000 * 2 * Math.PI * 13;
    return { dx: 2 * env * Math.sin(ph), dy: -1.5 * env * Math.abs(Math.sin(ph * 0.5)), r: 2 * env * Math.sin(ph * 0.5 + 1) * Math.PI / 180, sq: 1 + 0.05 * env * Math.sin(ph) };
  }
  function drawHoho(c, o, now) {
    const t = (now - o._laugh) / LAUGH_MS; if (!o._laugh || t < 0 || t > 1) return;
    const s = Math.max(26, o.s * 0.11), right = (o.a % 360) <= 180;
    c.save(); c.globalAlpha = Math.min(1, t * 5) * (1 - t * t);
    c.translate(o.x + (right ? 1 : -1) * o.s * 0.36, o.y - o.s * 0.34 - t * o.s * 0.16);
    c.rotate((right ? 0.12 : -0.12) + Math.sin(t * 20) * 0.04);
    c.font = 'italic 700 ' + Math.round(s) + 'px ' + SERIF; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = s * 0.2; c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,253,247,.92)'; c.strokeText('齁齁齁', 0, 0);
    c.fillStyle = '#1c1a15'; c.fillText('齁齁齁', 0, 0); c.restore();
  }
  function render(c, scale, doc, imgs, sel, now) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(bgCanvas(doc.bg, scale), 0, 0, c.canvas.width, c.canvas.height);
    c.setTransform(scale, 0, 0, scale, 0, 0);
    for (const o of doc.objs) {
      const sq = wobbleOf(o, now);
      c.save(); c.translate(o.x, o.y); c.rotate(o.r);
      if (o.t === 'frog') {
        const L = laughOf(o, now);
        const bw = o.s * 0.3, g = c.createRadialGradient(0, o.s * 0.47, 0, 0, o.s * 0.47, bw);
        g.addColorStop(0, 'rgba(60,40,10,.28)'); g.addColorStop(1, 'rgba(60,40,10,0)');
        c.fillStyle = g; c.save(); c.scale(1, 0.16); c.beginPath(); c.arc(0, o.s * 0.47 / 0.16, bw, 0, Math.PI * 2); c.restore(); c.fill();
        if (L) { c.translate(L.dx, o.s / 2 + L.dy); c.rotate(L.r); c.translate(0, -o.s / 2); }
        if (imgs) NW.drawFrog(c, imgs, 0, o.s / 2, o.s, o.a, sq * (L ? L.sq : 1));
      } else {
        if (sq !== 1) c.scale(1 / Math.sqrt(sq), sq);
        if (o.t === 'text') {
          c.font = font(o); c.textAlign = 'center'; c.textBaseline = 'middle';
          c.shadowColor = 'rgba(40,25,5,.2)'; c.shadowBlur = 8 * scale; c.shadowOffsetY = 2 * scale;
          c.fillStyle = o.color || '#1c1a15'; c.fillText(o.text || '', 0, o.s * 0.05);
        } else drawDeco(c, o, scale);
      }
      c.restore();
    }
    if (now && typeof NW.laugh !== 'function') doc.objs.forEach((o) => { if (o._laugh) drawHoho(c, o, now); });
    drawFrame(c, doc);
    if (sel) {
      const u = Math.min(2, window.devicePixelRatio || 1) / scale, cs = corners(sel, 10);
      c.save(); c.lineWidth = 1.5 * u;
      c.strokeStyle = 'rgba(28,26,21,.7)'; c.setLineDash([6 * u, 5 * u]);
      c.beginPath(); cs.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.closePath(); c.stroke();
      c.setLineDash([]);
      const hr = 6 * u;
      cs.forEach((p, i) => {
        c.fillStyle = '#fffdf7'; c.beginPath(); c.arc(p.x, p.y, i === 2 ? hr * 1.35 : hr, 0, Math.PI * 2); c.fill(); c.stroke();
        if (i === 2) { c.fillStyle = '#f8ce46'; c.beginPath(); c.arc(p.x, p.y, hr * 0.6, 0, Math.PI * 2); c.fill(); }
      });
      c.restore();
    }
  }

  /* ---------------- CSS ---------------- */
  const CSS = `
.g-studio{position:absolute;inset:0;display:flex;background:radial-gradient(120% 90% at 70% 10%,#fbf6ec 0%,#efe5d2 60%,#e7dcc6 100%);font-family:var(--sans);color:var(--ink);user-select:none;-webkit-user-select:none}
.g-studio .st-rail{width:292px;flex:none;display:flex;flex-direction:column;gap:14px;padding:20px 18px;border-right:1px solid var(--line);background:rgba(255,252,245,.55);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);overflow-y:auto}
.g-studio .st-head .nw-kicker{display:block;margin-bottom:4px}
.g-studio .st-head h2{font-family:var(--serif);font-size:26px;margin:0;font-weight:700;letter-spacing:.04em}
.g-studio .st-tabs{display:flex;gap:4px;padding:4px;border-radius:999px;background:rgba(28,26,21,.06)}
.g-studio .st-tab{flex:1;border:0;background:transparent;padding:8px 0;border-radius:999px;font:600 13px var(--sans);color:var(--ink-2);cursor:pointer;transition:background .3s var(--ease),color .3s}
.g-studio .st-tab.on{background:var(--ink);color:#fff8e6}
.g-studio .st-pane{display:none;flex-direction:column;gap:12px}
.g-studio .st-pane.on{display:flex}
.g-studio .st-lab{font-size:12px;color:var(--ink-3);letter-spacing:.08em}
.g-studio .st-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.g-studio .st-tile{position:relative;border:1px solid var(--line);background:rgba(255,255,255,.6);border-radius:16px;padding:6px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;font:500 11px var(--sans);color:var(--ink-2);transition:transform .35s var(--spring),border-color .3s,box-shadow .3s}
.g-studio .st-tile:hover{transform:translateY(-2px);box-shadow:0 10px 20px -12px rgba(60,40,10,.4)}
.g-studio .st-tile:active{transform:scale(.95)}
.g-studio .st-tile.on{border-color:var(--ink);box-shadow:0 0 0 2px rgba(28,26,21,.12)}
.g-studio .st-tile img{width:100%;aspect-ratio:1;object-fit:contain}
.g-studio .st-tile canvas{width:100%;aspect-ratio:4/5;border-radius:10px;display:block}
.g-studio .st-glyph{font-size:30px;line-height:52px;height:52px}
.g-studio .st-input{width:100%;box-sizing:border-box;border:1px solid var(--line);background:rgba(255,255,255,.8);border-radius:14px;padding:10px 12px;font:500 14px var(--sans);color:var(--ink);outline:none;transition:border-color .3s}
.g-studio .st-input:focus{border-color:var(--amber)}
.g-studio .st-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.g-studio .st-chip{border:1px solid var(--line);background:rgba(255,255,255,.7);border-radius:999px;padding:7px 12px;font:600 13px var(--sans);color:var(--ink);cursor:pointer;transition:all .25s var(--ease)}
.g-studio .st-chip.on{background:var(--ink);color:#fff8e6;border-color:var(--ink)}
.g-studio .st-chip.f-serif{font-family:var(--serif)} .g-studio .st-chip.f-hand{font-family:var(--serif);font-style:italic}
.g-studio .st-sw{width:24px;height:24px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px var(--line);cursor:pointer;padding:0;transition:transform .25s var(--spring)}
.g-studio .st-sw.on{transform:scale(1.18);box-shadow:0 0 0 2px var(--ink)}
.g-studio .st-actions{margin-top:auto;display:grid;grid-template-columns:1fr 1fr;gap:8px}
.g-studio .st-actions .nw-btn{padding:10px 8px;font-size:13px;justify-content:center}
.g-studio .st-stage{position:relative;flex:1;min-width:0;min-height:0;display:flex;align-items:center;justify-content:center}
.g-studio canvas.st-card{display:block;border-radius:6px;box-shadow:0 40px 80px -40px rgba(60,40,10,.55),0 12px 30px -14px rgba(60,40,10,.3);touch-action:none;cursor:grab;background:#f5efe3}
.g-studio canvas.st-card.drag{cursor:grabbing}
.g-studio .st-count{position:absolute;top:14px;right:16px;font:600 12px var(--sans);color:var(--ink-3);letter-spacing:.08em;font-variant-numeric:tabular-nums}
.g-studio .st-insp{position:absolute;left:50%;bottom:16px;transform:translate(-50%,12px);opacity:0;pointer-events:none;display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:center;max-width:calc(100% - 24px);padding:8px 10px;border-radius:22px;background:rgba(255,252,245,.82);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:var(--shadow);border:1px solid rgba(255,255,255,.7);transition:opacity .3s var(--ease),transform .4s var(--ease)}
.g-studio .st-insp.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}
.g-studio .st-ib{min-width:36px;height:36px;border-radius:999px;border:1px solid var(--line);background:#fffdf7;font:600 13px var(--sans);color:var(--ink);cursor:pointer;padding:0 10px;transition:transform .25s var(--spring),background .2s}
.g-studio .st-ib:active{transform:scale(.9)} .g-studio .st-ib.del{color:var(--rose)}
.g-studio .st-insp .st-input{width:150px;padding:8px 10px}
.g-studio .st-dial{position:relative;width:52px;height:52px;border-radius:50%;background:radial-gradient(circle at 50% 40%,#fffdf7,#efe3c9);box-shadow:inset 0 0 0 1px var(--line),0 4px 10px -6px rgba(60,40,10,.4);cursor:grab;touch-action:none;flex:none}
.g-studio .st-dial::before{content:'';position:absolute;left:50%;top:4px;width:4px;height:4px;margin-left:-2px;border-radius:50%;background:var(--ink-3)}
.g-studio .st-needle{position:absolute;left:50%;top:50%;width:2px;height:20px;margin-left:-1px;margin-top:-20px;background:var(--ink);border-radius:2px;transform-origin:50% 100%;transition:transform .2s var(--ease)}
.g-studio .st-needle::after{content:'';position:absolute;top:-5px;left:-4px;width:10px;height:10px;border-radius:50%;background:var(--mochi);box-shadow:0 0 0 1.5px var(--ink)}
.g-studio .st-deg{font:600 12px var(--sans);font-variant-numeric:tabular-nums;color:var(--ink-2);width:40px;text-align:center}
.g-studio .st-res img{width:180px;border-radius:6px;box-shadow:var(--shadow);margin:6px auto 14px;display:block}
.g-studio .st-panel-p{color:var(--ink-2);line-height:1.7;margin:10px 0 18px;font-size:14px}
.g-studio .st-stats{display:flex;gap:22px;justify-content:center;margin:8px 0 18px;font-variant-numeric:tabular-nums}
.g-studio .st-stats b{display:block;font:700 26px var(--serif)} .g-studio .st-stats span{font-size:12px;color:var(--ink-3)}
.g-studio .st-btns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.g-studio.narrow{flex-direction:column-reverse}
.g-studio.narrow .st-rail{width:auto;height:212px;border-right:0;border-top:1px solid var(--line);padding:10px 12px 12px;gap:8px;overflow:hidden}
.g-studio.narrow .st-head{display:none}
.g-studio.narrow .st-pane{flex-direction:row;overflow-x:auto;overflow-y:hidden;align-items:flex-start;gap:10px;flex:1;min-height:0;scrollbar-width:none}
.g-studio.narrow .st-pane .st-lab{display:none}
.g-studio.narrow .st-grid{display:flex;gap:8px}
.g-studio.narrow .st-tile{width:68px;flex:none}
.g-studio.narrow .st-pane .st-input{width:170px;flex:none}
.g-studio.narrow .st-row{flex-wrap:nowrap;flex:none}
.g-studio.narrow .st-actions{margin-top:0;grid-template-columns:repeat(4,1fr);gap:6px}
.g-studio.narrow .st-actions .nw-btn{padding:8px 4px;font-size:12px}
.g-studio.narrow .st-insp{bottom:8px;gap:6px;padding:6px 8px}
.g-studio.narrow .st-insp .st-input{width:120px}
`;

  /* ---------------- module ---------------- */
  function mount(el) {
    if (!document.getElementById('style-' + ID)) {
      const st = document.createElement('style'); st.id = 'style-' + ID; st.textContent = CSS; document.head.appendChild(st);
    }
    const disposers = [];
    const timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
    let raf = 0, dirty = true, imgs = null, sel = null, k = 1, dpr = 1, dead = false;

    const today = new Date();
    const defCaption = today.getFullYear() + '.' + (today.getMonth() + 1) + '.' + today.getDate() + ' · 奶蛙宇宙';
    let doc = NW.store.get('studio.doc', null);
    if (!doc || !Array.isArray(doc.objs)) doc = { bg: 'cream', frame: 'polaroid', caption: defCaption, objs: [] };
    doc.objs = doc.objs.filter((o) => o && typeof o.x === 'number' && typeof o.s === 'number');
    const textOpts = { font: doc.lastFont || 'serif', color: doc.lastColor || '#1c1a15' };

    const root = document.createElement('div'); root.className = 'g-studio';
    el.appendChild(root);

    const keyThumbs = [['front', 0, '正面'], ['t6', 45, '侧前'], ['side', 90, '向右'], ['side', 270, '向左'], ['t2', 135, '回眸'], ['back', 180, '背影']];
    root.innerHTML = `
      <aside class="st-rail">
        <div class="st-head"><span class="nw-kicker">POSTCARD ATELIER</span><h2>奶蛙相馆</h2></div>
        <div class="st-tabs">
          <button class="st-tab on" data-tab="frog">奶蛙</button><button class="st-tab" data-tab="deco">装饰</button>
          <button class="st-tab" data-tab="text">文字</button><button class="st-tab" data-tab="bg">背景</button><button class="st-tab" data-tab="frame">边框</button>
        </div>
        <div class="st-pane on" data-pane="frog">
          <div class="st-lab">点选朝向，请奶蛙入镜</div>
          <div class="st-grid">${keyThumbs.map(([key, a, n]) => `<button class="st-tile" data-frog="${a}"><img src="${NW.sprites[key]}" style="${a > 180 ? 'transform:scaleX(-1)' : ''}" alt="" draggable="false">${n}</button>`).join('')}</div>
        </div>
        <div class="st-pane" data-pane="deco">
          <div class="st-lab">斗图小贴纸</div>
          <div class="st-grid">
            <button class="st-tile" data-deco="star"><span class="st-glyph" style="color:#f8ce46">★</span>星星</button>
            <button class="st-tile" data-deco="heart"><span class="st-glyph" style="color:#f46d85">♥</span>爱心</button>
            <button class="st-tile" data-deco="sparkle"><span class="st-glyph" style="color:#ec9e38">✦</span>闪光</button>
            <button class="st-tile" data-deco="bubble"><span class="st-glyph" style="font-size:22px;font-family:var(--serif)">“…”</span>对话框</button>
          </div>
        </div>
        <div class="st-pane" data-pane="text">
          <div class="st-lab">标题文字</div>
          <input class="st-input" data-in="newtext" maxlength="24" placeholder="写一句得意的话…" value="齁齁齁，笑死">
          <div class="st-row" data-fonts>${Object.keys(FONTS).map((f) => `<button class="st-chip f-${f}" data-font="${f}">${FONT_NAMES[f]}</button>`).join('')}</div>
          <div class="st-row" data-swatches>${SWATCHES.map((c) => `<button class="st-sw" data-color="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}</div>
          <button class="nw-btn" data-act="addtext">添加文字</button>
        </div>
        <div class="st-pane" data-pane="bg">
          <div class="st-lab">纸张与氛围</div>
          <div class="st-grid">${BGS.map((b) => `<button class="st-tile" data-bg="${b.id}"><canvas width="64" height="80"></canvas>${b.name}</button>`).join('')}</div>
        </div>
        <div class="st-pane" data-pane="frame">
          <div class="st-lab">边框</div>
          <div class="st-row">${[['none', '无边框'], ['polaroid', '拍立得'], ['film', '胶片']].map(([f, n]) => `<button class="st-chip" data-frame="${f}">${n}</button>`).join('')}</div>
          <div class="st-lab">拍立得题字</div>
          <input class="st-input" data-in="caption" maxlength="28" placeholder="写在相纸下方，越抽象越好">
        </div>
        <div class="st-actions">
          <button class="nw-btn mochi" data-act="random">随机合影</button>
          <button class="nw-btn ghost" data-act="clear">清空</button>
          <button class="nw-btn" data-act="export">导出 PNG</button>
          <button class="nw-btn ghost" data-act="wall">设为壁纸</button>
        </div>
      </aside>
      <section class="st-stage">
        <canvas class="st-card"></canvas>
        <div class="st-count"></div>
        <div class="st-insp"></div>
      </section>`;

    const $ = (s) => root.querySelector(s);
    const $$ = (s) => Array.from(root.querySelectorAll(s));
    const stage = $('.st-stage'), cv = $('.st-card'), ctx = cv.getContext('2d'), insp = $('.st-insp'), countEl = $('.st-count');
    const captionIn = $('[data-in="caption"]'), newTextIn = $('[data-in="newtext"]');
    captionIn.value = doc.caption || '';

    // background thumbs
    $$('[data-bg] canvas').forEach((c, i) => {
      const t = c.getContext('2d'); t.drawImage(bgCanvas(BGS[i].id, 0.25), 0, 0, 64, 80);
    });

    /* ---------- persistence ---------- */
    let saveT = 0;
    function save() {
      doc.lastFont = textOpts.font; doc.lastColor = textOpts.color;
      NW.store.set('studio.doc', JSON.parse(JSON.stringify(doc, (key, v) => (key[0] === '_' ? undefined : v))));
    }
    function changed() { dirty = true; clearTimeout(saveT); timers.delete(saveT); saveT = later(save, 400); syncUI(); }

    function frogCount() { return doc.objs.filter((o) => o.t === 'frog').length; }
    function syncUI() {
      $$('[data-bg]').forEach((b) => b.classList.toggle('on', b.dataset.bg === doc.bg));
      $$('[data-frame]').forEach((b) => b.classList.toggle('on', b.dataset.frame === doc.frame));
      $$('[data-fonts] [data-font]').forEach((b) => b.classList.toggle('on', b.dataset.font === textOpts.font));
      $$('[data-swatches] [data-color]').forEach((b) => b.classList.toggle('on', b.dataset.color === textOpts.color));
      const n = frogCount(); countEl.textContent = n ? '在场奶家人 ' + n + ' 位' : '';
    }

    /* ---------- objects ---------- */
    function add(o, silent) {
      o.r = o.r || 0; doc.objs.push(o); o._wob = performance.now();
      if (!silent) { select(o); NW.sfx.play(o.t === 'frog' ? 'boing' : 'pop'); }
      if (frogCount() >= 10) NW.award('studio.crowd', '一张图里放10只奶蛙', '十只得意脸挤一张相纸，齁齁齁，笑死');
      changed(); return o;
    }
    function spawnPos() { const j = (doc.objs.length % 6) - 2.5; return { x: W / 2 + j * 34, y: H * 0.52 + j * 14 }; }
    function select(o) { sel = o; buildInsp(); dirty = true; }
    /** 狂笑 feedback: shake the sprite on canvas; floating 齁齁齁 via NW.laugh when core provides it. */
    function laugh(o) {
      o._laugh = performance.now(); dirty = true;
      if (typeof NW.laugh === 'function') {
        const r = cv.getBoundingClientRect();
        NW.laugh({ x: r.left + o.x / W * r.width, y: r.top + (o.y - o.s * 0.3) / H * r.height });
        NW.sfx.play('laugh');
      } else NW.sfx.play('squish');
    }
    function remove(o) {
      const i = doc.objs.indexOf(o); if (i < 0) return;
      doc.objs.splice(i, 1); NW.sfx.play('whoosh');
      const r = cv.getBoundingClientRect();
      NW.fx.burst(r.left + o.x / W * r.width, r.top + o.y / H * r.height, { count: 8, shape: 'dot', colors: ['#f8ce46', '#efe0c2'] });
      if (sel === o) select(null); changed();
    }
    function front(o) { const i = doc.objs.indexOf(o); if (i >= 0) { doc.objs.splice(i, 1); doc.objs.push(o); o._wob = performance.now(); NW.sfx.play('tap'); changed(); } }
    function dup(o) {
      const c = JSON.parse(JSON.stringify(o, (key, v) => (key[0] === '_' ? undefined : v)));
      c.x = Math.min(W - 40, o.x + 40); c.y = Math.min(H - 40, o.y + 30); add(c);
    }
    function turn(o, d) {
      o.a = (((o.a || 0) + d) % 360 + 360) % 360; o._wob = performance.now(); NW.sfx.tone(520 + o.a, 0.06, 'sine', 0.08);
      updDial(); changed();
    }

    /* ---------- inspector ---------- */
    function buildInsp() {
      insp.classList.toggle('on', !!sel);
      if (!sel) { insp.innerHTML = ''; return; }
      let h = '';
      if (sel.t === 'frog') {
        h += `<button class="st-ib" data-i="ccw" title="向左转">◀</button><div class="st-dial" title="拖动转身"><div class="st-needle"></div></div><span class="st-deg"></span><button class="st-ib" data-i="cw" title="向右转">▶</button>`;
      } else {
        if (sel.t === 'text' || sel.kind === 'bubble') h += `<input class="st-input" data-i="text" maxlength="24" value="">`;
        if (sel.t === 'text') h += Object.keys(FONTS).map((f) => `<button class="st-ib f-${f}" data-i="font" data-v="${f}" style="font-family:${f === 'sans' ? 'var(--sans)' : 'var(--serif)'};${f === 'hand' ? 'font-style:italic;' : ''}${sel.font === f ? 'background:var(--ink);color:#fff8e6' : ''}">${FONT_NAMES[f]}</button>`).join('');
        if (sel.kind !== 'bubble') h += `<div class="st-row">${SWATCHES.slice(0, 6).map((c) => `<button class="st-sw${(sel.color || DECO_DEF[sel.kind]) === c ? ' on' : ''}" data-i="color" data-v="${c}" style="background:${c}"></button>`).join('')}</div>`;
      }
      h += `<button class="st-ib" data-i="front" title="置顶">置顶</button><button class="st-ib" data-i="dup" title="复制">复制</button><button class="st-ib del" data-i="del" title="删除">删除</button>`;
      insp.innerHTML = h;
      const ti = insp.querySelector('[data-i="text"]');
      if (ti) { ti.value = sel.text || ''; ti.addEventListener('input', () => { if (sel) { sel.text = ti.value; changed(); } }); }
      const dial = insp.querySelector('.st-dial');
      if (dial) bindDial(dial);
      updDial();
    }
    function updDial() {
      if (!sel || sel.t !== 'frog') return;
      const n = insp.querySelector('.st-needle'), d = insp.querySelector('.st-deg');
      if (n) n.style.transform = 'rotate(' + sel.a + 'deg)';
      if (d) d.textContent = (Math.round(sel.a * 10) / 10) + '°';
    }
    function bindDial(dial) {
      let active = false;
      const setFrom = (e) => {
        const r = dial.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        let a = Math.atan2(dx, -dy) * 180 / Math.PI; a = Math.round(((a + 360) % 360) / 22.5) * 22.5 % 360;
        if (sel && sel.t === 'frog' && a !== sel.a) { sel.a = a; sel._wob = performance.now(); NW.sfx.tone(520 + a, 0.05, 'sine', 0.06); updDial(); changed(); }
      };
      dial.addEventListener('pointerdown', (e) => { active = true; dial.setPointerCapture(e.pointerId); setFrom(e); e.preventDefault(); });
      dial.addEventListener('pointermove', (e) => { if (active) setFrom(e); });
      const end = () => { active = false; };
      dial.addEventListener('pointerup', end); dial.addEventListener('pointercancel', end);
    }
    insp.addEventListener('click', (e) => {
      const b = e.target.closest('[data-i]'); if (!b || !sel) return;
      const i = b.dataset.i;
      if (i === 'ccw') turn(sel, -22.5);
      else if (i === 'cw') turn(sel, 22.5);
      else if (i === 'front') front(sel);
      else if (i === 'dup') dup(sel);
      else if (i === 'del') remove(sel);
      else if (i === 'font') { sel.font = b.dataset.v; textOpts.font = b.dataset.v; sel._wob = performance.now(); buildInsp(); changed(); }
      else if (i === 'color') { sel.color = b.dataset.v; if (sel.t === 'text') textOpts.color = b.dataset.v; buildInsp(); changed(); }
    });

    /* ---------- rail ---------- */
    root.querySelector('.st-rail').addEventListener('click', (e) => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.tab) {
        $$('.st-tab').forEach((b) => b.classList.toggle('on', b === t));
        $$('.st-pane').forEach((p) => p.classList.toggle('on', p.dataset.pane === t.dataset.tab));
        NW.sfx.play('tap'); return;
      }
      if (t.dataset.frog != null) { const p = spawnPos(); add({ t: 'frog', x: p.x, y: p.y, s: 340, a: +t.dataset.frog, r: 0 }); return; }
      if (t.dataset.deco) {
        const kd = t.dataset.deco, p = spawnPos();
        add(kd === 'bubble' ? { t: 'deco', kind: 'bubble', x: p.x + 120, y: p.y - 240, s: 34, text: '齁齁齁', r: -0.04 }
          : { t: 'deco', kind: kd, x: p.x + 160, y: p.y - 260, s: kd === 'sparkle' ? 70 : 80, color: DECO_DEF[kd], r: (Math.random() - 0.5) * 0.5 });
        return;
      }
      if (t.dataset.font) { textOpts.font = t.dataset.font; if (sel && sel.t === 'text') { sel.font = t.dataset.font; buildInsp(); } changed(); NW.sfx.play('tap'); return; }
      if (t.dataset.color) { textOpts.color = t.dataset.color; if (sel && sel.t === 'text') { sel.color = t.dataset.color; buildInsp(); } changed(); NW.sfx.play('tap'); return; }
      if (t.dataset.bg) { doc.bg = t.dataset.bg; NW.sfx.play('whoosh'); changed(); return; }
      if (t.dataset.frame) { doc.frame = t.dataset.frame; NW.sfx.play('tap'); changed(); return; }
      const act = t.dataset.act;
      if (act === 'addtext') {
        const txt = newTextIn.value.trim() || '奶蛙宇宙';
        add({ t: 'text', x: W / 2, y: doc.frame === 'polaroid' ? 150 : 140, s: 68, text: txt, font: textOpts.font, color: textOpts.color, r: 0 });
      } else if (act === 'random') randomLayout();
      else if (act === 'clear') { if (!doc.objs.length) return; doc.objs = []; select(null); NW.sfx.play('whoosh'); changed(); }
      else if (act === 'export') exportPNG();
      else if (act === 'wall') setWallpaper();
    });
    captionIn.addEventListener('input', () => { doc.caption = captionIn.value; changed(); });

    /* ---------- random family portrait ---------- */
    function randomLayout() {
      const R = Math.random;
      const pick = (a) => a[Math.floor(R() * a.length)];
      doc.bg = pick(BGS).id; doc.frame = pick(['polaroid', 'polaroid', 'film', 'none']);
      doc.caption = pick(['奶家人 · 全家福', '奶蛙立牌漂流中', defCaption, '抽象合影，请勿模仿', '笑到脱力的周末']);
      captionIn.value = doc.caption;
      doc.objs = [];
      const n = 3 + Math.floor(R() * 5);
      const back = n >= 4 ? Math.floor(n / 2) : 0, frontN = n - back;
      const bottom = doc.frame === 'polaroid' ? 800 : doc.frame === 'film' ? 960 : 980;
      const left = doc.frame === 'film' ? 140 : 110, right = W - left;
      const row = (cnt, feetY, sMin, sMax) => {
        const span = right - left, step = span / cnt;
        for (let i = 0; i < cnt; i++) {
          const s = sMin + R() * (sMax - sMin) * (cnt > 3 ? 0.8 : 1) - (cnt > 3 ? 30 : 0);
          const x = left + step * (i + 0.5) + (R() - 0.5) * step * 0.25;
          const rel = (x - W / 2) / (W / 2);
          let a = rel < -0.25 ? pick([22.5, 45, 0]) : rel > 0.25 ? pick([337.5, 315, 0]) : pick([0, 0, 22.5, 337.5]);
          if (R() < 0.1) a = pick([90, 270, 180, 157.5]);
          add({ t: 'frog', x, y: feetY - s / 2, s, a, r: (R() - 0.5) * 0.12 }, true);
        }
      };
      if (back) row(back, bottom - 150 - R() * 30, 300, 360);
      row(frontN, bottom - 20 - R() * 16, back ? 250 : 330, back ? 300 : 400);
      const dark = bgById(doc.bg).dark;
      const title = pick(['奶家人到齐', '齁齁齁', '笑死，根本停不下来', '黄色抽象宇宙', '得意，但很体面', 'Hoho, Naiwa']);
      add({ t: 'text', x: W / 2, y: doc.frame === 'polaroid' ? 140 : 130, s: 62 + R() * 16, text: title, font: pick(['serif', 'hand', 'sans']), color: dark ? '#fffdf7' : pick(['#1c1a15', '#5b554a', '#9a6b3a']), r: (R() - 0.5) * 0.08 }, true);
      const sp = 2 + Math.floor(R() * 3);
      for (let i = 0; i < sp; i++) {
        const kd = pick(['sparkle', 'star', 'heart', 'sparkle']);
        add({ t: 'deco', kind: kd, x: left + R() * (right - left), y: 220 + R() * 200, s: 36 + R() * 40, color: dark ? pick(['#f8ce46', '#fffdf7']) : DECO_DEF[kd], r: (R() - 0.5) * 0.6 }, true);
      }
      if (R() < 0.5) add({ t: 'deco', kind: 'bubble', x: W / 2 + (R() - 0.5) * 200, y: 300, s: 30, text: pick(['齁齁齁', '茄子！', '笑死', '谁在拍我', '无语…']), r: -0.04 }, true);
      select(null);
      NW.sfx.play('win');
      const t0 = performance.now();
      doc.objs.forEach((o, i) => { if (o.t === 'frog') o._laugh = t0 + i * 70; });
      const r = cv.getBoundingClientRect();
      NW.fx.burst(r.left + r.width / 2, r.top + r.height * 0.6, { count: 22, shape: 'star', colors: ['#f8ce46', '#ec9e38', '#fffdf7'] });
      changed();
    }

    /* ---------- pointer interaction ---------- */
    const ptrs = new Map();
    let mode = null, st = null;
    function docPt(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
    function hit(p) {
      for (let i = doc.objs.length - 1; i >= 0; i--) {
        const o = doc.objs[i], b = boxOf(o), l = toLocal(o, p.x, p.y);
        if (Math.abs(l.x) <= b.w / 2 && Math.abs(l.y) <= b.h / 2) return o;
      }
      return null;
    }
    function hitHandle(p) {
      if (!sel) return false;
      const tol = 22 / (cv.getBoundingClientRect().width / W);
      return corners(sel, 10).some((c) => Math.hypot(c.x - p.x, c.y - p.y) < tol);
    }
    function startPinch() {
      const [a, b] = Array.from(ptrs.values());
      mode = 'pinch';
      st = { d: Math.hypot(b.x - a.x, b.y - a.y) || 1, ang: Math.atan2(b.y - a.y, b.x - a.x), s: sel.s, r: sel.r, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, ox: sel.x, oy: sel.y };
    }
    cv.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { cv.setPointerCapture(e.pointerId); } catch (_) {}
      const p = docPt(e); ptrs.set(e.pointerId, p);
      if (ptrs.size === 2 && sel) { startPinch(); return; }
      if (ptrs.size > 1) return;
      if (hitHandle(p)) {
        mode = 'xform'; st = { d: Math.hypot(p.x - sel.x, p.y - sel.y) || 1, ang: Math.atan2(p.y - sel.y, p.x - sel.x), s: sel.s, r: sel.r };
        return;
      }
      const o = hit(p);
      if (o) {
        if (o !== sel) select(o);
        if (o.t === 'frog') laugh(o); else { o._wob = performance.now(); NW.sfx.play('tap'); }
        mode = 'drag'; st = { dx: p.x - o.x, dy: p.y - o.y }; cv.classList.add('drag');
      } else { mode = null; if (sel) select(null); }
    });
    cv.addEventListener('pointermove', (e) => {
      if (!ptrs.has(e.pointerId)) return;
      const p = docPt(e); ptrs.set(e.pointerId, p);
      if (!sel || !mode) return;
      if (mode === 'drag') {
        sel.x = Math.max(-40, Math.min(W + 40, p.x - st.dx)); sel.y = Math.max(-40, Math.min(H + 40, p.y - st.dy));
      } else if (mode === 'xform') {
        const d = Math.hypot(p.x - sel.x, p.y - sel.y), ang = Math.atan2(p.y - sel.y, p.x - sel.x);
        sel.s = clampS(sel, st.s * d / st.d); sel.r = snapR(st.r + ang - st.ang);
      } else if (mode === 'pinch' && ptrs.size >= 2) {
        const [a, b] = Array.from(ptrs.values());
        const d = Math.hypot(b.x - a.x, b.y - a.y), ang = Math.atan2(b.y - a.y, b.x - a.x);
        sel.s = clampS(sel, st.s * d / st.d); sel.r = snapR(st.r + ang - st.ang);
        sel.x = st.ox + (a.x + b.x) / 2 - st.cx; sel.y = st.oy + (a.y + b.y) / 2 - st.cy;
      }
      dirty = true;
    });
    const up = (e) => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.delete(e.pointerId);
      if (ptrs.size === 1 && mode === 'pinch' && sel) {
        const p = Array.from(ptrs.values())[0]; mode = 'drag'; st = { dx: p.x - sel.x, dy: p.y - sel.y }; return;
      }
      if (ptrs.size === 0) { if (mode) changed(); mode = null; cv.classList.remove('drag'); }
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', (e) => {
      if (!sel) return; e.preventDefault();
      sel.s = clampS(sel, sel.s * Math.exp(-e.deltaY * 0.0015)); dirty = true; clearTimeout(saveT); timers.delete(saveT); saveT = later(save, 400);
    }, { passive: false });
    function clampS(o, s) { const lim = o.t === 'frog' ? [60, 1100] : o.t === 'text' ? [16, 220] : o.kind === 'bubble' ? [14, 110] : [16, 400]; return Math.max(lim[0], Math.min(lim[1], s)); }
    function snapR(r) { const q = Math.PI / 2; const n = Math.round(r / q); return Math.abs(r - n * q) < 0.06 ? n * q : r; }

    const onKey = (e) => {
      const tg = e.target; if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.isContentEditable)) return;
      if (!sel || !root.isConnected) return;
      const step = e.shiftKey ? 20 : 5;
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); remove(sel); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); sel.x -= step; changed(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); sel.x += step; changed(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel.y -= step; changed(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); sel.y += step; changed(); }
      else if ((e.key === 'q' || e.key === 'Q' || e.key === ',') && sel.t === 'frog') turn(sel, -22.5);
      else if ((e.key === 'e' || e.key === 'E' || e.key === '.') && sel.t === 'frog') turn(sel, 22.5);
      else if (e.key === '+' || e.key === '=') { sel.s = clampS(sel, sel.s * 1.08); changed(); }
      else if (e.key === '-') { sel.s = clampS(sel, sel.s / 1.08); changed(); }
      else if (e.key === 'Escape') select(null);
    };
    window.addEventListener('keydown', onKey);
    disposers.push(() => window.removeEventListener('keydown', onKey));

    /* ---------- layout & loop ---------- */
    function layout() {
      if (dead) return;
      root.classList.toggle('narrow', el.clientWidth < 760);
      const pad = el.clientWidth < 760 ? 14 : 36;
      const aw = Math.max(80, stage.clientWidth - pad * 2), ah = Math.max(100, stage.clientHeight - pad * 2 - (el.clientWidth < 760 ? 40 : 60));
      const cw = Math.floor(Math.min(aw, ah * 0.8)), ch = Math.floor(cw * 1.25);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
      const bw = Math.round(cw * dpr), bh = Math.round(ch * dpr);
      if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; }
      k = bw / W; dirty = true;
    }
    const ro = new ResizeObserver(layout); ro.observe(el);
    disposers.push(() => ro.disconnect());

    function loop(now) {
      raf = requestAnimationFrame(loop);
      const wob = doc.objs.some((o) => o._wob || o._laugh);
      if (!dirty && !wob) return;
      dirty = false;
      render(ctx, k, doc, imgs, sel, now);
    }
    raf = requestAnimationFrame(loop);
    NW.loadImages().then((m) => { if (!dead) { imgs = m; dirty = true; } });

    /* ---------- export ---------- */
    function renderAt(w) {
      const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w * 1.25);
      render(c.getContext('2d'), w / W, doc, imgs, null, 0); return c;
    }
    function celebrate(kind, dataURL) {
      const n = NW.store.get('studio.count', 0) + 1; NW.store.set('studio.count', n);
      const day = new Date().toDateString(), daily = NW.store.get('studio.daily', { d: '', n: 0 });
      if (daily.d !== day) { daily.d = day; daily.n = 0; }
      let earned = 0;
      if (daily.n < 5) { earned = Math.min(12, 3 + frogCount()); daily.n++; NW.addCoins(earned); }
      NW.store.set('studio.daily', daily);
      const rec = NW.recordScore(ID, n);
      NW.award('studio.first', '第一张明信片', '得意脸已冲洗，奶家人人手一张');
      NW.sfx.play('win'); NW.fx.confetti();
      showPanel(`<div class="nw-kicker">${kind === 'wall' ? 'WALLPAPER SET' : 'DEVELOPED'}</div>
        <h3 class="nw-title" style="margin:6px 0 4px">${kind === 'wall' ? '挂上首页了，齁齁齁' : '冲洗完成，笑死'}</h3>
        <img src="${dataURL}" alt="">
        <div class="st-stats"><div><b>${n}</b><span>累计作品</span></div><div><b>+${earned}</b><span>奶豆</span></div><div><b>${frogCount()}</b><span>入镜奶家人</span></div></div>
        ${earned ? '' : '<p class="st-panel-p" style="margin-top:0">今日奶豆已领满。奶蛙表示：明天再来，它不急。</p>'}
        <div class="st-btns"><button class="nw-btn" data-p="close">继续折腾</button><button class="nw-btn ghost" data-p="random">再来一次</button></div>`, 'st-res');
      if (rec && rec.isNew && n > 1) NW.toast('相馆作品数新纪录：' + n + '，得意');
    }
    function exportPNG() {
      if (!imgs) { NW.toast('相纸还在准备中…'); return; }
      select(null);
      const c = renderAt(1600);
      const preview = renderAt(360).toDataURL('image/jpeg', 0.85);
      const name = 'naiwa-postcard-' + Date.now() + '.png';
      const dl = (href) => { const a = document.createElement('a'); a.href = href; a.download = name; a.style.display = 'none'; root.appendChild(a); a.click(); a.remove(); };
      try {
        c.toBlob((b) => {
          if (!b) { dl(c.toDataURL('image/png')); return; }
          const url = URL.createObjectURL(b); dl(url); setTimeout(() => URL.revokeObjectURL(url), 4000);
        }, 'image/png');
      } catch (err) { try { dl(c.toDataURL('image/png')); } catch (e2) { NW.toast('导出失败，请重试'); return; } }
      celebrate('export', preview);
    }
    function setWallpaper() {
      if (!imgs) { NW.toast('相纸还在准备中…'); return; }
      select(null);
      let url = renderAt(640).toDataURL('image/jpeg', 0.8);
      if (url.length > 300000) url = renderAt(480).toDataURL('image/jpeg', 0.75);
      if (url.length > 300000) url = renderAt(400).toDataURL('image/jpeg', 0.6);
      NW.store.set('studio.wallpaper', url);
      if (NW.emit) NW.emit('wallpaper', url);
      celebrate('wall', url);
    }

    /* ---------- overlay panels ---------- */
    let overlay = null;
    function showPanel(html, cls) {
      hidePanel();
      overlay = document.createElement('div'); overlay.className = 'nw-overlay';
      overlay.innerHTML = `<div class="nw-panel ${cls || ''}" style="text-align:center;max-width:380px">${html}</div>`;
      overlay.addEventListener('click', (e) => {
        const b = e.target.closest('[data-p]'); if (!b) return;
        NW.sfx.play('tap'); hidePanel();
        if (b.dataset.p === 'random') randomLayout();
      });
      root.appendChild(overlay);
    }
    function hidePanel() { if (overlay) { overlay.remove(); overlay = null; } }

    const made = NW.store.get('studio.count', 0);
    const nm = NW.profile && NW.profile.name;
    showPanel(`<div class="nw-kicker">POSTCARD ATELIER · No.07</div>
      <h3 class="nw-title" style="margin:8px 0 2px">奶蛙相馆</h3>
      <p class="st-panel-p">${nm ? nm + '，' : ''}奶家人专属照相馆。拖动摆位，双指或滚轮缩放，转盘让它转身；<br>戳一下奶蛙会笑到停不下来。冲洗成明信片，或挂成首页壁纸。</p>
      <div class="st-stats"><div><b>${made}</b><span>累计作品</span></div><div><b>${NW.best(ID)}</b><span>最佳纪录</span></div></div>
      <div class="st-btns"><button class="nw-btn mochi" data-p="close">开拍</button>${doc.objs.length ? '' : '<button class="nw-btn ghost" data-p="random">随机全家福</button>'}</div>`);

    syncUI();
    layout();

    return function cleanup() {
      dead = true;
      cancelAnimationFrame(raf);
      timers.forEach((t) => clearTimeout(t)); timers.clear();
      save();
      disposers.forEach((f) => f());
      ptrs.clear();
      root.remove();
    };
  }

  NW.register({
    id: ID, order: 7, name: '奶蛙相馆', en: 'Postcard Atelier',
    desc: '摆拍得意脸，冲洗抽象明信片', angle: 22.5, accent: '#ec9e38',
    mount,
  });
})();
