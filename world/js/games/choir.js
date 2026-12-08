/* 奶蛙合唱团 · Mochi Choir — 8 只奶蛙排排站：自由演奏 / 跟我唱 / 曲谱 */
(function () {
  'use strict';

  const ID = 'choir';
  // C 大调白键 G..G（简谱 5̣ 6̣ 7̣ 1 2 3 4 5），整体提高一个八度让奶蛙嗓音更软糯
  const FREQ = [392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 698.46, 783.99];
  const JIANPU = ['5', '6', '7', '1', '2', '3', '4', '5'];
  const LOW = [1, 1, 1, 0, 0, 0, 0, 0];
  const LETTERS = 'ASDFGHJK';
  const CODES = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK'];
  const COLORS = ['#ec9e38', '#f3b444', '#f8ce46', '#f4df8c', '#bfe3a0', '#8fd3a4', '#f3a7b4', '#f46d85'];
  const GLYPHS = ['♪', '♫', '♩', '♬'];

  /* ---------- songbook: [note index, beats] ---------- */
  const TW1 = [[0, 1], [0, 1], [4, 1], [4, 1], [5, 1], [5, 1], [4, 2], [3, 1], [3, 1], [2, 1], [2, 1], [1, 1], [1, 1], [0, 2]];
  const TW2 = [[4, 1], [4, 1], [3, 1], [3, 1], [2, 1], [2, 1], [1, 2]];
  const ODE = [[5, 1], [5, 1], [6, 1], [7, 1], [7, 1], [6, 1], [5, 1], [4, 1], [3, 1], [3, 1], [4, 1], [5, 1]];
  const SONGS = [
    { id: 'twinkle', name: '小星星', en: 'Twinkle Twinkle', bpm: 100, level: '入门', notes: TW1.concat(TW2, TW2, TW1) },
    { id: 'ode', name: '欢乐颂', en: 'Ode to Joy', bpm: 108, level: '进阶', notes: ODE.concat([[5, 1.5], [4, 0.5], [4, 2]], ODE, [[4, 1.5], [3, 0.5], [3, 2]]) },
    {
      id: 'bday', name: '生日快乐', en: 'Happy Birthday', bpm: 92, level: '挑战',
      notes: [[0, 0.75], [0, 0.25], [1, 1], [0, 1], [3, 1], [2, 2], [0, 0.75], [0, 0.25], [1, 1], [0, 1], [4, 1], [3, 2],
        [0, 0.75], [0, 0.25], [7, 1], [5, 1], [3, 1], [2, 1], [1, 2], [6, 0.75], [6, 0.25], [5, 1], [3, 1], [4, 1], [3, 2]],
    },
  ];

  const CSS = `
.g-choir{position:absolute;inset:0;overflow:hidden;color:#f6ead2;background:#170c10;font-family:var(--sans);user-select:none;-webkit-user-select:none;touch-action:manipulation}
.g-choir .ch-wall{position:absolute;inset:0;background:
 radial-gradient(55% 45% at 50% 40%,rgba(255,196,120,.15),transparent 70%),
 repeating-linear-gradient(90deg,rgba(0,0,0,.26) 0 3px,transparent 3px 22px,rgba(255,255,255,.025) 22px 26px,transparent 26px 44px),
 linear-gradient(180deg,#2a0e18 0%,#3b1220 48%,#1d0a10 100%)}
.g-choir .ch-cv{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.g-choir .ch-lights{position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen}
.g-choir .ch-cone{position:absolute;top:-4%;width:48%;height:104%;opacity:.7;filter:blur(8px);
 background:linear-gradient(180deg,rgba(255,228,170,.22),rgba(255,214,150,.05) 72%,transparent);clip-path:polygon(8% 0,20% 0,96% 100%,46% 100%)}
.g-choir .ch-cone.l{left:-4%}
.g-choir .ch-cone.r{right:-4%;transform:scaleX(-1)}
.g-choir .ch-follow{position:absolute;top:0;left:50%;width:200px;height:70%;transform:translateX(-50%);opacity:0;
 transition:left .5s var(--ease),width .5s var(--ease),height .5s var(--ease),opacity .8s var(--ease)}
.g-choir .ch-follow.on{opacity:1}
.g-choir .ch-follow::before{content:'';position:absolute;inset:0;filter:blur(5px);clip-path:polygon(42% 0,58% 0,100% 100%,0 100%);
 background:linear-gradient(180deg,rgba(255,240,200,0),rgba(255,236,190,.16) 45%,rgba(255,228,175,.3))}
.g-choir .ch-follow i{position:absolute;left:-8%;right:-8%;bottom:-7%;height:20%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,236,190,.5),transparent)}
.g-choir .ch-frogs{position:absolute;inset:0;pointer-events:none}
.g-choir .ch-slot{position:absolute;pointer-events:auto;cursor:pointer;touch-action:none}
.g-choir .ch-jig{position:absolute;inset:0;transform-origin:50% 97%;will-change:transform}
.g-choir .ch-jig .nw-frog{position:absolute;left:0;top:0}
.g-choir .ch-shadow{position:absolute;left:18%;right:18%;bottom:-3%;height:8%;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.55),transparent)}
.g-choir .ch-tag{position:absolute;left:50%;top:calc(100% + 7px);transform:translateX(-50%);display:flex;gap:6px;align-items:center;
 padding:2px 9px 2px 3px;border-radius:99px;background:rgba(20,8,12,.55);border:1px solid rgba(255,225,170,.16);font-size:11px;white-space:nowrap;
 backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);transition:border-color .3s,box-shadow .3s}
.g-choir .ch-tag kbd{font-family:var(--sans);font-size:10px;font-weight:700;width:18px;height:18px;border-radius:50%;display:grid;place-items:center;background:var(--c);color:#1c1a15}
.g-choir .ch-tag b{font-family:var(--serif);font-size:13px;position:relative;font-variant-numeric:tabular-nums;color:#fff3dc}
.g-choir .ch-tag b.low::after{content:'';position:absolute;left:50%;bottom:-2px;width:3px;height:3px;margin-left:-1.5px;border-radius:50%;background:currentColor}
.g-choir .ch-slot.lit .ch-tag{border-color:var(--c);box-shadow:0 0 16px -2px var(--c)}
.g-choir .ch-float{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:5}
.g-choir .ch-glyph{position:absolute;font-family:var(--serif);font-size:26px;line-height:1;color:var(--c);text-shadow:0 0 14px rgba(255,220,150,.45);animation:chGlyph 1.5s var(--ease) forwards}
@keyframes chGlyph{0%{opacity:0;transform:translate(-50%,0) scale(.5)}15%{opacity:1}100%{opacity:0;transform:translate(calc(-50% + var(--dx)),-120px) rotate(var(--r)) scale(1.1)}}
.g-choir .ch-hoho{position:absolute;font-family:var(--serif);font-style:italic;font-weight:700;font-size:24px;color:#ffe9a8;letter-spacing:.08em;white-space:nowrap;text-shadow:0 2px 14px rgba(0,0,0,.45);animation:chHoho 1.2s var(--ease) forwards}
@keyframes chHoho{0%{opacity:0;transform:translate(-50%,8px) scale(.8) rotate(-4deg)}20%{opacity:1;transform:translate(-50%,-6px) scale(1.06) rotate(3deg)}100%{opacity:0;transform:translate(-50%,-52px) rotate(-2deg)}}
.g-choir .ch-judge{position:absolute;font-family:var(--serif);font-style:italic;font-weight:700;font-size:17px;white-space:nowrap;animation:chJudge .8s var(--ease) forwards}
.g-choir .ch-judge.p{color:#ffe08a}.g-choir .ch-judge.g{color:#bfe3a0}.g-choir .ch-judge.m{color:rgba(246,234,210,.45)}
@keyframes chJudge{0%{opacity:0;transform:translate(-50%,6px) scale(.7)}25%{opacity:1;transform:translate(-50%,-4px) scale(1.08)}100%{opacity:0;transform:translate(-50%,-30px)}}
.g-choir .ch-drape{position:absolute;top:0;bottom:0;width:min(6vw,90px);pointer-events:none;z-index:4;box-shadow:0 0 40px rgba(0,0,0,.6);border-bottom-right-radius:70% 10%;
 background:linear-gradient(90deg,rgba(0,0,0,.45),transparent 45%,rgba(0,0,0,.3)),repeating-linear-gradient(90deg,#4d0c19 0,#86213a 14px,#5a1020 26px,#3e0814 34px)}
.g-choir .ch-drape.l{left:0}.g-choir .ch-drape.r{right:0;transform:scaleX(-1)}
.g-choir .ch-valance{position:absolute;left:0;right:0;top:0;height:30px;z-index:4;pointer-events:none;filter:drop-shadow(0 6px 10px rgba(0,0,0,.5));
 background:radial-gradient(ellipse 50% 100% at 50% 0,#86213a 0,#5a1020 92%,transparent 96%) 0 0/72px 30px repeat-x}
.g-choir .ch-valance::after{content:'';position:absolute;left:0;right:0;top:0;height:6px;background:#4a0b17;border-bottom:1px solid rgba(214,170,96,.55)}
.g-choir .ch-top{position:absolute;left:0;right:0;top:0;z-index:6;display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:16px clamp(18px,7vw,110px) 10px}
.g-choir .ch-brand{display:flex;flex-direction:column;line-height:1.15;margin-right:auto}
.g-choir .ch-brand .nw-kicker{color:rgba(255,226,170,.6);font-size:10px}
.g-choir .ch-brand .nw-title{font-size:20px;color:#fff3dc}
.g-choir .ch-tabs{display:flex;padding:4px;border-radius:99px;background:rgba(255,240,220,.08);border:1px solid rgba(255,225,170,.16);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.g-choir .ch-tabs button{padding:7px 15px;border-radius:99px;font-size:13px;color:rgba(255,240,220,.75);transition:background .3s var(--ease),color .3s}
.g-choir .ch-tabs button.on{background:var(--mochi);color:var(--ink);box-shadow:0 6px 16px -8px rgba(248,206,70,.9)}
.g-choir .ch-ctrl{display:flex;align-items:center;gap:8px;font-size:13px;color:rgba(255,240,220,.8);font-variant-numeric:tabular-nums;min-height:34px}
.g-choir .ch-ctrl em{font-style:normal;color:rgba(255,226,170,.6);margin:0 4px}
.g-choir .ch-ctrl strong{font-family:var(--serif);font-size:16px;color:#fff3dc}
.g-choir .ch-b{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:99px;border:1px solid rgba(255,225,170,.25);color:#fff3dc;font-size:13px;background:rgba(255,240,220,.06);transition:background .25s,border-color .25s,opacity .25s}
.g-choir .ch-b:hover{background:rgba(255,240,220,.14)}
.g-choir .ch-b:disabled{opacity:.35;cursor:default}
.g-choir .ch-b.on{background:rgba(194,51,77,.85);border-color:#e2546c}
.g-choir .ch-b i{width:8px;height:8px;border-radius:50%;background:#f46d85;display:inline-block}
.g-choir .ch-b.on i{background:#fff;animation:chBlink 1s infinite}
.g-choir .ch-b.tri i{width:0;height:0;border-radius:0;background:none;border-left:8px solid #f8ce46;border-top:5px solid transparent;border-bottom:5px solid transparent}
.g-choir .ch-b.tri.on i{width:8px;height:8px;border:0;background:#fff;animation:none}
@keyframes chBlink{50%{opacity:.25}}
.g-choir .ch-msg{position:absolute;left:50%;transform:translateX(-50%);z-index:5;text-align:center;pointer-events:none;white-space:nowrap;
 font-family:var(--serif);font-size:clamp(15px,1.6vw,20px);color:#fff1d6;text-shadow:0 2px 12px rgba(0,0,0,.5);transition:opacity .35s}
.g-choir .ch-msg small{display:block;font-family:var(--sans);font-size:10px;letter-spacing:.26em;color:rgba(255,226,170,.55);text-transform:uppercase;margin-bottom:2px}
.g-choir .nw-overlay{z-index:20;background:rgba(14,6,9,.38)}
.g-choir .ch-panel h2{font-size:clamp(22px,3vw,30px);margin:8px 0 10px}
.g-choir .ch-panel p{color:var(--ink-2);font-size:14px;line-height:1.7}
.g-choir .ch-big{font-family:var(--serif);font-size:64px;font-weight:700;line-height:1;margin:16px 0 2px;font-variant-numeric:tabular-nums}
.g-choir .ch-big small{font-size:16px;color:var(--ink-3);margin-left:6px;font-weight:500}
.g-choir .ch-stats{display:flex;justify-content:center;gap:22px;font-size:12px;color:var(--ink-3);margin:14px 0 4px}
.g-choir .ch-stats b{display:block;font-family:var(--serif);font-size:20px;color:var(--ink);font-variant-numeric:tabular-nums}
.g-choir .ch-coin{display:inline-block;margin-top:10px;padding:4px 12px;border-radius:99px;background:rgba(248,206,70,.25);font-size:13px;color:var(--ink);font-variant-numeric:tabular-nums}
.g-choir .ch-acts{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:22px}
.g-choir .ch-songs{display:grid;gap:10px;margin:18px 0 4px;text-align:left}
.g-choir .ch-song{display:flex;align-items:center;gap:14px;padding:11px 14px;border-radius:18px;border:1px solid var(--line);background:rgba(255,255,255,.55);transition:border-color .25s,transform .35s var(--spring)}
.g-choir .ch-song:hover{border-color:var(--ink);transform:translateY(-2px)}
.g-choir .ch-song i{font-style:normal;font-family:var(--serif);font-size:20px;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--c);color:var(--ink)}
.g-choir .ch-song span{flex:1;line-height:1.25}
.g-choir .ch-song b{display:block;font-family:var(--serif);font-size:17px}
.g-choir .ch-song small{color:var(--ink-3);font-size:12px}
.g-choir .ch-song em{font-style:normal;font-size:12px;color:var(--ink-2);font-variant-numeric:tabular-nums;text-align:right}
.g-choir.is-phone .ch-top{gap:8px;padding:12px 14px 6px}
.g-choir.is-phone .ch-brand .nw-title{font-size:16px}
.g-choir.is-phone .ch-tabs button{padding:6px 11px;font-size:12px}
.g-choir.is-phone .ch-ctrl{width:100%;justify-content:center}
.g-choir.is-phone .ch-drape{width:3vw}
.g-choir.is-phone .ch-tag{font-size:10px;top:calc(100% + 4px)}
.g-choir.is-phone .ch-big{font-size:52px}
`;

  NW.register({
    id: ID, order: 10, name: '奶蛙合唱团', en: 'Mochi Choir', desc: '八只奶蛙排排站，一按就开嗓',
    angle: 0, accent: '#86213a',
    mount(el) {
      if (!document.getElementById('style-' + ID)) {
        const st = document.createElement('style'); st.id = 'style-' + ID; st.textContent = CSS; document.head.appendChild(st);
      }
      el.classList.add('g-' + ID);
      el.innerHTML = `
        <div class="ch-wall"></div>
        <canvas class="ch-cv"></canvas>
        <div class="ch-lights"><i class="ch-cone l"></i><i class="ch-cone r"></i><div class="ch-follow"><i></i></div></div>
        <div class="ch-frogs"></div>
        <div class="ch-float"></div>
        <div class="ch-drape l"></div><div class="ch-drape r"></div><div class="ch-valance"></div>
        <div class="ch-top">
          <div class="ch-brand"><span class="nw-kicker">Mochi Choir</span><b class="nw-title">奶蛙合唱团</b></div>
          <div class="ch-tabs"><button data-mode="free">自由演奏</button><button data-mode="simon">跟我唱</button><button data-mode="song">曲谱</button></div>
          <div class="ch-ctrl"></div>
        </div>
        <div class="ch-msg"></div>`;

      const $ = (s) => el.querySelector(s);
      const cv = $('.ch-cv'); const ctx = cv.getContext('2d');
      const frogLayer = $('.ch-frogs'); const floatLayer = $('.ch-float');
      const followEl = $('.ch-follow'); const topEl = $('.ch-top'); const tabsEl = $('.ch-tabs');
      const ctrlEl = $('.ch-ctrl'); const msgEl = $('.ch-msg');

      let alive = true;
      let raf = 0; let lastTs = 0;
      const timers = new Set();
      function later(fn, ms) { const id = setTimeout(() => { timers.delete(id); if (alive) fn(); }, ms); timers.add(id); return id; }
      function clearTimers() { timers.forEach(clearTimeout); timers.clear(); }
      const now = () => performance.now();

      /* ---------------- audio: own context, closed on cleanup ---------------- */
      let actx = null; let master = null; let revSend = null;
      function ensureAudio() {
        if (!alive) return null;
        if (actx) { if (actx.state === 'suspended') actx.resume().catch(() => {}); return actx; }
        const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
        actx = new A();
        master = actx.createGain(); master.gain.value = 0.9;
        const comp = actx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3;
        master.connect(comp); comp.connect(actx.destination);
        // small recital-hall reverb from a generated impulse
        const sec = 2.1; const len = Math.floor(actx.sampleRate * sec);
        const buf = actx.createBuffer(2, len, actx.sampleRate);
        for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
        const conv = actx.createConvolver(); conv.buffer = buf;
        revSend = actx.createGain(); revSend.gain.value = 0.26;
        revSend.connect(conv); conv.connect(master);
        return actx;
      }
      /** Soft 'oo' mochi voice: sine + triangle, pitch scoop, delayed vibrato, two formant bandpasses. */
      function voice(i, vel) {
        if (NW.sfx.muted) return;
        const c = ensureAudio(); if (!c) return;
        vel = vel || 1;
        const f = FREQ[i]; const t = c.currentTime + 0.005; const dur = 0.42; const end = t + dur + 0.45;
        const mix = c.createGain();
        const parts = [['sine', 1, 0.7, 0], ['triangle', 1, 0.32, 5], ['sine', 2, 0.07, 0]];
        const oscs = parts.map(([type, mul, gain, det]) => {
          const o = c.createOscillator(); o.type = type; o.detune.value = det;
          o.frequency.setValueAtTime(f * mul * 0.95, t);
          o.frequency.exponentialRampToValueAtTime(f * mul, t + 0.07);
          const g = c.createGain(); g.gain.value = gain; o.connect(g); g.connect(mix);
          return o;
        });
        const lfo = c.createOscillator(); lfo.frequency.value = 5.4;
        const lg = c.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.012, t + 0.3);
        lfo.connect(lg); lg.connect(oscs[0].frequency); lg.connect(oscs[1].frequency);
        const env = c.createGain();
        const route = (type, freq, q, gain) => {
          const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = freq; fl.Q.value = q;
          const g = c.createGain(); g.gain.value = gain; mix.connect(fl); fl.connect(g); g.connect(env);
        };
        route('lowpass', 1500, 0.7, 0.6);
        route('bandpass', 330, 2.5, 1.6);
        route('bandpass', 820, 4, 0.7);
        env.gain.setValueAtTime(0.0001, t);
        env.gain.linearRampToValueAtTime(0.42 * vel, t + 0.03);
        env.gain.exponentialRampToValueAtTime(0.26 * vel, t + 0.16);
        env.gain.exponentialRampToValueAtTime(0.2 * vel, t + dur);
        env.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.38);
        env.connect(master); env.connect(revSend);
        oscs.concat([lfo]).forEach((o) => { o.start(t); o.stop(end); });
        oscs[0].onended = () => { try { env.disconnect(); mix.disconnect(); } catch (e) {} };
      }
      function tick(accent) {
        if (NW.sfx.muted) return;
        const c = ensureAudio(); if (!c) return;
        const t = c.currentTime; const o = c.createOscillator(); const g = c.createGain();
        o.frequency.value = accent ? 1568 : 1175;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
        o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.12);
      }

      /* ---------------- frogs ---------------- */
      const F = [];
      for (let i = 0; i < 8; i++) {
        const slot = document.createElement('div'); slot.className = 'ch-slot';
        slot.style.setProperty('--c', COLORS[i]);
        const shadow = document.createElement('div'); shadow.className = 'ch-shadow';
        const jig = document.createElement('div'); jig.className = 'ch-jig';
        const frog = NW.makeFrog({ angle: 0, shadow: false });
        jig.appendChild(frog);
        const tag = document.createElement('div'); tag.className = 'ch-tag';
        tag.innerHTML = `<kbd>${LETTERS[i]}</kbd><b class="${LOW[i] ? 'low' : ''}">${JIANPU[i]}</b>`;
        slot.append(shadow, jig, tag);
        slot.addEventListener('pointerdown', (e) => { e.preventDefault(); input(i); });
        frogLayer.appendChild(slot);
        F.push({ i, slot, shadow, jig, frog, x: 0, feet: 0, s: 100, base: 0, angle: 0, target: 0, lastQ: 0, singT: -1e9, laughT: -1e9, laughDur: 900, lit: false });
      }

      /* ---------------- layout ---------------- */
      let W = 1; let H = 1; let dpr = 1; let phone = false;
      let laneTop = 0; let hitY = 0; let laneW = 40; const laneX = new Array(8).fill(0);
      let riser = null; // { steps: [fn(x)->surfaceY], thick }
      let serif = 'serif';
      const motes = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.6, sp: 0.004 + Math.random() * 0.01, ph: Math.random() * 6.28 }));

      function layout() {
        W = Math.max(1, el.clientWidth); H = Math.max(1, el.clientHeight);
        phone = W < 520 || (W < 760 && H > W * 1.05);
        el.classList.toggle('is-phone', phone);
        dpr = Math.min(2, window.devicePixelRatio || 1);
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
        serif = getComputedStyle(el).getPropertyValue('--serif').trim() || 'serif';
        const topH = topEl.offsetHeight;
        msgEl.style.top = (topH + 4) + 'px';
        laneTop = topH + (phone ? 40 : 52);

        if (!phone) {
          const size = Math.max(70, Math.min(H * 0.25, (W * 0.72 / 7) * 1.08, 210));
          const spread = Math.min(W * 0.36, size * 0.95 * 3.6);
          const baseFeet = H - Math.max(34, H * 0.075);
          const arcRise = Math.min(H * 0.08, size * 0.45);
          const thick = Math.max(6, size * 0.06);
          const feetAt = (x) => { const t = (x - W / 2) / spread; return baseFeet - t * t * arcRise; };
          const stepH = size * 0.3;
          riser = { thick, steps: [(x) => feetAt(x) - thick * 0.55, (x) => feetAt(x) - thick * 0.55 + stepH] };
          let minTop = Infinity;
          F.forEach((f, i) => {
            const t = (i - 3.5) / 3.5;
            f.x = W / 2 + t * spread; f.feet = feetAt(f.x); f.s = size * (1 - 0.1 * t * t);
            f.base = i < 2 ? 22.5 : i > 5 ? -22.5 : 0;
            f.slot.style.zIndex = String(10 - Math.round(Math.abs(t) * 3));
            minTop = Math.min(minTop, f.feet - f.s);
            laneX[i] = f.x;
          });
          laneW = (spread * 2 / 7) * 0.8;
          hitY = minTop - 18;
        } else {
          const size = Math.max(56, Math.min(W / 4 * 0.96, H * 0.19, 160));
          const thick = Math.max(5, size * 0.06);
          const curve = (x) => { const t = (x - W / 2) / (W / 2); return -t * t * 6; };
          const frontFeet = H - Math.max(32, H * 0.055);
          const backFeet = frontFeet - size * 0.95 - 20;
          riser = { thick, steps: [(x) => backFeet + curve(x) - thick * 0.55, (x) => frontFeet + curve(x) - thick * 0.55] };
          F.forEach((f, i) => {
            const back = i >= 4; const j = i % 4;
            const sc = back ? 0.92 : 1;
            f.x = W / 2 + (j - 1.5) * W * (back ? 0.22 : 0.235);
            f.feet = (back ? backFeet : frontFeet) + curve(f.x);
            f.s = size * sc; f.base = 0;
            f.slot.style.zIndex = back ? '5' : '10';
            laneX[i] = (i + 0.5) * W / 8;
          });
          laneW = W / 8 * 0.84;
          hitY = backFeet - size * 0.92 - 14;
        }
        F.forEach((f) => {
          const w = f.s * 0.978;
          f.slot.style.left = (f.x - w / 2) + 'px'; f.slot.style.top = (f.feet - f.s) + 'px';
          f.slot.style.width = w + 'px'; f.slot.style.height = f.s + 'px';
          f.frog.style.setProperty('--size', f.s + 'px');
          if (!turning) f.target = f.base;
        });
        if (lastSung >= 0) follow(lastSung);
      }
      let turning = false;
      const ro = new ResizeObserver(() => layout());
      ro.observe(el);

      /* ---------------- feedback helpers ---------------- */
      let lastSung = -1;
      function follow(i) {
        const f = F[i];
        followEl.style.left = f.x + 'px';
        followEl.style.width = (f.s * 1.9) + 'px';
        followEl.style.height = (f.feet + f.s * 0.06) + 'px';
        followEl.classList.add('on');
      }
      function addFloat(node) {
        floatLayer.appendChild(node);
        node.addEventListener('animationend', () => node.remove());
        while (floatLayer.childNodes.length > 48) floatLayer.firstChild.remove();
      }
      function glyph(i) {
        const f = F[i]; const g = document.createElement('span');
        g.className = 'ch-glyph'; g.textContent = GLYPHS[(Math.random() * GLYPHS.length) | 0];
        g.style.left = (f.x + (Math.random() - 0.5) * f.s * 0.4) + 'px';
        g.style.top = (f.feet - f.s * 1.02) + 'px';
        g.style.fontSize = Math.round(Math.max(18, f.s * 0.16)) + 'px';
        g.style.setProperty('--c', COLORS[i]);
        g.style.setProperty('--dx', ((Math.random() - 0.5) * 60).toFixed(0) + 'px');
        g.style.setProperty('--r', ((Math.random() - 0.5) * 40).toFixed(0) + 'deg');
        addFloat(g);
      }
      function hoho(x, y, text) {
        const h = document.createElement('span'); h.className = 'ch-hoho';
        h.textContent = text || '齁齁齁'; h.style.left = x + 'px'; h.style.top = y + 'px';
        addFloat(h);
      }
      function judgeText(i, txt, cls) {
        const j = document.createElement('span'); j.className = 'ch-judge ' + cls;
        j.textContent = txt; j.style.left = laneX[i] + 'px'; j.style.top = (hitY - 30) + 'px';
        addFloat(j);
      }
      /** 狂笑: sprite jitters (no recolour). withSound → NW.laugh when available, else squish + 齁齁齁. */
      function laugh(i, withSound, dur) {
        const f = F[i]; f.laughT = now(); f.laughDur = dur || 900;
        if (!withSound) return;
        if (typeof NW.laugh === 'function') { try { NW.laugh(f.frog); } catch (e) {} } else { NW.sfx.play('squish'); hoho(f.x, f.feet - f.s * 1.08); }
      }
      function allLaugh(text) {
        const t = now();
        F.forEach((f, k) => { f.laughT = t + k * 35; f.laughDur = 900; });
        const c = F[phone ? 5 : 3];
        if (typeof NW.laugh === 'function') { try { NW.laugh(c.frog); } catch (e) {} } else { NW.sfx.play('squish'); }
        hoho(W / 2, Math.min(...F.map((f) => f.feet - f.s)) - 8, text);
      }
      function sing(i, vel) {
        if (!alive) return;
        voice(i, vel);
        const f = F[i]; f.singT = now();
        laneFlash[i] = f.singT; lastSung = i;
        follow(i); glyph(i);
      }
      function burstAt(i, opts) {
        const r = F[i].slot.getBoundingClientRect();
        NW.fx.burst(r.left + r.width / 2, r.top + r.height * 0.2, opts);
      }

      /* ---------------- message / controls ---------------- */
      function setMsg(kicker, text) { msgEl.innerHTML = `<small>${kicker}</small>${text}`; }
      let mode = 'free';
      function renderCtrl() {
        if (mode === 'free') {
          ctrlEl.innerHTML = `<button class="ch-b" data-act="rec"><i></i><span></span></button>
            <button class="ch-b tri" data-act="play"><i></i><span></span></button><em class="ch-info"></em>`;
        } else if (mode === 'simon') {
          ctrlEl.innerHTML = `<span>第 <strong class="ch-round">0</strong> 轮</span><em>·</em><span>最佳 <strong>${NW.best(ID)}</strong></span>
            <button class="ch-b" data-act="simon">重开</button>`;
        } else {
          ctrlEl.innerHTML = `<span>得分 <strong class="ch-score">0</strong></span><em>·</em><span>连击 <strong class="ch-combo">0</strong></span>
            <button class="ch-b" data-act="pick">换曲</button>`;
        }
        updateCtrl();
      }
      function updateCtrl() {
        if (mode === 'free') {
          const rb = ctrlEl.querySelector('[data-act="rec"]'); const pbn = ctrlEl.querySelector('[data-act="play"]');
          rb.classList.toggle('on', rec.on); rb.querySelector('span').textContent = rec.on ? '停止录音' : '录音';
          pbn.classList.toggle('on', !!pb); pbn.querySelector('span').textContent = pb ? '停止' : '回放';
          pbn.disabled = !loop || rec.on;
          ctrlEl.querySelector('.ch-info').textContent = rec.on ? `${rec.ev.length} 个音` : loop ? `已存 ${loop.ev.length} 个音` : '';
        } else if (mode === 'simon') {
          ctrlEl.querySelector('.ch-round').textContent = simon.seq.length;
        } else if (song) {
          ctrlEl.querySelector('.ch-score').textContent = song.score;
          ctrlEl.querySelector('.ch-combo').textContent = song.combo;
        }
      }
      ctrlEl.addEventListener('click', (e) => {
        const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
        ensureAudio(); NW.sfx.play('tap');
        const a = b.dataset.act;
        if (a === 'rec') toggleRec();
        else if (a === 'play') togglePlay();
        else if (a === 'simon') setMode('simon');
        else if (a === 'pick') setMode('song');
      });
      tabsEl.addEventListener('click', (e) => {
        const b = e.target.closest('[data-mode]'); if (!b) return;
        ensureAudio(); NW.sfx.play('tap'); setMode(b.dataset.mode);
      });

      let panelEl = null;
      function showPanel(html, bind) {
        hidePanel();
        panelEl = document.createElement('div'); panelEl.className = 'nw-overlay';
        panelEl.innerHTML = `<div class="nw-panel ch-panel">${html}</div>`;
        panelEl.addEventListener('click', (e) => {
          const b = e.target.closest('[data-go]'); if (!b) return;
          ensureAudio(); NW.sfx.play('tap'); bind(b.dataset.go, b);
        });
        el.appendChild(panelEl);
      }
      function hidePanel() { if (panelEl) { panelEl.remove(); panelEl = null; } }

      function resetAngles() { turning = false; F.forEach((f) => { f.target = f.base; }); }

      function setMode(m) {
        clearTimers();
        if (rec.on) stopRec(false);
        pb = null; song = null;
        simon = { state: 'idle', seq: [], pos: 0 };
        resetAngles(); hidePanel();
        mode = m;
        tabsEl.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.mode === m));
        renderCtrl();
        if (m === 'free') setMsg('Free Play', '随便按。反正奶蛙唱什么都好听，齁。');
        else if (m === 'simon') { setMsg('Simon Says', '奶蛙先唱，你来抄'); showSimonIntro(); }
        else { setMsg('Songbook', '挑一首，奶蛙负责开嗓'); showSongPick(); }
        layout();
      }

      /* ---------------- input routing ---------------- */
      const tapHist = [];
      function input(i) {
        if (!alive) return;
        ensureAudio();
        if (mode === 'free') {
          sing(i);
          if (rec.on) {
            rec.ev.push({ t: now() - rec.t0, i });
            updateCtrl();
            if (rec.ev.length >= 64) stopRec(true);
          }
          const t = now(); tapHist.push({ i, t });
          while (tapHist.length > 5) tapHist.shift();
          if (tapHist.length === 5 && tapHist.every((h) => h.i === i) && t - tapHist[0].t < 1400) {
            tapHist.length = 0; laugh(i, true);
            setMsg('Encore', '戳同一只五下？它笑到破音了，齁齁齁');
          }
        } else if (mode === 'simon') simonInput(i);
        else tapLane(i);
      }
      function onKey(e) {
        if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
        const i = CODES.indexOf(e.code); if (i < 0) return;
        e.preventDefault(); input(i);
      }
      window.addEventListener('keydown', onKey);
      cv.addEventListener('pointerdown', (e) => {
        if (mode !== 'song') return;
        const r = cv.getBoundingClientRect(); const x = e.clientX - r.left; const y = e.clientY - r.top;
        if (y < laneTop - 20 || y > hitY + 60) return;
        let best = -1; let bd = Infinity;
        laneX.forEach((lx, i) => { const d = Math.abs(lx - x); if (d < bd) { bd = d; best = i; } });
        if (best >= 0 && bd < laneW * 0.75) { e.preventDefault(); input(best); }
      });

      /* ---------------- mode 1: free play + loop recorder ---------------- */
      let rec = { on: false, t0: 0, ev: [] };
      let loop = NW.store.get('choir.loop', null);
      if (!loop || !Array.isArray(loop.ev) || !loop.ev.length) loop = null;
      let pb = null;
      function toggleRec() {
        if (rec.on) { stopRec(true); return; }
        pb = null;
        rec = { on: true, t0: now(), ev: [] };
        setMsg('Recording', '录音中…… 奶蛙在认真听（假装）');
        updateCtrl();
      }
      function stopRec(save) {
        if (!rec.on) return;
        rec.on = false;
        if (save) {
          const ev = rec.ev;
          if (ev.length < 2) setMsg('Too Short', '就这？再多唱两句嘛');
          else {
            const t0 = ev[0].t;
            const evs = ev.map((e) => ({ t: Math.round(e.t - t0), i: e.i }));
            const span = evs[evs.length - 1].t;
            const gap = Math.max(300, Math.min(900, span / (evs.length - 1)));
            loop = { ev: evs, len: span + gap };
            NW.store.set('choir.loop', loop);
            let line = `录好了，${evs.length} 个音。点「回放」听奶蛙复读`;
            if (evs.length >= 4) {
              NW.award('choir.record', '录音棚开张', '自由演奏：录下一段旋律');
              const day = new Date().toDateString();
              let rd = NW.store.get('choir.recDay', { d: '', n: 0 });
              if (rd.d !== day) rd = { d: day, n: 0 };
              if (evs.length >= 6 && rd.n < 3) { rd.n++; NW.addCoins(3); NW.sfx.play('coin'); line += ' · +3 奶豆'; }
              NW.store.set('choir.recDay', rd);
            }
            setMsg('Saved', line);
          }
        }
        if (mode === 'free') updateCtrl();
      }
      function togglePlay() {
        if (pb) { pb = null; setMsg('Free Play', '复读结束。奶蛙表示还没唱够'); }
        else if (loop) { pb = { t0: now() + 150, k: 0 }; setMsg('Playback', '奶蛙复读中——记性好得离谱，齁'); }
        updateCtrl();
      }
      function updatePlayback(t) {
        if (!pb || !loop) return;
        const e = t - pb.t0; if (e < 0) return;
        while (pb.k < loop.ev.length && loop.ev[pb.k].t <= e) { sing(loop.ev[pb.k].i, 0.9); pb.k++; }
        if (e >= loop.len) { pb.t0 += loop.len; pb.k = 0; }
      }

      /* ---------------- mode 2: 跟我唱 (Simon) ---------------- */
      let simon = { state: 'idle', seq: [], pos: 0 };
      function showSimonIntro() {
        const b = NW.best(ID);
        showPanel(`<div class="nw-kicker">Simon Says · 跟我唱</div>
          <h2 class="nw-title">奶蛙先唱，你来抄</h2>
          <p>它们一轮比一轮唱得长。抄错一个音，整排奶蛙当场转身——笑死，根本不给面子。</p>
          <div class="ch-stats"><div><b>${b}</b>最佳纪录</div><div><b>A–K</b>键盘可用</div></div>
          <div class="ch-acts"><button class="nw-btn mochi" data-go="start">开嗓</button></div>`, (go) => { if (go === 'start') startSimon(); });
      }
      function startSimon() {
        hidePanel(); resetAngles();
        simon = { state: 'listen', seq: [], pos: 0 };
        updateCtrl();
        later(nextRound, 450);
      }
      function nextRound() {
        const s = simon.seq; let n;
        do { n = (Math.random() * 8) | 0; } while (s.length >= 2 && n === s[s.length - 1] && n === s[s.length - 2]);
        s.push(n);
        simon.state = 'listen'; simon.pos = 0;
        setMsg('Round ' + s.length, '听好了……');
        updateCtrl();
        const gap = Math.max(300, 620 - s.length * 22);
        s.forEach((k, j) => later(() => sing(k), 420 + j * gap));
        later(() => { simon.state = 'input'; setMsg('Your Turn', `轮到你了 · ${s.length} 个音`); }, 420 + (s.length - 1) * gap + 380);
      }
      function simonInput(i) {
        const st = simon.state;
        if (st === 'idle') { sing(i); return; }
        if (st !== 'input') return;
        if (simon.seq[simon.pos] === i) {
          sing(i); simon.pos++;
          if (simon.pos === simon.seq.length) {
            const n = simon.seq.length;
            simon.state = 'wait';
            if (n >= 8) NW.award('choir.simon8', '耳朵比奶蛙灵', '跟我唱：一口气跟唱 8 个音');
            later(() => {
              allLaugh(n >= 8 ? '齁齁齁齁' : '齁齁齁');
              setMsg('Nice', n >= 8 ? '这耳朵绝了，奶家人认证' : '对了。奶蛙笑得很得意');
            }, 260);
            later(nextRound, 1300);
          }
        } else {
          simon.state = 'fail';
          sing(i, 0.8); NW.sfx.play('fail');
          setMsg('Oops', '笑死，奶蛙们集体转身');
          turning = true;
          F.forEach((f, k) => later(() => { f.target = f.base > 0 ? 180 : f.base < 0 ? -180 : (k < 4 ? -180 : 180); }, k * 45));
          later(resetAngles, 1700);
          later(() => simonResult(simon.seq.length - 1), 2500);
        }
      }
      function simonResult(n) {
        simon.state = 'idle';
        const r = NW.recordScore(ID, n);
        const coins = n * 2;
        if (coins > 0) NW.addCoins(coins);
        if (r.isNew && n > 0) NW.fx.confetti();
        const title = n >= 8 ? '耳朵比奶蛙还灵，齁齁齁' : n >= 4 ? '有点东西，奶家人认可' : '奶蛙转身了，但它们会转回来的';
        updateCtrl();
        renderCtrl();
        showPanel(`<div class="nw-kicker">Result · 跟我唱</div>
          <h2 class="nw-title">${title}</h2>
          <div class="ch-big">${n}<small>个音</small></div>
          <div class="ch-stats"><div><b>${r.best}</b>${r.isNew && n > 0 ? '新纪录' : '最佳'}</div></div>
          <span class="ch-coin">+${coins} 奶豆</span>
          <div class="ch-acts"><button class="nw-btn mochi" data-go="again">再来一次</button><button class="nw-btn ghost" data-go="free">自由演奏</button></div>`,
        (go) => { if (go === 'again') startSimon(); else setMode('free'); });
      }

      /* ---------------- mode 3: 曲谱 (falling note lanes) ---------------- */
      let song = null;
      const laneFlash = new Array(8).fill(-1e9);
      function songBests() { return NW.store.get('choir.songs', {}); }
      function showSongPick() {
        const bests = songBests();
        const rows = SONGS.map((s, k) => `<button class="ch-song" data-go="${s.id}" style="--c:${COLORS[[2, 5, 7][k]]}">
            <i>${JIANPU[s.notes[0][0]]}</i><span><b>${s.name}</b><small>${s.en} · ${s.level}</small></span>
            <em>${bests[s.id] ? '最佳 ' + bests[s.id] : '未演奏'}</em></button>`).join('');
        showPanel(`<div class="nw-kicker">Songbook · 曲谱</div>
          <h2 class="nw-title">挑一首，奶蛙负责开嗓</h2>
          <p>音符落到金线的瞬间，点对应的奶蛙或轨道（键盘 A–K）。</p>
          <div class="ch-songs">${rows}</div>`, (go) => { const s = SONGS.find((x) => x.id === go); if (s) startSong(s); });
      }
      function startSong(def) {
        hidePanel(); ensureAudio(); resetAngles();
        const spb = 60000 / def.bpm;
        let beat = 0;
        const notes = def.notes.map(([i, b]) => { const n = { i, t: beat * spb, dur: b * spb, j: null, jt: 0 }; beat += b; return n; });
        const lead = 300;
        song = { def, notes, spb, t0: now() + lead + 4 * spb, travel: phone ? 1700 : 2100, score: 0, combo: 0, max: 0, p: 0, g: 0, m: 0, done: false };
        updateCtrl();
        ['3', '2', '1', '开嗓'].forEach((txt, b) => later(() => { tick(b === 3); setMsg(def.name, txt); }, lead + b * spb));
        later(() => setMsg(def.name, def.en), lead + 4 * spb + 600);
      }
      function tapLane(i) {
        sing(i);
        if (!song || song.done) return;
        const t = now() - song.t0;
        let best = null; let bd = Infinity;
        for (const n of song.notes) { if (n.i === i && n.j == null) { const d = Math.abs(n.t - t); if (d < bd) { bd = d; best = n; } } }
        if (!best || bd > 150) return;
        const j = bd <= 70 ? 'p' : 'g';
        best.j = j; best.jt = now();
        song[j]++; song.combo++; song.max = Math.max(song.max, song.combo);
        song.score += (j === 'p' ? 100 : 60) + Math.min(song.combo, 20) * 2;
        judgeText(i, j === 'p' ? 'Perfect' : 'Good', j);
        if (j === 'p') laugh(i, false, 380);
        if (song.combo > 0 && song.combo % 10 === 0) burstAt(i, { count: 12, colors: ['#f8ce46', '#fff6d8', COLORS[i]] });
        updateCtrl();
      }
      function updateSong(t) {
        if (!song || song.done) return;
        const e = t - song.t0;
        let pending = false;
        for (const n of song.notes) {
          if (n.j != null) continue;
          if (e > n.t + 150) { n.j = 'm'; n.jt = t; song.m++; song.combo = 0; judgeText(n.i, 'Miss', 'm'); updateCtrl(); } else pending = true;
        }
        const last = song.notes[song.notes.length - 1];
        if (!pending && e > last.t + last.dur + 400) finishSong();
      }
      function finishSong() {
        const s = song; s.done = true;
        const total = s.notes.length;
        const acc = (s.p + s.g * 0.6) / total;
        const hitRate = (s.p + s.g) / total;
        const grade = acc >= 0.95 ? 'S' : acc >= 0.85 ? 'A' : acc >= 0.7 ? 'B' : 'C';
        const coins = Math.round(acc * 12) + (grade === 'S' ? 5 : 0);
        if (coins > 0) NW.addCoins(coins);
        const bests = songBests(); const prev = bests[s.def.id] || 0; const isNew = s.score > prev;
        if (isNew) { bests[s.def.id] = s.score; NW.store.set('choir.songs', bests); }
        if (hitRate >= 0.7) NW.award('choir.song', '奶蛙指挥家', '曲谱模式：完整演奏一首曲子');
        if (grade === 'S' || grade === 'A') { allLaugh('齁齁齁'); NW.fx.confetti(); } else NW.sfx.play(hitRate >= 0.5 ? 'win' : 'boing');
        const title = grade === 'S' ? '完美。奶蛙笑到站不稳' : grade === 'A' ? '唱得漂亮，奶家人起立' : grade === 'B' ? '还行，奶蛙勉强点头' : '奶蛙听完陷入了沉默';
        later(() => showPanel(`<div class="nw-kicker">${s.def.name} · ${s.def.en}</div>
          <h2 class="nw-title">${title}</h2>
          <div class="ch-big">${grade}<small>${Math.round(acc * 100)}%</small></div>
          <div class="ch-stats"><div><b>${s.score}</b>${isNew ? '新纪录' : '得分'}</div><div><b>${s.p}</b>Perfect</div><div><b>${s.g}</b>Good</div><div><b>${s.m}</b>Miss</div><div><b>${s.max}</b>最大连击</div></div>
          <span class="ch-coin">+${coins} 奶豆</span>
          <div class="ch-acts"><button class="nw-btn mochi" data-go="again">再来一次</button><button class="nw-btn ghost" data-go="pick">换一首</button></div>`,
        (go) => { if (go === 'again') startSong(s.def); else showSongPick(); }), 700);
      }

      /* ---------------- render loop ---------------- */
      function updateFrogs(t, dt) {
        const sway = Math.sin(t / 1100) * 1.4; const breath = Math.sin(t / 550) * 0.008;
        for (const f of F) {
          let sy = 1; let hop = 0; let dx = 0; let rot = sway;
          const a = t - f.singT;
          if (a < 70) sy = 1 - 0.13 * (a / 70);
          else if (a < 560) {
            const q = (a - 70) / 490; const h = Math.sin(Math.min(1, q * 1.6) * Math.PI);
            hop = h * f.s * 0.12;
            sy = 1 - 0.13 * Math.cos(q * 2.6 * Math.PI) * Math.exp(-q * 3.2) + 0.05 * h;
          }
          const la = t - f.laughT;
          if (la >= 0 && la < f.laughDur) {
            const k = 1 - la / f.laughDur;
            dx = 2 * Math.sin(la * 0.13) * (0.4 + 0.6 * k);
            rot += 2 * Math.sin(la * 0.09 + 1) * (0.4 + 0.6 * k);
            sy *= 1 + 0.035 * Math.sin(la * 0.15) * k;
          }
          sy *= 1 + breath;
          const sx = 1 / Math.sqrt(sy);
          f.jig.style.transform = `translate(${dx.toFixed(2)}px,${(-hop).toFixed(2)}px) rotate(${rot.toFixed(2)}deg) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
          const sh = 1 - Math.min(0.5, hop / f.s * 2.5);
          f.shadow.style.transform = `scale(${sh.toFixed(3)})`; f.shadow.style.opacity = sh.toFixed(3);
          const lit = a < 320;
          if (lit !== f.lit) { f.lit = lit; f.slot.classList.toggle('lit', lit); }
          if (f.angle !== f.target) {
            const d = f.target - f.angle; const step = dt * 0.5;
            f.angle = Math.abs(d) <= step ? f.target : f.angle + Math.sign(d) * step;
          }
          const qz = Math.round(f.angle / 22.5);
          if (qz !== f.lastQ) { f.lastQ = qz; f.frog.setAngle(qz * 22.5); }
        }
      }
      function bandPath(top, bot) {
        ctx.beginPath();
        const stepX = 16;
        for (let x = -stepX; x <= W + stepX; x += stepX) { const y = top(x); if (x === -stepX) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
        for (let x = W + stepX; x >= -stepX; x -= stepX) ctx.lineTo(x, bot(x));
        ctx.closePath();
      }
      function edge(fn, color, w) {
        ctx.beginPath();
        for (let x = -16; x <= W + 16; x += 16) { const y = fn(x); if (x === -16) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
        ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
      }
      function pill(x, y, w, h, r) {
        r = Math.min(r, w / 2, h / 2);
        ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
      }
      function drawRiser() {
        if (!riser) return;
        const th = riser.thick;
        riser.steps.forEach((s) => {
          const minY = Math.min(s(0), s(W / 2), s(W));
          bandPath(s, () => H + 2);
          const g = ctx.createLinearGradient(0, minY, 0, H);
          g.addColorStop(0, '#3e2418'); g.addColorStop(0.5, '#28150e'); g.addColorStop(1, '#140906');
          ctx.fillStyle = g; ctx.fill();
          bandPath(s, (x) => s(x) + th);
          ctx.fillStyle = '#7a5236'; ctx.fill();
          edge(s, 'rgba(255,220,160,.22)', 1);
          edge((x) => s(x) + th, 'rgba(214,170,96,.55)', 1.2);
        });
      }
      function drawMotes(t) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const limit = riser ? riser.steps[0](W / 2) : H;
        for (const m of motes) {
          m.y -= m.sp * 0.016; if (m.y < 0) { m.y = 1; m.x = Math.random(); }
          const y = m.y * limit; const x = m.x * W + Math.sin(t / 2000 + m.ph) * 12;
          ctx.globalAlpha = 0.12 + 0.18 * (0.5 + 0.5 * Math.sin(t / 700 + m.ph));
          ctx.fillStyle = '#ffd98e'; ctx.beginPath(); ctx.arc(x, y, m.r, 0, 6.283); ctx.fill();
        }
        ctx.restore();
      }
      function drawLanes(t) {
        const span = hitY - laneTop; if (span < 40) return;
        const r = Math.max(8, Math.min(laneW * 0.34, 18));
        for (let i = 0; i < 8; i++) {
          const x = laneX[i]; const fl = Math.max(0, 1 - (t - laneFlash[i]) / 260);
          const g = ctx.createLinearGradient(0, laneTop, 0, hitY);
          g.addColorStop(0, 'rgba(255,240,215,0)'); g.addColorStop(1, `rgba(255,240,215,${(0.05 + fl * 0.12).toFixed(3)})`);
          ctx.fillStyle = g; pill(x - laneW / 2, laneTop, laneW, span + r, laneW / 2); ctx.fill();
          ctx.beginPath(); ctx.arc(x, hitY, r + 2, 0, 6.283);
          ctx.strokeStyle = COLORS[i]; ctx.globalAlpha = 0.45 + fl * 0.55; ctx.lineWidth = 1.5 + fl * 2; ctx.stroke(); ctx.globalAlpha = 1;
        }
        ctx.save();
        ctx.shadowColor = 'rgba(248,206,70,.8)'; ctx.shadowBlur = 10;
        ctx.strokeStyle = 'rgba(232,196,120,.75)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(laneX[0] - laneW * 0.6, hitY); ctx.lineTo(laneX[7] + laneW * 0.6, hitY); ctx.stroke();
        ctx.restore();
        if (!song) return;
        const e = t - song.t0; const pxPerMs = span / song.travel;
        ctx.font = `700 ${Math.round(r * 1.05)}px ${serif}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        for (const n of song.notes) {
          if (n.j === 'p' || n.j === 'g') continue;
          const y = hitY - (n.t - e) * pxPerMs;
          if (y < laneTop - 40) break;
          if (y > hitY + 60) continue;
          let alpha = Math.min(1, Math.max(0, (y - laneTop + 20) / 50));
          if (n.j === 'm') alpha *= Math.max(0, 1 - (y - hitY) / 60) * 0.4;
          const x = laneX[n.i]; const tail = Math.min(n.dur * pxPerMs * 0.8, n.dur * pxPerMs - r);
          ctx.globalAlpha = alpha;
          if (tail > r) { ctx.fillStyle = COLORS[n.i]; ctx.globalAlpha = alpha * 0.25; pill(x - r * 0.35, y - tail, r * 0.7, tail, r * 0.35); ctx.fill(); ctx.globalAlpha = alpha; }
          ctx.shadowColor = COLORS[n.i]; ctx.shadowBlur = 12;
          ctx.fillStyle = COLORS[n.i]; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#1c1a15'; ctx.fillText(JIANPU[n.i], x, y + 1);
          if (LOW[n.i]) { ctx.beginPath(); ctx.arc(x, y + r * 0.62, 1.6, 0, 6.283); ctx.fill(); }
        }
        ctx.globalAlpha = 1;
      }
      function frame(ts) {
        raf = requestAnimationFrame(frame);
        const t = now(); const dt = lastTs ? Math.min(64, t - lastTs) : 16; lastTs = t;
        updatePlayback(t);
        updateSong(t);
        updateFrogs(t, dt);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        drawMotes(t);
        drawRiser();
        if (mode === 'song') drawLanes(t);
      }

      layout();
      setMode('free');
      raf = requestAnimationFrame(frame);

      return function cleanup() {
        alive = false;
        cancelAnimationFrame(raf);
        clearTimers();
        ro.disconnect();
        window.removeEventListener('keydown', onKey);
        if (actx) {
          try { master.gain.setValueAtTime(0, actx.currentTime); } catch (e) {}
          actx.close().catch(() => {});
          actx = null;
        }
        el.innerHTML = '';
        el.classList.remove('g-' + ID, 'is-phone');
      };
    },
  });
})();
