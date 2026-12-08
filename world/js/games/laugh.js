/* 齁齁齁研究所 · Laugh Lab — incremental clicker built on the 奶蛙 signature move. Module id: laugh */
(function () {
  'use strict';
  var NW = window.NW;
  if (!NW) return;

  var ID = 'laugh';
  var KEY = 'laugh.state';
  var OFFLINE_CAP = 8 * 3600;      // seconds
  var FEVER_MS = 10000;
  var FEVER_MULT = 5;
  var TAP_FILL = 8;                 // fever meter per tap (0..100)
  var DAY_CAP = 50;                 // 奶豆 per day
  var CROWD_CAP = 40;
  var SOUND_GAP = 165;              // ms → max ~6 laughs/s

  var UP = [
    { k: 'voice', name: '变声器', en: 'Voice Box', desc: '齁声调到最魔性，一戳顶两戳', base: 15, tap: 1,
      first: '变声器到货：齁声已调至最魔性' },
    { k: 'standee', name: '奶蛙立牌', en: 'Standee', desc: '打印一张摆宿舍门口，路过的都在笑', base: 20, rate: 0.5,
      first: '第一张立牌就位，整栋宿舍楼开始齁' },
    { k: 'campus', name: '校园巡游', en: 'Campus Tour', desc: '奶家人揣着立牌逛遍整个校园', base: 160, rate: 4,
      first: '巡游出发：隔壁学校也被传染了' },
    { k: 'museum', name: '名画馆藏', en: 'Cyber Museum', desc: '蒙娜丽莎也被奶蛙化了，懂的都懂', base: 1800, rate: 32,
      first: '馆藏上新：名画们集体奶蛙化' },
    { k: 'douyin', name: '抖音热榜', en: 'Trending', desc: '齁齁齁冲上热榜第一，评论区沦陷', base: 20000, rate: 220,
      first: '冲上热榜：评论区只剩齁齁齁' },
    { k: 'abroad', name: '海外出圈', en: 'Going Global', desc: '笑声出海，地球另一边也在齁', base: 240000, rate: 1600,
      first: '出圈成功：奶家人遍布全球' },
  ];

  /* ---------------------------------- CSS ---------------------------------- */
  var CSS = [
    '.g-laugh{position:absolute;inset:0;display:flex;flex-direction:column;overflow:hidden;color:var(--ink);font-family:var(--sans);' +
      'background:radial-gradient(120% 90% at 30% 0%,#fdf8ee 0%,#f3eadb 60%,#e9dec8 100%);}',
    '.g-laugh *{box-sizing:border-box;}',
    '.g-laugh button{font:inherit;color:inherit;}',
    '.g-laugh.wide{display:grid;grid-template-columns:minmax(0,1fr) clamp(320px,31vw,410px);}',

    /* ---- stage ---- */
    '.lg-stage{position:relative;flex:0 0 60%;min-height:0;overflow:hidden;touch-action:manipulation;user-select:none;-webkit-user-select:none;' +
      'background:linear-gradient(rgba(28,26,21,.045) 1px,transparent 1px) 0 0/30px 30px,' +
      'linear-gradient(90deg,rgba(28,26,21,.045) 1px,transparent 1px) 0 0/30px 30px,' +
      'radial-gradient(ellipse at 50% 62%,#fffaf0 0%,#f1e7d3 62%,#e6d9bf 100%);}',
    '.g-laugh.wide .lg-stage{height:100%;}',
    '.lg-stage::after{content:"";position:absolute;left:0;right:0;bottom:0;height:22%;pointer-events:none;z-index:0;' +
      'background:linear-gradient(transparent,rgba(214,196,160,.35));}',
    '.lg-stage canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block;}',
    '.lg-crowd{z-index:1;}',
    '.lg-front{z-index:4;}',

    /* ---- hud ---- */
    '.lg-hud{position:absolute;left:0;right:0;top:clamp(10px,2.4vh,22px);z-index:5;text-align:center;pointer-events:none;padding:0 16px;}',
    '.lg-hud .nw-kicker{font-size:10px;letter-spacing:.32em;}',
    '.lg-count{display:flex;align-items:baseline;justify-content:center;gap:.12em;margin-top:2px;font-family:var(--serif);font-weight:700;' +
      'font-size:var(--cf,64px);line-height:1.04;letter-spacing:-.03em;font-variant-numeric:tabular-nums;transform-origin:50% 70%;white-space:nowrap;}',
    '.lg-count i{font-style:normal;font-size:.46em;letter-spacing:0;color:var(--ink-2);}',
    '.lg-count small{font-family:var(--sans);font-size:max(11px,.17em);letter-spacing:.22em;color:var(--ink-3);font-weight:600;margin-left:.4em;}',
    '.lg-sub{margin-top:4px;font-size:12.5px;color:var(--ink-2);font-variant-numeric:tabular-nums;letter-spacing:.02em;}',
    '.lg-sub b{font-family:var(--serif);color:var(--ink);font-size:14px;}',
    '.lg-sub em{font-family:var(--serif);font-style:italic;color:var(--ink-2);font-size:14px;}',
    '.lg-sub .sep{display:inline-block;width:1px;height:10px;background:var(--line);margin:0 10px;vertical-align:-1px;}',

    /* ---- specimen (frog + plinth) ---- */
    '.lg-halo{position:absolute;z-index:2;border-radius:50%;pointer-events:none;opacity:.55;transition:opacity .6s var(--ease),transform .6s var(--ease);' +
      'background:radial-gradient(closest-side,rgba(255,250,232,.95),rgba(248,206,70,.18) 60%,transparent);}',
    '.lg-center{position:absolute;z-index:3;cursor:pointer;-webkit-tap-highlight-color:transparent;outline:none;}',
    '.lg-center .nw-frog{position:absolute;left:0;top:0;}',
    '.lg-center .nw-frog-shadow{display:none;}',
    '.lg-center .nw-frog-body:not(.laughing):not(.poked){animation:nwBob 4.5s ease-in-out infinite;}',
    '.lg-center:focus-visible .lg-plinth{box-shadow:0 0 0 3px rgba(248,206,70,.8),0 24px 40px -22px rgba(28,26,21,.7);}',
    '.lg-plinth{position:absolute;left:50%;transform:translateX(-50%);border-radius:0 0 18px 18px/0 0 12px 12px;z-index:-1;' +
      'background:linear-gradient(90deg,#16140f,#2c2921 45%,#1c1a15);box-shadow:0 24px 40px -22px rgba(28,26,21,.7);}',
    '.lg-plinth::before{content:"";position:absolute;left:0;right:0;top:0;height:var(--ph,24px);transform:translateY(-50%);border-radius:50%;' +
      'background:radial-gradient(ellipse at 50% 40%,#fffdf6,#efe3c9 70%,#d9c9a6);box-shadow:inset 0 -2px 0 rgba(28,26,21,.12);}',
    '.lg-plinth span{position:absolute;left:0;right:0;bottom:22%;text-align:center;font-size:max(8px,calc(var(--pw,200px)*.045));letter-spacing:.3em;' +
      'color:rgba(245,239,227,.55);font-weight:600;white-space:nowrap;text-transform:uppercase;}',

    /* ---- fever meter ---- */
    '.lg-fever{position:absolute;left:50%;bottom:14px;z-index:5;transform:translateX(-50%);width:min(440px,calc(100% - 32px));pointer-events:none;}',
    '.lg-fever-lb{display:flex;justify-content:space-between;align-items:baseline;font-size:10.5px;letter-spacing:.2em;color:var(--ink-3);font-weight:700;margin-bottom:6px;}',
    '.lg-fever-lb span:last-child{letter-spacing:.04em;font-weight:600;color:var(--ink-2);font-variant-numeric:tabular-nums;}',
    '.lg-track{position:relative;height:5px;border-radius:99px;background:rgba(28,26,21,.1);overflow:hidden;}',
    '.lg-fill{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:99px;background:linear-gradient(90deg,var(--mochi),var(--amber));}',
    '.g-laugh.fever .lg-fill{background:linear-gradient(90deg,var(--amber),var(--rose));box-shadow:0 0 12px rgba(236,158,56,.8);}',
    '.g-laugh.fever .lg-fever-lb span{color:var(--ink);}',

    /* ---- floating bits ---- */
    '.lg-chips{position:absolute;inset:0;z-index:6;pointer-events:none;overflow:hidden;}',
    '.lg-plus{position:absolute;transform:translate(-50%,-50%);font:700 18px var(--serif);color:var(--ink);font-variant-numeric:tabular-nums;white-space:nowrap;' +
      'text-shadow:0 1px 0 #fff8e1,0 6px 14px rgba(236,158,56,.4);animation:lgPlus .9s var(--ease) forwards;}',
    '.g-laugh.fever .lg-plus{color:#a5541c;font-size:22px;}',
    '@keyframes lgPlus{0%{opacity:0;transform:translate(-50%,-30%) scale(.7);}20%{opacity:1;transform:translate(-50%,-80%) scale(1.06);}' +
      '100%{opacity:0;transform:translate(calc(-50% + var(--dx,0px)),-320%) scale(1);}}',
    '.lg-glow{position:absolute;inset:0;z-index:7;pointer-events:none;opacity:0;transition:opacity .8s var(--ease);' +
      'background:radial-gradient(ellipse at 50% 52%,transparent 42%,rgba(248,206,70,.26) 72%,rgba(236,158,56,.5) 100%);}',
    '.g-laugh.fever .lg-glow{opacity:1;animation:lgPulse .85s ease-in-out infinite;}',
    '@keyframes lgPulse{0%,100%{opacity:.55;}50%{opacity:1;}}',
    '.g-laugh.fever .lg-halo{opacity:1;transform:scale(1.12);}',
    '.lg-glyphs{position:absolute;inset:0;z-index:8;pointer-events:none;overflow:hidden;}',
    '.lg-glyph{position:absolute;font-family:var(--serif);font-style:italic;font-weight:700;white-space:nowrap;color:var(--ink);' +
      'text-shadow:0 1px 0 #fff8e1,0 8px 20px rgba(236,158,56,.55);animation:lgRise var(--d,1.6s) var(--ease) forwards;}',
    '.lg-glyph.am{color:#b3661f;}',
    '@keyframes lgRise{0%{opacity:0;transform:translateY(20px) rotate(var(--r,0deg)) scale(.6);}18%{opacity:.95;transform:translateY(0) rotate(var(--r,0deg)) scale(1.05);}' +
      '100%{opacity:0;transform:translateY(-120px) rotate(var(--r,0deg)) scale(1);}}',

    /* ---- shop ---- */
    '.lg-shop{position:relative;z-index:6;flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;' +
      'padding:16px clamp(14px,3vw,26px) 22px;background:rgba(255,252,245,.66);backdrop-filter:blur(18px) saturate(1.3);-webkit-backdrop-filter:blur(18px) saturate(1.3);' +
      'border-top:1px solid var(--line);}',
    '.g-laugh.wide .lg-shop{border-top:0;border-left:1px solid var(--line);padding:26px 24px 26px;height:100%;}',
    '.lg-shop-hd{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin-bottom:10px;}',
    '.lg-shop-hd h3{font-family:var(--serif);font-size:clamp(20px,2.2vw,26px);margin-top:4px;line-height:1.15;}',
    '.lg-shop-hd p{font-size:12px;color:var(--ink-3);margin-top:3px;}',
    '.lg-seg{display:inline-flex;flex:none;padding:3px;border-radius:999px;background:rgba(28,26,21,.06);}',
    '.lg-seg button{border:0;background:transparent;cursor:pointer;height:28px;min-width:42px;padding:0 10px;border-radius:999px;font-size:12px;font-weight:700;' +
      'color:var(--ink-2);font-variant-numeric:tabular-nums;transition:background .25s,color .25s;}',
    '.lg-seg button.on{background:var(--ink);color:var(--paper);}',
    '.lg-list{list-style:none;margin:0;padding:0;border-top:1px solid var(--line);}',
    '.lg-item{position:relative;display:grid;grid-template-columns:28px minmax(0,1fr) auto;align-items:center;gap:12px;width:100%;text-align:left;cursor:pointer;' +
      'border:0;border-bottom:1px solid var(--line);background:transparent;padding:13px 4px 14px;transition:background .25s,opacity .3s;}',
    '.lg-item:hover{background:rgba(255,255,255,.5);}',
    '.lg-item:focus-visible{outline:2px solid var(--amber);outline-offset:-2px;}',
    '.lg-no{font-family:var(--serif);font-style:italic;font-size:13px;color:var(--ink-3);font-variant-numeric:tabular-nums;}',
    '.lg-tx{min-width:0;display:flex;flex-direction:column;gap:2px;}',
    '.lg-tx b{font-family:var(--serif);font-size:16.5px;line-height:1.2;}',
    '.lg-tx b u{text-decoration:none;font-family:var(--sans);font-size:9.5px;letter-spacing:.2em;text-transform:uppercase;color:var(--ink-3);margin-left:8px;font-weight:600;}',
    '.lg-tx em{font-style:normal;font-size:12px;color:var(--ink-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    '.lg-tx small{font-size:11px;color:var(--ink-3);font-variant-numeric:tabular-nums;}',
    '.lg-mt{display:flex;flex-direction:column;align-items:flex-end;gap:3px;font-variant-numeric:tabular-nums;}',
    '.lg-cost{font-family:var(--serif);font-weight:700;font-size:15px;white-space:nowrap;}',
    '.lg-cost::after{content:" 笑点";font-family:var(--sans);font-size:10px;font-weight:600;color:var(--ink-3);letter-spacing:.06em;}',
    '.lg-own{font-size:11.5px;color:var(--ink-3);font-weight:600;}',
    '.lg-prog{position:absolute;left:0;bottom:-1px;height:1px;width:0;background:var(--amber);transition:width .3s linear;}',
    '.lg-item.can .lg-prog{background:var(--jade);}',
    '.lg-item:not(.can) .lg-cost{color:var(--ink-3);}',
    '.lg-item.can .lg-no{color:var(--ink);}',
    '.lg-item.locked{cursor:default;}',
    '.lg-item.locked .lg-tx b,.lg-item.locked .lg-cost{color:var(--ink-3);}',
    '.lg-item.locked .lg-cost::after{content:"";}',
    '.lg-item.no{animation:lgNo .4s var(--ease);}',
    '@keyframes lgNo{20%{transform:translateX(-5px);}45%{transform:translateX(4px);}70%{transform:translateX(-2px);}}',
    '.lg-item.got .lg-no{color:var(--amber);}',

    '.lg-claim{margin-top:18px;display:flex;align-items:center;gap:14px;padding:16px 16px 16px 18px;border-radius:22px;' +
      'background:linear-gradient(150deg,#fffaf0,#f6ead0);border:1px solid rgba(255,255,255,.85);box-shadow:0 18px 36px -26px rgba(60,40,10,.6);}',
    '.lg-claim-tx{flex:1;min-width:0;}',
    '.lg-claim-tx .nw-kicker{font-size:9.5px;}',
    '.lg-claim-tx b{display:block;font-family:var(--serif);font-size:17px;margin-top:3px;}',
    '.lg-claim-tx em{display:block;font-style:normal;font-size:11.5px;color:var(--ink-2);margin-top:3px;font-variant-numeric:tabular-nums;}',
    '.g-laugh .lg-claim-btn{flex:none;height:42px;padding:0 18px;font-size:13.5px;white-space:nowrap;}',
    '.g-laugh .lg-claim-btn[disabled]{opacity:.42;cursor:default;transform:none;box-shadow:none;}',
    '.lg-keys{margin-top:14px;font-size:11px;color:var(--ink-3);letter-spacing:.04em;display:none;}',
    '.g-laugh.wide .lg-keys{display:block;}',
    '.lg-keys kbd{font:600 10.5px var(--sans);padding:1px 6px;border-radius:5px;border:1px solid var(--line);background:#fffdf8;color:var(--ink-2);}',

    /* ---- welcome back ---- */
    '.g-laugh .lg-ov{z-index:20;background:rgba(28,26,21,.16);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);' +
      'opacity:0;transition:opacity .4s var(--ease);}',
    '.g-laugh .lg-ov.show{opacity:1;}',
    '.lg-ov .nw-panel{transform:translateY(16px) scale(.96);transition:transform .55s var(--spring);}',
    '.lg-ov.show .nw-panel{transform:none;}',
    '.lg-ov h3{font-size:22px;margin:8px 0 4px;}',
    '.lg-ov .big{font-family:var(--serif);font-weight:700;font-size:clamp(40px,9vw,56px);letter-spacing:-.03em;line-height:1.1;margin:12px 0 2px;' +
      'font-variant-numeric:tabular-nums;}',
    '.lg-ov .big i{font-style:normal;font-size:.42em;color:var(--ink-2);letter-spacing:0;margin-left:.1em;}',
    '.lg-ov p{color:var(--ink-2);font-size:14px;line-height:1.6;}',
    '.lg-ov p.cap{font-size:12px;color:var(--ink-3);margin-top:4px;}',
    '.lg-ov .nw-btn{margin-top:20px;}',
    '.lg-ov-frog{display:block;margin:-74px auto 2px;}',
    '.lg-ov-frog .nw-frog-shadow{display:none;}',
    '.lg-ov-frog .nw-frog-body{filter:drop-shadow(0 14px 16px rgba(60,40,10,.28));}',
  ].join('\n');

  function ensureStyle() {
    if (document.getElementById('style-' + ID)) return;
    var s = document.createElement('style');
    s.id = 'style-' + ID;
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* -------------------------------- helpers -------------------------------- */
  var UNITS = [[1e16, '亿亿'], [1e12, '万亿'], [1e8, '亿'], [1e4, '万']];
  function split(n) {
    n = Math.max(0, n || 0);
    if (n >= 1e20) return [n.toExponential(2).replace('+', ''), ''];
    for (var i = 0; i < UNITS.length; i++) {
      if (n >= UNITS[i][0]) {
        var x = n / UNITS[i][0];
        var s = x >= 1000 ? String(Math.floor(x)) : x >= 100 ? (Math.floor(x * 10) / 10).toFixed(1) : (Math.floor(x * 100) / 100).toFixed(2);
        return [s, UNITS[i][1]];
      }
    }
    return [Math.floor(n).toLocaleString('en-US'), ''];
  }
  function fmt(n) { var p = split(n); return p[0] + p[1]; }
  function fmtRate(n) {
    if (n < 1000 && Math.abs(n - Math.round(n)) > 1e-6) return (Math.round(n * 10) / 10).toFixed(1);
    return fmt(Math.round(n));
  }
  function fmtDur(sec) {
    sec = Math.floor(sec);
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    if (h) return h + ' 小时' + (m ? ' ' + m + ' 分钟' : '');
    if (m) return m + ' 分钟' + (s ? ' ' + s + ' 秒' : '');
    return s + ' 秒';
  }
  function dayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function num(v, d) { return typeof v === 'number' && isFinite(v) && v >= 0 ? v : d; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function easeOutBack(t) { var c = 1.70158; t -= 1; return 1 + (c + 1) * t * t * t + c * t * t; }
  function rrect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function loadState() {
    var s = NW.store.get(KEY, null) || {};
    var lv = {};
    UP.forEach(function (u) { lv[u.k] = Math.floor(num(s.lv && s.lv[u.k], 0)); });
    return {
      v: 1,
      pts: num(s.pts, 0),
      total: num(s.total, 0),
      taps: Math.floor(num(s.taps, 0)),
      lv: lv,
      claimedK: Math.floor(num(s.claimedK, 0)),
      day: typeof s.day === 'string' ? s.day : '',
      dayClaimed: Math.floor(num(s.dayClaimed, 0)),
      fevers: Math.floor(num(s.fevers, 0)),
      lastSeen: num(s.lastSeen, 0),
    };
  }

  /* --------------------------------- mount --------------------------------- */
  function mount(host) {
    ensureStyle();
    var st = loadState();
    var dead = false;
    var raf = 0;
    var intervals = [];
    var timeouts = [];
    var offs = [];
    var imgs = null;
    var got = NW.achievements();

    function later(fn, ms) { var t = setTimeout(function () { if (!dead) fn(); }, ms); timeouts.push(t); return t; }
    function listen(target, ev, fn, opt) { target.addEventListener(ev, fn, opt); offs.push(function () { target.removeEventListener(ev, fn, opt); }); }

    /* ------------------------------ economy ------------------------------ */
    function mult(n) { return Math.pow(2, Math.floor(n / 25)); }
    function rateOf(u) { return u.rate ? st.lv[u.k] * u.rate * mult(st.lv[u.k]) : 0; }
    function lps() { var s = 0; for (var i = 0; i < UP.length; i++) s += rateOf(UP[i]); return s; }
    function tapBase() { var n = st.lv.voice; return (1 + n) * mult(n) + lps() * 0.03; }
    function costFor(u, n) {
      var r = 1.15;
      return Math.ceil(u.base * Math.pow(r, st.lv[u.k]) * (Math.pow(r, n) - 1) / (r - 1));
    }
    function unlocked(u, i) { return i < 2 || st.lv[u.k] > 0 || st.total >= u.base * 0.4; }

    function save() {
      st.lastSeen = credited;
      NW.store.set(KEY, st);
    }

    function checkAch() {
      if (!got['laugh.1k'] && st.total >= 1000) { got['laugh.1k'] = 1; NW.award('laugh.1k', '笑点破千', '累计笑点突破 1,000'); }
      if (!got['laugh.1m'] && st.total >= 1e6) { got['laugh.1m'] = 1; NW.award('laugh.1m', '笑点百万', '累计笑点突破 100 万，奶蛙笑到缺氧'); }
      if (!got['laugh.crowd'] && st.lv.standee >= 20) { got['laugh.crowd'] = 1; NW.award('laugh.crowd', '立牌军团', '拥有 20 个奶蛙立牌'); }
    }
    function gain(g) {
      if (!(g > 0)) return;
      st.pts += g;
      st.total += g;
      checkAch();
    }

    /* -------------------------------- DOM -------------------------------- */
    var root = el('div', 'g-' + ID);
    var stage = el('div', 'lg-stage');
    var cvBack = el('canvas', 'lg-crowd');
    var cvFront = el('canvas', 'lg-front');
    var ctxB = cvBack.getContext('2d');
    var ctxF = cvFront.getContext('2d');
    var halo = el('div', 'lg-halo');

    var hud = el('div', 'lg-hud',
      '<div class="nw-kicker">Laugh Lab · Nº 13</div>' +
      '<div class="lg-count"><span data-n>0</span><i data-u></i><small>笑点</small></div>' +
      '<div class="lg-sub" data-sub></div>');
    var countEl = hud.querySelector('.lg-count');
    var nEl = hud.querySelector('[data-n]');
    var uEl = hud.querySelector('[data-u]');
    var subEl = hud.querySelector('[data-sub]');

    var center = el('div', 'lg-center');
    center.setAttribute('role', 'button');
    center.setAttribute('tabindex', '0');
    center.setAttribute('aria-label', '戳奶蛙，让它笑');
    var frog = NW.makeFrog({ angle: 0, size: 240, shadow: false });
    var plinth = el('div', 'lg-plinth', '<span>Specimen · 齁-01</span>');
    center.appendChild(plinth);
    center.appendChild(frog);

    var fever = el('div', 'lg-fever',
      '<div class="lg-fever-lb"><span data-fl>狂笑值</span><span data-fr></span></div>' +
      '<div class="lg-track"><div class="lg-fill"></div></div>');
    var feverFill = fever.querySelector('.lg-fill');
    var feverL = fever.querySelector('[data-fl]');
    var feverR = fever.querySelector('[data-fr]');

    var chips = el('div', 'lg-chips');
    stage.appendChild(cvBack);
    stage.appendChild(halo);
    stage.appendChild(center);
    stage.appendChild(cvFront);
    stage.appendChild(hud);
    stage.appendChild(fever);
    stage.appendChild(chips);

    /* shop */
    var shop = el('aside', 'lg-shop');
    var buyN = 1;
    var hd = el('div', 'lg-shop-hd',
      '<div><div class="nw-kicker">Upgrades · 实验室扩建</div><h3>拿笑点换更多笑点</h3><p>只收笑点，奶豆免谈。每个第 25 级产量翻倍。</p></div>');
    var seg = el('div', 'lg-seg', '<button type="button" class="on" data-n="1">×1</button><button type="button" data-n="10">×10</button>');
    hd.appendChild(seg);
    shop.appendChild(hd);
    var list = el('ul', 'lg-list');
    var items = UP.map(function (u, i) {
      var li = el('li');
      var b = el('button', 'lg-item',
        '<span class="lg-no">0' + (i + 1) + '</span>' +
        '<span class="lg-tx"><b><span data-nm></span><u>' + u.en + '</u></b><em data-ds></em><small data-ef></small></span>' +
        '<span class="lg-mt"><span class="lg-cost" data-c></span><span class="lg-own" data-o></span></span>' +
        '<i class="lg-prog"></i>');
      b.type = 'button';
      li.appendChild(b);
      list.appendChild(li);
      var it = {
        u: u, i: i, b: b,
        nm: b.querySelector('[data-nm]'), ds: b.querySelector('[data-ds]'), ef: b.querySelector('[data-ef]'),
        c: b.querySelector('[data-c]'), o: b.querySelector('[data-o]'), pg: b.querySelector('.lg-prog'),
        last: {},
      };
      b.addEventListener('click', function () { buy(i); });
      return it;
    });
    shop.appendChild(list);

    var claim = el('div', 'lg-claim',
      '<div class="lg-claim-tx"><div class="nw-kicker">Exchange</div><b>笑点兑奶豆</b><em data-ce></em></div>' +
      '<button type="button" class="nw-btn mochi lg-claim-btn">兑换奶豆</button>');
    var claimEm = claim.querySelector('[data-ce]');
    var claimBtn = claim.querySelector('button');
    shop.appendChild(claim);
    shop.appendChild(el('div', 'lg-keys', '<kbd>空格</kbd> 戳奶蛙　<kbd>1</kbd>–<kbd>6</kbd> 购买　<kbd>X</kbd> 切换 ×1 / ×10'));

    var glow = el('div', 'lg-glow');
    var glyphs = el('div', 'lg-glyphs');

    root.appendChild(stage);
    root.appendChild(shop);
    root.appendChild(glow);
    root.appendChild(glyphs);
    host.appendChild(root);

    seg.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      setBuyN(+b.getAttribute('data-n'));
    });
    function setBuyN(n) {
      buyN = n;
      Array.prototype.forEach.call(seg.children, function (b) { b.classList.toggle('on', +b.getAttribute('data-n') === n); });
      NW.sfx.play('tap');
      for (var i = 0; i < items.length; i++) items[i].last = {};
      renderShop();
    }

    /* ------------------------------ geometry ----------------------------- */
    var G = { W: 0, H: 0, fs: 200, yF: 300, sh: 50, yS: 400, dpr: 1, cx: 0 };
    var crowd = [];       // fixed slot table (deterministic)
    (function buildCrowd() {
      var r = NW.rng('naiwa-laugh-crowd');
      var picks = [0, 22.5, 45, 67.5, 22.5, 45];
      for (var i = 0; i < CROWD_CAP; i++) {
        var side = i % 2 ? 1 : -1;
        crowd.push({
          side: side,
          u: 0.04 + r() * 0.92,
          d: r(),
          ang: side < 0 ? picks[Math.floor(r() * picks.length)] : -picks[Math.floor(r() * picks.length)],
          sz: 0.86 + r() * 0.28,
          ph: r() * Math.PI * 2,
          ls: -1e9,
          born: 0,
          x: 0, y: 0, h: 0,
        });
      }
    })();
    var drawOrder = crowd.map(function (c, i) { return i; }).sort(function (a, b) { return crowd[a].d - crowd[b].d; });
    var crowdShown = 0;

    var standees = []; // {born, ls, next, ang, x}
    var STANDEE_ANG = [0, 22.5, -22.5, 0, 45, -45, 0, -22.5];

    function layout() {
      if (dead) return;
      var wide = host.clientWidth >= 860 && host.clientHeight >= 420;
      root.classList.toggle('wide', wide);
      var W = stage.clientWidth, H = stage.clientHeight;
      if (!W || !H) return;
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      G.W = W; G.H = H; G.dpr = dpr;
      [cvBack, cvFront].forEach(function (c) {
        var w = Math.round(W * dpr), h = Math.round(H * dpr);
        if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      });
      ctxB.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctxF.setTransform(dpr, 0, 0, dpr, 0, 0);

      var cf = clamp(Math.min(W * 0.13, H * 0.12), 38, 92);
      root.style.setProperty('--cf', cf.toFixed(1) + 'px');
      var hudBottom = hud.offsetTop + hud.offsetHeight + 6;
      var feverTop = H - 14 - (fever.offsetHeight || 22);
      var sh = clamp(H * 0.12, 32, 84);
      var yS = feverTop - 10;
      var room = yS - sh * 0.5 - hudBottom - 4;
      var fs = clamp(Math.min(room / 1.14, W * 0.6, 420), 80, 420);
      var yF = yS - sh * 0.5 - fs * 0.14;
      G.fs = fs; G.yF = yF; G.sh = sh; G.yS = yS; G.cx = W / 2;

      var fw = fs * 0.978;
      frog.style.setProperty('--size', fs.toFixed(1) + 'px');
      center.style.left = (W / 2 - fw / 2).toFixed(1) + 'px';
      center.style.top = (yF - fs).toFixed(1) + 'px';
      center.style.width = fw.toFixed(1) + 'px';
      center.style.height = (fs * 1.14).toFixed(1) + 'px';
      var pw = fs * 0.8, ph = fs * 0.14;
      plinth.style.width = pw.toFixed(1) + 'px';
      plinth.style.height = ph.toFixed(1) + 'px';
      plinth.style.top = (fs - fs * 0.012).toFixed(1) + 'px';
      plinth.style.setProperty('--ph', (pw * 0.2).toFixed(1) + 'px');
      plinth.style.setProperty('--pw', pw.toFixed(1) + 'px');
      var hs = fs * 1.35;
      halo.style.width = hs.toFixed(1) + 'px';
      halo.style.height = hs.toFixed(1) + 'px';
      halo.style.left = (W / 2 - hs / 2).toFixed(1) + 'px';
      halo.style.top = (yF - fs * 0.5 - hs / 2).toFixed(1) + 'px';

      // crowd slots → pixels
      var gap = fs * 0.34;
      var band = Math.max(20, W / 2 - gap - 12);
      var yBack = yF - fs * 0.3;
      var yFront = Math.min(yS - sh * 0.25, yF + fs * 0.16);
      var base = clamp(H * 0.11, 26, 72);
      for (var i = 0; i < crowd.length; i++) {
        var c = crowd[i];
        c.x = W / 2 + c.side * (gap + c.u * band);
        c.y = yBack + (yFront - yBack) * c.d;
        c.h = base * (0.6 + 0.4 * c.d) * c.sz;
      }
      paint(Date.now());
    }

    /* ------------------------------ standees ----------------------------- */
    function standeeSlots() {
      var sp = G.sh * 0.8 + 6;
      var gap = G.fs * 0.62;
      var perSide = Math.max(0, Math.floor((G.W / 2 - gap / 2 - 8) / sp));
      return { sp: sp, gap: gap, max: perSide * 2 };
    }
    function syncStandees(now, pop) {
      var n = st.lv.standee;
      while (standees.length < n) {
        var k = standees.length;
        standees.push({ born: pop ? now : 0, ls: pop ? now + 260 : -1e9, next: now + 1200 + Math.random() * 4000, ang: STANDEE_ANG[k % STANDEE_ANG.length] });
      }
      if (standees.length > n) standees.length = n;
    }
    function syncCrowd(now, pop) {
      var target = Math.min(CROWD_CAP, Math.floor(Math.sqrt(lps()) * 3));
      if (target > crowdShown) {
        for (var i = crowdShown; i < target; i++) { crowd[i].born = pop ? now + (i - crowdShown) * 90 : 0; }
      }
      crowdShown = target;
    }

    /* ------------------------------- tapping ------------------------------ */
    var lastSound = 0;
    var meter = 0;
    var lastTap = 0;
    var feverUntil = 0;
    var feverOn = false;
    var bump = 0;

    function ripple(ox, oy, now, speed) {
      for (var i = 0; i < crowdShown; i++) {
        var c = crowd[i];
        var d = Math.hypot(c.x - ox, c.y - c.h * 0.5 - oy);
        var start = now + d / speed + Math.random() * 70;
        if (start > c.ls + 700 || now > c.ls + 900) c.ls = start;
      }
      var slots = standeeSlots();
      var shown = Math.min(standees.length, slots.max);
      for (var k = 0; k < shown; k++) {
        var p = standeePos(k, slots);
        var s = standees[k];
        var t0 = now + Math.abs(p - ox) / speed + 40;
        if (t0 > s.ls + 700 || now > s.ls + 900) s.ls = t0;
      }
    }
    function standeePos(k, slots) {
      var side = k % 2 ? 1 : -1;
      var idx = Math.floor(k / 2);
      return G.W / 2 + side * (slots.gap / 2 + slots.sp * (idx + 0.5));
    }

    function tap(clientX, clientY) {
      var now = Date.now();
      var fev = now < feverUntil;
      var p = tapBase() * (fev ? FEVER_MULT : 1);
      gain(p);
      st.taps++;
      var snd = now - lastSound >= SOUND_GAP;
      if (snd) lastSound = now;
      NW.laugh(frog, snd ? {} : { sound: false, text: false });
      var r = stage.getBoundingClientRect();
      if (clientX == null) {
        var fr = frog.getBoundingClientRect();
        clientX = fr.left + fr.width * (0.3 + Math.random() * 0.4);
        clientY = fr.top + fr.height * 0.35;
      }
      if (chips.childElementCount < 28) {
        var c = el('span', 'lg-plus');
        c.textContent = '+' + fmtRate(p);
        c.style.left = (clientX - r.left).toFixed(0) + 'px';
        c.style.top = (clientY - r.top).toFixed(0) + 'px';
        c.style.setProperty('--dx', (Math.random() * 50 - 25).toFixed(0) + 'px');
        c.addEventListener('animationend', function () { c.remove(); });
        chips.appendChild(c);
      }
      ripple(G.cx, G.yF - G.fs * 0.5, now, 0.8);
      bump = 1;
      lastTap = now;
      if (!fev) {
        meter = Math.min(100, meter + TAP_FILL);
        if (meter >= 100) startFever(now);
      }
    }

    function startFever(now) {
      feverUntil = now + FEVER_MS;
      feverOn = true;
      meter = 100;
      st.fevers++;
      root.classList.add('fever');
      NW.sfx.play('win');
      NW.toast('狂笑时刻 · 所有笑点 ×5，持续 10 秒');
      var r = frog.getBoundingClientRect();
      NW.fx.burst(r.left + r.width / 2, r.top + r.height * 0.4, { count: 26, speed: 7, lift: 3, colors: ['#f8ce46', '#ec9e38', '#fff6d8', '#f46d85'] });
      if (!got['laugh.fever']) { got['laugh.fever'] = 1; NW.award('laugh.fever', '触发狂笑时刻', '戳到奶蛙笑得停不下来'); }
      save();
    }
    function endFever() {
      feverOn = false;
      meter = 0;
      root.classList.remove('fever');
    }

    var glyphAcc = 0;
    var GLYPHS = ['齁', '齁', '齁齁', '齁', '齁齁齁', '笑死'];
    function spawnGlyph() {
      if (glyphs.childElementCount > 44) return;
      var g = el('span', 'lg-glyph' + (Math.random() < 0.35 ? ' am' : ''));
      g.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      g.style.left = (Math.random() * 94).toFixed(1) + '%';
      g.style.top = (12 + Math.random() * 80).toFixed(1) + '%';
      g.style.fontSize = (16 + Math.random() * Math.random() * 46).toFixed(0) + 'px';
      g.style.setProperty('--r', (Math.random() * 24 - 12).toFixed(1) + 'deg');
      g.style.setProperty('--d', (1.2 + Math.random() * 0.9).toFixed(2) + 's');
      g.addEventListener('animationend', function () { g.remove(); });
      glyphs.appendChild(g);
    }

    /* ------------------------------- buying ------------------------------- */
    function buy(i) {
      var it = items[i];
      var u = it.u;
      if (!unlocked(u, i)) { flashNo(it); return; }
      var c = costFor(u, buyN);
      if (st.pts < c) { flashNo(it); return; }
      var first = st.lv[u.k] === 0;
      st.pts -= c;
      st.lv[u.k] += buyN;
      NW.sfx.play(buyN > 1 ? 'coin' : 'pop');
      var r = it.b.getBoundingClientRect();
      NW.fx.burst(r.right - 40, r.top + r.height / 2, { count: 10, speed: 3.5, size: 7, lift: 1.5 });
      if (first) NW.toast(u.first);
      var now = Date.now();
      syncStandees(now, true);
      syncCrowd(now, true);
      if (u.k !== 'voice') ripple(G.W * (Math.random() < 0.5 ? 0 : 1), G.yF, now, 0.6);
      it.last = {};
      checkAch();
      renderShop();
      save();
    }
    function flashNo(it) {
      NW.sfx.play('fail');
      it.b.classList.remove('no'); void it.b.offsetWidth; it.b.classList.add('no');
    }

    function claimBeans() {
      var n = claimable();
      if (n <= 0) return;
      st.claimedK += n;
      st.dayClaimed += n;
      NW.addCoins(n);
      NW.sfx.play('coin');
      var r = claimBtn.getBoundingClientRect();
      NW.fx.burst(r.left + r.width / 2, r.top + r.height / 2, { count: 16, speed: 5 });
      NW.toast('兑到 ' + n + ' 颗奶豆 · 笑点还在，奶豆照拿');
      save();
      renderClaim();
    }
    function claimable() {
      if (st.day !== dayKey()) { st.day = dayKey(); st.dayClaimed = 0; }
      var avail = Math.floor(st.total / 1000) - st.claimedK;
      return Math.max(0, Math.min(avail, DAY_CAP - st.dayClaimed));
    }
    claimBtn.addEventListener('click', claimBeans);

    /* ------------------------------ rendering ----------------------------- */
    function setText(node, key, txt, cache) { if (cache[key] !== txt) { cache[key] = txt; node.textContent = txt; } }
    var hudCache = {};
    function renderHud() {
      var p = split(st.pts);
      setText(nEl, 'n', p[0], hudCache);
      setText(uEl, 'u', p[1], hudCache);
      var L = lps(), fev = feverOn ? FEVER_MULT : 1;
      var html = st.taps === 0 && st.total === 0
        ? '<em>戳它一下。它会笑到停不下来。</em>'
        : '每秒 <b>' + fmtRate(L * fev) + '</b><span class="sep"></span>每戳 <b>' + fmtRate(tapBase() * fev) + '</b><span class="sep"></span>累计 <b>' + fmt(st.total) + '</b>';
      if (hudCache.sub !== html) { hudCache.sub = html; subEl.innerHTML = html; }
    }
    function renderShop() {
      var L = lps();
      for (var i = 0; i < items.length; i++) {
        var it = items[i], u = it.u, n = st.lv[u.k], c = it.last;
        var open = unlocked(u, i);
        var cost = costFor(u, buyN);
        var can = open && st.pts >= cost;
        if (c.open !== open) {
          c.open = open;
          it.b.classList.toggle('locked', !open);
          it.nm.textContent = open ? u.name : '？？？';
          it.ds.textContent = open ? u.desc : '累计 ' + fmt(u.base * 0.4) + ' 笑点后解锁';
        }
        if (c.can !== can) { c.can = can; it.b.classList.toggle('can', can); }
        if (c.got !== (n > 0)) { c.got = n > 0; it.b.classList.toggle('got', n > 0); }
        var ef = !open ? '' : u.tap
          ? '每级每戳 +' + fmtRate(mult(n)) + ' · 现在每戳 ' + fmtRate(tapBase())
          : '每个 +' + fmtRate(u.rate * mult(n)) + '/秒' + (n ? ' · 共 ' + fmtRate(rateOf(u)) + '/秒' + (L ? '（' + Math.round(rateOf(u) / L * 100) + '%）' : '') : '');
        setText(it.ef, 'ef', ef, c);
        setText(it.c, 'c', open ? (buyN > 1 ? '×' + buyN + ' ' : '') + fmt(cost) : '—', c);
        setText(it.o, 'o', '已有 ' + n, c);
        var pr = open ? Math.min(1, st.pts / cost) : 0;
        var pw = (pr * 100).toFixed(1) + '%';
        if (c.pw !== pw) { c.pw = pw; it.pg.style.width = pw; }
      }
    }
    var claimCache = {};
    function renderClaim() {
      var n = claimable();
      var next = (Math.floor(st.total / 1000) + 1) * 1000;
      var em = st.dayClaimed >= DAY_CAP
        ? '今日已兑满 ' + DAY_CAP + ' 颗，奶蛙说明天再来'
        : n > 0
          ? '每累计 1,000 笑点可兑 1 颗 · 今日 ' + st.dayClaimed + '/' + DAY_CAP
          : '距下一颗还差 ' + fmt(next - st.total) + ' 笑点 · 今日 ' + st.dayClaimed + '/' + DAY_CAP;
      setText(claimEm, 'em', em, claimCache);
      var label = n > 0 ? '兑换奶豆 +' + n : '兑换奶豆';
      setText(claimBtn, 'b', label, claimCache);
      var dis = n <= 0;
      if (claimCache.d !== dis) { claimCache.d = dis; claimBtn.disabled = dis; }
    }
    function renderFever(now) {
      var w, l, r;
      if (feverOn) {
        var left = Math.max(0, feverUntil - now);
        w = left / FEVER_MS * 100;
        l = '狂笑时刻 ×' + FEVER_MULT;
        r = (left / 1000).toFixed(1) + ' 秒';
      } else {
        w = meter;
        l = '狂笑值';
        r = meter > 0 ? Math.floor(meter) + '%' : '连戳攒满 → 全部 ×' + FEVER_MULT;
      }
      feverFill.style.width = w.toFixed(1) + '%';
      setText(feverL, 'l', l, hudCache);
      setText(feverR, 'r', r, hudCache);
    }

    /* ------------------------------ canvases ------------------------------ */
    function paint(now) {
      var W = G.W, H = G.H;
      if (!W || !H) return;
      ctxB.clearRect(0, 0, W, H);
      ctxF.clearRect(0, 0, W, H);
      if (!imgs) return;
      var t = now / 1000;

      // back crowd
      for (var o = 0; o < drawOrder.length; o++) {
        var i = drawOrder[o];
        if (i >= crowdShown) continue;
        var c = crowd[i];
        var age = c.born ? (now - c.born) / 600 : 1;
        if (age <= 0) continue;
        var a = Math.min(1, age);
        var k = c.h / 90;
        var sh = NW.laughShake((now - c.ls) / 900);
        var bob = Math.sin(t * 1.6 + c.ph) * 0.012;
        ctxB.save();
        ctxB.globalAlpha = (0.5 + 0.5 * c.d) * a;
        ctxB.fillStyle = 'rgba(60,40,10,.16)';
        ctxB.beginPath();
        ctxB.ellipse(c.x, c.y, c.h * 0.26, c.h * 0.05, 0, 0, Math.PI * 2);
        ctxB.fill();
        ctxB.translate(c.x + sh.dx * k, c.y + sh.dy * k + (1 - a) * 10);
        ctxB.rotate(sh.rot * 1.4);
        NW.drawFrog(ctxB, imgs, 0, 0, c.h, c.ang, sh.squash * (1 + bob));
        ctxB.restore();
      }

      // front standee row
      var slots = standeeSlots();
      var shown = Math.min(standees.length, slots.max);
      var h = G.sh;
      for (var s = 0; s < shown; s++) {
        var sd = standees[s];
        var x = standeePos(s, slots);
        var sc = sd.born ? clamp((now - sd.born) / 480, 0, 1) : 1;
        if (sc <= 0) continue;
        var es = sd.born ? Math.max(0.01, easeOutBack(sc)) : 1;
        var lt = (now - sd.ls) / 900;
        var q = NW.laughShake(lt);
        var kk = h / 80;
        ctxF.save();
        ctxF.translate(x, G.yS);
        ctxF.fillStyle = 'rgba(60,40,10,.18)';
        ctxF.beginPath();
        ctxF.ellipse(0, 0, h * 0.34 * es, h * 0.06 * es, 0, 0, Math.PI * 2);
        ctxF.fill();
        ctxF.translate(q.dx * kk, 0);
        ctxF.rotate(q.rot);
        ctxF.scale(es, es);
        // acrylic plate
        var pw = h * 0.76;
        rrect(ctxF, -pw / 2, -h * 1.04, pw, h * 0.98, h * 0.12);
        ctxF.fillStyle = 'rgba(255,255,255,.34)';
        ctxF.fill();
        ctxF.lineWidth = 1;
        ctxF.strokeStyle = 'rgba(255,255,255,.9)';
        ctxF.stroke();
        // stand foot
        rrect(ctxF, -h * 0.32, -h * 0.09, h * 0.64, h * 0.09, h * 0.035);
        var gr = ctxF.createLinearGradient(0, -h * 0.09, 0, 0);
        gr.addColorStop(0, '#fffdf6'); gr.addColorStop(1, '#d8c8a6');
        ctxF.fillStyle = gr;
        ctxF.fill();
        NW.drawFrog(ctxF, imgs, 0, -h * 0.075 + q.dy * kk, h * 0.9, sd.ang, q.squash);
        ctxF.restore();
        if (lt > 0 && lt < 1) {
          ctxF.save();
          ctxF.globalAlpha = Math.sin(lt * Math.PI) * 0.9;
          ctxF.fillStyle = '#1c1a15';
          ctxF.font = 'italic 700 ' + Math.round(h * 0.26) + 'px "Noto Serif SC","Source Han Serif SC","Songti SC","STSong",serif';
          ctxF.textAlign = 'center';
          ctxF.fillText('齁', x + (s % 2 ? 6 : -6), G.yS - h * 1.08 - lt * h * 0.35);
          ctxF.restore();
        }
      }
      if (standees.length > shown && shown > 0) {
        ctxF.save();
        ctxF.fillStyle = 'rgba(28,26,21,.55)';
        ctxF.font = '600 11px -apple-system,"PingFang SC","Microsoft YaHei",sans-serif';
        ctxF.textAlign = 'right';
        ctxF.fillText('立牌 ×' + standees.length, W - 12, G.yS - h * 1.12);
        ctxF.restore();
      }
    }

    /* -------------------------------- loop -------------------------------- */
    var credited = Date.now();
    var shopAcc = 0, waveAt = 0;
    function frame() {
      if (dead) return;
      raf = requestAnimationFrame(frame);
      var now = Date.now();
      var dtFull = Math.min(OFFLINE_CAP, Math.max(0, (now - credited) / 1000));
      var prev = credited;
      credited = now;
      var dt = Math.min(dtFull, 0.1);

      // auto income (handles long hidden-tab gaps too)
      var L = lps();
      if (L > 0 && dtFull > 0) {
        var feverSec = clamp((feverUntil - prev) / 1000, 0, dtFull);
        var g = L * dtFull + L * (FEVER_MULT - 1) * feverSec;
        gain(g);
        if (dtFull > 60) NW.toast('你离开的 ' + fmtDur(dtFull) + ' 里，又笑出了 ' + fmt(g) + ' 笑点');
      }

      // fever
      if (feverOn && now >= feverUntil) endFever();
      if (!feverOn && meter > 0) meter = Math.max(0, meter - dt * (now - lastTap > 700 ? 34 : 16));
      if (feverOn) {
        glyphAcc += dt;
        while (glyphAcc > 0.085) { glyphAcc -= 0.085; spawnGlyph(); }
      }

      // ambient waves + standee laughs
      if (crowdShown > 0 && now >= waveAt) {
        waveAt = now + (feverOn ? 700 : 2600 + Math.random() * 2400);
        ripple(Math.random() < 0.5 ? -20 : G.W + 20, G.yF - G.fs * Math.random() * 0.4, now, 0.55);
      }
      for (var s = 0; s < standees.length; s++) {
        var sd = standees[s];
        if (now >= sd.next) {
          sd.next = now + (feverOn ? 500 + Math.random() * 900 : 1800 + Math.random() * 4200);
          if (now > sd.ls + 900) sd.ls = now;
        }
      }

      // counter bump
      if (bump > 0.002) {
        bump *= Math.pow(0.0009, dt);
        countEl.style.transform = 'scale(' + (1 + bump * 0.06).toFixed(4) + ')';
      } else if (bump) { bump = 0; countEl.style.transform = ''; }

      renderHud();
      renderFever(now);
      shopAcc += dt;
      if (shopAcc > 0.15) { shopAcc = 0; syncCrowd(now, true); renderShop(); renderClaim(); }
      paint(now);
    }

    /* ------------------------------- input ------------------------------- */
    center.addEventListener('pointerdown', function (e) {
      if (e.button != null && e.button > 0) return;
      e.preventDefault();
      tap(e.clientX, e.clientY);
    });
    listen(window, 'keydown', function (e) {
      if (dead || e.ctrlKey || e.metaKey || e.altKey) return;
      if (overlay) {
        if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') { e.preventDefault(); closeWelcome(); }
        return;
      }
      var tg = e.target;
      var tag = tg && tg.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (tg && tg.isContentEditable)) return;
      if (e.key === ' ' || e.key === 'Enter') {
        if (tag === 'BUTTON' && tg !== center) return; // let buttons click
        e.preventDefault();
        if (e.repeat) return;
        tap(null, null);
      } else if (/^[1-6]$/.test(e.key)) {
        if (e.repeat) return;
        buy(+e.key - 1);
      } else if (e.key === 'x' || e.key === 'X') {
        if (e.repeat) return;
        setBuyN(buyN === 1 ? 10 : 1);
      }
    });
    listen(document, 'visibilitychange', function () { if (document.hidden) save(); });
    listen(window, 'pagehide', save);

    /* ------------------------------ welcome ------------------------------ */
    var overlay = null;
    function showWelcome(sec, g, capped) {
      overlay = el('div', 'nw-overlay lg-ov');
      var p = split(g);
      var panel = el('div', 'nw-panel',
        '<div class="nw-kicker">Welcome back · 奶家人回来了</div>' +
        '<h3 class="nw-title">你不在的 ' + fmtDur(sec) + ' 里</h3>' +
        '<p>立牌们一直在齁齁齁，根本停不下来。</p>' +
        '<div class="big">+' + p[0] + '<i>' + p[1] + ' 笑点</i></div>' +
        (capped ? '<p class="cap">离线最多记 8 小时 —— 奶蛙也是要睡觉的。</p>' : '') +
        '<button type="button" class="nw-btn mochi">收下，接着笑</button>');
      var f = NW.makeFrog({ angle: 0, size: 120, shadow: false, className: 'lg-ov-frog' });
      panel.insertBefore(f, panel.firstChild);
      overlay.appendChild(panel);
      root.appendChild(overlay);
      panel.querySelector('button').addEventListener('click', closeWelcome);
      overlay.addEventListener('pointerdown', function (e) { if (e.target === overlay) closeWelcome(); });
      later(function () { if (overlay) { overlay.classList.add('show'); NW.laugh(f, { text: '齁齁齁' }); } }, 60);
    }
    function closeWelcome() {
      if (!overlay) return;
      var o = overlay;
      overlay = null;
      o.classList.remove('show');
      later(function () { o.remove(); }, 420);
      NW.sfx.play('coin');
      center.focus({ preventScroll: true });
    }

    /* ------------------------------- start ------------------------------- */
    var now0 = Date.now();
    if (st.day !== dayKey()) { st.day = dayKey(); st.dayClaimed = 0; }
    if (st.lastSeen > 0) {
      var away = (now0 - st.lastSeen) / 1000;
      var L0 = lps();
      if (away > 30 && L0 > 0) {
        var sec = Math.min(away, OFFLINE_CAP);
        var g0 = L0 * sec;
        gain(g0);
        showWelcome(sec, g0, away > OFFLINE_CAP);
      }
    }
    credited = now0;
    syncStandees(now0, false);
    syncCrowd(now0, false);
    checkAch();
    save();

    var ro = null;
    if (window.ResizeObserver) {
      ro = new ResizeObserver(function () { layout(); });
      ro.observe(root);
    }
    listen(window, 'resize', layout);
    layout();
    renderHud();
    renderShop();
    renderClaim();
    renderFever(now0);
    NW.loadImages().then(function (m) { if (dead) return; imgs = m; paint(Date.now()); });
    intervals.push(setInterval(function () { if (!dead) save(); }, 5000));
    raf = requestAnimationFrame(frame);

    return function cleanup() {
      dead = true;
      cancelAnimationFrame(raf);
      intervals.forEach(clearInterval);
      timeouts.forEach(clearTimeout);
      offs.forEach(function (f) { try { f(); } catch (e) {} });
      if (ro) ro.disconnect();
      save();
      if (st.total >= 1) NW.recordScore(ID, Math.floor(Math.log10(st.total) * 10));
      if (root.parentNode) root.parentNode.removeChild(root);
    };
  }

  NW.register({
    id: ID,
    order: 13,
    name: '齁齁齁研究所',
    en: 'Laugh Lab',
    desc: '戳一下笑一声，笑声也能生笑点',
    angle: 0,
    accent: '#f8ce46',
    mount: mount,
  });
})();
