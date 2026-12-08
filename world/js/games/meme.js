/* 表情包工坊 · Meme Workshop — 九种情绪表情包工坊 + 斗图对战。只用原始奶蛙 sprite，绝不改色。 */
(function () {
  'use strict';
  var NW = window.NW;
  var ID = 'meme';
  var S = 512; // 逻辑尺寸：正方形贴纸
  var SERIF = '"Noto Serif SC","Source Han Serif SC","Songti SC","STSong",serif';
  var SANS = '-apple-system,"PingFang SC","Microsoft YaHei","Segoe UI",sans-serif';

  var CSS = [
    '.g-meme{position:absolute;inset:0;display:flex;flex-direction:column;overflow:hidden;user-select:none;',
    'background:radial-gradient(130% 100% at 20% 0%,#fbf4e6 0%,#f3e9d6 44%,#e9dfcb 100%);color:var(--ink);}',
    '.g-meme *{box-sizing:border-box;}',
    '.mm-body{flex:1;display:flex;gap:22px;padding:20px 24px;min-height:0;}',
    '.mm-stage{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;min-width:0;min-height:0;}',
    '.mm-cv{display:block;border-radius:26px;box-shadow:0 34px 60px -34px rgba(60,40,10,.5),0 6px 20px -12px rgba(60,40,10,.25);',
    'touch-action:manipulation;cursor:pointer;background:transparent;}',
    '.mm-stagefoot{display:flex;align-items:center;gap:14px;font-size:11px;letter-spacing:.14em;color:var(--ink-3);}',
    '.mm-mini{display:flex;gap:8px;}',
    '.mm-tog{height:30px;padding:0 14px;border-radius:999px;border:1px solid var(--line);font-size:11.5px;font-weight:600;',
    'letter-spacing:.08em;color:var(--ink-2);transition:all .3s var(--ease);background:rgba(255,255,255,.4);}',
    '.mm-tog.on{background:var(--ink);color:var(--paper);border-color:var(--ink);}',
    '.mm-tog:hover{border-color:var(--ink);}',
    '.mm-side{width:344px;flex:0 0 344px;overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column;gap:14px;',
    'padding:2px 6px 20px 0;scrollbar-width:thin;}',
    '.mm-sec{background:rgba(255,252,245,.62);border:1px solid rgba(255,255,255,.85);border-radius:22px;padding:16px;',
    'box-shadow:0 18px 34px -30px rgba(60,40,10,.5);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);}',
    '.mm-lab{font-size:10.5px;letter-spacing:.22em;text-transform:uppercase;color:var(--ink-3);font-weight:700;',
    'display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;}',
    '.mm-lab i{font-style:normal;font-family:var(--serif);letter-spacing:.1em;opacity:.55;}',
    '.mm-emotions{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;}',
    '.mm-em{position:relative;border-radius:14px;padding:8px 4px 7px;border:1.5px solid transparent;background:rgba(255,255,255,.5);',
    'display:flex;flex-direction:column;align-items:center;gap:4px;transition:all .3s var(--ease);}',
    '.mm-em img{width:100%;height:auto;border-radius:10px;display:block;aspect-ratio:1;object-fit:cover;}',
    '.mm-em span{font-size:11.5px;font-weight:700;letter-spacing:.06em;color:var(--ink-2);}',
    '.mm-em:hover{transform:translateY(-2px);background:#fff;}',
    '.mm-em.on{border-color:var(--ink);background:#fff;box-shadow:0 10px 20px -14px rgba(28,26,21,.7);}',
    '.mm-em.on span{color:var(--ink);}',
    '.mm-presets{display:flex;gap:6px;margin-bottom:10px;}',
    '.mm-pre{flex:1;height:34px;border-radius:11px;border:1px solid var(--line);font-size:11.5px;font-weight:700;',
    'letter-spacing:.05em;color:var(--ink-2);transition:all .28s var(--ease);background:rgba(255,255,255,.5);}',
    '.mm-pre.on{background:var(--ink);color:var(--paper);border-color:var(--ink);}',
    '.mm-field{display:flex;align-items:center;gap:9px;margin-bottom:8px;}',
    '.mm-field span{font-size:10.5px;letter-spacing:.16em;color:var(--ink-3);font-weight:700;flex:0 0 18px;}',
    '.mm-field input{flex:1;min-width:0;height:36px;border-radius:11px;border:1px solid var(--line);background:rgba(255,255,255,.72);',
    'padding:0 12px;font:inherit;font-size:13px;color:var(--ink);outline:none;transition:border-color .25s;}',
    '.mm-field input:focus{border-color:var(--ink);}',
    '.mm-pool{display:flex;flex-wrap:wrap;gap:6px;max-height:104px;overflow-y:auto;padding-right:2px;margin-top:4px;}',
    '.mm-chip{padding:5px 10px;border-radius:999px;border:1px solid var(--line);background:rgba(255,255,255,.5);',
    'font-size:11.5px;color:var(--ink-2);letter-spacing:.02em;transition:all .24s var(--ease);white-space:nowrap;}',
    '.mm-chip:hover{background:var(--mochi);border-color:var(--mochi);color:var(--ink);}',
    '.mm-actions{display:flex;flex-wrap:wrap;gap:8px;}',
    '.mm-actions .nw-btn{height:40px;padding:0 16px;font-size:13px;flex:1 1 auto;}',
    '.mm-gallery{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;}',
    '.mm-slot{position:relative;aspect-ratio:1;border-radius:12px;overflow:hidden;background:rgba(255,255,255,.45);',
    'border:1px dashed var(--line);display:grid;place-items:center;font-size:10px;letter-spacing:.14em;color:var(--ink-3);}',
    '.mm-slot img{width:100%;height:100%;object-fit:cover;display:block;cursor:pointer;transition:transform .4s var(--ease);}',
    '.mm-slot img:hover{transform:scale(1.06);}',
    '.mm-battle-btn{width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;border-radius:16px;',
    'padding:14px 18px;background:linear-gradient(120deg,#1d1f2b,#14161f);color:var(--paper);transition:transform .35s var(--spring);}',
    '.mm-battle-btn b{font-family:var(--serif);font-size:15px;letter-spacing:.04em;}',
    '.mm-battle-btn span{font-size:11px;letter-spacing:.12em;opacity:.6;font-variant-numeric:tabular-nums;}',
    '.mm-battle-btn:hover{transform:translateY(-2px);}',
    '.mm-battle{position:absolute;inset:0;display:flex;flex-direction:column;gap:10px;padding:18px 24px 20px;z-index:9;',
    'background:linear-gradient(160deg,#fbf5e9 0%,#efe4d0 55%,#e6d9c6 100%);}',
    '.mm-battle[hidden]{display:none;}',
    '.mm-bhead{display:flex;align-items:center;justify-content:space-between;gap:12px;}',
    '.mm-bhead .nw-kicker{font-size:10px;letter-spacing:.26em;}',
    '.mm-x{width:34px;height:34px;border-radius:50%;border:1px solid var(--line);font-size:11px;font-weight:700;color:var(--ink-2);}',
    '.mm-x:hover{border-color:var(--ink);color:var(--ink);}',
    '.mm-chat{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding:6px 2px;}',
    '.mm-row{display:flex;gap:9px;align-items:flex-end;animation:mmIn .45s var(--spring) both;}',
    '.mm-row.me{flex-direction:row-reverse;}',
    '.mm-avatar{width:34px;height:34px;border-radius:50%;flex:0 0 34px;background:var(--cream);overflow:hidden;',
    'border:1px solid rgba(255,255,255,.8);}',
    '.mm-avatar img{width:100%;height:100%;object-fit:cover;display:block;}',
    '.mm-bub{max-width:66%;border-radius:16px;padding:9px 13px;background:#fffdf7;border:1px solid rgba(255,255,255,.9);',
    'box-shadow:0 12px 24px -22px rgba(60,40,10,.9);font-size:13px;line-height:1.5;}',
    '.mm-row.me .mm-bub{background:#1c1a15;color:var(--paper);border-color:#1c1a15;}',
    '.mm-bub small{display:block;font-size:10px;letter-spacing:.16em;opacity:.5;margin-top:3px;}',
    '.mm-bub .mm-face{display:flex;gap:8px;align-items:center;}',
    '.mm-bub .mm-face canvas,.mm-bub .mm-face img{width:56px;height:56px;border-radius:9px;display:block;flex:0 0 56px;}',
    '.mm-bub b{font-family:var(--serif);font-size:14.5px;}',
    '.mm-timer{height:5px;border-radius:99px;background:rgba(28,26,21,.1);overflow:hidden;}',
    '.mm-timer i{display:block;height:100%;width:100%;border-radius:99px;background:var(--amber);transform-origin:left center;}',
    '.mm-timer.warn i{background:var(--rose);}',
    '.mm-pick{display:grid;grid-template-columns:repeat(9,1fr);gap:6px;}',
    '.mm-pick button{border-radius:11px;padding:5px 2px;border:1.5px solid transparent;background:rgba(255,255,255,.6);',
    'display:flex;flex-direction:column;align-items:center;gap:2px;transition:all .22s var(--ease);}',
    '.mm-pick img{width:100%;border-radius:8px;aspect-ratio:1;object-fit:cover;display:block;}',
    '.mm-pick b{font-size:10px;font-weight:700;letter-spacing:.02em;color:var(--ink-2);}',
    '.mm-pick button:hover{transform:translateY(-2px);border-color:var(--ink);}',
    '.mm-pick button:disabled{opacity:.42;pointer-events:none;}',
    '.mm-hintline{font-size:11.5px;letter-spacing:.06em;color:#a8641a;background:rgba(248,206,70,.22);border-radius:10px;',
    'padding:7px 11px;line-height:1.5;}',
    '.mm-hintline[hidden]{display:none;}',
    '.mm-result{position:absolute;inset:0;display:grid;place-items:center;padding:20px;z-index:3;background:rgba(245,239,227,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);}',
    '.mm-result[hidden]{display:none;}',
    '.mm-kv{display:flex;gap:10px;margin:14px 0 18px;}',
    '.mm-kv div{flex:1;border-radius:14px;background:rgba(255,255,255,.6);padding:9px 4px;}',
    '.mm-kv span{display:block;font-size:9.5px;letter-spacing:.14em;color:var(--ink-3);font-weight:700;}',
    '.mm-kv b{font-family:var(--serif);font-size:21px;font-variant-numeric:tabular-nums;}',
    '.mm-panelp{font-size:12.5px;line-height:1.7;color:var(--ink-2);}',
    '@keyframes mmIn{from{opacity:0;transform:translateY(10px) scale(.97);}}',
    '.mm-view{position:absolute;inset:0;z-index:10;display:grid;place-items:center;padding:20px;background:rgba(20,22,31,.28);}',
    '.mm-view[hidden]{display:none;}',
    '@media (max-width:920px){.mm-body{flex-direction:column;gap:12px;padding:12px;}',
    '.mm-side{width:auto;flex:0 0 auto;max-height:44%;}',
    '.mm-stage{flex:1 1 auto;}.mm-emotions{grid-template-columns:repeat(5,1fr);}',
    '.mm-pool{max-height:72px;}.mm-pick{grid-template-columns:repeat(5,1fr);}}',
    '@media (max-width:520px){.mm-lab{margin-bottom:9px;}.mm-actions .nw-btn{flex:1 1 47%;font-size:12px;}',
    '.mm-bub{max-width:76%;}.mm-stagefoot .mm-hint{display:none;}}',
    '@media (prefers-reduced-motion:reduce){.g-meme *{animation-duration:.01ms !important;transition-duration:.01ms !important;}}'
  ].join('');

  function injectCSS() {
    if (document.getElementById('style-' + ID)) return;
    var st = document.createElement('style');
    st.id = 'style-' + ID; st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ---------------- 九种情绪 ---------------- */
  var EMO = [
    { id: 'laugh', name: '大笑', hz: '齁齁齁', angle: 0, shake: true, bg: ['#fff7e2', '#f9d98b'], ink: '#5a3c10' },
    { id: 'speechless', name: '无语', angle: 180, flat: '#d5d2c9', bg: ['#ddd9d1', '#c2beb4'], ink: '#5d594f' },
    { id: 'angry', name: '生气', angle: 0, punch: true, bg: ['#ffeae2', '#ffb5a4'], ink: '#8c2415' },
    { id: 'shy', name: '捂脸', angle: 90, bg: ['#ffeff3', '#ffc2d3'], ink: '#9c2a4a' },
    { id: 'smug', name: '得意', angle: 0, rays: true, bg: ['#fff7e0', '#f6cc5c'], ink: '#6b4a07' },
    { id: 'happy', name: '开心', angle: 0, bounce: true, bg: ['#ecfbf1', '#b1e8c5'], ink: '#216b3c' },
    { id: 'sad', name: '委屈', angle: 0, small: true, bg: ['#eff3f8', '#c7d3e1'], ink: '#3c4c63' },
    { id: 'cute', name: '卖萌', angle: 22.5, tilt: -8, bg: ['#fff1f6', '#ffcbde'], ink: '#952b56' },
    { id: 'think', name: '思考', angle: 90, bg: ['#f4f0fd', '#d1c5ef'], ink: '#3f3380' }
  ];
  var EMAP = {};
  EMO.forEach(function (e) { EMAP[e.id] = e; });

  /* ---------------- 文案池 ---------------- */
  var POOL = ['笑死我了齁齁齁', '对不起我是奶蛙', '你再说一遍？', '已读不回，但在笑', '奶家人集合', '今天就摆烂',
    '齁齁齁齁齁', '无语凝噎', '这很难评', '我先笑为敬', '抽象，但正确', '你说的都对', '笑到抽筋', '不要再问了',
    '我在思考人生', '假装努力中', '奶蛙不理解', '可爱即正义', '已笑失能', '退！退！退！', '让我笑一会儿',
    '谁懂啊', '憋笑失败', '奶蛙说不行', '你礼貌吗', '开心得像只奶蛙', '有点想哭但还行', '我就静静看着你',
    '笑不活了', '这波稳了', '我要开始笑了', '不要碰我', '再说一遍我就笑', '给你一个眼神', '有被冒犯到',
    '笑中带泪', '奶蛙の疑惑', '淡定，龇牙', '你已经很努力了', '今天也很抽象'];

  var RULES = { angry: 'smug', sad: 'cute', speechless: 'laugh', shy: 'think', happy: 'sad' };
  var RULE_TXT = '生气→得意 · 委屈→卖萌 · 无语→大笑 · 捂脸→思考 · 开心→委屈';
  var BATTLE_LINES = {
    angry: ['你再说一遍？', '奶蛙生气了', '退！退！退！'],
    sad: ['有点想哭但还行', '你礼貌吗', '呜……真的会哭'],
    speechless: ['这很难评', '无语凝噎', '我就静静看着你'],
    shy: ['有被冒犯到', '不要碰我', '害羞到转身'],
    happy: ['开心得像只奶蛙', '这波稳了', '今天也很抽象']
  };

  var PRESETS = [
    { id: 'impact', name: '冲击' },
    { id: 'serif', name: '宋体' },
    { id: 'plaque', name: '碑刻' },
    { id: 'gold', name: '金箔' }
  ];

  /* ---------------- 通用绘制 ---------------- */
  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function star(c, x, y, r, col, alpha, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0);
    c.globalAlpha = alpha == null ? 1 : alpha;
    c.fillStyle = col; c.beginPath();
    for (var i = 0; i < 8; i++) {
      var rad = i % 2 ? r * 0.26 : r;
      var a = (i * Math.PI) / 4 - Math.PI / 2;
      c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    c.closePath(); c.fill(); c.restore();
  }
  function heart(c, x, y, r, col, alpha) {
    c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.fillStyle = col;
    c.translate(x, y); c.scale(r / 16, r / 16);
    c.beginPath(); c.moveTo(0, 5);
    c.bezierCurveTo(-9, -2, -5, -11, 0, -5);
    c.bezierCurveTo(5, -11, 9, -2, 0, 5);
    c.fill(); c.restore();
  }
  function drop(c, x, y, r, col, alpha) {
    c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.fillStyle = col;
    c.translate(x, y); c.beginPath();
    c.moveTo(0, -r * 1.7);
    c.bezierCurveTo(r, -r * 0.3, r * 0.85, r, 0, r);
    c.bezierCurveTo(-r * 0.85, r, -r, -r * 0.3, 0, -r * 1.7);
    c.fill(); c.restore();
  }
  function cloud(c, x, y, w, h, col, alpha) {
    c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.fillStyle = col;
    var r = h * 0.5;
    c.beginPath();
    c.arc(x - w * 0.28, y, r * 0.82, 0, 7);
    c.arc(x - w * 0.06, y - r * 0.46, r, 0, 7);
    c.arc(x + w * 0.2, y - r * 0.18, r * 0.86, 0, 7);
    c.arc(x + w * 0.3, y + r * 0.1, r * 0.62, 0, 7);
    c.fill();
    rr(c, x - w * 0.44, y - r * 0.1, w * 0.86, r, r * 0.6); c.fill();
    c.restore();
  }

  /* ---------------- 文案排版 ---------------- */
  function fontFor(pid, size) {
    if (pid === 'impact') return '900 ' + Math.round(size) + 'px ' + SANS;
    return '700 ' + Math.round(size) + 'px ' + SERIF;
  }
  function wrapText(c, text, maxW) {
    var lines = [], cur = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (ch === '\n') { lines.push(cur); cur = ''; continue; }
      if (cur && c.measureText(cur + ch).width > maxW) { lines.push(cur); cur = ch; }
      else cur += ch;
    }
    if (cur) lines.push(cur);
    return lines.length ? lines : [''];
  }
  function drawCaption(c, text, pid, y, anchor) {
    text = String(text || '').trim();
    if (!text) return;
    var size = pid === 'impact' ? 54 : pid === 'plaque' ? 38 : 46;
    if (text.length > 7) size *= Math.max(0.62, 7 / text.length);
    var lines = [], lh = 0;
    for (var pass = 0; pass < 4; pass++) {
      c.font = fontFor(pid, size);
      lines = wrapText(c, text, 404);
      lh = size * (pid === 'impact' ? 1.1 : 1.3);
      if (lines.length * lh < 158) break;
      size *= 0.88;
    }
    var total = lines.length * lh;
    var mid = anchor === 'top' ? y + total / 2 : y - total / 2;
    c.save();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = fontFor(pid, size);
    if (pid === 'impact') {
      c.save(); c.translate(S / 2, mid); c.rotate(-0.028);
      c.lineJoin = 'round';
      for (var i = 0; i < lines.length; i++) {
        var yy = -total / 2 + lh / 2 + i * lh;
        c.shadowColor = 'rgba(24,18,8,.3)'; c.shadowBlur = 12; c.shadowOffsetY = 5;
        c.lineWidth = size * 0.24; c.strokeStyle = '#15120d'; c.strokeText(lines[i], 0, yy);
        c.shadowBlur = 0; c.shadowOffsetY = 0;
        c.fillStyle = '#fffdf6'; c.fillText(lines[i], 0, yy);
      }
      c.restore();
    } else if (pid === 'plaque') {
      var mw = 0;
      for (var j = 0; j < lines.length; j++) mw = Math.max(mw, c.measureText(lines[j]).width);
      var bw = Math.min(452, mw + size * 1.5), bh = total + size * 0.62;
      c.shadowColor = 'rgba(60,40,10,.26)'; c.shadowBlur = 22; c.shadowOffsetY = 8;
      c.fillStyle = 'rgba(24,22,18,.88)';
      rr(c, S / 2 - bw / 2, mid - bh / 2, bw, bh, 16); c.fill();
      c.shadowBlur = 0; c.shadowOffsetY = 0;
      c.fillStyle = '#fbf3e2';
      for (var m = 0; m < lines.length; m++) c.fillText(lines[m], S / 2, mid - total / 2 + lh / 2 + m * lh);
    } else if (pid === 'gold') {
      var grd = c.createLinearGradient(0, mid - total / 2, 0, mid + total / 2);
      grd.addColorStop(0, '#fdf2c4'); grd.addColorStop(0.48, '#f0c65c');
      grd.addColorStop(0.52, '#c9902a'); grd.addColorStop(1, '#f6e3a4');
      for (var n = 0; n < lines.length; n++) {
        var gy = mid - total / 2 + lh / 2 + n * lh;
        c.shadowColor = 'rgba(60,40,10,.32)'; c.shadowBlur = 14; c.shadowOffsetY = 5;
        c.lineWidth = size * 0.11; c.lineJoin = 'round'; c.strokeStyle = '#57380c';
        c.strokeText(lines[n], S / 2, gy);
        c.shadowBlur = 0; c.shadowOffsetY = 0;
        c.fillStyle = grd; c.fillText(lines[n], S / 2, gy);
      }
    } else {
      for (var q = 0; q < lines.length; q++) {
        var ly = mid - total / 2 + lh / 2 + q * lh;
        c.shadowColor = 'rgba(255,252,242,.95)'; c.shadowBlur = 16;
        c.lineWidth = size * 0.12; c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,252,242,.95)';
        c.strokeText(lines[q], S / 2, ly);
        c.shadowBlur = 0;
        c.fillStyle = '#2b2318'; c.fillText(lines[q], S / 2, ly);
      }
    }
    c.restore();
  }

  /* ---------------- 奶蛙几何与绘制 ---------------- */
  var matteCv = null;
  function geo(em, t) {
    var sh = em.shake ? NW.laughShake(t % 1) : { dx: 0, dy: 0, rot: 0, squash: 1 };
    var sq = 1 + (sh.squash - 1) * 1.9;
    if (em.bounce) sq = 1 + Math.sin(t * Math.PI * 4) * 0.07;
    if (em.small) sq = 0.9 + Math.sin(t * Math.PI * 2) * 0.012;
    var zoom = em.punch ? 1 + Math.pow(Math.sin(t * Math.PI * 2), 2) * 0.06 : 1;
    var h = 268 * (em.small ? 0.78 : 1) * zoom;
    var feet = (em.small ? 396 : 408) + sh.dy;
    return {
      cx: S / 2 + sh.dx, feet: feet, h: h, squash: sq, angle: em.angle,
      rot: sh.rot + (em.tilt || 0) * Math.PI / 180,
      headY: feet - h * 0.76, headTop: feet - h
    };
  }
  function drawFrogT(c, imgs, g) {
    c.save();
    c.translate(g.cx, g.feet); c.rotate(g.rot); c.translate(-g.cx, -g.feet);
    NW.drawFrog(c, imgs, g.cx, g.feet, g.h, g.angle, g.squash);
    c.restore();
  }
  function matteOf(imgs, g) {
    if (!matteCv) { matteCv = document.createElement('canvas'); matteCv.width = S; matteCv.height = S; }
    var m = matteCv.getContext('2d');
    m.setTransform(1, 0, 0, 1, 0, 0);
    m.clearRect(0, 0, S, S);
    m.globalCompositeOperation = 'source-over';
    drawFrogT(m, imgs, g);
    m.globalCompositeOperation = 'source-in';
    m.fillStyle = '#fff'; m.fillRect(0, 0, S, S);
    m.globalCompositeOperation = 'source-over';
    return matteCv;
  }

  /* ---------------- 场景 ---------------- */
  function renderScene(c, o) {
    var W = o.S || S, k = W / S;
    var em = EMAP[o.emo] || EMO[0];
    var t = o.t == null ? 0.3 : o.t;
    var g = geo(em, t);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, W, W);
    if (o.opaque) { c.fillStyle = '#fffdf8'; c.fillRect(0, 0, W, W); }
    c.scale(k, k);
    c.save();
    rr(c, 0, 0, S, S, 54); c.clip();
    if (em.flat) { c.fillStyle = em.flat; c.fillRect(0, 0, S, S); }
    else {
      var grd = c.createLinearGradient(0, 0, S * 0.35, S);
      grd.addColorStop(0, em.bg[0]); grd.addColorStop(1, em.bg[1]);
      c.fillStyle = grd; c.fillRect(0, 0, S, S);
    }
    var vg = c.createRadialGradient(S * 0.32, S * 0.2, 20, S * 0.5, S * 0.55, S * 0.86);
    vg.addColorStop(0, 'rgba(255,255,255,.4)'); vg.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = vg; c.fillRect(0, 0, S, S);
    if (o.grain !== false) {
      var rnd = NW.rng('meme-grain');
      c.fillStyle = 'rgba(90,70,35,.05)';
      for (var i = 0; i < 240; i++) c.fillRect(rnd() * S, rnd() * S, 1.7, 1.7);
    }
    var pr = PROPS[em.id];
    if (pr && pr.back) pr.back(c, g, t, em);
    if (o.imgs) {
      if (o.sticker !== false) {
        var mt = matteOf(o.imgs, g);
        c.save();
        c.shadowColor = 'rgba(255,255,255,.98)'; c.shadowBlur = 22;
        c.translate(g.cx, g.feet); c.scale(1.085, 1.06); c.translate(-g.cx, -g.feet);
        c.drawImage(mt, 0, 0);
        c.restore();
        c.drawImage(mt, 0, 0);
      }
      drawFrogT(c, o.imgs, g);
    }
    if (pr && pr.front) pr.front(c, g, t, em);
    drawCaption(c, o.top, o.preset, 30, 'top');
    drawCaption(c, o.bot, o.preset, 484, 'bottom');
    c.restore();
    c.restore();
  }

  /* ---------------- 情绪道具（全部画在奶蛙周围，绝不改动 sprite） ---------------- */
  var CONFETTI = (function () {
    var r = NW.rng('meme-confetti'), out = [];
    for (var i = 0; i < 26; i++) out.push({ x: r(), y: r(), s: 5 + r() * 8, c: ['#f8ce46', '#f46d85', '#65c47b', '#ec9e38', '#fff6d8'][i % 5], r: r() * 6, v: 0.4 + r() });
    return out;
  })();
  var HEARTS = (function () {
    var r = NW.rng('meme-hearts'), out = [];
    for (var i = 0; i < 9; i++) out.push({ x: 0.18 + r() * 0.64, s: 7 + r() * 9, o: r(), sp: 0.7 + r() * 0.9, tilt: r() * 0.6 - 0.3 });
    return out;
  })();
  var PUFFS = (function () {
    var r = NW.rng('meme-puffs'), out = [];
    for (var i = 0; i < 7; i++) out.push({ x: -0.34 + r() * 0.68, s: 12 + r() * 16, o: r() });
    return out;
  })();

  var PROPS = {
    laugh: {
      front: function (c, g, t) {
        var words = ['齁齁齁', '齁齁', '笑死'];
        for (var i = 0; i < 3; i++) {
          var side = i === 1 ? -1 : 1;
          var ph = (t + i * 0.31) % 1;
          var x = g.cx + side * (g.h * 0.5 + 34) * (0.86 + Math.sin(ph * 6.28) * 0.08);
          var y = g.headY + (i - 0.9) * g.h * 0.3;
          c.save();
          c.globalAlpha = 0.42 + 0.44 * Math.abs(Math.sin(ph * 6.28 + i));
          c.translate(x, y); c.rotate(side * (0.12 + Math.sin(ph * 6.28) * 0.06));
          c.font = '700 ' + Math.round(g.h * 0.155) + 'px ' + SERIF;
          c.textAlign = 'center'; c.textBaseline = 'middle';
          c.lineWidth = 7; c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,251,238,.85)';
          c.strokeText(words[i], 0, 0);
          c.fillStyle = '#5a3c10'; c.fillText(words[i], 0, 0);
          c.restore();
        }
        c.save();
        c.strokeStyle = 'rgba(90,60,16,.5)'; c.lineCap = 'round';
        for (var k = 0; k < 6; k++) {
          var a = -2.5 + k * 0.42, len = 12 + Math.sin(t * 6.28 + k) * 7;
          var rr0 = g.h * 0.44;
          c.lineWidth = 3.4;
          c.beginPath();
          c.moveTo(g.cx + Math.cos(a) * rr0, g.headY + Math.sin(a) * rr0 * 0.85);
          c.lineTo(g.cx + Math.cos(a) * (rr0 + len), g.headY + Math.sin(a) * (rr0 + len) * 0.85);
          c.stroke();
        }
        c.restore();
      }
    },
    speechless: {
      front: function (c, g, t) {
        var x = g.cx, y = g.headTop - 26 + Math.sin(t * 6.28) * 4;
        c.save();
        c.shadowColor = 'rgba(40,40,40,.18)'; c.shadowBlur = 18; c.shadowOffsetY = 6;
        c.fillStyle = 'rgba(252,250,245,.95)';
        rr(c, x - 96, y - 34, 192, 68, 22); c.fill();
        c.beginPath(); c.moveTo(x - 14, y + 30); c.lineTo(x + 16, y + 30); c.lineTo(x + 2, y + 52); c.closePath(); c.fill();
        c.restore();
        c.fillStyle = '#6f6a5f'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = '700 34px ' + SERIF;
        c.fillText('……', x, y);
        c.globalAlpha = 0.3; c.fillStyle = '#8d887c';
        for (var i = 0; i < 3; i++) c.fillRect(x - 60 + i * 46, y + 62 + i * 5, 26, 3);
        c.globalAlpha = 1;
      }
    },
    angry: {
      back: function (c, g, t) {
        var grd = c.createRadialGradient(g.cx, g.headY, 20, g.cx, g.headY, g.h * 0.95);
        grd.addColorStop(0, 'rgba(224,86,63,' + (0.26 + Math.sin(t * 6.28) * 0.08) + ')');
        grd.addColorStop(1, 'rgba(224,86,63,0)');
        c.fillStyle = grd; c.fillRect(0, 0, S, S);
      },
      front: function (c, g, t) {
        for (var i = 0; i < PUFFS.length; i++) {
          var p = PUFFS[i], ph = (t * 1.4 + p.o) % 1;
          var y = g.headTop + 6 - ph * 74;
          var x = g.cx + p.x * g.h * 0.9 + Math.sin(ph * 6.28 + i) * 8;
          var a = (1 - ph) * 0.5;
          cloud(c, x, y, p.s * 2.2, p.s, i % 2 ? '#e0563f' : '#d1462f', a);
        }
        c.save();
        c.translate(g.cx + g.h * 0.4, g.headTop + g.h * 0.2);
        c.rotate(0.2);
        c.strokeStyle = '#8c2415'; c.lineWidth = 6; c.lineCap = 'round';
        for (var k = 0; k < 3; k++) {
          c.beginPath(); c.moveTo(-16, -16 + k * 16); c.lineTo(16, -16 + k * 16); c.stroke();
          c.beginPath(); c.moveTo(-16 + k * 16, -26); c.lineTo(-16 + k * 16, 10); c.stroke();
        }
        c.restore();
        c.save();
        c.shadowColor = 'rgba(80,20,10,.25)'; c.shadowBlur = 16; c.shadowOffsetY = 5;
        c.fillStyle = '#fff6f2';
        var bx = g.cx - g.h * 0.42, by = g.headTop - 16;
        c.beginPath();
        c.moveTo(bx - 62, by - 24); c.lineTo(bx + 62, by - 30); c.lineTo(bx + 54, by + 22);
        c.lineTo(bx + 12, by + 16); c.lineTo(bx - 6, by + 40); c.lineTo(bx - 20, by + 16);
        c.lineTo(bx - 66, by + 18); c.closePath(); c.fill();
        c.restore();
        c.fillStyle = '#c2381f'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = '900 30px ' + SANS;
        c.fillText('哼！', bx + 2, by + 2);
      }
    },
    shy: {
      front: function (c, g, t) {
        for (var i = 0; i < 3; i++) {
          var ph = (t * 1.1 + i * 0.27) % 1;
          var x = g.cx - g.h * 0.34 - i * 22;
          var y = g.headTop + 22 + ph * g.h * 0.5 + i * 26;
          c.globalAlpha = Math.sin(ph * Math.PI);
          drop(c, x, y, 11 + i * 2, '#8cc9e8');
        }
        c.globalAlpha = 0.85;
        for (var k = 0; k < 4; k++) {
          c.strokeStyle = 'rgba(239,111,140,' + (0.35 + 0.4 * Math.abs(Math.sin(t * 6.28 + k))) + ')';
          c.lineWidth = 5; c.lineCap = 'round';
          c.beginPath();
          c.moveTo(g.cx + g.h * 0.34 + k * 13, g.headTop + 40 + k * 6);
          c.lineTo(g.cx + g.h * 0.34 + k * 13 - 12, g.headTop + 70 + k * 6);
          c.stroke();
        }
        c.globalAlpha = 1;
      }
    },
    smug: {
      back: function (c, g, t) {
        c.save();
        c.translate(g.cx, g.headY); c.rotate(t * Math.PI * 2 * 0.08);
        for (var i = 0; i < 16; i++) {
          var a = (i / 16) * Math.PI * 2;
          c.save(); c.rotate(a);
          c.globalAlpha = i % 2 ? 0.16 : 0.3;
          c.fillStyle = '#fff3c9';
          c.beginPath(); c.moveTo(0, -g.h * 0.14); c.lineTo(g.h * 0.1, -g.h * 0.92); c.lineTo(-g.h * 0.1, -g.h * 0.92);
          c.closePath(); c.fill();
          c.restore();
        }
        c.restore();
        c.globalAlpha = 1;
      },
      front: function (c, g, t) {
        var pos = [[-0.5, 0.16], [0.48, 0.1], [-0.38, 0.66], [0.42, 0.58], [0.02, -0.02]];
        for (var i = 0; i < pos.length; i++) {
          var ph = Math.abs(Math.sin(t * 3.14 + i * 1.3));
          star(c, g.cx + pos[i][0] * g.h, g.headTop + pos[i][1] * g.h, g.h * (0.09 + ph * 0.05),
            i % 2 ? '#fffbe8' : '#f0b93c', 0.55 + ph * 0.45, ph * 2);
        }
      }
    },
    happy: {
      front: function (c, g, t) {
        for (var i = 0; i < CONFETTI.length; i++) {
          var p = CONFETTI[i];
          var y = ((p.y + t * p.v * 0.7) % 1.12) - 0.06;
          var x = p.x + Math.sin(t * 6.28 + i) * 0.02;
          c.save();
          c.translate(x * S, y * S);
          c.rotate(p.r + t * 4 * p.v);
          c.globalAlpha = 0.85;
          c.fillStyle = p.c;
          c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
          c.restore();
        }
        c.globalAlpha = 1;
      }
    },
    sad: {
      back: function (c, g) {
        var grd = c.createRadialGradient(g.cx, g.headY, 40, g.cx, g.headY, g.h);
        grd.addColorStop(0, 'rgba(120,140,168,0)');
        grd.addColorStop(1, 'rgba(96,116,146,.3)');
        c.fillStyle = grd; c.fillRect(0, 0, S, S);
      },
      front: function (c, g, t) {
        var cx = g.cx + 6, cy = g.headTop - 22 + Math.sin(t * 3.14) * 3;
        cloud(c, cx, cy, 168, 46, '#9aa8bd', 0.92);
        for (var i = 0; i < 5; i++) {
          var ph = (t * 1.5 + i * 0.23) % 1;
          c.globalAlpha = (1 - ph) * 0.85;
          c.strokeStyle = '#7f92ad'; c.lineWidth = 4; c.lineCap = 'round';
          var dx = cx - 58 + i * 29;
          c.beginPath(); c.moveTo(dx, cy + 26 + ph * 16); c.lineTo(dx - 5, cy + 44 + ph * 24); c.stroke();
        }
        c.globalAlpha = 0.9;
        drop(c, cx - 86, g.headTop + 46 + Math.sin(t * 6.28) * 5, 12, '#9fc3e0');
        drop(c, cx + 82, g.headTop + 74 + Math.cos(t * 6.28) * 6, 9, '#9fc3e0');
        c.globalAlpha = 1;
        c.fillStyle = '#4a5b74'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = '700 26px ' + SERIF;
        c.fillText('呜…', g.cx + g.h * 0.34, g.headTop + g.h * 0.42);
      }
    },
    cute: {
      front: function (c, g, t) {
        for (var i = 0; i < HEARTS.length; i++) {
          var h = HEARTS[i];
          var ph = (t * h.sp + h.o) % 1;
          var y = g.headTop + g.h * 0.9 - ph * g.h * 1.15;
          var x = g.cx + (h.x - 0.5) * g.h * 1.5 + Math.sin(ph * 6.28) * 10;
          c.save();
          c.translate(x, y); c.rotate(h.tilt + Math.sin(ph * 6.28) * 0.12);
          heart(c, 0, 0, h.s, i % 3 === 0 ? '#f46d85' : '#ee8fae', Math.min(1, (1 - ph) * 1.7) * 0.92);
          c.restore();
        }
        star(c, g.cx - g.h * 0.46, g.headTop + 20, g.h * 0.07, '#fffdf2', 0.8, t * 2);
        star(c, g.cx + g.h * 0.46, g.headTop + 46, g.h * 0.055, '#fffdf2', 0.65 + 0.3 * Math.sin(t * 6.28), -t * 2);
        c.globalAlpha = 1;
      }
    },
    think: {
      front: function (c, g, t) {
        for (var i = 0; i < 3; i++) {
          var ph = (t + i * 0.3) % 1;
          c.globalAlpha = 0.32 + 0.5 * (1 - Math.abs(0.5 - ph) * 2);
          c.fillStyle = '#fdfbff';
          c.beginPath();
          c.arc(g.cx - g.h * 0.3 - i * 24, g.headTop + 24 - i * 30, 8 + i * 4, 0, 7);
          c.fill();
        }
        c.globalAlpha = 1;
        var bx = g.cx - g.h * 0.44, by = g.headTop - 46;
        c.save();
        c.shadowColor = 'rgba(70,60,120,.2)'; c.shadowBlur = 20; c.shadowOffsetY = 6;
        c.fillStyle = 'rgba(253,251,255,.96)';
        c.beginPath(); c.ellipse(bx, by, 74, 52, -0.12, 0, 7); c.fill();
        c.restore();
        c.fillStyle = '#5c4ea3'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = '700 44px ' + SERIF;
        c.globalAlpha = 0.65 + 0.35 * Math.abs(Math.sin(t * 6.28));
        c.fillText('?', bx + 2, by + 2);
        c.globalAlpha = 1;
        c.fillStyle = 'rgba(92,78,163,.75)';
        c.font = '700 22px ' + SERIF;
        c.fillText('?', bx + 62, by - 44);
      }
    }
  };

  /* ---------------- 极简 GIF89a 编码器（中位切分调色板 + LZW） ---------------- */
  function quantize(frames) {
    var total = 0, i, f;
    for (f = 0; f < frames.length; f++) total += frames[f].length;
    var step = Math.max(3, Math.ceil(total / 4 / 12000));
    var samples = [];
    for (f = 0; f < frames.length; f++) {
      var d = frames[f];
      for (i = 0; i < d.length; i += 4 * step) samples.push([d[i], d[i + 1], d[i + 2]]);
    }
    function rangeOf(box) {
      var r0 = 255, r1 = 0, g0 = 255, g1 = 0, b0 = 255, b1 = 0, j, p;
      for (j = 0; j < box.length; j++) {
        p = box[j];
        if (p[0] < r0) r0 = p[0]; if (p[0] > r1) r1 = p[0];
        if (p[1] < g0) g0 = p[1]; if (p[1] > g1) g1 = p[1];
        if (p[2] < b0) b0 = p[2]; if (p[2] > b1) b1 = p[2];
      }
      return { r: r1 - r0, g: g1 - g0, b: b1 - b0, m: Math.max(r1 - r0, g1 - g0, b1 - b0) };
    }
    var boxes = [samples];
    while (boxes.length < 256) {
      var bi = -1, bm = 0;
      for (i = 0; i < boxes.length; i++) {
        if (boxes[i].length > 1) { var rg0 = rangeOf(boxes[i]).m; if (rg0 > bm) { bm = rg0; bi = i; } }
      }
      if (bi < 0 || bm === 0) break;
      var box = boxes[bi], rg = rangeOf(box);
      var ch = rg.r >= rg.g && rg.r >= rg.b ? 0 : rg.g >= rg.b ? 1 : 2;
      box.sort(function (a, b) { return a[ch] - b[ch]; });
      var cut = 1, best = 1e9;
      for (i = 1; i < box.length; i++) {
        if (box[i][ch] === box[i - 1][ch]) continue;
        var dist = Math.abs(i - box.length / 2);
        if (dist < best) { best = dist; cut = i; }
      }
      boxes.splice.apply(boxes, [bi, 1].concat([box.slice(0, cut), box.slice(cut)]));
    }
    var pal = new Uint8Array(768);
    for (i = 0; i < boxes.length && i < 256; i++) {
      var b = boxes[i], r = 0, g = 0, bl = 0, n = Math.max(1, b.length);
      for (var k = 0; k < b.length; k++) { r += b[k][0]; g += b[k][1]; bl += b[k][2]; }
      pal[i * 3] = Math.round(r / n); pal[i * 3 + 1] = Math.round(g / n); pal[i * 3 + 2] = Math.round(bl / n);
    }
    return pal;
  }
  function indexFrame(d, pal) {
    var cache = new Map(), out = new Uint8Array(d.length / 4);
    for (var i = 0, j = 0; i < d.length; i += 4, j++) {
      var r = d[i], g = d[i + 1], b = d[i + 2];
      var key = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2);
      var idx = cache.get(key);
      if (idx === undefined) {
        var bestD = 1e9;
        idx = 0;
        for (var k = 0; k < 256; k++) {
          var dr = r - pal[k * 3], dg = g - pal[k * 3 + 1], db = b - pal[k * 3 + 2];
          var dd = dr * dr * 3 + dg * dg * 6 + db * db;
          if (dd < bestD) { bestD = dd; idx = k; }
        }
        cache.set(key, idx);
      }
      out[j] = idx;
    }
    return out;
  }
  function gifLZW(indices) {
    var clear = 256, eoi = 257, codeSize = 9, next = 258;
    var dict = new Map(), acc = 0, accBits = 0, out = [];
    function emit(code) {
      acc |= code << accBits; accBits += codeSize;
      while (accBits >= 8) { out.push(acc & 255); acc >>>= 8; accBits -= 8; }
    }
    emit(clear);
    var prev = indices[0];
    for (var i = 1; i < indices.length; i++) {
      var k = indices[i], key = (prev << 8) | k, got = dict.get(key);
      if (got !== undefined) { prev = got; continue; }
      emit(prev);
      if (next < 4096) {
        dict.set(key, next++);
        if (next > (1 << codeSize) && codeSize < 12) codeSize++;
      } else { emit(clear); dict.clear(); codeSize = 9; next = 258; }
      prev = k;
    }
    emit(prev); emit(eoi);
    if (accBits > 0) out.push(acc & 255);
    return out;
  }
  function encodeGIF(w, h, frames, delayCs) {
    var pal = quantize(frames), out = [];
    function u16(v) { out.push(v & 255, (v >> 8) & 255); }
    function ascii(s) { for (var i = 0; i < s.length; i++) out.push(s.charCodeAt(i)); }
    ascii('GIF89a'); u16(w); u16(h); out.push(0xf7, 0, 0);
    for (var i = 0; i < 768; i++) out.push(pal[i]);
    out.push(33, 255, 11); ascii('NETSCAPE2.0'); out.push(3, 1, 0, 0, 0);
    for (var f = 0; f < frames.length; f++) {
      var idx = indexFrame(frames[f], pal);
      out.push(33, 249, 4, 4); u16(delayCs || 8); out.push(0, 0);
      out.push(44); u16(0); u16(0); u16(w); u16(h); out.push(0, 8);
      var data = gifLZW(idx);
      for (var p = 0; p < data.length; p += 255) {
        var chunk = data.slice(p, p + 255);
        out.push(chunk.length);
        for (var q = 0; q < chunk.length; q++) out.push(chunk[q]);
      }
      out.push(0);
    }
    out.push(59);
    return new Uint8Array(out);
  }

  /* ---------------- 缩略图 ---------------- */
  var thumbCache = {};
  function thumb(emId, imgs, size) {
    var key = emId + '@' + (size || 128);
    if (thumbCache[key]) return thumbCache[key];
    var w = size || 128;
    var cv = document.createElement('canvas');
    cv.width = w; cv.height = w;
    renderScene(cv.getContext('2d'), { emo: emId, imgs: imgs, t: 0.35, S: w, grain: false });
    var url = cv.toDataURL('image/png');
    thumbCache[key] = url;
    return url;
  }

  /* ---------------- 界面骨架 ---------------- */
  var SHELL = [
    '<div class="mm-body">',
    '<div class="mm-stage">',
    '<canvas class="mm-cv"></canvas>',
    '<div class="mm-stagefoot"><span class="mm-hint">戳一下画布，奶蛙会笑</span>',
    '<div class="mm-mini"><button class="mm-tog on" data-a="sticker">白边</button>',
    '<button class="mm-tog" data-a="rand">换文案</button></div></div>',
    '</div>',
    '<aside class="mm-side">',
    '<div class="mm-sec"><div class="mm-lab">情绪<i>EMOTION</i></div><div class="mm-emotions"></div></div>',
    '<div class="mm-sec"><div class="mm-lab">文案<i>CAPTION</i></div><div class="mm-presets"></div>',
    '<label class="mm-field"><span>上</span><input class="mm-in mm-top" maxlength="26" placeholder="上文字，可不填" data-k="top"></label>',
    '<label class="mm-field"><span>下</span><input class="mm-in mm-bot" maxlength="26" placeholder="下文字，可不填" data-k="bot"></label>',
    '<div class="mm-pool"></div></div>',
    '<div class="mm-sec"><div class="mm-lab">导出<i>EXPORT</i></div><div class="mm-actions">',
    '<button class="nw-btn mochi" data-a="png">保存 PNG</button>',
    '<button class="nw-btn" data-a="gif">动图 GIF</button>',
    '<button class="nw-btn ghost" data-a="keep">存进相册</button></div></div>',
    '<div class="mm-sec"><div class="mm-lab">相册<i>GALLERY</i></div><div class="mm-gallery"></div></div>',
    '<div class="mm-sec" style="padding:12px"><button class="mm-battle-btn" data-a="battle">',
    '<b>斗图 · 十回合</b><span class="mm-best">最佳 0</span></button></div>',
    '</aside></div>',
    '<div class="mm-battle" hidden>',
    '<div class="mm-bhead"><span class="nw-kicker">斗图 · STICKER BATTLE</span>',
    '<button class="mm-x" data-a="close">退出</button></div>',
    '<div class="mm-chat"></div>',
    '<div class="mm-timer"><i></i></div>',
    '<div class="mm-hintline" hidden></div>',
    '<div class="mm-pick"></div>',
    '<div class="mm-result" hidden></div>',
    '</div>',
    '<div class="mm-view" hidden></div>'
  ].join('');

  function mount(el) {
    injectCSS();
    var root = document.createElement('div');
    root.className = 'g-meme';
    root.innerHTML = SHELL;
    el.appendChild(root);

    var stage = root.querySelector('.mm-stage');
    var cv = root.querySelector('.mm-cv');
    var ctx = cv.getContext('2d');
    var emotions = root.querySelector('.mm-emotions');
    var presets = root.querySelector('.mm-presets');
    var poolWrap = root.querySelector('.mm-pool');
    var galleryWrap = root.querySelector('.mm-gallery');
    var battleEl = root.querySelector('.mm-battle');
    var chatEl = root.querySelector('.mm-chat');
    var timerEl = root.querySelector('.mm-timer');
    var timerBar = timerEl.querySelector('i');
    var hintEl = root.querySelector('.mm-hintline');
    var pickEl = root.querySelector('.mm-pick');
    var resultEl = root.querySelector('.mm-result');
    var viewEl = root.querySelector('.mm-view');
    var bestEl = root.querySelector('.mm-best');

    var doc = NW.store.get('meme.doc', null) || { emo: 'smug', top: '', bot: '', preset: 'impact', sticker: true };
    if (!EMAP[doc.emo]) doc.emo = 'smug';
    if (!doc.preset) doc.preset = 'impact';
    var imgs = null, dead = false, raf = 0, last = 0, t0 = performance.now(), phase = 0.2;
    var dpr = 1, gifBusy = false, viewIndex = -1;

    function saveDoc() { NW.store.set('meme.doc', doc); }
    function nowPhase() { return ((performance.now() - t0) / 1500) % 1; }

    /* ---------- 情绪 / 预设 / 文案池 ---------- */
    function buildEmotions() {
      var html = '';
      for (var i = 0; i < EMO.length; i++) {
        html += '<button class="mm-em" data-emo="' + EMO[i].id + '"><img alt="' + EMO[i].name + '" data-th="' + EMO[i].id + '"><span>' + EMO[i].name + '</span></button>';
      }
      emotions.innerHTML = html;
    }
    function buildPresets() {
      var html = '';
      for (var i = 0; i < PRESETS.length; i++) {
        html += '<button class="mm-pre" data-pre="' + PRESETS[i].id + '">' + PRESETS[i].name + '</button>';
      }
      presets.innerHTML = html;
    }
    function buildPool() {
      var html = '';
      for (var i = 0; i < POOL.length; i++) html += '<button class="mm-chip" data-text="' + POOL[i] + '">' + POOL[i] + '</button>';
      poolWrap.innerHTML = html;
    }
    function paintThumbs() {
      if (!imgs) return;
      var list = emotions.querySelectorAll('img[data-th]');
      for (var i = 0; i < list.length; i++) list[i].src = thumb(list[i].getAttribute('data-th'), imgs, 120);
      var pk = pickEl.querySelectorAll('img[data-th]');
      for (var j = 0; j < pk.length; j++) pk[j].src = thumb(pk[j].getAttribute('data-th'), imgs, 96);
    }
    function syncUI() {
      var list = emotions.querySelectorAll('.mm-em');
      for (var i = 0; i < list.length; i++) list[i].classList.toggle('on', list[i].getAttribute('data-emo') === doc.emo);
      var pl = presets.querySelectorAll('.mm-pre');
      for (var j = 0; j < pl.length; j++) pl[j].classList.toggle('on', pl[j].getAttribute('data-pre') === doc.preset);
      root.querySelector('.mm-top').value = doc.top || '';
      root.querySelector('.mm-bot').value = doc.bot || '';
      root.querySelector('[data-a="sticker"]').classList.toggle('on', doc.sticker !== false);
      bestEl.textContent = '最佳 ' + NW.best(ID);
    }

    /* ---------- 布局与渲染循环 ---------- */
    function layout() {
      if (dead) return;
      var side = Math.min(stage.clientWidth, stage.clientHeight - 46);
      side = Math.max(180, Math.min(620, side));
      cv.style.width = side + 'px';
      cv.style.height = side + 'px';
      dpr = Math.min(2, window.devicePixelRatio || 1);
      var bw = Math.min(760, Math.round(side * dpr));
      if (cv.width !== bw) { cv.width = bw; cv.height = bw; }
    }
    function drawNow() {
      phase = nowPhase();
      renderScene(ctx, {
        emo: doc.emo, imgs: imgs, t: phase, S: cv.width,
        top: doc.top, bot: doc.bot, preset: doc.preset, sticker: doc.sticker !== false
      });
    }
    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (dead) return;
      if (now - last < 34) return;
      last = now;
      drawNow();
    }

    /* ---------- 导出 ---------- */
    function renderTo(size, tt, opaque) {
      var c2 = document.createElement('canvas');
      c2.width = size; c2.height = size;
      renderScene(c2.getContext('2d'), {
        emo: doc.emo, imgs: imgs, t: tt == null ? 0.35 : tt, S: size,
        top: doc.top, bot: doc.bot, preset: doc.preset,
        sticker: doc.sticker !== false, opaque: !!opaque, grain: size > 200
      });
      return c2;
    }
    function download(href, name) {
      var a = document.createElement('a');
      a.href = href; a.download = name; a.style.display = 'none';
      root.appendChild(a); a.click(); a.remove();
    }
    function downloadCanvas(c2, name) {
      if (!c2.toBlob) { download(c2.toDataURL('image/png'), name); return; }
      c2.toBlob(function (b) {
        if (!b) { download(c2.toDataURL('image/png'), name); return; }
        var url = URL.createObjectURL(b);
        download(url, name);
        setTimeout(function () { URL.revokeObjectURL(url); }, 6000);
      }, 'image/png');
    }
    function celebrate(kind) {
      var n = NW.store.get('meme.count', 0) + 1;
      NW.store.set('meme.count', n);
      var day = new Date().toDateString();
      var daily = NW.store.get('meme.daily', { d: '', n: 0 });
      if (daily.d !== day) { daily.d = day; daily.n = 0; }
      var earned = 0;
      if (daily.n < 6) { earned = 4; daily.n += 1; NW.addCoins(earned); }
      NW.store.set('meme.daily', daily);
      NW.award('meme.first', '第一张表情包', '在表情包工坊导出第一张奶蛙表情包');
      if (kind === 'gif') NW.award('meme.gif', '导出动图', '把奶蛙的笑做成会动的表情包');
      NW.sfx.play('win');
      NW.fx.confetti();
      NW.toast(kind === 'gif' ? '动图已生成，齁齁齁' + (earned ? ' +' + earned + ' 奶豆' : '') : '表情包已保存，笑死' + (earned ? ' +' + earned + ' 奶豆' : ''));
      if (kind !== 'keep') saveThumb();
    }
    function exportPNG() {
      if (!imgs) { NW.toast('奶蛙还在路上…'); return; }
      downloadCanvas(renderTo(1024, phase), 'naiwa-meme-' + Date.now() + '.png');
      celebrate('png');
    }
    function exportGIF() {
      if (!imgs) { NW.toast('奶蛙还在路上…'); return; }
      if (gifBusy) { NW.toast('还在抓奶蛙…'); return; }
      gifBusy = true;
      NW.toast('正在生成动图…');
      var size = 300, frames = [], i = 0;
      var c2 = document.createElement('canvas');
      c2.width = size; c2.height = size;
      var cc = c2.getContext('2d');
      setTimeout(function step() {
        if (dead) { gifBusy = false; return; }
        if (i >= 12) {
          try {
            var data = encodeGIF(size, size, frames, 8);
            var blob = new Blob([data], { type: 'image/gif' });
            var url = URL.createObjectURL(blob);
            download(url, 'naiwa-meme-' + Date.now() + '.gif');
            setTimeout(function () { URL.revokeObjectURL(url); }, 8000);
            celebrate('gif');
          } catch (err) {
            console.error(err);
            NW.toast('动图没做出来，再试一次');
          }
          gifBusy = false;
          return;
        }
        renderScene(cc, {
          emo: doc.emo, imgs: imgs, t: i / 12, S: size,
          top: doc.top, bot: doc.bot, preset: doc.preset,
          sticker: doc.sticker !== false, opaque: true, grain: false
        });
        frames.push(cc.getImageData(0, 0, size, size).data);
        i += 1;
        setTimeout(step, 16);
      }, 20);
    }

    /* ---------- 相册 ---------- */
    function getSaved() {
      var s = NW.store.get('meme.saved', []);
      return Array.isArray(s) ? s : [];
    }
    function saveThumb() {
      var c2 = renderTo(300, phase, true);
      var url = c2.toDataURL('image/jpeg', 0.72);
      var s = getSaved();
      s.push({ url: url, emo: doc.emo, at: Date.now() });
      var bytes = 0;
      for (var i = 0; i < s.length; i++) bytes += s[i].url.length;
      while (s.length > 12 || (bytes > 560000 && s.length > 1)) {
        bytes -= s[0].url.length;
        s.shift();
      }
      NW.store.set('meme.saved', s);
      renderGallery();
    }
    function renderGallery() {
      var s = getSaved(), html = '';
      for (var i = 0; i < 12; i++) {
        if (s[i]) html += '<div class="mm-slot"><img data-slot="' + i + '" src="' + s[i].url + '" alt="已存表情包"></div>';
        else html += '<div class="mm-slot">空</div>';
      }
      galleryWrap.innerHTML = html;
    }
    function openView(i) {
      var s = getSaved();
      if (!s[i]) return;
      viewIndex = i;
      viewEl.innerHTML = '<div class="nw-panel" style="max-width:360px">' +
        '<div class="nw-kicker">STICKER · 存好的表情包</div>' +
        '<img src="' + s[i].url + '" alt="表情包" style="width:100%;border-radius:18px;margin:12px 0 16px;display:block">' +
        '<div class="mm-actions"><button class="nw-btn mochi" data-v="dl">下载</button>' +
        '<button class="nw-btn ghost" data-v="del">删掉</button>' +
        '<button class="nw-btn ghost" data-v="close">关闭</button></div></div>';
      viewEl.hidden = false;
      NW.sfx.play('tap');
    }
    function closeView() { viewEl.hidden = true; viewIndex = -1; viewEl.innerHTML = ''; }

    /* ---------- 斗图 ---------- */
    var timers = [], battle = null;
    function later(fn, ms) { var id = setTimeout(function () { fn(); }, ms); timers.push(id); return id; }
    function stopBattleTimers() {
      for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]);
      timers.length = 0;
      if (battle && battle.tick) { clearInterval(battle.tick); battle.tick = 0; }
    }
    function pushRow(who, emId, text, label) {
      var row = document.createElement('div');
      row.className = 'mm-row' + (who === 'me' ? ' me' : '');
      var card = emId && imgs ? '<img src="' + thumb(emId, imgs, 96) + '" alt="">' : '';
      row.innerHTML = '<div class="mm-avatar"><img src="' + (imgs ? thumb(who === 'me' ? doc.emo : 'smug', imgs, 64) : '') + '" alt=""></div>' +
        '<div class="mm-bub"><div class="mm-face">' + card + '<div><b>' + text + '</b>' +
        (label ? '<small>' + label + '</small>' : '') + '</div></div></div>';
      chatEl.appendChild(row);
      chatEl.scrollTop = chatEl.scrollHeight;
      return row;
    }
    function buildPicks() {
      var html = '';
      for (var i = 0; i < EMO.length; i++) {
        html += '<button data-pick="' + EMO[i].id + '"><img data-th="' + EMO[i].id + '" alt="' + EMO[i].name + '"><b>' + EMO[i].name + '</b></button>';
      }
      pickEl.innerHTML = html;
      paintThumbs();
    }
    function setPicks(on) {
      var list = pickEl.querySelectorAll('button');
      for (var i = 0; i < list.length; i++) list[i].disabled = !on;
    }
    function startBattle() {
      if (!imgs) { NW.toast('奶蛙还在路上…'); return; }
      stopBattleTimers();
      var r = NW.rng('meme-battle-' + Date.now());
      var pool = Object.keys(RULES);
      var seq = [];
      for (var i = 0; i < 10; i++) seq.push(pool[Math.floor(r() * pool.length)]);
      battle = { seq: seq, idx: 0, score: 0, right: 0, miss: 0, hintShown: false, alive: true, tick: 0 };
      battleEl.hidden = false;
      chatEl.innerHTML = '';
      resultEl.hidden = true;
      hintEl.hidden = true;
      timerEl.classList.remove('warn');
      timerBar.style.transform = 'scaleX(1)';
      buildPicks();
      setPicks(false);
      NW.sfx.play('tap');
      var nm = NW.profile.name ? NW.profile.name + '，' : '';
      pushRow('bot', 'smug', nm + '奶家人，来斗图。十回合，五秒内出牌。', '对手 · 奶蛙');
      later(nextRound, 620);
    }
    function nextRound() {
      if (!battle || !battle.alive) return;
      if (battle.idx >= battle.seq.length) { finishBattle(); return; }
      var id = battle.seq[battle.idx];
      var lines = BATTLE_LINES[id];
      var line = lines[Math.floor(Math.random() * lines.length)];
      pushRow('bot', id, line, EMAP[id].name + ' · 第 ' + (battle.idx + 1) + '/10 回合');
      setPicks(true);
      battle.answered = false;
      battle.t0 = performance.now();
      var dur = 5000;
      if (battle.tick) clearInterval(battle.tick);
      battle.tick = setInterval(function () {
        if (!battle || !battle.alive) return;
        var left = 1 - (performance.now() - battle.t0) / dur;
        if (left <= 0) { timerBar.style.transform = 'scaleX(0)'; resolve(null); return; }
        timerBar.style.transform = 'scaleX(' + left + ')';
        timerEl.classList.toggle('warn', left < 0.36);
      }, 50);
      timerBar.style.transform = 'scaleX(1)';
      timerEl.classList.remove('warn');
    }
    function resolve(choice) {
      if (!battle || !battle.alive || battle.answered) return;
      battle.answered = true;
      if (battle.tick) { clearInterval(battle.tick); battle.tick = 0; }
      setPicks(false);
      var id = battle.seq[battle.idx];
      var need = RULES[id];
      var elapsed = performance.now() - battle.t0;
      var ok = choice === need;
      if (ok) {
        var bonus = elapsed < 1500 ? 4 : elapsed < 3000 ? 2 : 0;
        battle.score += 10 + bonus;
        battle.right += 1;
        pushRow('me', choice, EMAP[choice].name + ' · 回得漂亮' + (bonus ? ' +' + bonus : ''), '你 · ' + (elapsed / 1000).toFixed(1) + ' 秒');
        NW.sfx.play('pop');
      } else {
        battle.miss += 1;
        pushRow('me', choice || 'speechless', choice ? '回复：' + EMAP[choice].name : '超时，奶蛙没接住', choice ? '你 · 不对味' : '你 · 五秒用完了');
        NW.sfx.play('fail');
        if (!battle.hintShown) {
          battle.hintShown = true;
          hintEl.hidden = false;
          hintEl.textContent = '提示：' + RULE_TXT;
        }
      }
      battle.idx += 1;
      if (battle.idx >= battle.seq.length) later(finishBattle, 620);
      else later(nextRound, 620);
    }
    function finishBattle() {
      if (!battle) return;
      battle.alive = false;
      if (battle.tick) { clearInterval(battle.tick); battle.tick = 0; }
      setPicks(false);
      var score = Math.round(battle.score);
      var rec = NW.recordScore(ID, score);
      if (score > 0) NW.addCoins(score);
      if (battle.right === 10) NW.award('meme.battle', '斗图全胜', '十回合全部接住，奶蛙服了');
      NW.sfx.play(score >= 70 ? 'win' : 'boing');
      if (score >= 70) NW.fx.confetti();
      bestEl.textContent = '最佳 ' + NW.best(ID);
      var full = battle.right === 10;
      resultEl.innerHTML = '<div class="nw-panel" style="max-width:330px">' +
        '<div class="nw-kicker">BATTLE RESULT</div>' +
        '<h3 class="nw-title" style="margin:8px 0 2px;font-size:24px">' +
        (full ? '全胜，齁齁齁' : score >= 70 ? '斗图赢了' : '奶蛙略胜一筹') + '</h3>' +
        '<p class="mm-panelp">' + (full ? '十回合一个不落，奶家人里的斗图之神。' : score >= 70 ? '表情管理到位，奶蛙点头。' : '别急，看懂规则再来——斗的是反应，也是梗。') + '</p>' +
        '<div class="mm-kv"><div><span>得分</span><b>' + score + '</b></div>' +
        '<div><span>接住</span><b>' + battle.right + '/10</b></div>' +
        '<div><span>最佳</span><b>' + NW.best(ID) + '</b></div></div>' +
        '<div class="mm-actions"><button class="nw-btn mochi" data-b="again">再来十回合</button>' +
        '<button class="nw-btn ghost" data-b="exit">回工坊</button></div></div>';
      resultEl.hidden = false;
      if (rec && rec.isNew && score > 0) NW.toast('斗图新纪录：' + score);
    }
    function exitBattle() {
      stopBattleTimers();
      if (battle) battle.alive = false;
      battleEl.hidden = true;
      resultEl.hidden = true;
      chatEl.innerHTML = '';
      pickEl.innerHTML = '';
      hintEl.hidden = true;
      timerBar.style.transform = 'scaleX(1)';
    }

    /* ---------- 交互 ---------- */
    function pickEmotion(id) {
      if (!EMAP[id]) return;
      doc.emo = id; saveDoc(); syncUI();
      NW.sfx.play('tap');
    }
    function onRootClick(e) {
      var t = e.target;
      var em = t.closest('[data-emo]');
      if (em) { pickEmotion(em.getAttribute('data-emo')); return; }
      var pre = t.closest('[data-pre]');
      if (pre) { doc.preset = pre.getAttribute('data-pre'); saveDoc(); syncUI(); NW.sfx.play('tap'); return; }
      var chip = t.closest('[data-text]');
      if (chip) {
        doc.bot = chip.getAttribute('data-text');
        if (!doc.top && Math.random() < 0.4) doc.top = EMAP[doc.emo].name;
        saveDoc(); syncUI(); NW.sfx.play('tap');
        return;
      }
      var slot = t.closest('[data-slot]');
      if (slot) { openView(+slot.getAttribute('data-slot')); return; }
      var v = t.closest('[data-v]');
      if (v) {
        var act = v.getAttribute('data-v');
        if (act === 'close') closeView();
        else if (act === 'del') {
          var s = getSaved(); s.splice(viewIndex, 1);
          NW.store.set('meme.saved', s);
          closeView(); renderGallery(); NW.toast('删掉了');
        } else if (act === 'dl') {
          var ss = getSaved();
          if (ss[viewIndex]) download(ss[viewIndex].url, 'naiwa-sticker-' + Date.now() + '.jpg');
        }
        NW.sfx.play('tap');
        return;
      }
      var b = t.closest('[data-b]');
      if (b) {
        var ba = b.getAttribute('data-b');
        if (ba === 'again') startBattle();
        else exitBattle();
        NW.sfx.play('tap');
        return;
      }
      var pick = t.closest('[data-pick]');
      if (pick) { resolve(pick.getAttribute('data-pick')); return; }
      var a = t.closest('[data-a]');
      if (!a) return;
      var act2 = a.getAttribute('data-a');
      if (act2 === 'sticker') { doc.sticker = doc.sticker === false; saveDoc(); syncUI(); NW.sfx.play('tap'); }
      else if (act2 === 'rand') {
        doc.bot = POOL[Math.floor(Math.random() * POOL.length)];
        saveDoc(); syncUI(); NW.sfx.play('pop');
      }
      else if (act2 === 'png') exportPNG();
      else if (act2 === 'gif') exportGIF();
      else if (act2 === 'keep') { if (!imgs) { NW.toast('奶蛙还在路上…'); return; } saveThumb(); NW.sfx.play('coin'); NW.toast('存进相册了'); }
      else if (act2 === 'battle') startBattle();
      else if (act2 === 'close') exitBattle();
    }
    function onInput(e) {
      var k = e.target.getAttribute && e.target.getAttribute('data-k');
      if (!k) return;
      doc[k] = e.target.value;
      saveDoc();
    }
    function onCanvas() {
      var r = cv.getBoundingClientRect();
      NW.laugh({ x: r.left + r.width / 2, y: r.top + r.height * 0.34 });
      t0 = performance.now();
    }
    function onKey(e) {
      var tg = e.target;
      if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.isContentEditable)) return;
      if (!root.isConnected) return;
      if (!battleEl.hidden) {
        if (e.key === 'Escape') { exitBattle(); e.stopPropagation(); return; }
        var n = parseInt(e.key, 10);
        if (n >= 1 && n <= 9 && battle && battle.alive && !battle.answered) {
          resolve(EMO[n - 1].id);
          e.preventDefault();
        }
        return;
      }
      var d = parseInt(e.key, 10);
      if (d >= 1 && d <= 9) { pickEmotion(EMO[d - 1].id); return; }
      if (e.key === 'e' || e.key === 'E') exportPNG();
      else if (e.key === 'g' || e.key === 'G') exportGIF();
      else if (e.key === 'Escape') closeView();
    }

    buildEmotions(); buildPresets(); buildPool(); renderGallery(); syncUI();
    root.addEventListener('click', onRootClick);
    root.addEventListener('input', onInput);
    cv.addEventListener('pointerdown', onCanvas);
    window.addEventListener('keydown', onKey, true);

    var ro = new ResizeObserver(function () { layout(); });
    ro.observe(stage);
    layout();
    raf = requestAnimationFrame(loop);

    NW.loadImages().then(function (m) {
      if (dead) return;
      imgs = m;
      paintThumbs();
      layout();
      drawNow();
      NW.toast('九种情绪，随便挑一种出气');
    });

    drawNow();

    return function cleanup() {
      dead = true;
      cancelAnimationFrame(raf);
      stopBattleTimers();
      ro.disconnect();
      root.removeEventListener('click', onRootClick);
      root.removeEventListener('input', onInput);
      cv.removeEventListener('pointerdown', onCanvas);
      window.removeEventListener('keydown', onKey, true);
      imgs = null; matteCv = null; thumbCache = {};
      if (root.parentNode) root.parentNode.removeChild(root);
    };
  }

  NW.register({
    id: ID, order: 14, name: '表情包工坊', en: 'Meme Workshop',
    desc: '九种情绪，配句烂梗，斗图必胜', angle: -22.5, accent: '#f8ce46',
    mount: mount
  });
})();
