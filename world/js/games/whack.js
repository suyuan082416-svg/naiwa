/* 戳戳奶蛙 · Poke Poke — whack-a-frog on plush cushions. Canvas board, DOM HUD. */
(function () {
  'use strict';

  var ID = 'whack';
  var ROUND = 45;

  /* ---------------- styling (injected once) ---------------- */
  var CSS = [
    '.g-whack{position:absolute;inset:0;overflow:hidden;color:#1c1a15;',
    '  background:radial-gradient(130% 100% at 50% -10%,#fdf9ef 0%,#f5efe3 40%,#ece3d1 78%,#e4d8c0 100%);',
    '  font-family:-apple-system,"PingFang SC","Microsoft YaHei","Segoe UI",sans-serif;',
    '  -webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;}',
    '.g-whack .gw-grain{position:absolute;inset:0;pointer-events:none;opacity:.55;z-index:1;',
    '  background-image:radial-gradient(rgba(60,40,10,.16) .55px,transparent .7px);background-size:4px 4px;}',
    '.g-whack canvas.gw-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;z-index:0;touch-action:none;}',

    /* hud */
    '.g-whack .gw-hud{position:absolute;left:0;right:0;top:0;z-index:2;pointer-events:none;',
    '  display:flex;align-items:flex-start;gap:14px;padding:20px 22px 0;}',
    '.g-whack .gw-stat{display:flex;flex-direction:column;gap:2px;line-height:1;}',
    '.g-whack .gw-stat.gw-r{margin-left:auto;align-items:flex-end;}',
    '.g-whack .gw-k{font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:#9a917f;}',
    '.g-whack .gw-v{font-family:"Noto Serif SC","Source Han Serif SC","Songti SC",serif;font-size:30px;',
    '  font-variant-numeric:tabular-nums;letter-spacing:.02em;transition:transform .25s cubic-bezier(.34,1.56,.64,1);',
    '  transform-origin:left center;}',
    '.g-whack .gw-stat.gw-r .gw-v{transform-origin:right center;}',
    '.g-whack .gw-v.gw-pop{transform:scale(1.16);}',
    '.g-whack .gw-combo{display:flex;flex-direction:column;align-items:center;gap:3px;margin:2px auto 0;',
    '  opacity:.35;transition:opacity .3s ease,transform .3s cubic-bezier(.34,1.56,.64,1);transform:translateY(0);}',
    '.g-whack .gw-combo[data-on="1"]{opacity:1;}',
    '.g-whack .gw-combo.gw-bump{transform:scale(1.13);}',
    '.g-whack .gw-x{font-family:"Noto Serif SC","Source Han Serif SC","Songti SC",serif;font-size:20px;',
    '  font-variant-numeric:tabular-nums;letter-spacing:.01em;}',
    '.g-whack .gw-combo[data-mult="2"] .gw-x{color:#ec9e38;}',
    '.g-whack .gw-combo[data-mult="3"] .gw-x{color:#f46d85;}',
    '.g-whack .gw-chain{font-style:normal;font-variant-numeric:tabular-nums;}',
    '.g-whack .gw-track{position:absolute;left:22px;right:22px;top:10px;height:2px;border-radius:2px;',
    '  background:rgba(28,26,21,.10);overflow:hidden;z-index:2;pointer-events:none;}',
    '.g-whack .gw-fill{height:100%;width:100%;border-radius:2px;transform-origin:left center;',
    '  background:linear-gradient(90deg,#65c47b,#f8ce46 62%,#ec9e38);transition:transform .12s linear;}',
    '.g-whack .gw-fill.gw-low{background:linear-gradient(90deg,#ec9e38,#f46d85);}',

    /* overlays */
    '.g-whack .gw-ov{position:absolute;inset:0;z-index:4;display:flex;align-items:center;justify-content:center;',
    '  padding:18px;opacity:1;transition:opacity .42s cubic-bezier(.22,1,.36,1);',
    '  background:radial-gradient(120% 90% at 50% 0%,rgba(245,239,227,.55),rgba(233,224,206,.80));',
    '  -webkit-backdrop-filter:blur(16px) saturate(115%);backdrop-filter:blur(16px) saturate(115%);}',
    '.g-whack .gw-ov.gw-gone{opacity:0;pointer-events:none;visibility:hidden;}',
    '.g-whack .gw-card{width:min(420px,100%);max-height:100%;overflow:auto;text-align:center;',
    '  padding:26px 24px 22px;border-radius:28px;border:1px solid rgba(28,26,21,.10);',
    '  background:linear-gradient(180deg,rgba(255,253,247,.96),rgba(247,240,227,.93));',
    '  box-shadow:0 30px 60px -30px rgba(60,40,10,.35),0 8px 24px -12px rgba(60,40,10,.18);',
    '  transform:translateY(10px) scale(.97);transition:transform .55s cubic-bezier(.34,1.56,.64,1);}',
    '.g-whack .gw-card.gw-in{transform:none;}',
    '.g-whack .gw-kick{font-size:10px;letter-spacing:.24em;text-transform:uppercase;color:#9a917f;margin-bottom:10px;}',
    '.g-whack .gw-title{font-family:"Noto Serif SC","Source Han Serif SC","Songti SC",serif;font-weight:600;',
    '  font-size:clamp(26px,7vw,34px);letter-spacing:.06em;margin:0 0 4px;}',
    '.g-whack .gw-en{font-size:11px;letter-spacing:.3em;text-transform:uppercase;color:#9a917f;margin-bottom:16px;}',
    '.g-whack .gw-rule{display:flex;gap:9px;text-align:left;font-size:13px;line-height:1.6;color:#5b554a;',
    '  padding:7px 0;border-top:1px dashed rgba(28,26,21,.10);}',
    '.g-whack .gw-rule:first-of-type{border-top:0;}',
    '.g-whack .gw-rule b{flex:0 0 auto;font-weight:600;color:#1c1a15;font-variant-numeric:tabular-nums;}',
    '.g-whack .gw-rules{margin:4px 0 16px;}',
    '.g-whack .gw-meta{display:flex;justify-content:center;gap:22px;margin:0 0 18px;font-size:12px;color:#9a917f;}',
    '.g-whack .gw-meta b{display:block;font-family:"Noto Serif SC","Source Han Serif SC","Songti SC",serif;',
    '  font-size:22px;color:#1c1a15;font-variant-numeric:tabular-nums;margin-top:3px;}',
    '.g-whack .gw-big{font-family:"Noto Serif SC","Source Han Serif SC","Songti SC",serif;font-size:clamp(46px,14vw,64px);',
    '  line-height:1;font-variant-numeric:tabular-nums;letter-spacing:.02em;margin:2px 0 14px;}',
    '.g-whack .gw-new{display:inline-block;font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:#8a5b12;',
    '  background:rgba(248,206,70,.35);border-radius:99px;padding:4px 10px;margin-bottom:12px;}',
    '.g-whack .gw-btns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;}',
    '.g-whack .gw-btn{appearance:none;border:0;cursor:pointer;font:inherit;font-size:14px;letter-spacing:.08em;',
    '  padding:13px 30px;border-radius:99px;color:#f7f1e3;background:#1c1a15;',
    '  transition:transform .3s cubic-bezier(.34,1.56,.64,1),box-shadow .3s ease,background .2s ease;',
    '  box-shadow:0 12px 24px -14px rgba(28,26,21,.8);}',
    '.g-whack .gw-btn:hover{transform:translateY(-2px);}',
    '.g-whack .gw-btn:active{transform:scale(.96);}',
    '.g-whack .gw-btn.gw-mochi{background:linear-gradient(180deg,#f9d766,#f0bf3a);color:#3a2c07;',
    '  box-shadow:0 14px 26px -14px rgba(200,150,20,.9);}',
    '.g-whack .gw-btn.gw-ghost{background:transparent;color:#1c1a15;border:1px solid rgba(28,26,21,.22);box-shadow:none;}',
    '@media (max-width:420px){',
    '  .g-whack .gw-hud{padding:16px 16px 0;} .g-whack .gw-v{font-size:25px;}',
    '  .g-whack .gw-track{left:16px;right:16px;} .g-whack .gw-card{padding:22px 18px 18px;border-radius:24px;}',
    '}',
  ].join('\n');

  function ensureStyle() {
    if (document.getElementById('style-' + ID)) return;
    var s = document.createElement('style');
    s.id = 'style-' + ID;
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ---------------- tiny helpers ---------------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function easeOutBack(t) { var c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function norm(a) { var x = ((a % 360) + 360) % 360; return x > 180 ? x - 360 : x; }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }



  NW.register({
    id: ID,
    order: 2,
    name: '戳戳奶蛙',
    en: 'Poke Poke',
    desc: '奶蛙一点就狂笑，转正了再戳',
    angle: 22.5,
    accent: '#f8ce46',
    mount: mount,
  });

  /* ================================================================ */
  function mount(root) {
    ensureStyle();

    var wrap = el('div', 'g-whack');
    var canvas = el('canvas', 'gw-canvas');
    var grain = el('div', 'gw-grain');
    wrap.appendChild(canvas);
    wrap.appendChild(grain);

    /* ---- hud ---- */
    var hud = el('div', 'gw-hud');
    var stScore = el('div', 'gw-stat');
    stScore.appendChild(el('span', 'gw-k', '得分'));
    var vScore = el('b', 'gw-v', '0');
    stScore.appendChild(vScore);

    var comboEl = el('div', 'gw-combo');
    comboEl.setAttribute('data-on', '0');
    comboEl.setAttribute('data-mult', '1');
    var vX = el('b', 'gw-x', '×1');
    var vChain = el('span', 'gw-k', '连击 ');
    var vChainN = el('i', 'gw-chain', '0');
    vChain.appendChild(vChainN);
    comboEl.appendChild(vX);
    comboEl.appendChild(vChain);

    var stTime = el('div', 'gw-stat gw-r');
    stTime.appendChild(el('span', 'gw-k', '剩余'));
    var vTime = el('b', 'gw-v', '45');
    stTime.appendChild(vTime);

    hud.appendChild(stScore);
    hud.appendChild(comboEl);
    hud.appendChild(stTime);
    wrap.appendChild(hud);

    var track = el('div', 'gw-track');
    var fill = el('div', 'gw-fill');
    track.appendChild(fill);
    wrap.appendChild(track);

    /* ---- intro overlay ---- */
    var ovIntro = el('div', 'gw-ov');
    var cardIntro = el('div', 'gw-card');
    cardIntro.appendChild(el('div', 'gw-kick', '玩法 02 · 反应 · 奶家人专场'));
    var hTitle = el('h2', 'gw-title', '戳戳奶蛙');
    cardIntro.appendChild(hTitle);
    cardIntro.appendChild(el('div', 'gw-en', 'Poke Poke'));
    var rules = el('div', 'gw-rules');
    [
      ['+1', '正脸对着你的，戳一下就齁齁齁狂笑。'],
      ['转身', '侧身那只要转一会儿才得意回来，别急。'],
      ['-2', '背对你的在耍酷，戳了掉分、连击清零。'],
      ['+5', '金色光圈是抽象高光时刻，戳中翻倍。'],
    ].forEach(function (r) {
      var row = el('div', 'gw-rule');
      row.appendChild(el('b', null, r[0]));
      row.appendChild(el('span', null, r[1]));
      rules.appendChild(row);
    });
    cardIntro.appendChild(rules);

    var metaIntro = el('div', 'gw-meta');
    var mBest = el('div', null, '最佳');
    var mBestV = el('b', null, '0');
    mBest.appendChild(mBestV);
    var mRound = el('div', null, '时长');
    var mRoundV = el('b', null, '45″');
    mRound.appendChild(mRoundV);
    metaIntro.appendChild(mBest);
    metaIntro.appendChild(mRound);
    cardIntro.appendChild(metaIntro);

    var btnsIntro = el('div', 'gw-btns');
    var btnStart = el('button', 'gw-btn gw-mochi', '开始');
    btnStart.type = 'button';
    btnsIntro.appendChild(btnStart);
    cardIntro.appendChild(btnsIntro);
    ovIntro.appendChild(cardIntro);
    wrap.appendChild(ovIntro);

    /* ---- result overlay ---- */
    var ovEnd = el('div', 'gw-ov gw-gone');
    var cardEnd = el('div', 'gw-card');
    cardEnd.appendChild(el('div', 'gw-kick', '奶蛙笑完了'));
    var eTitle = el('h2', 'gw-title', '戳完啦');
    cardEnd.appendChild(eTitle);
    var eNew = el('div', 'gw-new', '新纪录');
    eNew.style.display = 'none';
    cardEnd.appendChild(eNew);
    var eBig = el('div', 'gw-big', '0');
    cardEnd.appendChild(eBig);

    var metaEnd = el('div', 'gw-meta');
    var eBest = el('div', null, '最佳');
    var eBestV = el('b', null, '0');
    eBest.appendChild(eBestV);
    var eCombo = el('div', null, '最高连击');
    var eComboV = el('b', null, '0');
    eCombo.appendChild(eComboV);
    var eCoin = el('div', null, '奶豆');
    var eCoinV = el('b', null, '0');
    eCoin.appendChild(eCoinV);
    metaEnd.appendChild(eBest);
    metaEnd.appendChild(eCombo);
    metaEnd.appendChild(eCoin);
    cardEnd.appendChild(metaEnd);

    var btnsEnd = el('div', 'gw-btns');
    var btnAgain = el('button', 'gw-btn gw-mochi', '再戳一局');
    btnAgain.type = 'button';
    btnsEnd.appendChild(btnAgain);
    cardEnd.appendChild(btnsEnd);
    ovEnd.appendChild(cardEnd);
    wrap.appendChild(ovEnd);

    root.appendChild(wrap);

    /* ---- canvas & layout ---- */
    var ctx = canvas.getContext('2d');
    var W = 1, H = 1, DPR = 1, tableCv = null;
    var cells = [];
    var geo = { cw: 80, ch: 80, rx: 36, ry: 18, fh: 90, x0: 0, y0: 0 };
    var imgs = null;
    NW.loadImages().then(function (m) { imgs = m; });

    function resize() {
      var r = root.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width));
      H = Math.max(1, Math.round(r.height));
      DPR = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      layout();
      buildTable();
    }

    function layout() {
      var padX = W < 520 ? 14 : 34;
      var topPad = W < 420 ? 70 : 80;
      var botPad = W < 520 ? 14 : 28;
      var availW = Math.max(120, W - padX * 2);
      var availH = Math.max(160, H - topPad - botPad);
      var cw = Math.min(availW / 3, 300);
      var ch = Math.min(availH / 3, cw * 1.06);
      if (ch * 3 > availH) ch = availH / 3;
      geo.cw = cw; geo.ch = ch;
      geo.rx = Math.min(cw * 0.45, 122);
      geo.ry = geo.rx * 0.5;
      geo.fh = Math.min(ch * 1.02, geo.rx * 2.0);
      geo.x0 = (W - cw * 3) / 2;
      geo.y0 = topPad + Math.max(0, (availH - ch * 3) / 2);
      var list = [];
      for (var i = 0; i < 9; i++) {
        var prev = cells[i];
        list.push({
          i: i,
          cx: geo.x0 + cw * ((i % 3) + 0.5),
          cy: geo.y0 + ch * (Math.floor(i / 3) + 0.56),
          rx: geo.rx, ry: geo.ry, fh: geo.fh,
          frog: prev ? prev.frog : null,
          glow: prev ? prev.glow : 0,
        });
      }
      cells = list;
    }

    function drawTable(g) {
      var bg = g.createRadialGradient(W * 0.5, H * -0.08, 0, W * 0.5, H * -0.08, Math.max(W, H) * 1.15);
      bg.addColorStop(0, '#fdf9ef');
      bg.addColorStop(0.42, '#f5efe3');
      bg.addColorStop(0.78, '#ece3d1');
      bg.addColorStop(1, '#e2d6bd');
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);

      var vg = g.createRadialGradient(W * 0.5, H * 0.52, Math.min(W, H) * 0.30, W * 0.5, H * 0.52, Math.max(W, H) * 0.82);
      vg.addColorStop(0, 'rgba(120,95,55,0)');
      vg.addColorStop(1, 'rgba(120,95,55,.16)');
      g.fillStyle = vg;
      g.fillRect(0, 0, W, H);

      var rnd = NW.rng(7);
      var dots = Math.min(2600, Math.round((W * H) / 900));
      for (var i = 0; i < dots; i++) {
        g.globalAlpha = 0.05 + rnd() * 0.10;
        g.fillStyle = rnd() > 0.5 ? '#8a6f42' : '#fffdf7';
        g.fillRect(rnd() * W, rnd() * H, 1, 1);
      }
      g.globalAlpha = 1;
    }

    function drawCushion(g, c) {
      var rx = c.rx, ry = c.ry, cx = c.cx, cy = c.cy;
      g.beginPath();
      g.ellipse(cx, cy + ry * 0.46, rx * 0.94, ry * 0.74, 0, 0, 6.2832);
      g.fillStyle = 'rgba(107,86,54,.15)';
      g.fill();

      var body = g.createLinearGradient(cx, cy - ry, cx, cy + ry);
      body.addColorStop(0, '#fdf9ef');
      body.addColorStop(0.52, '#f2e9d6');
      body.addColorStop(1, '#e0d2b4');
      g.beginPath();
      g.ellipse(cx, cy, rx, ry, 0, 0, 6.2832);
      g.fillStyle = body;
      g.fill();

      g.beginPath();
      g.ellipse(cx, cy - ry * 0.08, rx * 0.96, ry * 0.88, 0, Math.PI * 1.06, Math.PI * 1.94);
      g.strokeStyle = 'rgba(255,255,255,.8)';
      g.lineWidth = Math.max(1.4, rx * 0.032);
      g.stroke();

      var hx = rx * 0.62, hy = ry * 0.52;
      var hole = g.createLinearGradient(cx, cy - hy, cx, cy + hy);
      hole.addColorStop(0, 'rgba(120,99,66,.44)');
      hole.addColorStop(0.5, 'rgba(146,125,92,.20)');
      hole.addColorStop(1, 'rgba(196,178,146,.05)');
      g.beginPath();
      g.ellipse(cx, cy, hx, hy, 0, 0, 6.2832);
      g.fillStyle = hole;
      g.fill();

      g.save();
      g.beginPath();
      g.ellipse(cx, cy, hx, hy, 0, 0, 6.2832);
      g.setLineDash([Math.max(3, rx * 0.08), Math.max(3, rx * 0.06)]);
      g.lineWidth = Math.max(1, rx * 0.019);
      g.strokeStyle = 'rgba(150,124,84,.40)';
      g.stroke();
      g.restore();
    }

    function buildTable() {
      tableCv = document.createElement('canvas');
      tableCv.width = canvas.width;
      tableCv.height = canvas.height;
      var t = tableCv.getContext('2d');
      t.setTransform(DPR, 0, 0, DPR, 0, 0);
      drawTable(t);
      for (var i = 0; i < cells.length; i++) drawCushion(t, cells[i]);
    }

    /* ---- game state ---- */
    var alive = true;
    var raf = 0, lastT = 0, timeouts = [];
    var state = 'intro';
    var score = 0, combo = 0, bestCombo = 0, golds = 0;
    var elapsed = 0, spawnTimer = 0.35;
    var pops = [], ripples = [];

    function later(fn, ms) { var t = setTimeout(function () { if (alive) fn(); }, ms); timeouts.push(t); return t; }

    function mult() { return combo >= 10 ? 3 : combo >= 5 ? 2 : 1; }

    function progress() { return clamp(elapsed / ROUND, 0, 1); }

    function styleOf(angle) {
      var d = Math.abs(norm(angle));
      return d <= 45 ? 'front' : d >= 120 ? 'back' : 'side';
    }

    function setScore(v) {
      score = v;
      vScore.textContent = String(v);
      vScore.classList.add('gw-pop');
      later(function () { vScore.classList.remove('gw-pop'); }, 130);
    }

    function setCombo(v) {
      combo = v;
      bestCombo = Math.max(bestCombo, v);
      var m = mult();
      vChainN.textContent = String(combo);
      vX.textContent = '×' + m;
      comboEl.setAttribute('data-on', combo > 0 ? '1' : '0');
      comboEl.setAttribute('data-mult', String(m));
      comboEl.classList.add('gw-bump');
      later(function () { comboEl.classList.remove('gw-bump'); }, 150);
      if (combo >= 15) NW.award('whack.combo15', '齁声不断', '单局达成 15 连击');
    }

    function pop(x, y, txt, color, size, opt) {
      var o = opt || {};
      pops.push({
        x: x + (o.dx || 0), y: y, txt: txt, c: color || '#1c1a15', s: size || 22,
        t: 0, life: o.life || 0.85, serif: o.serif !== false, drift: o.drift || 0,
      });
      if (pops.length > 26) pops.shift();
    }

    function ripple(c) {
      ripples.push({ cx: c.cx, cy: c.cy, rx: c.rx, ry: c.ry, t: 0, life: 0.42 });
    }

    function freeCells() {
      var out = [];
      for (var i = 0; i < cells.length; i++) if (!cells[i].frog) out.push(cells[i]);
      return out;
    }

    function pickAngle(kind) {
      if (kind === 'back') return (Math.random() < 0.5 ? 180 : -180) + (Math.random() * 36 - 18);
      if (kind === 'turner') return (Math.random() < 0.5 ? 1 : -1) * (72 + Math.random() * 46);
      return Math.random() * 44 - 22;
    }

    function spawn() {
      var free = freeCells();
      if (!free.length) return;
      var c = free[(Math.random() * free.length) | 0];
      if (c.glow > 0) return;
      var p = progress();
      var r = Math.random();
      var kind = r < 0.50 - p * 0.12 ? 'front' : r < 0.74 ? 'turner' : 'back';
      var golden = false;
      if (kind !== 'back' && Math.random() < 0.10 && !cells.some(function (k) { return k.glow > 0; })) golden = true;
      var life = (kind === 'back' ? 1.15 : 1.72) - p * (kind === 'back' ? 0.45 : 0.82);
      if (kind === 'turner') life += 0.55;
      life = Math.max(0.55, life);
      var angle = pickAngle(kind);
      // turners sweep to face the viewer within ~60% of their visible life
      var turn = kind === 'turner' ? Math.abs(norm(angle)) / (life * 0.60) : 0;
      c.frog = {
        phase: 'rise', t: 0, life: life,
        angle: angle, kind: kind, golden: golden,
        rise: 0, squash: 0.74, sqV: 0,
        turn: turn,
        wob: Math.random() * 6.28, hit: 0, laugh: 0,
      };
      if (golden) c.glow = 1;
      NW.sfx.play('pop');
    }

    function stepFrog(f, dt) {
      f.t += dt;
      f.wob += dt * 3.1;
      if (f.phase === 'rise') {
        var p = clamp(f.t / 0.26, 0, 1);
        f.rise = clamp(easeOutBack(p), 0, 1.14);
        if (p >= 1) { f.phase = 'up'; f.t = 0; f.rise = 1; }
      } else if (f.phase === 'up') {
        f.rise = 1;
        if (f.turn > 0) {
          var d = norm(f.angle);
          if (Math.abs(d) > 14) {
            var stepAmt = Math.min(Math.abs(d) - 14, f.turn * dt);
            f.angle = d - Math.sign(d) * stepAmt;
          }
        }
        if (f.t > f.life) { f.phase = 'leave'; f.t = 0; }
      } else if (f.phase === 'hit') {
        f.rise = 1;
        if (f.t > 0.62) { f.phase = 'leave'; f.t = 0; }
      } else if (f.phase === 'leave') {
        var q = clamp(f.t / 0.20, 0, 1);
        f.rise = 1 - easeOutCubic(q);
        if (q >= 1) return false;
      }
      if (f.hit > 0) f.hit -= dt;
      if (f.laugh > 0) {
        f.laugh -= dt;
        // laugh tremor drives its own squash so the jelly spring stays calm
        f.squash = shakeOf(f).squash;
        f.sqV = 0;
      } else {
        var acc = (1 - f.squash) * 300 - f.sqV * 9;
        f.sqV += acc * dt;
        f.squash += f.sqV * dt;
        if (f.squash < 0.45) { f.squash = 0.45; f.sqV = 0; }
        if (f.squash > 1.28) { f.squash = 1.28; f.sqV = 0; }
      }
      return true;
    }

    function step(dt) {
      elapsed += dt;
      var p = progress();
      for (var i = 0; i < cells.length; i++) {
        var c = cells[i];
        if (c.glow > 0 && !c.frog) c.glow = Math.max(0, c.glow - dt * 2.2);
        if (c.frog && !stepFrog(c.frog, dt)) c.frog = null;
      }
      spawnTimer -= dt;
      if (spawnTimer <= 0 && elapsed < ROUND - 0.6) {
        spawn();
        var gap = (0.86 - p * 0.50) * (0.72 + Math.random() * 0.62);
        spawnTimer = Math.max(0.20, gap);
      }
      for (var j = pops.length - 1; j >= 0; j--) {
        pops[j].t += dt;
        if (pops[j].t > pops[j].life) pops.splice(j, 1);
      }
      for (var k = ripples.length - 1; k >= 0; k--) {
        ripples[k].t += dt;
        if (ripples[k].t > ripples[k].life) ripples.splice(k, 1);
      }
      var left = Math.max(0, ROUND - elapsed);
      vTime.textContent = String(Math.ceil(left));
      var k2 = clamp(left / ROUND, 0, 1);
      fill.style.transform = 'scaleX(' + k2.toFixed(4) + ')';
      fill.classList.toggle('gw-low', left <= 10);
      if (elapsed >= ROUND) endRound();
    }

    /* ---- drawing ---- */
    function drawGlowRing(g, c, k) {
      var pulse = 0.72 + Math.sin(elapsed * 5.2 + c.i) * 0.28;
      var a = k * pulse;
      if (a <= 0.01) return;
      g.save();
      g.globalCompositeOperation = 'lighter';
      var rg = g.createRadialGradient(c.cx, c.cy, c.rx * 0.55, c.cx, c.cy, c.rx * 1.32);
      rg.addColorStop(0, 'rgba(249,205,80,0)');
      rg.addColorStop(0.72, 'rgba(249,201,72,' + (0.30 * a).toFixed(3) + ')');
      rg.addColorStop(1, 'rgba(236,158,56,0)');
      g.fillStyle = rg;
      g.beginPath();
      g.ellipse(c.cx, c.cy, c.rx * 1.32, c.ry * 1.85, 0, 0, 6.2832);
      g.fill();
      g.restore();
      g.save();
      g.beginPath();
      g.ellipse(c.cx, c.cy, c.rx * 1.03, c.ry * 1.14, 0, 0, 6.2832);
      g.setLineDash([c.rx * 0.20, c.rx * 0.13]);
      g.lineDashOffset = -elapsed * 26;
      g.strokeStyle = 'rgba(214,158,32,' + (0.80 * a).toFixed(3) + ')';
      g.lineWidth = Math.max(1.6, c.rx * 0.045);
      g.stroke();
      g.restore();
    }

    function drawFrogIn(g, c, f) {
      if (!imgs) return;
      var rise = f.rise;
      var sq = f.squash;
      var h = c.fh;
      var holeBottom = c.cy + c.ry * 0.50;
      var rk = clamp(rise, 0, 1);
      var yFeet = holeBottom + (1 - rk) * c.ry * 0.62;
      var wob = Math.sin(f.wob) * 0.016;
      g.save();
      g.beginPath();
      g.rect(c.cx - c.rx * 1.4, c.cy - c.ry * 3.4, c.rx * 2.8, holeBottom + c.ry * 3.4 - (c.cy - c.ry * 3.4));
      g.clip();
      var alpha = f.phase === 'leave' ? clamp(1 - f.t / 0.20 * 0.35, 0.6, 1) : 1;
      g.globalAlpha = alpha;
      if (f.hit > 0) {
        g.shadowColor = 'rgba(248,206,70,.85)';
        g.shadowBlur = c.fh * 0.24;
      }
      // soft contact shadow beneath the frog inside the hole
      g.save();
      g.globalAlpha = alpha * 0.22 * rk;
      g.fillStyle = 'rgba(92,74,44,1)';
      g.beginPath();
      g.ellipse(c.cx, holeBottom - c.ry * 0.06, c.rx * 0.34 / Math.sqrt(Math.max(0.5, sq)), c.ry * 0.22, 0, 0, 6.2832);
      g.fill();
      g.restore();
      g.save();
      g.translate(c.cx, yFeet);
      if (f.laugh > 0) {
        // 狂笑：整只精灵小幅颤抖（平移 + 轻微旋转，不改变颜色）
        var sh = shakeOf(f);
        g.translate(sh.dx, sh.dy);
        g.rotate(sh.rot);
      }
      if (f.phase === 'up' && f.turn === 0) g.rotate(Math.sin(f.wob * 0.7) * 0.012);
      NW.drawFrog(g, imgs, 0, 0, h, f.angle, sq * (1 + wob));
      g.restore();
      g.restore();

      // glass lip in front of the frog so it reads as tucked into the hole
      g.save();
      g.beginPath();
      g.ellipse(c.cx, c.cy, c.rx * 0.62, c.ry * 0.52, 0, 0, Math.PI);
      g.strokeStyle = 'rgba(255,255,255,.55)';
      g.lineWidth = Math.max(1.2, c.rx * 0.03);
      g.stroke();
      g.restore();
    }

    function drawPops(g) {
      for (var i = 0; i < pops.length; i++) {
        var p = pops[i];
        var k = p.t / p.life;
        var a = k < 0.16 ? k / 0.16 : 1 - Math.pow((k - 0.16) / 0.84, 1.9);
        var rise = 10 + easeOutCubic(k) * 34;
        var x = p.x + p.drift * easeOutCubic(k);
        g.save();
        g.globalAlpha = clamp(a, 0, 1);
        g.font = '600 ' + p.s + 'px ' + (p.serif
          ? '"Noto Serif SC","Source Han Serif SC","Songti SC",serif'
          : '-apple-system,"PingFang SC","Microsoft YaHei",sans-serif');
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.lineWidth = 4;
        g.strokeStyle = 'rgba(253,249,239,.92)';
        g.strokeText(p.txt, x, p.y - rise);
        g.fillStyle = p.c;
        g.fillText(p.txt, x, p.y - rise);
        g.restore();
      }
    }

    function drawRipples(g) {
      for (var i = 0; i < ripples.length; i++) {
        var r = ripples[i];
        var k = r.t / r.life;
        g.save();
        g.globalAlpha = (1 - k) * 0.42;
        g.beginPath();
        g.ellipse(r.cx, r.cy, r.rx * (0.7 + k * 0.5), r.ry * (0.7 + k * 0.5), 0, 0, 6.2832);
        g.strokeStyle = 'rgba(28,26,21,1)';
        g.lineWidth = 1.2;
        g.stroke();
        g.restore();
      }
    }

    function render() {
      ctx.clearRect(0, 0, W, H);
      if (tableCv) ctx.drawImage(tableCv, 0, 0, W, H);
      for (var i = 0; i < cells.length; i++) {
        if (cells[i].glow > 0) drawGlowRing(ctx, cells[i], cells[i].glow);
      }
      drawRipples(ctx);
      for (var j = 0; j < cells.length; j++) {
        var c = cells[j];
        if (c.frog) drawFrogIn(ctx, c, c.frog);
      }
      drawPops(ctx);
    }

    function frame(ts) {
      if (!alive) return;
      if (!lastT) lastT = ts;
      var dt = Math.min(0.05, (ts - lastT) / 1000);
      lastT = ts;
      if (state === 'play') step(dt);
      render();
      raf = requestAnimationFrame(frame);
    }

    /* ---- hits ---- */
    function holeBottomOf(c) { return c.cy + c.ry * 0.50; }
    function rectMidX(c) { var r = canvas.getBoundingClientRect(); return r.left + c.cx; }
    function rectMidY(c) { var r = canvas.getBoundingClientRect(); return r.top + holeBottomOf(c) - c.fh * 0.55; }

    function shakeOf(f) {
      var t = 1 - clamp(f.laugh / f.laughDur, 0, 1);
      if (typeof NW.laughShake === 'function') return NW.laughShake(t);
      var k = 1 - t, w = t * 46;
      return { dx: Math.sin(w) * 2.2 * k, dy: 0, rot: Math.sin(w * 0.9) * 0.035 * k, squash: 1 + Math.sin(w) * 0.05 * k };
    }

    function laughAt(c, f, dur, text) {
      f.laugh = f.laughDur = dur;
      f.sqV = 0;
      var x = rectMidX(c) + c.rx * 0.35, y = rectMidY(c) - c.fh * 0.30;
      if (typeof NW.laugh === 'function') NW.laugh({ x: x, y: y }, text ? { text: text } : undefined);
      else NW.sfx.play('squish');
    }

    function hitCell(c) {
      var f = c.frog;
      if (!f || f.phase === 'hit' || f.phase === 'leave' || f.rise < 0.55) { ripple(c); NW.sfx.play('tap'); return; }
      var kind = styleOf(f.angle);
      var px = c.cx, py = holeBottomOf(c) - c.fh * 0.62;
      if (kind === 'back') {
        f.phase = 'hit'; f.t = 0; f.hit = 0.3; f.squash = 0.55; f.sqV = 0;
        setScore(Math.max(0, score - 2));
        setCombo(0);
        pop(px, py, '-2', '#f46d85', 24);
        pop(px, py + 16, '无语', '#9a917f', 13);
        NW.sfx.play('fail');
        ripple(c);
        return;
      }
      if (kind === 'side') {
        ripple(c);
        pop(px, py, '先转过来啊', '#9a917f', 14);
        NW.sfx.play('tap');
        return;
      }
      f.phase = 'hit'; f.t = 0; f.hit = 0.34;
      setCombo(combo + 1);
      var gain = (f.golden ? 5 : 1) * mult();
      setScore(score + gain);
      laughAt(c, f, 0.62 + Math.random() * 0.26, f.golden ? '齁齁齁齁齁！' : null);
      pop(px, py, '+' + gain, f.golden ? '#c8891a' : '#2f6b3a', f.golden ? 30 : 22);
      if (f.golden) {
        golds++;
        c.glow = 0;
        NW.fx.burst(rectMidX(c), rectMidY(c), {
          count: 20, shape: 'star', speed: 6.5, size: 12,
          colors: ['#f8ce46', '#ffe9a3', '#ec9e38', '#fff6d8'],
        });
        NW.sfx.play('coin');
        NW.award('whack.gold', '抽象高光', '戳中金色光圈里的奶蛙');
      } else {
        NW.fx.burst(rectMidX(c), rectMidY(c), {
          count: 8, shape: 'heart', speed: 4.5, size: 9,
          colors: ['#f46d85', '#f8ce46', '#ffb3c4'],
        });
      }
      if (score >= 30) NW.award('whack.30', '戳蛙三十', '单局拿到 30 分');
      ripple(c);
    }

    function cellAt(x, y) {
      var best = null, bestD = 1e9, i, c, dx, dy, d;
      for (i = 0; i < cells.length; i++) {
        c = cells[i];
        dx = (x - c.cx) / (c.rx * 0.95);
        dy = (y - holeBottomOf(c)) / (c.fh * 1.0);
        d = dx * dx + dy * dy;
        if (d <= 1.2 && d < bestD) { best = c; bestD = d; }
      }
      if (best) return best;
      for (i = 0; i < cells.length; i++) {
        c = cells[i];
        dx = (x - c.cx) / c.rx;
        dy = (y - c.cy) / (c.ry * 1.7);
        d = dx * dx + dy * dy;
        if (d < 1.6 && d < bestD) { best = c; bestD = d; }
      }
      return best;
    }

    function onDown(e) {
      if (state !== 'play') return;
      e.preventDefault();
      var r = canvas.getBoundingClientRect();
      var c = cellAt(e.clientX - r.left, e.clientY - r.top);
      if (c) hitCell(c);
      else NW.sfx.play('tap');
    }

    function onMove(e) {
      if (state !== 'play') { canvas.style.cursor = 'default'; return; }
      var r = canvas.getBoundingClientRect();
      var c = cellAt(e.clientX - r.left, e.clientY - r.top);
      canvas.style.cursor = c && c.frog && styleOf(c.frog.angle) !== 'side' ? 'pointer' : 'default';
    }

    function onKey(e) {
      if (state !== 'play') return;
      var n = parseInt(e.key, 10);
      if (!(n >= 1 && n <= 9)) return;
      e.preventDefault();
      hitCell(cells[n - 1]);
    }

    /* ---- round flow ---- */
    function startRound() {
      score = 0; combo = 0; bestCombo = 0; golds = 0;
      elapsed = 0; spawnTimer = 0.26;
      pops.length = 0; ripples.length = 0;
      for (var i = 0; i < cells.length; i++) { cells[i].frog = null; cells[i].glow = 0; }
      vScore.textContent = '0';
      vChainN.textContent = '0';
      vX.textContent = '×1';
      comboEl.setAttribute('data-on', '0');
      comboEl.setAttribute('data-mult', '1');
      vTime.textContent = String(ROUND);
      fill.style.transform = 'scaleX(1)';
      fill.classList.remove('gw-low');
      state = 'play';
      lastT = 0;
      ovIntro.classList.add('gw-gone');
      cardIntro.classList.remove('gw-in');
      ovEnd.classList.add('gw-gone');
      cardEnd.classList.remove('gw-in');
      NW.sfx.unlock();
      NW.sfx.play('whoosh');
    }

    function endRound() {
      if (state !== 'play') return;
      state = 'over';
      for (var i = 0; i < cells.length; i++) { cells[i].frog = null; cells[i].glow = 0; }
      var res = NW.recordScore(ID, score);
      var coins = Math.floor(score / 2);
      if (coins > 0) NW.addCoins(coins);
      if (score >= 30) NW.award('whack.30', '戳蛙三十', '单局拿到 30 分');
      if (bestCombo >= 15) NW.award('whack.combo15', '齁声不断', '单局达成 15 连击');
      if (golds > 0) NW.award('whack.gold', '抽象高光', '戳中金色光圈里的奶蛙');

      eBig.textContent = String(score);
      eBestV.textContent = String(res.best);
      eComboV.textContent = String(bestCombo);
      eCoinV.textContent = coins > 0 ? '+' + coins : '0';
      eNew.style.display = res.isNew && score > 0 ? 'inline-block' : 'none';
      eTitle.textContent = score >= 60 ? '奶蛙笑到脱力' : score >= 30 ? '抽象发挥，很奶家人' : score > 0 ? '它还在笑，再戳一局' : '一只都没戳中，它很得意';
      mBestV.textContent = String(res.best);
      ovEnd.classList.remove('gw-gone');
      later(function () { cardEnd.classList.add('gw-in'); }, 30);
      if (res.isNew && score > 0) NW.fx.confetti();
      NW.sfx.play('win');
    }

    btnStart.addEventListener('click', startRound);
    btnAgain.addEventListener('click', startRound);
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    window.addEventListener('keydown', onKey);

    var ro = null;
    if (window.ResizeObserver) {
      ro = new ResizeObserver(function () { if (alive) resize(); });
      ro.observe(root);
    } else {
      window.addEventListener('resize', resize);
    }

    mBestV.textContent = String(NW.best(ID));
    resize();
    later(function () { cardIntro.classList.add('gw-in'); }, 40);
    raf = requestAnimationFrame(frame);

    return function cleanup() {
      alive = false;
      state = 'over';
      cancelAnimationFrame(raf);
      for (var i = 0; i < timeouts.length; i++) clearTimeout(timeouts[i]);
      timeouts.length = 0;
      if (ro) ro.disconnect();
      else window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      window.removeEventListener('keydown', onKey);
      btnStart.removeEventListener('click', startRound);
      btnAgain.removeEventListener('click', startRound);
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      tableCv = null;
      imgs = null;
      cells.length = 0;
      pops.length = 0;
      ripples.length = 0;
    };
  }
})();
