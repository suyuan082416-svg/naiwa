/* 奶蛙出厂 · Soft-Serve Factory — pull the lever, extrude a 奶蛙. */
(function () {
  'use strict';
  var NW = window.NW;

  var CSS = [
    '.g-factory{position:absolute;inset:0;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;',
    '-webkit-tap-highlight-color:transparent;cursor:pointer;',
    'background:radial-gradient(120% 80% at 50% 0%,#fbf1df 0%,#f3e6d1 42%,#e8dcc8 72%,#ded2c0 100%);}',
    '.g-factory canvas.fc-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;}',
    /* ---- rail + ticket ---- */
    '.g-factory .fc-rail{position:absolute;left:0;right:0;top:34px;height:3px;z-index:2;pointer-events:none;',
    'background:linear-gradient(90deg,rgba(28,26,21,0) 0%,rgba(28,26,21,.26) 12%,rgba(28,26,21,.26) 88%,rgba(28,26,21,0) 100%);',
    'box-shadow:0 2px 4px rgba(28,26,21,.08);}',
    '.g-factory .fc-ticket{position:absolute;left:14px;top:6px;z-index:4;pointer-events:none;width:186px;',
    'transform-origin:50% -6px;transition:transform .5s var(--spring),opacity .4s var(--ease);}',
    '.g-factory .fc-ticket.swap{animation:fcSwap .55s var(--spring);}',
    '@keyframes fcSwap{0%{transform:rotate(2.5deg) translateY(-4px);opacity:0;}',
    '60%{transform:rotate(-1deg);opacity:1;}100%{transform:none;opacity:1;}}',
    '.g-factory .fc-paper{position:relative;background:linear-gradient(180deg,#fffdf7,#f8f1e3);',
    'border-radius:3px 3px 4px 4px;padding:13px 14px 15px;color:var(--ink);',
    'box-shadow:0 14px 26px -14px rgba(28,26,21,.5),0 2px 0 rgba(28,26,21,.05);',
    'border-top:3px dashed rgba(28,26,21,.16);font-family:var(--serif);}',
    '.g-factory .fc-paper::before{content:"";position:absolute;left:50%;top:-11px;width:38px;height:14px;transform:translateX(-50%) rotate(-2deg);',
    'background:rgba(236,158,56,.28);border-radius:2px;}',
    '.g-factory .fc-paper::after{content:"";position:absolute;left:0;right:0;bottom:-6px;height:6px;',
    'background:radial-gradient(circle at 5px 0,transparent 5px,#f8f1e3 5.6px) repeat-x;background-size:10px 6px;}',
    '.g-factory .fc-tk-top{display:flex;justify-content:space-between;align-items:baseline;font-size:8.5px;',
    'letter-spacing:.16em;color:var(--ink-3);font-family:var(--sans);font-weight:700;text-transform:uppercase;}',
    '.g-factory .fc-tk-size{display:flex;align-items:flex-end;gap:7px;margin-top:7px;}',
    '.g-factory .fc-tk-size b{font-family:var(--serif);font-size:26px;line-height:.95;letter-spacing:-.02em;}',
    '.g-factory .fc-tk-size span{font-family:var(--serif);font-size:14px;font-variant-numeric:tabular-nums;',
    'color:var(--ink-2);padding-bottom:2px;}',
    '.g-factory .fc-tk-tags{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px;min-height:0;}',
    '.g-factory .fc-tk-tags em{font-style:normal;font-family:var(--sans);font-size:9.5px;font-weight:700;letter-spacing:.1em;',
    'padding:2px 7px;border-radius:999px;border:1px solid rgba(28,26,21,.22);color:var(--ink-2);}',
    '.g-factory .fc-tk-tags em.hot{border-color:transparent;background:var(--rose);color:#fff;}',
    '.g-factory .fc-tk-tags em.turn{border-color:transparent;background:var(--jade);color:#0f2418;}',
    '.g-factory .fc-tk-meta{margin-top:9px;border-top:1px dotted rgba(28,26,21,.22);padding-top:7px;',
    'font-size:10px;line-height:1.65;color:var(--ink-2);font-variant-numeric:tabular-nums;display:flex;justify-content:space-between;gap:6px;}',
    /* ---- hud ---- */
    '.g-factory .fc-hud{position:absolute;right:12px;top:8px;z-index:4;display:flex;gap:8px;pointer-events:none;text-align:right;}',
    '.g-factory .fc-cell{background:rgba(255,252,245,.6);border:1px solid rgba(255,255,255,.75);border-radius:14px;',
    'padding:6px 11px 7px;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);min-width:58px;}',
    '.g-factory .fc-cell .nw-kicker{display:block;font-size:8.5px;letter-spacing:.2em;}',
    '.g-factory .fc-cell b{font-family:var(--serif);font-size:20px;line-height:1.1;font-variant-numeric:tabular-nums;display:block;',
    'transition:transform .3s var(--spring);}',
    '.g-factory .fc-cell b.pop{transform:scale(1.18);}',
    '.g-factory .fc-cell.fc-lives b{letter-spacing:.12em;font-size:15px;line-height:1.35;}',
    '.g-factory .fc-cell.fc-lives b i{font-style:normal;opacity:.22;transition:opacity .3s,color .3s;}',
    '.g-factory .fc-cell.fc-lives b i.on{opacity:1;color:var(--rose);}',
    '.g-factory .fc-cell.fc-time b.warn{color:var(--rose);}',
    /* ---- hint ---- */
    '.g-factory .fc-hint{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);z-index:4;pointer-events:none;',
    'font-size:10.5px;letter-spacing:.22em;color:rgba(28,26,21,.4);transition:opacity .35s var(--ease);white-space:nowrap;}',
    '.g-factory .fc-hint.off{opacity:0;}',
    /* ---- grade stamp ---- */
    '.g-factory .fc-stamp{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%) scale(.6) rotate(-8deg);z-index:5;',
    'pointer-events:none;font-family:var(--serif);font-weight:700;font-size:clamp(26px,5.4vw,44px);letter-spacing:.08em;',
    'padding:6px 20px;border:3px solid currentColor;border-radius:10px;opacity:0;}',
    '.g-factory .fc-stamp.show{animation:fcStamp 1.15s var(--spring) forwards;}',
    '@keyframes fcStamp{0%{opacity:0;transform:translate(-50%,-50%) scale(1.7) rotate(-2deg);}',
    '18%{opacity:1;transform:translate(-50%,-50%) scale(.94) rotate(-8deg);}',
    '40%{transform:translate(-50%,-50%) scale(1) rotate(-8deg);}',
    '78%{opacity:1;}100%{opacity:0;transform:translate(-50%,-54%) scale(1) rotate(-8deg);}}',
    /* ---- overlays ---- */
    '.g-factory .fc-overlay{position:absolute;inset:0;display:grid;place-items:center;padding:16px;z-index:8;}',
    '.g-factory .fc-overlay[hidden]{display:none;}',
    '.g-factory .fc-overlay .nw-panel{max-width:410px;padding:26px 24px 24px;}',
    '.g-factory .fc-en{font-size:9px;letter-spacing:.34em;color:var(--ink-3);font-weight:700;text-transform:uppercase;}',
    '.g-factory .fc-title{font-size:clamp(25px,4.4vw,34px);margin:8px 0 12px;}',
    '.g-factory .fc-rule{font-size:13px;line-height:1.85;color:var(--ink-2);margin:0 0 16px;}',
    '.g-factory .fc-rule b{color:var(--ink);font-weight:700;}',
    '.g-factory .fc-keys{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-bottom:18px;}',
    '.g-factory .fc-keys span{font-size:10.5px;letter-spacing:.1em;color:var(--ink-2);padding:4px 10px;border-radius:999px;',
    'border:1px solid var(--line);background:rgba(255,255,255,.5);font-variant-numeric:tabular-nums;}',
    /* receipt */
    '.g-factory .fc-receipt{font-family:var(--serif);text-align:left;color:var(--ink);}',
    '.g-factory .fc-receipt h3{text-align:center;font-size:17px;letter-spacing:.24em;margin:0 0 2px;font-weight:700;}',
    '.g-factory .fc-receipt .fc-sub{text-align:center;font-family:var(--sans);font-size:9px;letter-spacing:.22em;',
    'color:var(--ink-3);text-transform:uppercase;margin-bottom:12px;}',
    '.g-factory .fc-rline{display:flex;justify-content:space-between;gap:10px;font-size:12.5px;line-height:2;',
    'font-variant-numeric:tabular-nums;border-bottom:1px dotted rgba(28,26,21,.18);}',
    '.g-factory .fc-rline b{font-weight:700;}',
    '.g-factory .fc-rline.total{border-bottom:none;font-size:16px;padding-top:6px;}',
    '.g-factory .fc-rnote{text-align:center;font-size:10px;color:var(--ink-3);letter-spacing:.16em;margin:12px 0 16px;}',
    '.g-factory .fc-actions{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;}',
    '@media (max-width:520px){.g-factory .fc-ticket{width:150px;left:10px;}',
    '.g-factory .fc-tk-size b{font-size:21px;}.g-factory .fc-tk-size span{font-size:12px;}',
    '.g-factory .fc-cell{min-width:50px;padding:5px 9px 6px;}.g-factory .fc-cell b{font-size:17px;}',
    '.g-factory .fc-overlay .nw-panel{padding:22px 18px 20px;}.g-factory .fc-hud{gap:6px;right:8px;}}',
    '@media (prefers-reduced-motion:reduce){.g-factory *{animation-duration:.01ms !important;transition-duration:.01ms !important;}}'
  ].join('');

  function injectCSS() {
    if (document.getElementById('style-factory')) return;
    var s = document.createElement('style');
    s.id = 'style-factory';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  NW.register({
    id: 'factory', order: 8, name: '奶蛙出厂', en: 'Soft-Serve Factory',
    desc: '按住拉杆，挤出刚刚好的奶蛙', angle: 22.5, accent: '#efe0c2',
    mount: function (root) {
      injectCSS();
      root.classList.add('g-factory');

      var cv = el('canvas', 'fc-canvas');
      var ctx = cv.getContext('2d');
      var rail = el('div', 'fc-rail');
      var ticket = el('div', 'fc-ticket');
      var paper = el('div', 'fc-paper',
        '<div class="fc-tk-top"><span>Naiwa Soft-Serve</span><span class="fc-no">#001</span></div>' +
        '<div class="fc-tk-size"><b class="fc-size">中杯</b><span class="fc-pct">62%</span></div>' +
        '<div class="fc-tk-tags"></div>' +
        '<div class="fc-tk-meta"><span class="fc-mline1"></span><span class="fc-mline2"></span></div>');
      ticket.appendChild(paper);
      var hud = el('div', 'fc-hud',
        '<div class="fc-cell fc-lives"><span class="nw-kicker">失误</span><b><i class="on">●</i><i class="on">●</i><i class="on">●</i></b></div>' +
        '<div class="fc-cell fc-clock"><span class="nw-kicker">剩余</span><b>60</b></div>' +
        '<div class="fc-cell fc-points"><span class="nw-kicker">得分</span><b>0</b></div>');
      var hint = el('div', 'fc-hint', '按住 · 松手');
      var stamp = el('div', 'fc-stamp');

      var intro = el('div', 'fc-overlay fc-intro');
      intro.appendChild(el('div', 'nw-panel',
        '<div class="fc-en">Naiwa World · No.08</div>' +
        '<h2 class="nw-title fc-title">奶蛙出厂</h2>' +
        '<p class="fc-rule">奶蛙不是生出来的，是<b>挤</b>出来的——齁。<br>' +
        '按住 <b>屏幕 / 空格</b> 拉杆，奶油螺旋落上华夫盘，奶蛙从底下一点点冒出来。<br>' +
        '看右边刻度，在 <b>绿色带</b> 里松手 = 完美出厂。<br>' +
        '挤爆会溢出，记一次失误；三次失误或 60 秒到点就下班。<br>' +
        '<b>双份</b>拉两次 · <b>转身款</b>看转盘角度 · <b>加急</b>别磨蹭。</p>' +
        '<div class="fc-keys"><span>按住 = 出杯</span><span>松手 = 断开</span><span>奶豆 = 合计 ÷ 3</span></div>' +
        '<button class="nw-btn mochi fc-start" type="button">开始班次</button>'));

      var res = el('div', 'fc-overlay fc-result', '');
      res.hidden = true;

      root.appendChild(cv); root.appendChild(rail); root.appendChild(ticket);
      root.appendChild(hud); root.appendChild(hint); root.appendChild(stamp);
      root.appendChild(intro); root.appendChild(res);

      var q = function (sel) { return root.querySelector(sel); };
      var ui = {
        ticket: ticket, size: q('.fc-size'), pct: q('.fc-pct'), tags: q('.fc-tk-tags'),
        no: q('.fc-no'), m1: q('.fc-mline1'), m2: q('.fc-mline2'),
        clock: hud.querySelector('.fc-clock b'), points: hud.querySelector('.fc-points b'),
        lives: hud.querySelectorAll('.fc-lives b i'), hint: hint, stamp: stamp,
        intro: intro, result: res
      };
      /* ---------------- sizing ---------------- */
      var W = 360, H = 640, DPR = 1;
      var L = {};

      function layout() {
        W = Math.max(240, root.clientWidth || 360);
        H = Math.max(320, root.clientHeight || 640);
        DPR = Math.min(2, window.devicePixelRatio || 1);
        cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        var compact = W < 520;
        var counterY = Math.round(H - Math.max(74, Math.min(150, H * 0.19)));
        var hoodW = Math.round(Math.min(compact ? W * 0.42 : W * 0.3, 330, H * 0.36));
        var hoodH = Math.round(hoodW * (223 / 360));
        var nozzleY = Math.round(Math.max(compact ? 150 + hoodH * 0.55 : 76 + hoodH * 0.4, Math.min(H * 0.3, counterY - 180)));
        var plateR = Math.round(Math.min(compact ? W * 0.2 : W * 0.13, 86));
        var baseY = counterY + Math.max(4, Math.round(plateR * 0.08));
        L = {
          cx: Math.round(W / 2),
          counterY: counterY,
          nozzleY: nozzleY,
          hoodW: hoodW,
          hoodH: hoodH,
          plateR: plateR,
          baseY: baseY,
          maxH: Math.max(60, baseY - nozzleY - 6),
          gaugeX: Math.round(W - (compact ? 30 : 42)),
          gaugeTop: Math.round(nozzleY - 6),
          gaugeBot: counterY - Math.round(compact ? 8 : 14)
        };
        L.gaugeH = Math.max(60, L.gaugeBot - L.gaugeTop);
      }

      /* ---------------- game state ---------------- */
      var SIZES = [{ k: 'S', cn: '小杯', t: 38 }, { k: 'M', cn: '中杯', t: 58 }, { k: 'L', cn: '大杯', t: 76 }];
      var TOL = 7, GOOD = 17, PMAX = 104;
      var FONT_SERIF = '"Noto Serif SC","Source Han Serif SC","Songti SC","STSong",serif';
      var FONT_SANS = '-apple-system,"PingFang SC","Microsoft YaHei","Segoe UI",sans-serif';

      var imgs = null, hoodImg = null, dead = false;
      var raf = 0, lastT = 0, bootTimer = 0;
      var mode = 'intro';            // intro | play | result
      var score = 0, strikes = 0, perfect = 0, made = 0, tips = 0;
      var shiftLeft = 60, orderNo = 0;
      var order = null, stage = 0, orderT = 0;
      var hold = false, fill = 0, holdT = 0, ang = 0, wob = 0;
      var phase = 'idle';            // idle | extrude | pop | slide | spill
      var phaseT = 0, popSq = 1, slideX = 0;
      var motes = [], notes = [], spill = [];
      var shakeT = 0;

      function rnd(a, b) { return a + Math.random() * (b - a); }
      function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
      function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
      // fill grows with df/dt = 30 + 0.36·f  →  seconds needed to reach f
      function timeTo(f) { return Math.log(1 + 0.36 * f / 30) / 0.36; }

      function makeOrder() {
        orderNo++;
        var s = pick(SIZES);
        var o = {
          size: s.k, cn: s.cn, target: clamp(Math.round(s.t + rnd(-4, 5)), 26, 86),
          stages: [], special: '', rush: 0, angT: null, angV: null
        };
        var r = Math.random();
        if (orderNo > 1 && r < 0.22) { o.special = 'double'; }
        else if (orderNo > 1 && r < 0.42) { o.special = 'turn'; o.angT = pick([90, 135, 180, 180]); }
        else if (orderNo > 1 && r < 0.6) { o.special = 'rush'; o.rush = 5; }
        if (o.special === 'double') {
          o.target = clamp(o.target + 8, 50, 90);
          o.stages = [o.target - 28, o.target];
        } else {
          o.stages = [o.target];
        }
        // the turntable reaches the requested angle near (not exactly at) the requested size
        if (o.special === 'turn') o.angV = o.angT / timeTo(o.target) * rnd(0.88, 1.12);
        stage = 0;
        order = o; orderT = 0;
        ui.no.textContent = '#' + ('00' + orderNo).slice(-3);
        ui.size.textContent = o.size + ' ' + o.cn;
        ui.pct.textContent = o.stages[o.stages.length - 1] + '%';
        var tags = '';
        if (o.special === 'double') tags += '<em class="turn">双份 ' + o.stages[0] + '% → ' + o.stages[1] + '%</em>';
        if (o.special === 'turn') tags += '<em class="turn">转身款 ' + o.angT + '°</em>';
        if (o.special === 'rush') tags += '<em class="hot">加急 ' + o.rush + 's</em>';
        if (!tags) tags = '<em>标准款</em>';
        ui.tags.innerHTML = tags;
        ui.m1.textContent = '第 ' + orderNo + ' 单';
        ui.m2.textContent = o.special === 'double' ? '分两次拉' : (o.special === 'turn' ? '要背影，齁' : (o.special === 'rush' ? '赶时间' : '得意款'));
        ui.ticket.classList.remove('swap');
        void ui.ticket.offsetWidth;
        ui.ticket.classList.add('swap');
      }

      function setHud() {
        ui.points.textContent = score + tips;
        var left = Math.max(0, Math.ceil(shiftLeft));
        ui.clock.textContent = left;
        ui.clock.classList.toggle('warn', left <= 10);
        for (var i = 0; i < ui.lives.length; i++) ui.lives[i].classList.toggle('on', i < 3 - strikes);
        hint.classList.toggle('off', mode !== 'play');
        if (order && order.special === 'rush' && mode === 'play') {
          ui.m2.textContent = '剩 ' + Math.max(0, Math.ceil(order.rush - orderT)) + ' 秒';
        }
        hint.textContent = hold ? '松开 · 断开奶油'
          : (order && order.special === 'turn' ? '按住 · 转到 ' + order.angT + '° 再松手'
            : (order && order.special === 'double' && stage === 1 ? '再拉一次' : '按住 · 挤出奶蛙'));
      }

      function bump(node) {
        node.classList.remove('pop'); void node.offsetWidth; node.classList.add('pop');
      }

      function cheer(x, y, text, hue) {
        notes.push({ x: x, y: y, t: 0, life: 1.5, text: text, hue: hue || '#1c1a15' });
      }

      function doLaugh() {
        var fx = L.cx, fy = L.baseY - L.maxH * clamp(fill, 20, 100) / 100 * 0.6;
        var r = root.getBoundingClientRect ? root.getBoundingClientRect() : { left: 0, top: 0 };
        if (typeof NW.laugh === 'function') {
          try { NW.laugh({ x: r.left + fx, y: r.top + fy }); } catch (e) { NW.sfx.play('squish'); }
        } else if (typeof NW.sfx.play === 'function') { NW.sfx.play('squish'); }
        shakeT = 0.72;
        cheer(fx + rnd(6, 34), fy - 12, pick(['齁齁齁', '齁齁齁齁', '笑死']), '#8a6a12');
      }

      /* ---------------- judging ---------------- */
      function gradeOf(ad) { return ad <= TOL ? 2 : ad <= GOOD ? 1 : 0; }

      function angDiff() {
        var d = Math.abs((ang - order.angT) % 360);
        return Math.min(d, 360 - d);
      }
      function angNear() { return !!order && order.angT != null && angDiff() <= 26; }

      function finishOrder(g, pts, label) {
        var o = order;
        var tip = g === 2 ? 14 : g === 1 ? 7 : 2;
        if (o.special === 'turn' && g >= 1 && angNear()) { pts += 45; tip += 10; }
        if (o.special === 'rush') { pts += 30; tip += 8; }
        score += pts; tips += tip; made++;
        ui.stamp.textContent = label;
        ui.stamp.style.color = g === 2 ? '#4e9b60' : g === 1 ? '#b6822a' : '#a4796a';
        ui.stamp.classList.remove('show'); void ui.stamp.offsetWidth; ui.stamp.classList.add('show');
        bump(ui.points);
        if (g === 2) { perfect++; doLaugh(); }
        else if (g === 1) { NW.sfx.play('pop'); cheer(L.cx + 26, L.baseY - L.maxH * 0.8, '还行齁', '#8a6a12'); }
        else { NW.sfx.play('squish'); cheer(L.cx + 20, L.baseY - L.maxH * 0.7, '勉强…', '#a4796a'); }
        if (o.special === 'turn' && g >= 1 && angNear()) {
          NW.award('factory.turn', '转身款师傅', '完成一张转身款订单');
          cheer(L.cx + 58, L.baseY - L.maxH * 0.95, '背影成交', '#3f7d52');
        }
        phase = 'pop'; phaseT = 0; popSq = 1; hold = false;
        setHud();
      }

      function failStrike(reason) {
        if (mode !== 'play' || phase === 'spill') return;
        strikes++;
        NW.sfx.play('fail');
        cheer(L.cx, L.baseY - L.maxH * 0.72, reason, '#b45a5a');
        shakeT = 0.5;
        setHud();
        phase = 'spill'; phaseT = 0;
        for (var i = 0; i < 16; i++) {
          spill.push({ x: L.cx + rnd(-16, 16), y: L.baseY - rnd(10, L.maxH * 0.95), vx: rnd(-130, 130), vy: rnd(-170, -20), r: rnd(3, 11), t: 0 });
        }
        if (strikes >= 3) endShift();
      }

      function release() {
        if (mode !== 'play' || phase !== 'extrude') { hold = false; setHud(); return; }
        hold = false;
        var o = order, tgt = o.stages[stage];
        var diff = fill - tgt, ad = Math.abs(diff);
        if (diff > GOOD) { failStrike('溢出来了齁'); setHud(); return; }
        var g = gradeOf(ad);
        if (o.special === 'turn' && g >= 1 && !angNear()) g = 0;
        if (stage < o.stages.length - 1) {
          stage++; phase = 'idle'; wob = 0;
          cheer(L.cx + 34, L.baseY - L.maxH * 0.85, '第一段', '#3f7d52');
          NW.sfx.play('tap'); setHud(); return;
        }
        if (g === 2) finishOrder(2, 100 + Math.round((1 - ad / TOL) * 40), '完美');
        else if (g === 1) finishOrder(1, 64 + Math.round((1 - (ad - TOL) / (GOOD - TOL)) * 24), '不错');
        else finishOrder(0, 20 + Math.round((1 - clamp((ad - GOOD) / (tgt + 1), 0, 1)) * 10), '勉强');
        setHud();
      }

      function nextOrder() {
        fill = 0; hold = false; ang = 0; holdT = 0; stage = 0; wob = 0;
        makeOrder(); phase = 'idle'; phaseT = 0; slideX = 0; setHud();
      }

      /* ---------------- shift lifecycle ---------------- */
      function startShift() {
        if (dead) return;
        mode = 'play'; score = 0; strikes = 0; perfect = 0; made = 0; tips = 0;
        shiftLeft = 60; orderNo = 0; spill = []; notes = []; slideX = 0;
        ui.result.hidden = true; ui.intro.hidden = true; ui.stamp.classList.remove('show');
        nextOrder();
        NW.sfx.play('whoosh');
      }

      function endShift() {
        if (mode !== 'play') return;
        mode = 'result'; hold = false;
        var total = score + tips;
        var prevBest = NW.best('factory');
        var rec = NW.recordScore('factory', total);
        var beans = Math.floor(total / 3);
        if (beans > 0) NW.addCoins(beans);
        NW.award('factory.shift', '第一个班次', '完成第一个班次');
        if (perfect >= 10) NW.award('factory.perfect10', '十只完美', '一个班次 10 个完美');
        NW.sfx.play(total > 0 ? 'win' : 'fail');
        var d = new Date();
        var stampTime = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
        var who = (NW.profile && NW.profile.name) || '奶家人';
        var line = function (k, v) { return '<div class="fc-rline"><span>' + k + '</span><b>' + v + '</b></div>'; };
        var verdict = perfect >= 10 ? '齁齁齁，门面级师傅，奶蛙本蛙都服了'
          : perfect >= 5 ? '手稳得离谱，笑死，再来一班'
          : strikes >= 3 ? '奶油喷了一地，奶蛙表示：无语'
          : '下班打卡成功，齁';
        ui.result.innerHTML =
          '<div class="nw-panel"><div class="fc-receipt">' +
            '<h3>出 厂 单</h3>' +
            '<div class="fc-sub">Naiwa Soft-Serve · ' + stampTime + ' · ' + who.replace(/[<>&"]/g, '') + '</div>' +
            line('出厂奶蛙', made + ' 只') +
            line('完美 / 失误', perfect + ' / ' + strikes) +
            line('出杯得分', score) +
            line('小费罐', '+' + tips) +
            line('合计', total + (rec && rec.isNew && total > prevBest ? ' · 新纪录' : '')) +
            '<div class="fc-rline total"><span>奶豆</span><b>+' + beans + '</b></div>' +
            '<div class="fc-rnote">最佳 ' + Math.max(prevBest, total) + ' · ' + verdict + '</div>' +
          '</div><div class="fc-actions">' +
            '<button class="nw-btn mochi fc-again" type="button">再来一次</button>' +
            '<button class="nw-btn ghost fc-back" type="button">歇一会儿</button>' +
          '</div></div>';
        ui.result.hidden = false;
        setHud();
        ui.result.querySelector('.fc-again').addEventListener('click', function (e) { e.stopPropagation(); startShift(); });
        ui.result.querySelector('.fc-back').addEventListener('click', function (e) {
          e.stopPropagation(); ui.result.hidden = true; ui.intro.hidden = false; mode = 'intro'; setHud();
        });
      }
      /* ---------------- input ---------------- */
      function canPull() {
        return mode === 'play' && (phase === 'idle' || phase === 'extrude');
      }

      function press() {
        if (!canPull() || hold) return;
        hold = true;
        if (phase === 'idle') { phase = 'extrude'; wob = 0; }
        NW.sfx.play('tap');
        setHud();
      }

      function unpull() {
        if (!hold) return;
        release();
      }

      function onDown(e) {
        if (e.button != null && e.button !== 0) return;
        e.preventDefault();
        if (mode !== 'play') return;
        press();
      }
      function onUp(e) {
        if (e) e.preventDefault();
        unpull();
      }
      function onKeyDown(e) {
        if (e.code === 'Space' || e.key === ' ' || e.key === 'Spacebar' || e.code === 'Enter') {
          if (mode === 'intro' || mode === 'result') return;
          e.preventDefault();
          if (!e.repeat) press();
        }
      }
      function onKeyUp(e) {
        if (e.code === 'Space' || e.key === ' ' || e.key === 'Spacebar' || e.code === 'Enter') {
          if (mode === 'intro' || mode === 'result') return;
          e.preventDefault();
          unpull();
        }
      }

      root.addEventListener('pointerdown', onDown);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
      window.addEventListener('blur', onUp);
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);

      intro.querySelector('.fc-start').addEventListener('pointerdown', function (e) { e.stopPropagation(); });
      intro.querySelector('.fc-start').addEventListener('click', function (e) { e.stopPropagation(); startShift(); });

      /* ---------------- resize ---------------- */
      var ro = null;
      function onResize() { layout(); }
      if (window.ResizeObserver) {
        ro = new ResizeObserver(onResize);
        ro.observe(root);
      } else {
        window.addEventListener('resize', onResize);
      }

      /* ---------------- update ---------------- */
      function update(dt) {
        if (shakeT > 0) shakeT = Math.max(0, shakeT - dt);

        if (mode === 'play') {
          shiftLeft -= dt;
          if (order && order.special === 'rush' && phase !== 'slide' && phase !== 'pop' && phase !== 'spill') {
            orderT += dt;
            if (orderT >= order.rush) failStrike('超时了齁');
          }
          if (shiftLeft <= 0) { shiftLeft = 0; endShift(); }
        }

        if (phase === 'extrude') {
          if (hold) {
            holdT += dt;
            fill = Math.min(PMAX, fill + (30 + fill * 0.36) * dt);
            if (order && order.angT != null) ang = (order.angV || 66) * holdT;
            wob = Math.sin(holdT * 17) * 0.035 * Math.min(1, holdT * 4);
            if (fill >= PMAX - 0.01) { hold = false; failStrike('溢出来了齁'); }
          } else { phase = 'idle'; wob = 0; }
        } else if (phase === 'pop') {
          phaseT += dt;
          popSq = 1 - 0.18 * Math.sin(Math.min(1, phaseT / 0.26) * Math.PI);
          if (phaseT > 0.34) { phase = 'slide'; phaseT = 0; slideX = 0; NW.sfx.play('coin'); }
        } else if (phase === 'slide') {
          phaseT += dt;
          var k = Math.min(1, phaseT / 0.62);
          slideX = k * k * Math.max(120, W * 0.6 - L.cx + L.plateR);
          if (phaseT > 0.7) {
            nextOrder();
            if (mode === 'play') NW.sfx.play('pop');
          }
        } else if (phase === 'spill') {
          phaseT += dt;
          if (phaseT > 0.9 && mode === 'play' && strikes < 3) nextOrder();
        }

        for (var i = spill.length - 1; i >= 0; i--) {
          var s = spill[i];
          s.t += dt; s.vy += 900 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
          if (s.y > L.baseY + 4) { s.y = L.baseY + 4; s.vy *= -0.32; s.vx *= 0.6; s.r *= 0.9; }
          if (s.t > 2.4) spill.splice(i, 1);
        }
        for (var j = notes.length - 1; j >= 0; j--) {
          var n = notes[j]; n.t += dt; n.y -= 26 * dt;
          if (n.t > n.life) notes.splice(j, 1);
        }
        if (mode === 'play') setHudIfChanged();
      }

      var hudSig = '';
      function setHudIfChanged() {
        var sig = score + '|' + tips + '|' + Math.ceil(shiftLeft) + '|' + strikes + '|' + (order && order.rush ? Math.ceil(order.rush - orderT) : '');
        if (sig !== hudSig) { hudSig = sig; setHud(); }
      }

      /* ---------------- draw ---------------- */
      var TAU = Math.PI * 2;

      function rr(c, x, y, w, h, r) {
        r = Math.min(r, w / 2, h / 2);
        c.beginPath();
        c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
        c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
        c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y);
        c.closePath();
      }

      function drawCounter(t) {
        var y = L.counterY, hgt = H - y;
        var g = ctx.createLinearGradient(0, y, 0, H);
        g.addColorStop(0, '#f6ecd9'); g.addColorStop(0.1, '#ece0c9');
        g.addColorStop(0.55, '#d9cbb2'); g.addColorStop(1, '#c4b59c');
        ctx.fillStyle = g;
        ctx.fillRect(0, y, W, hgt);
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        ctx.fillRect(0, y, W, 2);
        // brushed steel sheen
        var sg = ctx.createLinearGradient(0, y, W, y + 18);
        sg.addColorStop(0, 'rgba(255,255,255,.32)');
        sg.addColorStop(0.4, 'rgba(255,255,255,.03)');
        sg.addColorStop(0.7, 'rgba(255,255,255,.22)');
        sg.addColorStop(1, 'rgba(255,255,255,.02)');
        ctx.fillStyle = sg;
        ctx.fillRect(0, y + 2, W, Math.min(20, hgt * 0.4));
        // conveyor belt strip to the right of the plate
        var bx = L.cx + L.plateR * 0.75, bw = W - bx - 6;
        if (bw > 24) {
          ctx.save();
          ctx.strokeStyle = 'rgba(28,26,21,.2)';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(bx, y - 3); ctx.lineTo(W, y - 3); ctx.stroke();
          ctx.fillStyle = 'rgba(28,26,21,.55)';
          var step = 22, off = (t * 0.05) % step;
          for (var i = 0; i < bw / step + 2; i++) {
            var px = bx + i * step - off;
            if (px < bx || px > W - 2) continue;
            ctx.globalAlpha = 0.16 + 0.1 * Math.sin(i);
            ctx.beginPath(); ctx.moveTo(px, y - 4); ctx.lineTo(px + 7, y - 1); ctx.lineTo(px, y + 2); ctx.closePath(); ctx.fill();
          }
          ctx.globalAlpha = 1;
          ctx.restore();
        }
      }

      function drawHood() {
        if (!hoodImg || !hoodImg.width) return;
        var x = L.cx - L.hoodW / 2, y = L.nozzleY - L.hoodH;
        ctx.save();
        ctx.globalAlpha = 0.18;
        ctx.fillStyle = '#3a3226';
        ctx.beginPath(); ctx.ellipse(L.cx, y + L.hoodH * 0.5, L.hoodW * 0.44, L.hoodH * 0.42, 0, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.drawImage(hoodImg, x, y, L.hoodW, L.hoodH);
        ctx.restore();
      }

      function drawPlate(t) {
        var py = L.counterY + Math.max(4, L.plateR * 0.08);
        var rx = L.plateR, ry = Math.max(7, L.plateR * 0.27);
        ctx.save();
        ctx.fillStyle = 'rgba(28,26,21,.16)';
        ctx.beginPath(); ctx.ellipse(L.cx, py + ry * 0.5, rx * 1.02, ry * 1.02, 0, 0, TAU); ctx.fill();
        var g = ctx.createLinearGradient(L.cx - rx, py - ry, L.cx + rx, py + ry);
        g.addColorStop(0, '#f3c775'); g.addColorStop(0.45, '#e7ae52'); g.addColorStop(1, '#cf9339');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(L.cx, py, rx, ry, 0, 0, TAU); ctx.fill();
        ctx.save();
        ctx.beginPath(); ctx.ellipse(L.cx, py, rx * 0.94, ry * 0.88, 0, 0, TAU); ctx.clip();
        ctx.strokeStyle = 'rgba(120,78,26,.35)'; ctx.lineWidth = 1.1;
        var n = 9;
        for (var i = -n; i <= n; i++) {
          var o = (i / n) * rx;
          ctx.beginPath(); ctx.moveTo(L.cx + o - rx, py - ry); ctx.lineTo(L.cx + o + rx, py + ry); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(L.cx + o - rx, py + ry); ctx.lineTo(L.cx + o + rx, py - ry); ctx.stroke();
        }
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(L.cx, py, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.85); ctx.stroke();
        ctx.restore();
        return py - ry * 0.35;
      }

      function creamRibbon(y0, y1, t, thick) {
        var steps = 26, amp = thick * 0.55;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(L.cx - thick / 2, y0);
        for (var i = 0; i <= steps; i++) {
          var k = i / steps, yy = y0 + (y1 - y0) * k;
          var xx = L.cx + Math.sin(k * 7.4 + t * 5) * amp * k;
          if (i === 0) ctx.lineTo(xx, yy); else ctx.lineTo(xx, yy);
        }
        for (var j = steps; j >= 0; j--) {
          var k2 = j / steps, yy2 = y0 + (y1 - y0) * k2;
          var xx2 = L.cx + thick / 2 + Math.sin(k2 * 7.4 + t * 5) * amp * k2;
          ctx.lineTo(xx2, yy2);
        }
        ctx.closePath();
        var g = ctx.createLinearGradient(L.cx - thick, 0, L.cx + thick, 0);
        g.addColorStop(0, '#e6d3a8'); g.addColorStop(0.28, '#fffdf3');
        g.addColorStop(0.6, '#f7ebcf'); g.addColorStop(1, '#dcc79b');
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = 'rgba(180,150,96,.42)'; ctx.lineWidth = 0.9; ctx.stroke();
        // spiral shading
        ctx.strokeStyle = 'rgba(190,158,102,.3)'; ctx.lineWidth = 1;
        ctx.beginPath();
        for (var s = 0; s <= 90; s++) {
          var kk = s / 90, y3 = y0 + (y1 - y0) * kk;
          var x3 = L.cx + Math.sin(kk * 7.4 + t * 5) * thick * 0.5 * kk;
          if (s === 0) ctx.moveTo(x3, y3); else ctx.lineTo(x3, y3);
        }
        ctx.stroke();
        ctx.restore();
      }

      // cream is always drawn BEHIND the sprite — it never covers the frog
      function drawCream(t, bottomY, fillH, flowing) {
        // coiled base resting on the plate
        var coilN = Math.max(1, Math.min(4, fillH / 34));
        for (var i = 0; i < coilN; i++) {
          var cy = bottomY - i * 9;
          var cw = L.plateR * (0.5 - i * 0.06);
          var g = ctx.createLinearGradient(L.cx - cw, cy, L.cx + cw, cy);
          g.addColorStop(0, '#e2cda1'); g.addColorStop(0.3, '#fffdf5'); g.addColorStop(1, '#dfc99b');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.ellipse(L.cx, cy, Math.max(6, cw), Math.max(3, cw * 0.2), 0, 0, TAU); ctx.fill();
        }
        var topY = bottomY - fillH;
        if (topY < L.nozzleY) topY = L.nozzleY;
        var thick = clamp(10 + fillH * 0.11, 9, 30);
        if (flowing) {
          creamRibbon(L.nozzleY, Math.max(L.nozzleY + 2, topY + thick * 0.6), t, thick);
          // swirl cap peeking out behind the frog's head where the ribbon lands
          var gy = ctx.createRadialGradient(L.cx - thick * 0.3, topY, 1, L.cx, topY, thick * 1.1);
          gy.addColorStop(0, '#fffdf5'); gy.addColorStop(1, '#efe0c2');
          ctx.fillStyle = gy;
          ctx.beginPath(); ctx.ellipse(L.cx, topY + thick * 0.45, thick * 0.78, thick * 0.5, 0, 0, TAU); ctx.fill();
        } else if (phase === 'idle') {
          // paused between pulls (双份): a short drip hangs from the nozzle
          creamRibbon(L.nozzleY, L.nozzleY + 10 + Math.sin(t * 3) * 2, t * 0.3, 10);
        }
      }

      function drawFrogSprite(t) {
        if (!imgs || !imgs.front) return;
        var bottomY = L.baseY;
        var hFull = Math.max(16, L.maxH * clamp(fill, 0, 100) / 100);
        var h = hFull, sx = 0;
        if (phase === 'pop') h = hFull * (2 - popSq) * (1 - 0.06 * Math.sin(phaseT * 18));
        if (phase === 'slide') sx = slideX;
        var sq = 1;
        if (phase === 'extrude' && hold) sq = 1 + wob;
        if (phase === 'pop') sq = popSq;
        if (phase === 'slide') sq = 1 + Math.sin(phaseT * 14) * 0.04;
        var shakeX = 0, shakeR = 0;
        if (shakeT > 0 && phase !== 'slide') {
          var k = shakeT / 0.72;
          shakeX = Math.sin(shakeT * 62) * 2.2 * k;
          shakeR = Math.sin(shakeT * 55) * 0.032 * k;
        }
        ctx.save();
        // rising clip rect: the frog is revealed bottom-up out of the soft-serve
        ctx.beginPath();
        ctx.rect(-60, bottomY - hFull - 4, W + 120, hFull + 10);
        ctx.clip();
        ctx.translate(L.cx + sx + shakeX, bottomY);
        if (shakeR) ctx.rotate(shakeR);
        NW.drawFrog(ctx, imgs, 0, 0, h, ang, sq);
        ctx.restore();
      }

      function drawGauge(t) {
        var x = L.gaugeX, top = L.gaugeTop, bot = L.gaugeBot, hh = L.gaugeH;
        var SCALE = 104;
        function yOf(v) { return bot - clamp(v, 0, SCALE) / SCALE * hh; }
        ctx.save();
        ctx.fillStyle = 'rgba(255,252,245,.62)';
        rr(ctx, x - 13, top - 10, 26, hh + 20, 13); ctx.fill();
        ctx.strokeStyle = 'rgba(28,26,21,.1)'; ctx.lineWidth = 1; ctx.stroke();
        // ticks
        for (var v = 0; v <= SCALE; v += 10) {
          var ty = yOf(v);
          ctx.strokeStyle = v % 50 === 0 ? 'rgba(28,26,21,.3)' : 'rgba(28,26,21,.13)';
          ctx.beginPath(); ctx.moveTo(x - 9, ty); ctx.lineTo(x - (v % 50 === 0 ? 2 : 5.5), ty); ctx.stroke();
        }
        if (order && mode !== 'intro') {
          var tgt = order.stages[stage];
          // ok zone
          var y1 = yOf(tgt + GOOD), y2 = yOf(tgt - GOOD);
          ctx.fillStyle = 'rgba(236,158,56,.14)';
          rr(ctx, x - 7.5, y1, 15, Math.max(3, y2 - y1), 4); ctx.fill();
          // perfect band
          var p1 = yOf(tgt + TOL), p2 = yOf(tgt - TOL);
          ctx.fillStyle = 'rgba(101,196,123,.55)';
          rr(ctx, x - 7.5, p1, 15, Math.max(2.5, p2 - p1), 3); ctx.fill();
          // target label
          ctx.font = '700 9px ' + FONT_SANS;
          ctx.fillStyle = 'rgba(28,26,21,.55)';
          ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
          ctx.fillText(tgt + '%', x - 15, (p1 + p2) / 2);
          // fill track
          var fy = yOf(fill);
          var grad = ctx.createLinearGradient(0, bot, 0, top);
          grad.addColorStop(0, 'rgba(248,206,70,.5)'); grad.addColorStop(1, 'rgba(236,158,56,.85)');
          ctx.fillStyle = grad;
          rr(ctx, x - 3.5, fy, 7, Math.max(0, bot - fy), 3.5); ctx.fill();
          // needle
          ctx.fillStyle = '#1c1a15';
          ctx.beginPath();
          ctx.moveTo(x + 13, fy); ctx.lineTo(x + 5, fy - 4); ctx.lineTo(x + 5, fy + 4); ctx.closePath(); ctx.fill();
        }
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '700 8px ' + FONT_SANS; ctx.fillStyle = 'rgba(28,26,21,.4)';
        ctx.fillText('满', x, top - 2);
        ctx.restore();
      }

      function drawDial(t) {
        if (!order || order.angT == null || mode !== 'play') return;
        var r = Math.max(15, Math.min(20, W * 0.045));
        var cx = L.gaugeX, cy = Math.max(r + 14, L.gaugeTop - r - 22);
        var ok = angNear();
        ctx.save();
        ctx.fillStyle = 'rgba(255,252,245,.72)';
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
        ctx.strokeStyle = ok ? 'rgba(101,196,123,.9)' : 'rgba(28,26,21,.14)';
        ctx.lineWidth = ok ? 2 : 1; ctx.stroke();
        var a = (ang - 90) * Math.PI / 180;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
        ctx.fillStyle = ok ? '#3f8e58' : '#1c1a15';
        ctx.beginPath(); ctx.moveTo(r * 0.62, 0); ctx.lineTo(-r * 0.3, -r * 0.34); ctx.lineTo(-r * 0.3, r * 0.34); ctx.closePath(); ctx.fill();
        ctx.restore();
        ctx.font = '700 10px ' + FONT_SERIF; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = ok ? '#3f8e58' : 'rgba(28,26,21,.62)';
        ctx.fillText(Math.round(((ang % 360) + 360) % 360) + '°', cx, cy - r - 8);
        ctx.font = '700 8.5px ' + FONT_SANS;
        ctx.fillStyle = ok ? '#3f8e58' : 'rgba(28,26,21,.4)';
        ctx.fillText('目标 ' + order.angT + '°', cx, cy + r + 9);
        ctx.restore();
      }

      function drawNotes() {
        ctx.save();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        for (var i = 0; i < notes.length; i++) {
          var n = notes[i], k = n.t / n.life;
          ctx.globalAlpha = k < 0.15 ? k / 0.15 : (1 - k) / 0.85;
          ctx.font = '700 ' + Math.round(15 + (1 - k) * 7) + 'px ' + FONT_SERIF;
          ctx.fillStyle = n.hue;
          ctx.fillText(n.text, n.x, n.y);
        }
        ctx.restore();
      }

      function drawSpill() {
        if (phase === 'spill') {
          // comedic splat puddle on the plate
          var k = Math.min(1, phaseT / 0.25), fade = phaseT > 0.6 ? Math.max(0, 1 - (phaseT - 0.6) / 0.3) : 1;
          var pw = L.plateR * (0.6 + 0.7 * k), ph = Math.max(6, pw * 0.22);
          ctx.save();
          ctx.globalAlpha = fade;
          var g = ctx.createRadialGradient(L.cx - pw * 0.2, L.baseY - ph * 0.4, 2, L.cx, L.baseY, pw);
          g.addColorStop(0, '#fffdf5'); g.addColorStop(0.7, '#f3e5c6'); g.addColorStop(1, '#e2cfa6');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.ellipse(L.cx, L.baseY, pw, ph, 0, 0, TAU); ctx.fill();
          for (var b = 0; b < 5; b++) {
            var bx = L.cx + Math.cos(b * 1.7) * pw * 0.8, by = L.baseY + Math.sin(b * 2.3) * ph * 0.6;
            ctx.beginPath(); ctx.arc(bx, by, ph * (0.5 + 0.2 * (b % 3)) * k, 0, TAU); ctx.fill();
          }
          // drooping drip from the nozzle
          var dl = (L.baseY - L.nozzleY) * (0.25 + 0.5 * k);
          creamRibbon(L.nozzleY, L.nozzleY + dl * fade, phaseT, 14);
          ctx.restore();
        }
        ctx.save();
        for (var i = 0; i < spill.length; i++) {
          var s = spill[i];
          ctx.fillStyle = 'rgba(250,243,222,' + Math.max(0, 1 - s.t / 2.4) + ')';
          ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
        }
        ctx.restore();
      }

      function drawMotes(t) {
        ctx.save();
        for (var i = 0; i < motes.length; i++) {
          var m = motes[i];
          var x = ((m.x * W + Math.sin(t * 0.0004 + m.p) * 12) % W + W) % W;
          var y = ((m.y * H - t * 0.006 * m.s) % H + H) % H;
          ctx.globalAlpha = m.a * (0.55 + 0.45 * Math.sin(t * 0.0016 + m.p * 3));
          ctx.fillStyle = m.c;
          ctx.beginPath(); ctx.arc(x, y, m.r, 0, TAU); ctx.fill();
        }
        ctx.restore();
      }

      function draw(ts) {
        ctx.clearRect(0, 0, W, H);
        if (!motes.length) {
          for (var i = 0; i < 18; i++) {
            motes.push({ x: Math.random(), y: Math.random(), r: rnd(1, 2.6), s: rnd(0.4, 2), a: rnd(0.08, 0.26), p: rnd(0, 6.28), c: Math.random() < 0.5 ? '#ecb357' : '#f8ce46' });
          }
        }
        var t = ts / 1000;
        drawMotes(ts);
        drawCounter(ts);
        drawPlate(ts);

        if (mode !== 'play') {
          // showroom frog resting on the plate behind the panels
          if (imgs && imgs.front) NW.drawFrog(ctx, imgs, L.cx, L.baseY, L.maxH * 0.62, 0, 1 + Math.sin(t * 1.6) * 0.012);
        } else if (fill > 0.5 && phase !== 'spill') {
          var fh = L.maxH * Math.min(fill, 100) / 100;
          if (phase !== 'slide') drawCream(t, L.baseY, fh, phase === 'extrude' && hold);
          drawFrogSprite(ts);
        } else if (phase === 'extrude' && hold) {
          creamRibbon(L.nozzleY, L.nozzleY + 6, t, 11);
        }
        drawHood();
        drawGauge(ts);
        drawDial(ts);
        drawSpill();
        drawNotes();
      }
      /* ---------------- main loop ---------------- */
      function frame(ts) {
        if (dead) return;
        raf = requestAnimationFrame(frame);
        var dt = lastT ? Math.min(0.05, (ts - lastT) / 1000) : 0.016;
        lastT = ts;
        update(dt);
        draw(ts);
      }

      /* ---------------- boot ---------------- */
      layout();
      setHud();
      NW.loadImages().then(function (list) {
        if (dead) return;
        imgs = list; hoodImg = list.hood;
        if (!raf) raf = requestAnimationFrame(frame);
      }).catch(function () { if (!dead && !raf) raf = requestAnimationFrame(frame); });
      bootTimer = setTimeout(function () { if (!dead && !raf) raf = requestAnimationFrame(frame); }, 60);

      /* ---------------- cleanup ---------------- */
      return function cleanup() {
        dead = true;
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        clearTimeout(bootTimer);
        if (ro) { ro.disconnect(); ro = null; } else { window.removeEventListener('resize', onResize); }
        root.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        window.removeEventListener('blur', onUp);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        spill.length = 0; notes.length = 0; motes.length = 0;
        imgs = null; hoodImg = null;
        root.classList.remove('g-factory');
      };
    }
  });
})();
