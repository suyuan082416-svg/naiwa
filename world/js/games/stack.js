/* 叠叠奶蛙 · Mochi Tower — tower stacking with the 奶蛙 dispenser. */
(function () {
  'use strict';
  var NW = window.NW;
  var CSS = [
    '.g-stack{position:absolute;inset:0;overflow:hidden;overflow:clip;touch-action:none;cursor:pointer;',
    'background:radial-gradient(120% 90% at 50% 8%,#fbe3bb 0%,#f3d9c0 38%,#e7cfc4 70%,#d9c4c8 100%);',
    '-webkit-tap-highlight-color:transparent;user-select:none;}',
    '.g-stack canvas{position:absolute;inset:0;width:100%;height:100%;display:block;}',
    '.g-stack .st-hud{position:absolute;left:0;top:0;right:0;display:flex;align-items:flex-start;justify-content:space-between;',
    'gap:12px;padding:14px 18px;pointer-events:none;z-index:3;color:var(--ink);}',
    '.g-stack .st-hud .nw-kicker{display:block;font-size:10px;letter-spacing:.24em;}',
    '.g-stack .st-score b{font-family:var(--serif);font-size:34px;line-height:1;font-variant-numeric:tabular-nums;letter-spacing:-.02em;display:block;',
    'transition:transform .3s var(--spring);}',
    '.g-stack .st-score b.pop{transform:scale(1.22);}',
    '.g-stack .st-mid{text-align:center;padding-top:4px;}',
    '.g-stack .st-combo{display:inline-flex;align-items:center;gap:7px;height:26px;padding:0 12px;border-radius:999px;',
    'background:rgba(255,252,245,.66);border:1px solid rgba(255,255,255,.8);backdrop-filter:blur(10px);',
    '-webkit-backdrop-filter:blur(10px);font-size:11.5px;font-weight:700;letter-spacing:.06em;color:var(--ink-2);',
    'opacity:0;transform:translateY(-6px) scale(.9);transition:opacity .3s var(--ease),transform .4s var(--spring);}',
    '.g-stack .st-combo.on{opacity:1;transform:none;color:#a8641a;}',
    '.g-stack .st-hud{transition:color .8s var(--ease);}',
    '.g-stack.night .st-hud{color:#f5efe3;}',
    '.g-stack.night .st-hud .nw-kicker{color:rgba(245,239,227,.6);}',
    '.g-stack.night .st-combo{background:rgba(20,22,31,.55);border-color:rgba(248,206,70,.28);}',
    '.g-stack.night .st-combo.on{color:#f8ce46;}',
    '.g-stack .st-combo i{width:6px;height:6px;border-radius:50%;background:var(--amber);display:block;}',
    '.g-stack .st-right{text-align:right;}',
    '.g-stack .st-right b{font-family:var(--serif);font-size:17px;font-variant-numeric:tabular-nums;}',
    '.g-stack .st-overlay{position:absolute;inset:0;display:grid;place-items:center;padding:18px;z-index:6;}',
    '.g-stack .st-overlay[hidden]{display:none;}',
    '.g-stack .st-rule b{color:var(--ink);font-weight:700;}',
    '.g-stack .st-stats{display:flex;gap:10px;justify-content:center;margin:4px 0 20px;}',
    '.g-stack .st-stat{flex:1;border-radius:16px;background:rgba(255,255,255,.55);border:1px solid rgba(255,255,255,.8);padding:10px 6px;}',
    '.g-stack .st-stat span{display:block;font-size:10px;letter-spacing:.16em;color:var(--ink-3);text-transform:uppercase;font-weight:600;}',
    '.g-stack .st-stat b{font-family:var(--serif);font-size:22px;font-variant-numeric:tabular-nums;display:block;margin-top:3px;}',
    '.g-stack .st-hint{font-size:11px;letter-spacing:.18em;color:var(--ink-3);margin-top:14px;}',
    '.g-stack .st-en{font-size:11px;letter-spacing:.3em;text-transform:uppercase;color:var(--ink-3);font-weight:600;}',
    '.g-stack .st-title{font-size:32px;margin:6px 0 10px;}',
    '.g-stack .st-rule{font-size:13.5px;line-height:1.75;color:var(--ink-2);margin:0 0 18px;}',
    '.g-stack .st-deco{position:absolute;right:max(4%,calc(50% - 560px));bottom:-4%;z-index:7;pointer-events:none;',
    'transition:opacity .6s var(--ease),transform .8s var(--spring);}',
    '.g-stack .st-deco .nw-frog{--size:min(40vh,280px);cursor:pointer;}',
    '.g-stack.playing .st-deco{opacity:0;transform:translateY(30%) scale(.88);}',
    '.g-stack.playing .st-deco .nw-frog{pointer-events:none !important;}',
    '@media (max-width:860px){.g-stack .st-deco{right:auto;left:50%;bottom:-18%;z-index:1;transform:translateX(-50%);}',
    '.g-stack .st-deco .nw-frog{pointer-events:none !important;}',
    '.g-stack.playing .st-deco{transform:translateX(-50%) translateY(30%) scale(.88);}}',
    '@media (max-width:480px){.g-stack .st-score b{font-size:28px;}.g-stack .st-title{font-size:26px;}',
    '.g-stack .st-rule{font-size:12.5px;margin:12px 0 16px;}.g-stack .nw-panel{padding:24px 20px;}',
    '.g-stack .st-right b{font-size:15px;}}',
    '@media (prefers-reduced-motion:reduce){.g-stack *{transition-duration:.01ms !important;}}'
  ].join('');

  function injectCSS() {
    if (document.getElementById('style-stack')) return;
    var s = document.createElement('style');
    s.id = 'style-stack'; s.textContent = CSS;
    document.head.appendChild(s);
  }

  NW.register({
    id: 'stack',
    order: 1,
    name: '叠叠奶蛙',
    en: 'Mochi Tower',
    desc: '叠高一点，再高一点，齁齁齁',
    angle: 22.5,
    accent: '#ec9e38',
    mount: function (el) {
      injectCSS();

      var root = document.createElement('div');
      root.className = 'g-stack';
      root.innerHTML =
        '<canvas class="st-canvas"></canvas>' +
        '<div class="st-deco" aria-hidden="true"></div>' +
        '<div class="st-hud">' +
          '<div class="st-score"><span class="nw-kicker">层数 0</span><b>0</b></div>' +
          '<div class="st-mid"><div class="st-combo"><i></i><span>完美 连击 0</span></div></div>' +
          '<div class="st-right"><span class="nw-kicker">最佳</span><b>0</b></div>' +
        '</div>' +
        '<div class="st-overlay">' +
          '<div class="nw-panel">' +
            '<div class="st-en">Naiwa World</div>' +
            '<h2 class="nw-title st-title">叠叠奶蛙</h2>' +
            '<p class="st-rule">奶蛙挂在软冰机下晃来晃去，点一下就掉。<br>' +
              '踩准下面那只的头就叠成，<b>正中靶心</b> +2。<br>' +
              '歪太多会怎样？叠了就知道，齁齁齁。</p>' +
            '<div class="st-stats">' +
              '<div class="st-stat"><span>最佳</span><b data-best>0</b></div>' +
              '<div class="st-stat"><span>上次</span><b data-last>0</b></div>' +
            '</div>' +
            '<button class="nw-btn mochi" data-start>开始叠，齁齁齁</button>' +
            '<div class="st-hint">点击 · 轻触 · 空格 · Esc 收工</div>' +
          '</div>' +
        '</div>';
      el.appendChild(root);

      var deco = root.querySelector('.st-deco');
      var decoFrog = NW.makeFrog({ angle: 22.5, shadow: false, pokeable: true });
      decoFrog.style.pointerEvents = 'auto';
      deco.appendChild(decoFrog);

      var canvas = root.querySelector('canvas');
      var ctx = canvas.getContext('2d');
      var scoreEl = root.querySelector('.st-score b');
      var scoreKicker = root.querySelector('.st-score .nw-kicker');
      var bestEl = root.querySelector('.st-right b');
      var comboEl = root.querySelector('.st-combo');
      var comboText = comboEl.querySelector('span');
      var overlay = root.querySelector('.st-overlay');
      var panel = overlay.querySelector('.nw-panel');


      var W = 1, H = 1, DPR = 1;
      var imgs = null, alive = true, raf = 0, last = 0;
      var state = 'intro';      // intro | ready | fall | over | done
      var frogs = [];           // {x, angle, t} stacked, index 0 = base
      var debris = [];
      var game = null;

      // ---------- sizing ----------
      function resize() {
        var r = el.getBoundingClientRect();
        W = Math.max(240, r.width || 360);
        H = Math.max(320, r.height || 480);
        DPR = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = Math.round(W * DPR);
        canvas.height = Math.round(H * DPR);
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        if (game) layout();
      }

      function layout() {
        var g = game;
        g.h = Math.max(48, Math.min(H * 0.135, 132, W * 0.26));
        g.bodyW = g.h * 0.62;
        g.step = g.h * 0.84;
        g.anchorY = H * 0.8;
        // dispenser hangs below the HUD; frog head tucked under the nozzle
        g.hoodH = g.h * 1.5 * (223 / 360);
        g.nozzleY = Math.max(76, H * 0.11) + g.hoodH;
        g.hangFeet = g.nozzleY + g.h * 0.95;
        g.margin = g.h * 0.75 + 10;
        g.sway = 0; g.swayV = 0; g.wob = 0; g.lean = 0;
        for (var i = 0; i < frogs.length; i++) {
          frogs[i].x = Math.max(g.margin, Math.min(W - g.margin, frogs[i].x));
        }
        if (game.hx != null) game.hx = Math.max(g.margin, Math.min(W - g.margin, game.hx));
      }

      // ---------- geometry ----------
      function camTarget() {
        var g = game;
        if (!frogs.length) return g.camTop;
        return -(frogs.length - 1) * g.step;
      }

      function stackScreenY(i) {
        var g = game;
        return g.anchorY + ((-i * g.step) - g.camTop);
      }

      // ---------- game lifecycle ----------
      function newGame() {
        var g = game = {
          camTop: 0, h: 80, bodyW: 50, step: 67, anchorY: 0, hangFeet: 0, margin: 30,
          sway: 0, swayV: 0, wob: 0, lean: 0, t: 0,
          dir: 1, hx: 0, hangAngle: 0, dropX: 0, fy: 0, fvy: 0, fangle: 0,
          placed: 0, score: 0, perfects: 0, streak: 0, bestStreak: 0,
          toppleT: 0, overDelay: 0, messages: [], bokeh: []
        };
        layout();
        frogs = [{ x: W / 2, angle: 0, t: 9 }];
        g.camTop = camTarget();
        g.hx = g.margin + (W - g.margin * 2) * 0.5;
        g.hangAngle = 0;
        g.fy = g.hangFeet;
        debris = [];
        buildBokeh();
        state = 'ready';
        root.classList.add('playing');
        root.classList.remove('night');
        scoreEl.textContent = '0';
        scoreKicker.textContent = '层数 0';
        bestEl.textContent = String(NW.best('stack'));
        comboEl.classList.remove('on');
        overlay.hidden = true;

      }

      function buildBokeh() {
        var r = NW.rng(7);
        var arr = [];
        for (var i = 0; i < 16; i++) {
          arr.push({
            x: r() * W, y: r() * H, r: 16 + r() * 58,
            sp: 4 + r() * 12, ph: r() * 6.28, a: 0.05 + r() * 0.13, warm: r() > 0.45
          });
        }
        game.bokeh = arr;
      }

      function drop() {
        if (state !== 'ready') return;
        var g = game;
        state = 'fall';
        g.dropX = g.hx;
        g.fy = g.hangFeet;
        g.fvy = 0;
        g.fangle = g.hangAngle;
        NW.sfx.play('whoosh');
      }

      function land() {
        var g = game;
        var top = frogs[frogs.length - 1];
        var off = g.dropX - top.x;
        var aw = Math.abs(off);

        if (aw > g.bodyW * 0.5) { topple(off); return; }

        var perfect = aw <= g.bodyW * 0.06;
        frogs.push({ x: g.dropX, angle: g.fangle, t: 0, laugh: 1 });
        g.placed++;
        var ty = stackScreenY(frogs.length - 1);

        // jelly squash impulse
        g.sway += perfect ? 0.55 : 1;
        g.wob += 0.016 + Math.min(0.05, aw / g.bodyW * 0.07);

        if (perfect) {
          g.perfects++; g.streak++;
          g.bestStreak = Math.max(g.bestStreak, g.streak);
          g.score += 2;
          pushMsg('完美 +2', g.dropX, ty - g.h * 1.1, '#ec9e38');
          var rc = canvas.getBoundingClientRect();
          NW.fx.burst(rc.left + g.dropX, rc.top + ty - g.h * 0.5, {
            count: 12, shape: 'star', colors: ['#f8ce46', '#ec9e38', '#fff3c4'],
            speed: 260, size: 12
          });
          laughAt(g.dropX, ty - g.h * 0.5, '齁齁齁！');
          if (g.streak === 5) NW.award('stack.perfect5', '笑到脱力', '连续 5 次正中靶心');
        } else {
          g.streak = 0;
          laughAt(g.dropX, ty - g.h * 0.5, null);
        }
        g.score += 1;

        if (g.placed === 25) NW.award('stack.25', '奶蛙摩天楼', '叠到 25 层，齁齁齁');
        else if (g.placed === 10) NW.award('stack.10', '有点东西', '叠到 10 层');
        root.classList.toggle('night', g.placed >= 8);

        scoreEl.textContent = String(g.score);
        scoreKicker.textContent = '层数 ' + g.placed;
        scoreEl.classList.remove('pop'); void scoreEl.offsetWidth; scoreEl.classList.add('pop');
        updateCombo();

        // centre-of-mass drift check
        var sum = 0;
        for (var i = 0; i < frogs.length; i++) sum += frogs[i].x;
        var com = sum / frogs.length - frogs[0].x;
        g.lean = Math.max(-1, Math.min(1, com / (g.bodyW * 0.9)));
        if (Math.abs(com) > g.bodyW * 0.44) { topple(com); return; }

        state = 'ready';
        g.hx = Math.max(g.margin, Math.min(W - g.margin, g.hx));
        if (g.dir === 0) g.dir = 1;
      }

      function pushMsg(text, x, y, color) {
        game.messages.push({ text: text, x: x, y: y, t: 0, color: color || '#1c1a15' });
      }

      /** 奶蛙 signature laugh: float "齁齁齁" beside a canvas point. */
      function laughAt(cx, cy, text) {
        var g = game;
        var rc = canvas.getBoundingClientRect();
        var pt = { x: rc.left + cx, y: rc.top + cy - g.h * 0.4 };
        if (typeof NW.laugh === 'function') {
          NW.laugh(pt, text ? { text: text } : {});
        } else {
          NW.sfx.play('squish');
          if (text) pushMsg(text, cx + g.bodyW * 0.72, cy, '#d08a1e');
        }
      }

      function updateCombo() {
        var s = game.streak;
        if (s >= 2) {
          comboText.textContent = '完美 连击 ' + s;
          comboEl.classList.add('on');
        } else {
          comboEl.classList.remove('on');
        }
      }

      function topple(forceX) {
        var g = game;
        if (state === 'over') return;
        state = 'over';
        g.toppleT = 0;
        NW.sfx.play('fail');
        var dirSign = forceX >= 0 ? 1 : -1;
        var r = NW.rng(frogs.length * 31 + 5);
        debris = [];
        for (var i = 0; i < frogs.length; i++) {
          var f = frogs[i];
          var y = stackScreenY(i);
          debris.push({
            x: f.x, y: y, h: g.h, angle: f.angle, rot: 0,
            vx: dirSign * (30 + r() * 190) + (r() - 0.5) * 90,
            vy: -(70 + r() * 160) - i * 6,
            vr: (r() - 0.5) * 9 + dirSign * 2.4,
            t: 0
          });
        }
        if (g.hx != null) {
          debris.push({
            x: g.hx, y: g.hangFeet, h: g.h, angle: g.hangAngle, rot: 0,
            vx: (r() - 0.5) * 160, vy: -120, vr: (r() - 0.5) * 10, t: 0
          });
        }
        frogs = [];
        g.overDelay = 0.9;
      }

      function finish() {
        var g = game;
        var res = NW.recordScore('stack', g.score);
        var coins = Math.max(0, g.score);
        if (coins) NW.addCoins(coins);
        bestEl.textContent = String(res.best);
        panel.innerHTML =
          '<div class="st-en">结果</div>' +
          '<h2 class="nw-title st-title">' + (g.placed >= 20 ? '笑到塔都塌了' : (g.placed >= 8 ? '哗啦，全倒了' : '这个高度…也行吧')) + '</h2>' +
          '<div class="st-stats">' +
            '<div class="st-stat"><span>得分</span><b>' + g.score + '</b></div>' +
            '<div class="st-stat"><span>层数</span><b>' + g.placed + '</b></div>' +
            '<div class="st-stat"><span>完美</span><b>' + g.perfects + '</b></div>' +
          '</div>' +
          '<p class="st-rule">进账 <b>' + coins + ' 奶豆</b>' +
            (res.isNew ? ' · <b>新纪录，齁齁齁</b>' : ' · 纪录 ' + res.best) + '</p>' +
          '<button class="nw-btn mochi" data-start>再叠一次</button>' +
          '<div class="st-hint">点击 · 轻触 · 空格</div>';
        overlay.hidden = false;
        root.classList.remove('playing');
        panel.querySelector('[data-start]').addEventListener('click', newGame);
        NW.store.set('stack.seen', true);
        NW.store.set('stack.last', g.score);
      }

      // ---------- update ----------
      function update(dt) {
        var g = game;
        if (!g) return;
        g.t += dt;

        if (state === 'ready' || state === 'fall') {
          var sp = W * 0.30 + g.placed * (W * 0.016);
          sp = Math.min(sp, W * 0.86);
          if (state === 'ready') {
            g.hx += g.dir * sp * dt;
            if (g.hx < g.margin) { g.hx = g.margin; g.dir = 1; }
            if (g.hx > W - g.margin) { g.hx = W - g.margin; g.dir = -1; }
            g.hangAngle += dt * 52;
          }
          // camera easing
          g.camTop += (camTarget() - g.camTop) * (1 - Math.exp(-9 * dt));
        } else if (state === 'over') {
          g.camTop += (camTarget() - g.camTop) * (1 - Math.exp(-9 * dt));
        }

        if (state === 'fall') {
          var acc = g.h * 46;
          g.fvy += acc * dt;
          g.fy += g.fvy * dt;
          g.fangle += dt * 60;
          var landY = stackScreenY(frogs.length - 1) - g.step;
          if (g.fy >= landY) {
            g.fy = landY;
            land();
          }
        }

        // wobble spring
        var k = 26, damp = 5.2;
        g.swayV = (g.swayV || 0) - k * g.sway * dt - damp * g.swayV * dt;
        g.sway += g.swayV * dt;
        g.wob *= Math.exp(-2.4 * dt);

        // squash + laugh timers
        for (var i = 0; i < frogs.length; i++) {
          var f = frogs[i];
          if (f.t < 1) f.t = Math.min(1, f.t + dt / 0.55);
          if (f.laugh > 0) f.laugh = Math.max(0, f.laugh - dt / 0.8);
        }

        // messages
        for (var m = g.messages.length - 1; m >= 0; m--) {
          var msg = g.messages[m];
          msg.t += dt; msg.y -= dt * 46;
          if (msg.t > 1.1) g.messages.splice(m, 1);
        }

        // bokeh drift
        for (var b = 0; b < g.bokeh.length; b++) {
          var bo = g.bokeh[b];
          bo.y -= bo.sp * dt;
          bo.x += Math.sin(g.t * 0.4 + bo.ph) * 5 * dt;
          if (bo.y < -bo.r * 2) { bo.y = H + bo.r * 2; bo.x = Math.random() * W; }
        }


        // debris physics
        if (debris.length) {
          for (var d = 0; d < debris.length; d++) {
            var p = debris[d];
            p.vy += 1500 * dt;
            p.x += p.vx * dt; p.y += p.vy * dt;
            p.rot += p.vr * dt; p.t += dt;
          }
          debris = debris.filter(function (q) { return q.y < H + q.h * 1.6; });
        }
        if (state === 'over') {
          if (g.overDelay > 0) g.overDelay -= dt;
          if (!debris.length && g.overDelay <= 0) { state = 'done'; finish(); }
        }
      }

      // ---------- render ----------
      function lerp(a, b, t) { return a + (b - a) * t; }
      function mix(c1, c2, t) {
        return 'rgb(' + Math.round(lerp(c1[0], c2[0], t)) + ',' +
          Math.round(lerp(c1[1], c2[1], t)) + ',' +
          Math.round(lerp(c1[2], c2[2], t)) + ')';
      }

      function drawBackground(t) {
        var duskA = [252, 227, 187], duskB = [240, 209, 193], duskC = [214, 191, 198];
        var nightA = [36, 40, 58], nightB = [24, 26, 40], nightC = [16, 18, 28];
        var grd = ctx.createLinearGradient(0, 0, W * 0.25, H);
        grd.addColorStop(0, mix(duskA, nightA, t));
        grd.addColorStop(0.52, mix(duskB, nightB, t));
        grd.addColorStop(1, mix(duskC, nightC, t));
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, W, H);

        // warm glow low on the horizon, cools with height
        var glow = ctx.createRadialGradient(W * 0.5, H * 1.02, 10, W * 0.5, H * 1.02, H * 0.9);
        glow.addColorStop(0, 'rgba(248,206,70,' + (0.34 * (1 - t * 0.55)) + ')');
        glow.addColorStop(1, 'rgba(248,206,70,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);

        // sun sinking
        var sy = H * (0.30 + t * 0.34);
        var sg = ctx.createRadialGradient(W * 0.72, sy, 2, W * 0.72, sy, H * 0.22);
        sg.addColorStop(0, 'rgba(255,244,206,' + (0.75 * (1 - t * 0.8)) + ')');
        sg.addColorStop(1, 'rgba(255,244,206,0)');
        ctx.fillStyle = sg;
        ctx.fillRect(0, 0, W, H);

        // bokeh
        for (var i = 0; i < game.bokeh.length; i++) {
          var b = game.bokeh[i];
          var col = b.warm ? '255,224,150' : '245,239,227';
          var a = b.a * (0.5 + t * 0.7);
          var rg = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
          rg.addColorStop(0, 'rgba(' + col + ',' + a + ')');
          rg.addColorStop(0.62, 'rgba(' + col + ',' + a * 0.55 + ')');
          rg.addColorStop(1, 'rgba(' + col + ',0)');
          ctx.fillStyle = rg;
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.2832); ctx.fill();
        }
      }

      function drawFrogAt(x, yFeet, h, angle, squash, rot) {
        if (rot) {
          ctx.save();
          ctx.translate(x, yFeet);
          ctx.rotate(rot);
          NW.drawFrog(ctx, imgs, 0, 0, h, angle, squash);
          ctx.restore();
        } else {
          NW.drawFrog(ctx, imgs, x, yFeet, h, angle, squash);
        }
      }

      function squashOf(f) {
        if (f.t >= 1) return 1;
        var s = 1 - 0.30 * Math.exp(-f.t * 6.5) * Math.cos(f.t * 15);
        return s;
      }

      function drawTower() {
        var g = game;
        if (!frogs.length) return;
        var len = Math.max(1, frogs.length - 1);
        // accumulated imbalance → pendulum sway of the upper part of the tower
        var lean = g.lean * 0.07 + (g.wob * Math.sin(g.t * 11) + g.sway * 0.02);
        lean = Math.max(-0.16, Math.min(0.16, lean));
        for (var i = 0; i < frogs.length; i++) {
          var f = frogs[i];
          var y = stackScreenY(i);
          var up = i / len;
          var x = f.x + Math.sin(lean * up * up) * (i * g.step);
          if (y < -g.h * 2.2 || y > H + g.h * 2.2) continue;
          // soft contact shadow
          var sh = ctx.createRadialGradient(x, y - g.h * 0.05, 1, x, y - g.h * 0.05, g.bodyW * 0.8);
          sh.addColorStop(0, 'rgba(60,40,10,.18)');
          sh.addColorStop(1, 'rgba(60,40,10,0)');
          ctx.fillStyle = sh;
          ctx.beginPath();
          ctx.ellipse(x, y - g.h * 0.05, g.bodyW * 0.52, g.h * 0.14, 0, 0, 6.2832);
          ctx.fill();
          // 齁齁齁 tremble right after a hit: tiny jitter, sprite itself untouched
          var jx = 0, jrot = lean * up * 0.3, jsq = squashOf(f);
          if (f.laugh > 0) {
            var lt = 1 - f.laugh;
            var shake = typeof NW.laughShake === 'function'
              ? NW.laughShake(lt)
              : { dx: Math.sin(lt * 46) * 2.2 * (1 - lt), dy: 0, rot: Math.sin(lt * 41) * 0.035 * (1 - lt), squash: 1 + Math.sin(lt * 46) * 0.05 * (1 - lt) };
            jx = shake.dx; jrot += shake.rot; jsq *= shake.squash;
          }
          drawFrogAt(x + jx, y, g.h, f.angle, jsq, jrot);
        }
      }

      function drawDebris() {
        for (var i = 0; i < debris.length; i++) {
          var p = debris[i];
          drawFrogAt(p.x, p.y, p.h, p.angle, 1, p.rot);
        }
      }

      function drawDispenser() {
        var g = game;
        if (!imgs || !imgs.hood) return;
        var hw = g.h * 1.5;
        var hh = hw * (223 / 360);
        var nozzleY = g.nozzleY;
        var x = g.hx;
        var top = frogs.length ? frogs[frogs.length - 1] : null;
        var dOff = top ? Math.abs(x - top.x) : 999;
        var perfect = state === 'ready' && dOff <= g.bodyW * 0.06;
        var near = state === 'ready' && dOff <= g.bodyW * 0.2;

        // soft glow beneath the dispenser
        var gl = ctx.createRadialGradient(x, nozzleY, 2, x, nozzleY, g.h * 1.5);
        gl.addColorStop(0, perfect ? 'rgba(248,206,70,.5)' : 'rgba(255,255,255,.3)');
        gl.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gl;
        ctx.beginPath(); ctx.arc(x, nozzleY, g.h * 1.5, 0, 6.2832); ctx.fill();

        // guide line down to the stack top
        if (state === 'ready') {
          ctx.save();
          ctx.globalAlpha = perfect ? 0.66 : 0.26;
          ctx.strokeStyle = perfect ? '#d08a1e' : 'rgba(28,26,21,.7)';
          ctx.lineWidth = perfect ? 2.2 : 1.3;
          ctx.setLineDash(near ? [3, 6] : [5, 8]);
          ctx.beginPath();
          ctx.moveTo(x, g.hangFeet + 4);
          ctx.lineTo(x, g.anchorY - g.step - g.h * 0.08);
          ctx.stroke();
          ctx.restore();
          if (perfect) {
            ctx.save();
            ctx.strokeStyle = 'rgba(236,158,56,.85)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(x, g.anchorY - g.step, g.bodyW * 0.62, g.h * 0.15, 0, 0, 6.2832);
            ctx.stroke();
            ctx.restore();
          }
        }

        // hanging frog under the nozzle (turntable preview)
        if (state === 'ready') {
          drawFrogAt(x, g.hangFeet, g.h, g.hangAngle, 1 + Math.sin(g.t * 2.8) * 0.014, 0);
        }

        ctx.save();
        ctx.shadowColor = 'rgba(60,40,10,.24)';
        ctx.shadowBlur = 26;
        ctx.shadowOffsetY = 12;
        ctx.drawImage(imgs.hood, x - hw / 2, nozzleY - hh, hw, hh);
        ctx.restore();
      }

      function drawFalling() {
        var g = game;
        if (state !== 'fall') return;
        drawFrogAt(g.dropX, g.fy, g.h, g.fangle, 1 + Math.min(0.1, g.fvy / (g.h * 80)), 0);
      }

      function drawMessages() {
        var g = game;
        for (var i = 0; i < g.messages.length; i++) {
          var m = g.messages[i];
          var a = Math.min(1, (1.1 - m.t) * 2.2);
          ctx.save();
          ctx.globalAlpha = Math.max(0, a);
          ctx.fillStyle = m.color;
          ctx.font = '700 ' + Math.round(g.h * 0.26) + 'px "Noto Serif SC",Songti SC,serif';
          ctx.textAlign = 'center';
          ctx.fillText(m.text, m.x, m.y);
          ctx.restore();
        }
      }

      function render() {
        var g = game;
        if (!g) { ctx.clearRect(0, 0, W, H); return; }
        var night = Math.min(1, g.placed / 30);
        drawBackground(night);
        if (imgs) {
          if (state === 'over' || state === 'done') drawDebris();
          else {
            drawTower();
            drawDispenser();
            drawFalling();
          }
        }
        drawMessages();
      }

      function frame(ts) {
        if (!alive) return;
        if (!last) last = ts;
        var dt = Math.min(0.05, (ts - last) / 1000) || 0.016;
        last = ts;
        try { update(dt); render(); } catch (e) { console.error(e); }
        raf = requestAnimationFrame(frame);
      }

      // ---------- input ----------
      function onPointer(e) {
        if (!game) return;
        if (state === 'ready') { e.preventDefault(); drop(); }
      }
      function onKey(e) {
        if (!game || !overlay.hidden) return;
        if (e.code === 'Space' || e.key === ' ' || e.key === 'Enter' || e.code === 'Enter') {
          if (state === 'ready') { e.preventDefault(); drop(); }
        }
        if (e.key === 'Escape' && (state === 'ready' || state === 'fall')) {
          topple(0.01);
          game.overDelay = 0.35;
        }
      }

      root.addEventListener('pointerdown', onPointer);
      window.addEventListener('keydown', onKey);

      var ro = null;
      if (window.ResizeObserver) {
        ro = new ResizeObserver(function () { resize(); });
        ro.observe(el);
      } else {
        window.addEventListener('resize', resize);
      }

      // boot
      var startBtn = overlay.querySelector('[data-start]');
      startBtn.addEventListener('click', newGame);
      var best0 = NW.best('stack');
      var bestA0 = overlay.querySelector('[data-best]');
      var lastA0 = overlay.querySelector('[data-last]');
      if (bestA0) bestA0.textContent = String(best0);
      if (lastA0) lastA0.textContent = String(NW.store.get('stack.last', 0));
      bestEl.textContent = String(best0);
      resize();
      raf = requestAnimationFrame(frame);
      NW.loadImages().then(function (map) {
        if (!alive) return;
        imgs = map;
      });

      return function cleanup() {
        alive = false;
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        root.removeEventListener('pointerdown', onPointer);
        window.removeEventListener('keydown', onKey);
        if (ro) ro.disconnect(); else window.removeEventListener('resize', resize);
        frogs = []; debris = []; game = null; imgs = null;
        if (root.parentNode) root.parentNode.removeChild(root);
      };
    }
  });
})();
