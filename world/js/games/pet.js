/* 奶蛙小屋 · Mochi Home — persistent virtual-pet room. Module id: pet */
(function () {
  'use strict';
  var NW = window.NW;
  if (!NW) return;

  var ID = 'pet';
  var KEY = 'pet.state';

  /* ---------------------------------- CSS ---------------------------------- */
  var CSS = [
    '.g-pet{position:absolute;inset:0;display:flex;flex-direction:column;font-family:var(--sans);color:var(--ink);' +
      'background:radial-gradient(130% 110% at 50% -12%,#fdf8ee 0%,#f1e8d7 56%,#e5d9c1 100%);overflow:hidden;}' ,
    '.g-pet *{box-sizing:border-box;}',
    '.g-pet button{font:inherit;color:inherit;}',

    /* ---- top hud ---- */
    '.pr-top{position:relative;z-index:8;display:flex;flex-direction:column;gap:11px;padding:13px clamp(12px,2.4vw,26px) 4px;}',
    '.pr-headrow{display:flex;align-items:center;gap:10px;flex-wrap:wrap;}',
    '.pr-brand{display:flex;flex-direction:column;gap:3px;margin-right:auto;min-width:0;}',
    '.pr-brand .nw-kicker{font-size:10px;letter-spacing:.3em;}',
    '.pr-brand b{font-family:var(--serif);font-size:clamp(17px,2.1vw,23px);font-weight:700;letter-spacing:.01em;white-space:nowrap;}',
    '.pr-pill{display:inline-flex;align-items:center;gap:7px;height:32px;padding:0 12px;border-radius:999px;background:rgba(255,255,255,.72);' +
      'box-shadow:inset 0 0 0 1px var(--line),0 10px 22px -18px rgba(60,40,10,.8);font-size:12.5px;font-weight:600;white-space:nowrap;' +
      'font-variant-numeric:tabular-nums;backdrop-filter:blur(8px);}',
    '.pr-pill .dot{width:9px;height:9px;border-radius:50%;background:var(--mochi);box-shadow:0 0 0 3px rgba(248,206,70,.22);}',
    '.pr-pill.lv .dot{background:var(--rose);box-shadow:0 0 0 3px rgba(244,109,133,.2);}',
    '.g-pet .pr-checkin{border:0;cursor:pointer;height:32px;min-width:96px;padding:0 14px;border-radius:999px;background:var(--ink);' +
      'color:#fff8e6;font-size:12.5px;white-space:nowrap;' +
      'font-weight:600;letter-spacing:.02em;transition:transform .35s var(--spring),opacity .3s;box-shadow:0 12px 24px -16px rgba(28,26,21,.9);}',
    '.pr-checkin:hover{transform:translateY(-2px);}',
    '.pr-checkin:active{transform:scale(.96);}',
    '.pr-checkin.done{background:rgba(28,26,21,.08);color:var(--ink-3);cursor:default;box-shadow:none;}',
    '.pr-checkin.ready{animation:prPulse 2.2s var(--ease) infinite;}',

    '.pr-meters{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px clamp(10px,1.6vw,22px);}',
    '.pr-meter{display:flex;flex-direction:column;gap:5px;min-width:0;}',
    '.pr-meter .lb{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-size:10px;letter-spacing:.16em;font-weight:700;' +
      'color:var(--ink-3);text-transform:uppercase;}',
    '.pr-meter .lb i{font-style:normal;letter-spacing:0;font-variant-numeric:tabular-nums;color:var(--ink-2);font-size:11px;}',
    '.pr-track{height:5px;border-radius:99px;background:rgba(28,26,21,.1);overflow:hidden;}',
    '.pr-fill{height:100%;width:50%;border-radius:99px;background:var(--mochi);' +
      'transition:width .75s var(--ease),background .5s linear,box-shadow .5s;}',
    '.pr-fill.low{box-shadow:0 0 10px rgba(244,109,133,.55);}',

    /* ---- stage ---- */
    '.pr-stage{position:relative;flex:1 1 auto;min-height:0;margin:6px clamp(10px,2vw,22px) 0;border-radius:var(--r);overflow:hidden;' +
      'background:linear-gradient(#fdf6e8 0%,#f6ecd8 58%,#ecdfc6 100%);box-shadow:inset 0 0 0 1px var(--line),0 30px 60px -44px rgba(60,40,10,.85);}',
    '.pr-wall{position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(28,26,21,.045) 0 1px,transparent 1px 26px),' +
      'repeating-linear-gradient(0deg,rgba(28,26,21,.03) 0 1px,transparent 1px 26px);opacity:.8;}',
    '.pr-floor{position:absolute;left:0;right:0;bottom:0;height:34%;background:linear-gradient(#e8d8bb,#ddc9a6);' +
      'box-shadow:inset 0 1px 0 rgba(28,26,21,.08);}',
    '.pr-floor::after{content:"";position:absolute;left:0;right:0;top:-6px;height:6px;' +
      'background:linear-gradient(rgba(28,26,21,.07),transparent);}',

    /* window */
    '.pr-window{position:absolute;left:7%;top:9%;width:27%;max-width:230px;aspect-ratio:5/6;border-radius:14px 14px 6px 6px;' +
      'background:#f7efdd;box-shadow:inset 0 0 0 7px #f4ead4,inset 0 0 0 8px rgba(28,26,21,.14),0 18px 30px -24px rgba(60,40,10,.9);overflow:hidden;}',
    '.pr-sky{position:absolute;inset:0;background:linear-gradient(#bfe3f4,#eef6f1);transition:background 1.4s linear;}',
    '.pr-orb{position:absolute;width:26%;aspect-ratio:1;border-radius:50%;background:#fff5cd;transition:background 1.4s,box-shadow 1.4s;' +
      'box-shadow:0 0 22px 8px rgba(255,230,140,.55);}',
    '.pr-mull{position:absolute;inset:0;}',
    '.pr-mull::before,.pr-mull::after{content:"";position:absolute;background:#f4ead4;box-shadow:0 0 0 1px rgba(28,26,21,.09);}',
    '.pr-mull::before{left:50%;top:0;bottom:0;width:6px;transform:translateX(-50%);}',
    '.pr-mull::after{top:52%;left:0;right:0;height:6px;}',
    '.pr-star{position:absolute;width:2px;height:2px;border-radius:50%;background:#fff;opacity:0;transition:opacity 1.4s;}',

    /* rug */
    '.pr-rug{position:absolute;left:50%;bottom:5%;width:min(62%,520px);height:15%;transform:translateX(-50%);border-radius:50%;' +
      'background:radial-gradient(ellipse at 50% 42%,#f6d9b3 0%,#eec79b 52%,#dfae7e 100%);' +
      'box-shadow:0 16px 26px -20px rgba(60,40,10,.7),inset 0 0 0 2px rgba(255,255,255,.35);}',
    '.pr-rug::after{content:"";position:absolute;inset:14% 12%;border-radius:50%;border:1.5px dashed rgba(255,255,255,.45);}',

    /* lamp */
    '.pr-lamp{position:absolute;right:11%;top:0;width:2px;height:19%;background:rgba(28,26,21,.28);}',
    '.pr-shade{position:absolute;left:50%;bottom:-26px;transform:translateX(-50%);width:64px;height:34px;border-radius:34px 34px 6px 6px;' +
      'background:linear-gradient(#f7d97e,#eab953);box-shadow:inset 0 -6px 10px rgba(255,255,255,.35),0 10px 18px -14px rgba(60,40,10,.9);}',
    '.pr-glow{position:absolute;right:11%;top:15%;width:280px;height:280px;transform:translate(50%,0);border-radius:50%;pointer-events:none;z-index:2;' +
      'background:radial-gradient(circle,rgba(255,222,130,.5) 0%,rgba(255,222,130,.16) 38%,transparent 68%);' +
      'transition:opacity 1s var(--ease),background 1s var(--ease);opacity:.9;}',

    /* plant */
    '.pr-plant{position:absolute;left:8%;bottom:8%;z-index:1;width:64px;height:104px;}',
    '.pr-pot{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:46px;height:34px;border-radius:4px 4px 16px 16px;' +
      'background:linear-gradient(#e9b98d,#d79b6b);box-shadow:inset 0 3px 0 rgba(255,255,255,.3);}',
    '.pr-leaf{position:absolute;left:50%;bottom:30px;width:20px;height:48px;border-radius:50% 50% 46% 46%;transform-origin:50% 100%;' +
      'background:linear-gradient(#7cc98c,#4f9e63);box-shadow:inset -3px 0 6px rgba(0,0,0,.08);}',
    '.pr-leaf.l1{transform:translateX(-50%) rotate(-26deg);}',
    '.pr-leaf.l2{transform:translateX(-50%) rotate(0deg);height:56px;}',
    '.pr-leaf.l3{transform:translateX(-50%) rotate(26deg);}',
    '.pr-leaf.l4{transform:translateX(-50%) rotate(-48deg);height:36px;background:linear-gradient(#93d49f,#63ad76);}',
    '.pr-leaf.l5{transform:translateX(-50%) rotate(48deg);height:36px;background:linear-gradient(#93d49f,#63ad76);}',

    /* shelf */
    '.pr-shelf{position:absolute;right:6%;bottom:29%;width:clamp(120px,26%,240px);height:64px;display:flex;align-items:flex-end;' +
      'justify-content:flex-start;gap:6px;padding:0 8px 8px;box-sizing:border-box;}',
    '.pr-shelf::after{content:"";position:absolute;left:0;right:0;bottom:0;height:8px;border-radius:3px;' +
      'background:linear-gradient(#e2c39b,#cfa87c);box-shadow:0 8px 14px -10px rgba(60,40,10,.9);}',
    '.pr-jar{position:relative;flex:0 0 auto;width:16px;border-radius:4px 4px 3px 3px;background:rgba(255,255,255,.6);' +
      'box-shadow:inset 0 0 0 1px rgba(28,26,21,.12);}',
    '.pr-jar::after{content:"";position:absolute;left:-2px;right:-2px;top:-5px;height:6px;border-radius:3px;background:#c9a679;}',
    '.pr-book{position:relative;flex:0 0 auto;width:9px;border-radius:2px 2px 0 0;box-shadow:inset 0 0 0 1px rgba(28,26,21,.16);}',

    /* night tint (never on the frog) */
    '.pr-night{position:absolute;inset:0;z-index:4;pointer-events:none;opacity:0;transition:opacity .9s var(--ease);' +
      'background:radial-gradient(120% 100% at 50% 22%,rgba(30,40,86,.5) 0%,rgba(14,18,40,.86) 100%);}',
    '.g-pet.night .pr-night{opacity:1;}',
    '.g-pet.night .pr-glow{opacity:.55;background:radial-gradient(circle,rgba(255,214,120,.34) 0%,rgba(255,214,120,.08) 40%,transparent 70%);}',
    '.g-pet.night .pr-sky{filter:saturate(.8) brightness(.75);}',

    /* frog + speech */
    '.pr-center{--fsize:170px;--lift:0px;--base:13%;position:absolute;left:50%;bottom:calc(var(--base) + var(--lift));z-index:5;' +
      'transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;' +
      'transition:bottom .5s var(--ease);}',
    '.pr-center .nw-frog{--size:var(--fsize);transition:transform .5s var(--spring);cursor:grab;}',
    '.pr-center .nw-frog:active{cursor:grabbing;}',
    '.pr-center .nw-frog.hop{animation:prHop .72s var(--ease);}',
    '.pr-center .nw-frog.chomp .nw-frog-body{animation:prChomp .62s var(--ease);}',
    '.pr-center.sleeping .nw-frog{transform:scale(.98);}',
    '.pr-bubble{position:absolute;bottom:calc(100% + 4px);left:50%;transform:translate(-50%,6px) scale(.94);opacity:0;pointer-events:none;' +
      'width:max-content;max-width:min(64vw,290px);padding:9px 15px;border-radius:15px;background:rgba(255,255,255,.94);color:var(--ink);' +
      'font-size:13px;line-height:1.5;text-align:center;letter-spacing:.01em;white-space:pre-wrap;' +
      'box-shadow:0 16px 30px -20px rgba(60,40,10,.75),inset 0 0 0 1px rgba(28,26,21,.06);' +
      'transition:opacity .45s var(--ease),transform .55s var(--spring);}',
    '.pr-bubble.show{opacity:1;transform:translate(-50%,0) scale(1);}',
    '.pr-bubble::after{content:"";position:absolute;left:50%;bottom:-5px;width:10px;height:10px;transform:translateX(-50%) rotate(45deg);' +
      'background:rgba(255,255,255,.94);border-radius:2px;}',
    '.pr-zzz{position:absolute;left:calc(100% - 6px);top:2%;display:flex;flex-direction:column;gap:2px;opacity:0;' +
      'transition:opacity .6s;pointer-events:none;}',
    '.g-pet.night .pr-zzz{opacity:1;}',
    '.pr-zzz span{font-family:var(--serif);font-weight:700;color:rgba(255,255,255,.9);text-shadow:0 2px 8px rgba(0,0,0,.5);' +
      'animation:prZzz 2.6s var(--ease) infinite;font-size:13px;}',
    '.pr-zzz span:nth-child(2){animation-delay:.5s;font-size:17px;margin-left:8px;}',
    '.pr-zzz span:nth-child(3){animation-delay:1s;font-size:21px;margin-left:16px;}',

    /* bath bubbles */
    '.pr-bath{position:absolute;inset:0;z-index:6;pointer-events:none;overflow:hidden;}',
    '.pr-bub{position:absolute;border-radius:50%;' +
      'background:radial-gradient(circle at 32% 26%,rgba(255,255,255,.98) 0%,rgba(255,255,255,.5) 42%,rgba(140,206,226,.34) 100%);' +
      'box-shadow:inset 0 0 10px rgba(255,255,255,.85),0 4px 10px -6px rgba(24,60,80,.5);animation:prBub 1.6s var(--ease) forwards;}',

    /* ---- bottom bar ---- */
    '.pr-bottom{position:relative;z-index:8;padding:10px clamp(12px,2.4vw,26px) 13px;display:flex;flex-direction:column;gap:9px;}',
    '.pr-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}',
    '.g-pet .pr-act{border:0;cursor:pointer;display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 15px;border-radius:999px;' +
      'background:rgba(255,255,255,.8);font-size:13px;font-weight:600;letter-spacing:.02em;' +
      'box-shadow:inset 0 0 0 1px var(--line),0 12px 22px -18px rgba(60,40,10,.9);' +
      'transition:transform .35s var(--spring),background .3s,box-shadow .3s;}',
    '.pr-act:hover{transform:translateY(-2px);background:#fff;}',
    '.pr-act:active{transform:scale(.96);}',
    '.pr-act.on{background:var(--ink);color:#fff8e6;box-shadow:0 14px 26px -18px rgba(28,26,21,.9);}',
    '.pr-act.accent{background:var(--mochi);box-shadow:0 14px 26px -18px rgba(236,158,56,.95),inset 0 0 0 1px rgba(28,26,21,.06);}',
    '.pr-act .gl{font-size:15px;line-height:1;opacity:.85;}',
    '.pr-hint{margin-left:auto;font-size:11.5px;color:var(--ink-3);letter-spacing:.02em;text-align:right;line-height:1.45;}',

    '.pr-tray{position:absolute;left:clamp(12px,2.4vw,26px);right:clamp(12px,2.4vw,26px);bottom:calc(100% + 8px);z-index:9;' +
      'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;padding:10px;border-radius:22px;' +
      'background:rgba(250,245,234,.94);backdrop-filter:blur(12px);' +
      'box-shadow:inset 0 0 0 1px var(--line),0 24px 44px -30px rgba(60,40,10,.85);' +
      'opacity:0;transform:translateY(10px) scale(.98);transform-origin:50% 100%;pointer-events:none;' +
      'transition:opacity .32s var(--ease),transform .45s var(--spring);}',
    '.pr-tray.open{opacity:1;transform:none;pointer-events:auto;}',
    '.g-pet .pr-snack{position:relative;border:0;cursor:grab;display:flex;align-items:center;gap:8px;padding:7px 9px;border-radius:15px;' +
      'background:rgba(255,255,255,.82);text-align:left;touch-action:none;' +
      'box-shadow:inset 0 0 0 1px var(--line),0 12px 22px -20px rgba(60,40,10,.95);' +
      'transition:transform .35s var(--spring),box-shadow .3s,opacity .3s;}',
    '.pr-snack:hover{transform:translateY(-3px);box-shadow:inset 0 0 0 1px rgba(28,26,21,.18),0 18px 26px -20px rgba(60,40,10,.9);}',
    '.pr-snack:active{cursor:grabbing;transform:scale(.96);}',
    '.pr-snack.poor{opacity:.42;}',
    '.pr-snack svg{width:28px;height:28px;flex:0 0 auto;display:block;}',
    '.pr-snack .t{display:flex;flex-direction:column;gap:1px;min-width:0;}',
    '.pr-snack .t b{font-size:12px;font-weight:600;letter-spacing:.01em;white-space:nowrap;}',
    '.pr-snack .t em{font-style:normal;font-size:11px;color:var(--ink-3);' +
      'font-variant-numeric:tabular-nums;display:inline-flex;align-items:center;gap:3px;white-space:nowrap;}',
    '.pr-snack .t em::before{content:"";display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--mochi);}',
    '.pr-ghost{position:fixed;z-index:90;pointer-events:none;width:44px;height:44px;margin:-22px 0 0 -22px;' +
      'filter:drop-shadow(0 12px 16px rgba(60,40,10,.35));transition:transform .12s linear;}',
    '.pr-ghost svg{width:100%;height:100%;display:block;}',
    '.pr-fx{position:fixed;inset:0;z-index:89;pointer-events:none;overflow:visible;}',

    '@keyframes prHop{0%,100%{transform:translateY(0) rotate(0);}22%{transform:translateY(-20px) rotate(-3deg);}' +
      '48%{transform:translateY(0) rotate(0) scaleY(.94);}70%{transform:translateY(-7px) rotate(2deg);}86%{transform:translateY(0);}}',
    '@keyframes prChomp{0%,100%{transform:scale(1,1);}20%{transform:scale(1.1,.82);}42%{transform:scale(.92,1.12);}' +
      '66%{transform:scale(1.06,.9);}84%{transform:scale(1,1);}}',
    '@keyframes prBub{0%{transform:scale(.4) translateY(0);opacity:0;}18%{opacity:.95;}' +
      '100%{transform:scale(1) translateY(-90px);opacity:0;}}',
    '@keyframes prZzz{0%{transform:translateY(6px) scale(.9);opacity:0;}30%{opacity:1;}100%{transform:translateY(-16px) scale(1);opacity:0;}}',
    '@keyframes prPulse{0%,100%{box-shadow:0 12px 24px -16px rgba(28,26,21,.9);}50%{box-shadow:0 12px 26px -12px rgba(236,158,56,.9),0 0 0 3px rgba(248,206,70,.28);}}',

    '@media (max-width:660px){.pr-meters{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 14px;}' +
      '.pr-brand b{font-size:17px;}.pr-hint{display:none;}' +
      '.pr-tray{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding:8px;border-radius:18px;}' +
      '.g-pet .pr-snack{flex-direction:column;align-items:center;gap:3px;padding:8px 4px 7px;border-radius:13px;}' +
      '.pr-snack svg{width:24px;height:24px;}.pr-snack .t{align-items:center;}' +
      '.pr-snack .t b{font-size:10.5px;}.pr-snack .t em{font-size:10px;}}',
    '@media (max-height:520px){.pr-meters{grid-template-columns:repeat(4,minmax(0,1fr));}.pr-act{height:34px;padding:0 12px;}}'
  ].join('');

  function injectStyle() {
    if (document.getElementById('style-' + ID)) return;
    var s = document.createElement('style');
    s.id = 'style-' + ID;
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* -------------------------------- constants ------------------------------- */
  var DAY = 86400000;
  var STATS = [
    { k: 'fullness', label: '饱腹', color: '#ec9e38' },
    { k: 'joy', label: '心情', color: '#f46d85' },
    { k: 'energy', label: '精力', color: '#65c47b' },
    { k: 'clean', label: '洁净', color: '#5db6d6' }
  ];
  var DEFAULT_STATE = {
    fullness: 78, joy: 72, energy: 80, clean: 76,
    xp: 0, level: 1, feeds: 0, baths: 0,
    lastTick: Date.now(), sleeping: false, lastCheckin: '', streak: 0
  };
  var SNACKS = [
    { id: 'pudding', name: '布丁', price: 3, full: 14, joy: 4, xp: 5,
      svg: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 16h22l-3.2 15.4A3.4 3.4 0 0 1 24.4 34h-8.8a3.4 3.4 0 0 1-3.4-2.6z" fill="#f6e6c2"/><path d="M7.6 12.4h24.8l1 4.6H6.6z" fill="#ec9e38"/><circle cx="20" cy="9.4" r="3" fill="#f46d85"/><path d="M11.6 22.6h16.8" stroke="#e6cf9f" stroke-width="1.4" stroke-linecap="round"/></svg>' },
    { id: 'dango', name: '抹茶团子', price: 5, full: 18, joy: 8, xp: 8,
      svg: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 27.6V37" stroke="#c9a679" stroke-width="2.4" stroke-linecap="round"/><circle cx="20" cy="9.6" r="6" fill="#9ad4a6"/><circle cx="20" cy="18.4" r="6" fill="#7cc48f"/><circle cx="20" cy="27" r="6" fill="#c9e7c6"/></svg>' },
    { id: 'mango', name: '芒果冰', price: 8, full: 22, joy: 12, xp: 12,
      svg: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M11 18h18l-2 14.4a2.6 2.6 0 0 1-2.6 2.4h-8.8A2.6 2.6 0 0 1 13 32.4z" fill="#fff3d9" stroke="rgba(28,26,21,.12)"/><circle cx="20" cy="16" r="8" fill="#f7b53c"/><circle cx="17" cy="13.4" r="3.2" fill="#ffd98a"/><path d="M24 10.6l3.6-2.2" stroke="#5f9b56" stroke-width="1.8" stroke-linecap="round"/></svg>' },
    { id: 'puff', name: '奶油泡芙', price: 12, full: 26, joy: 16, xp: 16,
      svg: '<svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="20" rx="13.4" ry="11.6" fill="#e0b98a"/><path d="M8.4 19.4c2.4-8.8 20.8-8.8 23.2 0-3 3.6-20.2 3.6-23.2 0z" fill="#fff6e2"/><circle cx="14.6" cy="15.4" r="2" fill="#fffdf6"/><circle cx="24.4" cy="17" r="1.6" fill="#fffdf6"/><path d="M13 26.4c4 2.6 10 2.6 14 0" stroke="rgba(28,26,21,.12)" stroke-width="1.6" stroke-linecap="round"/></svg>' }
  ];
  /* --------------------------------- state -------------------------------- */
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  function todayKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function xpNeeded(level) { return 40 + (level - 1) * 34; }

  function loadState() {
    var raw = NW.store.get(KEY, null) || {};
    var s = {};
    for (var k in DEFAULT_STATE) if (Object.prototype.hasOwnProperty.call(DEFAULT_STATE, k)) {
      s[k] = k in raw ? raw[k] : DEFAULT_STATE[k];
    }
    s.fullness = clamp(+s.fullness || 0, 0, 100);
    s.joy = clamp(+s.joy || 0, 0, 100);
    s.energy = clamp(+s.energy || 0, 0, 100);
    s.clean = clamp(+s.clean || 0, 0, 100);
    s.xp = Math.max(0, +s.xp || 0);
    s.level = Math.max(1, Math.round(+s.level || 1));
    s.feeds = Math.max(0, +s.feeds || 0);
    s.baths = Math.max(0, +s.baths || 0);
    s.streak = Math.max(0, +s.streak || 0);
    s.sleeping = !!s.sleeping;
    s.lastTick = +s.lastTick || Date.now();
    s.lastCheckin = typeof s.lastCheckin === 'string' ? s.lastCheckin : '';

    /* gentle offline decay: -1 per 10 min, floor 10, capped at 7 days */
    var mins = clamp((Date.now() - s.lastTick) / 60000, 0, 7 * 24 * 60);
    if (mins >= 10) {
      var drop = Math.floor(mins / 10);
      ['fullness', 'joy', 'clean'].forEach(function (n) { s[n] = Math.max(10, s[n] - drop); });
      if (!s.sleeping) s.energy = Math.max(10, s.energy - drop);
    }
    /* sleeping regenerates energy faster than real time */
    if (s.sleeping && mins > 0) s.energy = Math.min(100, s.energy + mins * 0.5);
    s.lastTick = Date.now();
    return s;
  }

  /* --------------------------------- copy ---------------------------------- */
  /* 口吻：得意、抽象、有点癫的「奶蛙腔」，克制使用梗词。 */
  function lines(st) {
    var name = NW.profile.name ? NW.profile.name + '，' : '';
    if (st.sleeping) return [name + '我闭目养神，不是摆烂', '齁…齁…（睡梦里也在笑）', '灯别关，我怕显瘦'];
    if (st.clean < 30) return [name + '这身油光有点过分了', '再不洗我就要包浆了', '搓一搓，我要发亮'];
    if (st.fullness < 30) return [name + '我饿，这很严重', '肚子在敲锣', '布丁，立刻，马上', '空肚子的奶蛙是抽象艺术'];
    if (st.joy < 30) return [name + '没人理我，我开始发癫', '你这波冷落很见功力', '摸头，不然我笑不出来'];
    if (st.energy < 30) return ['电量 3%，我先瘫会儿', name + '我需要回血'];
    if (st.fullness < 55) return ['还能再塞一点', '零食柜，我盯上你了'];
    if (st.clean > 90 && st.joy > 80) return ['我干净，我得意', name + '这波养得可以'];
    if (st.joy > 85) return ['齁齁齁，今天相当得意', '我是奶家人之光', '再夸，我不嫌多'];
    return [NW.greeting() + '，我在这儿杵着', '这屋子，配我', '窗外光线刚好，我上镜', '齁，舒服'];
  }

  function feelLine(st) {
    var pool = lines(st);
    return pool[Math.floor(Math.random() * pool.length)];
  }

  /* -------------------------------- helpers -------------------------------- */
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function meterColor(k, v) {
    if (v < 25) return '#f46d85';
    for (var i = 0; i < STATS.length; i++) if (STATS[i].k === k) return STATS[i].color;
    return '#f8ce46';
  }

  function levelUpTip(level) {
    var tips = {
      2: '开始认人了，进步很大', 3: '允许你摸头，仅限你', 4: '会给你留半个布丁',
      5: '正式纳入奶家人编制', 6: '你抬一下手我就懂', 7: '本蛙宇宙第一亲'
    };
    return tips[level] || '越养越得意';
  }

  /* --------------------------------- mount --------------------------------- */
  function mount(container) {
    injectStyle();
    var st = loadState();
    var root = el('div', 'g-pet');
    container.appendChild(root);

    var timeouts = [];
    var intervals = [];
    var listeners = [];
    var dead = false;
    function save() { if (!dead) NW.store.set(KEY, st); }
    function later(fn, ms) {
      var id = setTimeout(function () { if (!dead) fn(); }, ms);
      timeouts.push(id);
      return id;
    }
    function on(target, ev, fn, opts) {
      target.addEventListener(ev, fn, opts);
      listeners.push(function () { target.removeEventListener(ev, fn, opts); });
    }

    /* ================================ HUD ================================== */
    var top = el('div', 'pr-top');
    var headrow = el('div', 'pr-headrow');
    var brand = el('div', 'pr-brand');
    brand.appendChild(el('span', 'nw-kicker', 'NAIWA WORLD · PET ROOM'));
    brand.appendChild(el('b', '', '奶蛙小屋'));
    headrow.appendChild(brand);

    var coinPill = el('span', 'pr-pill', '<span class="dot"></span><span class="cv">0</span> 奶豆');
    var lvPill = el('span', 'pr-pill lv', '<span class="dot"></span>Lv.<span class="lvv">1</span>');
    var checkinBtn = el('button', 'pr-checkin');
    checkinBtn.type = 'button';
    headrow.appendChild(coinPill);
    headrow.appendChild(lvPill);
    headrow.appendChild(checkinBtn);
    top.appendChild(headrow);

    var metersWrap = el('div', 'pr-meters');
    var meters = {};
    STATS.forEach(function (s) {
      var m = el('div', 'pr-meter');
      m.appendChild(el('div', 'lb', '<span>' + s.label + '</span><i>0</i>'));
      var track = el('div', 'pr-track');
      var fill = el('div', 'pr-fill');
      fill.style.background = s.color;
      track.appendChild(fill);
      m.appendChild(track);
      metersWrap.appendChild(m);
      meters[s.k] = { fill: fill, num: m.querySelector('i') };
    });
    top.appendChild(metersWrap);
    root.appendChild(top);

    /* =============================== STAGE ================================= */
    var stage = el('div', 'pr-stage');
    stage.appendChild(el('div', 'pr-wall'));

    var win = el('div', 'pr-window');
    var sky = el('div', 'pr-sky');
    var orb = el('div', 'pr-orb');
    win.appendChild(sky);
    win.appendChild(orb);
    win.appendChild(el('div', 'pr-mull'));
    var stars = [];
    var srng = NW.rng(20240501);
    for (var si = 0; si < 9; si++) {
      var star = el('div', 'pr-star');
      star.style.left = (8 + srng() * 80) + '%';
      star.style.top = (6 + srng() * 42) + '%';
      win.appendChild(star);
      stars.push(star);
    }
    stage.appendChild(win);

    stage.appendChild(el('div', 'pr-floor'));
    stage.appendChild(el('div', 'pr-rug'));
    var lamp = el('div', 'pr-lamp');
    lamp.appendChild(el('div', 'pr-shade'));
    stage.appendChild(lamp);
    stage.appendChild(el('div', 'pr-glow'));

    var plant = el('div', 'pr-plant');
    plant.appendChild(el('div', 'pr-pot'));
    ['l1', 'l2', 'l3', 'l4', 'l5'].forEach(function (c) { plant.appendChild(el('div', 'pr-leaf ' + c)); });
    stage.appendChild(plant);

    var shelf = el('div', 'pr-shelf');
    [[22, 'rgba(255,252,236,.75)'], [30, 'rgba(248,206,70,.35)'], [18, 'rgba(200,236,246,.6)']].forEach(function (j) {
      var jar = el('div', 'pr-jar');
      jar.style.height = j[0] + 'px';
      jar.style.background = j[1];
      shelf.appendChild(jar);
    });
    [[26, '#f46d85'], [33, '#65c47b'], [20, '#ec9e38'], [29, '#8fb8e0']].forEach(function (b) {
      var bk = el('div', 'pr-book');
      bk.style.height = b[0] + 'px';
      bk.style.background = b[1];
      shelf.appendChild(bk);
    });
    var mug = el('div', 'pr-jar');
    mug.style.width = '22px';
    mug.style.height = '26px';
    mug.style.borderRadius = '3px 3px 8px 8px';
    mug.style.background = 'rgba(236,158,56,.55)';
    mug.style.marginLeft = 'auto';
    shelf.appendChild(mug);
    stage.appendChild(shelf);

    stage.appendChild(el('div', 'pr-night'));

    var center = el('div', 'pr-center');
    var bubble = el('div', 'pr-bubble');
    var frog = NW.makeFrog({ angle: 0, size: 170, pokeable: false, shadow: true, className: 'pr-frog' });
    center.appendChild(bubble);
    center.appendChild(frog);
    center.appendChild(el('div', 'pr-zzz', '<span>z</span><span>z</span><span>Z</span>'));
    stage.appendChild(center);

    var bathLayer = el('div', 'pr-bath');
    stage.appendChild(bathLayer);
    root.appendChild(stage);

    /* ============================ BOTTOM BAR =============================== */
    var bottom = el('div', 'pr-bottom');
    var tray = el('div', 'pr-tray');
    var snackEls = {};
    SNACKS.forEach(function (sn) {
      var btn = el('button', 'pr-snack', sn.svg +
        '<span class="t"><b>' + sn.name + '</b><em>' + sn.price + '</em></span>');
      btn.type = 'button';
      btn.setAttribute('data-snack', sn.id);
      tray.appendChild(btn);
      snackEls[sn.id] = btn;
    });
    bottom.appendChild(tray);

    var actions = el('div', 'pr-actions');
    var feedBtn = el('button', 'pr-act accent', '<span class="gl">◍</span>投喂');
    var bathBtn = el('button', 'pr-act', '<span class="gl">◌</span>洗澡');
    var sleepBtn = el('button', 'pr-act', '<span class="gl">☾</span>睡觉');
    var hint = el('div', 'pr-hint', '点一下就狂笑 · 零食可拖到它身上');
    [feedBtn, bathBtn, sleepBtn].forEach(function (b) { b.type = 'button'; actions.appendChild(b); });
    actions.appendChild(hint);
    bottom.appendChild(actions);
    root.appendChild(bottom);

    /* ============================ rendering ================================ */
    var facing = 0;
    var fidgetTimer = 0, bubbleTimer = 0, stageTimer = 0;

    function setAngle(a) {
      frog.setAngle(((a % 360) + 360) % 360);
    }

    function renderCheckin() {
      var done = st.lastCheckin === todayKey();
      checkinBtn.classList.toggle('done', done);
      checkinBtn.classList.toggle('ready', !done);
      checkinBtn.textContent = done
        ? '今日已签到' + (st.streak > 1 ? ' · 连' + st.streak + '天' : '')
        : '签到领 10 奶豆';
    }

    function renderMeters() {
      STATS.forEach(function (s) {
        var v = st[s.k];
        var m = meters[s.k];
        m.fill.style.width = clamp(v, 0, 100) + '%';
        m.fill.style.background = meterColor(s.k, v);
        m.fill.classList.toggle('low', v < 25);
        m.num.textContent = Math.round(v);
      });
      coinPill.querySelector('.cv').textContent = NW.coins();
      lvPill.querySelector('.lvv').textContent = st.level;
      root.classList.toggle('night', !!st.sleeping);
      sleepBtn.classList.toggle('on', !!st.sleeping);
      sleepBtn.innerHTML = st.sleeping ? '<span class="gl">☀</span>叫醒' : '<span class="gl">☾</span>睡觉';
      SNACKS.forEach(function (sn) {
        snackEls[sn.id].classList.toggle('poor', NW.coins() < sn.price);
      });
      renderCheckin();
    }

    function say(text, ms) {
      bubble.textContent = text;
      bubble.classList.add('show');
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(function () { bubble.classList.remove('show'); }, ms || 3600);
    }

    function hop() {
      if (st.sleeping) return;
      frog.classList.remove('hop');
      void frog.offsetWidth;
      frog.classList.add('hop');
      NW.sfx.play('boing');
    }

    function idle() {
      if (st.sleeping) return;
      var r = Math.random();
      if (r < 0.34) hop();
      else if (r < 0.82) {
        var a = [0, 22.5, 45][Math.floor(Math.random() * 3)];
        setAngle(Math.random() < 0.5 ? a : -a);
      }
    }

    function scheduleSay() {
      clearTimeout(fidgetTimer);
      fidgetTimer = setTimeout(function () {
        if (dead) return;
        say(feelLine(st));
        idle();
        scheduleSay();
      }, 9000 + Math.random() * 7000);
    }

    /* 奶蛙招牌动作：点一下就狂笑。有 NW.laugh 时走核心实现，否则退回抖一抖 + 齁齁齁。 */
    var LAUGH_WORDS = ['齁齁齁', '齁齁齁齁', '笑死', '齁齁！'];
    function hoho(cx, cy) {
      var word = LAUGH_WORDS[Math.floor(Math.random() * LAUGH_WORDS.length)];
      if (typeof NW.laugh === 'function') {
        if (cx == null) NW.laugh(frog, { text: word });
        else NW.laugh({ x: cx, y: cy }, { text: word });
        return;
      }
      frog.poke();
      NW.sfx.play('laugh');
      var r = frogRect();
      var tag = el('div', 'nw-hoho', word);
      tag.style.left = (cx == null ? r.left + r.width * 0.5 : cx) + 'px';
      tag.style.top = (cy == null ? r.top + r.height * 0.12 : cy) + 'px';
      document.body.appendChild(tag);
      later(function () { if (tag.parentNode) tag.parentNode.removeChild(tag); }, 1300);
    }

    function frogRect() { return frog.getBoundingClientRect(); }

    function heartAt(x, y, n) {
      NW.fx.burst(x, y, {
        count: n || 10, shape: 'heart', colors: ['#f46d85', '#ffb3c4', '#f8ce46'],
        speed: 4, size: 8, gravity: 0.06, lift: 1.5
      });
    }

    /* ============================ affection / level ======================== */
    function gainXP(n) {
      st.xp += n;
      var need = xpNeeded(st.level);
      var leveled = 0;
      while (st.xp >= need) {
        st.xp -= need;
        st.level++;
        leveled = st.level;
        need = xpNeeded(st.level);
      }
      if (leveled) {
        if (leveled >= 5) NW.award('pet.lv5', '亲密度5级', '和奶蛙的亲密度达到 5 级');
        else NW.toast('亲密度升到 Lv.' + leveled + ' · ' + levelUpTip(leveled));
        later(function () {
          if (dead) return;
          NW.fx.confetti();
          NW.sfx.play('win');
          say('Lv.' + leveled + '！' + levelUpTip(leveled), 4400);
        }, 240);
      }
      renderMeters();
      save();
    }

    /* =============================== interactions ========================== */
    function feed(sn) {
      if (st.sleeping) {
        say('呼…呼…（睡得正香，先别喂）');
        NW.sfx.play('fail');
        return false;
      }
      if (!NW.spendCoins(sn.price)) {
        NW.toast('奶豆不够啦 · 去玩其他小游戏赚一点');
        NW.sfx.play('fail');
        say('我等你赚奶豆回来');
        return false;
      }
      hoho();
      var r = frogRect();
      NW.fx.burst(r.left + r.width / 2, r.top + r.height * 0.4, {
        count: 14, shape: 'star', colors: ['#f8ce46', '#ec9e38', '#fff6d8'], speed: 5, size: 8
      });
      heartAt(r.left + r.width / 2, r.top + r.height * 0.3, 6);
      st.fullness = Math.min(100, st.fullness + sn.full);
      st.joy = Math.min(100, st.joy + sn.joy);
      st.energy = Math.min(100, st.energy + 3);
      st.clean = Math.max(0, st.clean - 3);
      st.feeds++;
      gainXP(sn.xp);
      var thanks = ['齁齁齁，合格', sn.name + '，这波我认', '奶家人供粮，到位' + (NW.profile.name ? '，' + NW.profile.name : ''), '再来一个，别客气', '肚子鼓起来了，得意'];
      later(function () { say(thanks[Math.floor(Math.random() * thanks.length)]); }, 220);
      if (st.feeds >= 20) NW.award('pet.feed20', '投喂20次', '亲手喂奶蛙吃过 20 次零食');
      renderMeters();
      save();
      return true;
    }

    function bath() {
      if (st.sleeping) {
        say('呼…（先叫醒我再洗嘛）');
        NW.sfx.play('fail');
        return;
      }
      if (st.clean >= 99) {
        say('我已经很干净啦');
        NW.sfx.play('tap');
        return;
      }
      NW.sfx.play('whoosh');
      NW.sfx.tone(620, 0.3, 'sine', 0.05);
      var rect = stage.getBoundingClientRect();
      for (var i = 0; i < 22; i++) {
        later(function () {
          var b = el('div', 'pr-bub');
          var size = 10 + Math.random() * 26;
          b.style.width = size + 'px';
          b.style.height = size + 'px';
          b.style.left = (34 + Math.random() * 32) + '%';
          b.style.top = (40 + Math.random() * 40) + '%';
          b.style.animationDuration = (1.5 + Math.random() * 0.9) + 's';
          bathLayer.appendChild(b);
          later(function () { b.remove(); }, 2800);
        }, i * 55);
      }
      NW.fx.burst(rect.left + rect.width / 2, rect.top + rect.height * 0.72, {
        count: 12, colors: ['#cfe9f6', '#ffffff', '#9ed6ea'], shape: 'dot', speed: 3.4, size: 7, gravity: -0.05
      });
      st.clean = Math.min(100, st.clean + 34);
      st.joy = Math.min(100, st.joy + 6);
      st.energy = Math.max(0, st.energy - 6);
      st.baths++;
      gainXP(6);
      later(function () { say('泡泡，抽象又干净'); }, 320);
      later(function () { say('我发亮了，非常得意'); }, 2400);
      renderMeters();
      save();
    }

    function toggleSleep() {
      st.sleeping = !st.sleeping;
      if (st.sleeping) {
        NW.sfx.play('whoosh');
        NW.sfx.tone(320, 0.5, 'sine', 0.04);
        setAngle(180);
        say('晚安' + (NW.profile.name ? '，' + NW.profile.name : ''), 3800);
        tray.classList.remove('open');
        feedBtn.classList.remove('on');
        updateLift();
      } else {
        NW.sfx.play('boing');
        setAngle(0);
        facing = 0;
        st.joy = Math.min(100, st.joy + 4);
        say('回血完毕，继续抽象', 3000);
      }
      renderMeters();
      save();
    }

    function checkin() {
      if (st.lastCheckin === todayKey()) {
        say('今天签过了，我很记仇');
        return;
      }
      var yesterday = todayKey(new Date(Date.now() - 86400000));
      st.streak = st.lastCheckin === yesterday ? st.streak + 1 : 1;
      st.lastCheckin = todayKey();
      NW.addCoins(10);
      st.joy = Math.min(100, st.joy + 5);
      gainXP(4);
      if (st.streak >= 3) NW.award('pet.streak3', '连续签到3天', '连续三天回小屋看看奶蛙');
      NW.fx.burst(innerWidth / 2, Math.max(120, innerHeight * 0.2), {
        count: 16, shape: 'star', colors: ['#f8ce46', '#ec9e38', '#fff6d8'], speed: 6
      });
      NW.sfx.play('coin');
      NW.toast('签到成功 · +10 奶豆' + (st.streak > 1 ? ' · 连续 ' + st.streak + ' 天' : ''));
      say(st.streak > 1 ? '连续 ' + st.streak + ' 天，奶家人本家人' : '奶家人来了，齁齁齁', 3600);
      renderMeters();
      save();
    }

    /* ---------------------------- pointer petting -------------------------- */
    var stroke = { down: false, x: 0, y: 0, last: 0, dist: 0, n: 0 };
    function petTick(cx, cy) {
      var now = Date.now();
      if (now - stroke.last < 110) return;
      stroke.last = now;
      stroke.n++;
      if (stroke.n % 3 === 1) hoho(cx, cy); else heartAt(cx, cy, 5);
      st.joy = Math.min(100, st.joy + 1.4);
      gainXP(1);
      if (st.joy > 92) say('齁齁齁，痒到我破防');
      renderMeters();
    }
    on(frog, 'pointerdown', function (e) {
      if (st.sleeping) { say('呼…（睡着了）'); return; }
      stroke.down = true; stroke.x = e.clientX; stroke.y = e.clientY; stroke.dist = 0; stroke.last = 0;
      try { frog.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
      hoho();
      heartAt(e.clientX, e.clientY, 8);
      st.joy = Math.min(100, st.joy + 2);
      gainXP(1);
      say(feelLine(st), 2600);
      renderMeters();
    });
    on(frog, 'pointermove', function (e) {
      if (!stroke.down) return;
      stroke.dist += Math.abs(e.clientX - stroke.x) + Math.abs(e.clientY - stroke.y);
      stroke.x = e.clientX; stroke.y = e.clientY;
      if (stroke.dist > 26) { stroke.dist = 0; petTick(e.clientX, e.clientY); }
    });
    function endStroke() { if (stroke.down) { stroke.down = false; save(); } }
    on(frog, 'pointerup', endStroke);
    on(frog, 'pointercancel', endStroke);
    on(frog, 'pointerleave', endStroke);

    /* facing follows the pointer horizontally */
    on(stage, 'pointermove', function (e) {
      if (st.sleeping || stroke.down) return;
      var r = frogRect();
      var dx = e.clientX - (r.left + r.width / 2);
      if (Math.abs(dx) < 26) {
        if (facing !== 0) { facing = 0; setAngle(0); }
        return;
      }
      var want = dx > 0 ? 90 : 270;
      if (facing !== want) { facing = want; setAngle(want); }
    });

    /* --------------------------- snacks: tray + drag ----------------------- */
    var ghost = null;
    function clearGhost() {
      if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
      ghost = null;
    }

    feedBtn.addEventListener('click', function () {
      if (st.sleeping) { say('呼…（睡醒再吃嘛）'); NW.sfx.play('fail'); return; }
      var open = tray.classList.toggle('open');
      feedBtn.classList.toggle('on', open);
      updateLift();
      NW.sfx.play('tap');
      if (open) say('挑一个，我很大方');
    });
    bathBtn.addEventListener('click', bath);
    sleepBtn.addEventListener('click', toggleSleep);
    checkinBtn.addEventListener('click', checkin);

    var drag = null;
    SNACKS.forEach(function (sn) {
      var btn = snackEls[sn.id];
      on(btn, 'pointerdown', function (e) {
        if (e.button != null && e.button !== 0) return;
        if (st.sleeping) { say('呼…（睡醒再吃嘛）'); NW.sfx.play('fail'); return; }
        if (NW.coins() < sn.price) {
          NW.toast('奶豆不够啦 · 先去赚一点点');
          NW.sfx.play('fail');
          return;
        }
        e.preventDefault();
        drag = { sn: sn, x0: e.clientX, y0: e.clientY, moved: false };
        try { btn.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
      });
      on(btn, 'pointermove', function (e) {
        if (!drag || drag.sn !== sn) return;
        var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
        if (!drag.moved && Math.abs(dx) + Math.abs(dy) > 9) {
          drag.moved = true;
          ghost = el('div', 'pr-ghost', sn.svg);
          document.body.appendChild(ghost);
        }
        if (ghost) ghost.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
      });
      on(btn, 'pointerup', function (e) {
        if (!drag || drag.sn !== sn) return;
        var r = frogRect();
        var onFrog = e.clientX >= r.left - 30 && e.clientX <= r.right + 30 &&
          e.clientY >= r.top - 34 && e.clientY <= r.bottom - 6;
        var wasMoved = drag.moved;
        drag = null;
        clearGhost();
        if (wasMoved && !onFrog) {
          say('扔我身上，谢谢');
          NW.sfx.play('tap');
          return;
        }
        feed(sn);
      });
      on(btn, 'pointercancel', function () { drag = null; clearGhost(); });
    });

    /* ------------------------- window: real time of day -------------------- */
    function paintSky() {
      var now = new Date();
      var h = now.getHours() + now.getMinutes() / 60;
      var night = h < 5.4 || h >= 20;
      var top, bottom, orbColor, orbGlow;
      if (night) {
        top = '#1b2444'; bottom = '#39406a'; orbColor = '#eff2ff';
        orbGlow = '0 0 26px 10px rgba(210,222,255,.32)';
      } else if (h < 7.4) {
        top = '#f6c09a'; bottom = '#ffeed6'; orbColor = '#ffe1a2';
        orbGlow = '0 0 30px 12px rgba(255,196,140,.55)';
      } else if (h < 11) {
        top = '#b8e0f4'; bottom = '#eff7f1'; orbColor = '#fff6cf';
        orbGlow = '0 0 24px 9px rgba(255,236,160,.55)';
      } else if (h < 15.6) {
        top = '#9ed6f2'; bottom = '#eaf6f4'; orbColor = '#fffbe4';
        orbGlow = '0 0 28px 11px rgba(255,248,190,.62)';
      } else if (h < 18.4) {
        top = '#f4c39c'; bottom = '#fbe7d4'; orbColor = '#ffd9a0';
        orbGlow = '0 0 30px 12px rgba(255,190,120,.6)';
      } else {
        top = '#8c7ba8'; bottom = '#e6c2c4'; orbColor = '#ffd2a4';
        orbGlow = '0 0 26px 10px rgba(255,190,140,.5)';
      }
      sky.style.background = 'linear-gradient(' + top + ',' + bottom + ')';
      orb.style.background = orbColor;
      orb.style.boxShadow = orbGlow;

      /* sun arcs during the day, moon fixed high at night */
      var cx, cy;
      if (night) { cx = 62; cy = 15; }
      else {
        var t = (h - 6) / 12;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        cx = 12 + t * 70;
        cy = 44 - Math.sin(t * Math.PI) * 34;
      }
      orb.style.left = cx + '%';
      orb.style.top = cy + '%';
      stars.forEach(function (s) { s.style.opacity = night ? '1' : '0'; });
    }

    /* ------------------------------ responsive ----------------------------- */
    function layout() {
      var h = stage.clientHeight, w = stage.clientWidth;
      if (!h || !w) return;
      var size = Math.max(88, Math.min(h * 0.52, w * 0.34, 268));
      frog.style.setProperty('--size', size.toFixed(1) + 'px');
      updateLift(h);
    }

    /* 零食托盘打开时把奶蛙往上让一点，保证它仍是可拖拽的落点。 */
    function updateLift(h) {
      h = h || stage.clientHeight;
      var base = h > 400 ? 0.13 : 0.15;
      var lift = 0;
      if (tray.classList.contains('open')) {
        var trayH = tray.offsetHeight;
        if (trayH) lift = Math.max(0, trayH + 12 - base * h);
      }
      center.style.setProperty('--base', (base * 100) + '%');
      center.style.setProperty('--lift', lift.toFixed(1) + 'px');
    }
    var ro = null;
    if (window.ResizeObserver) {
      ro = new ResizeObserver(function () { if (!dead) layout(); });
      ro.observe(stage);
    }
    on(window, 'resize', function () { if (!dead) layout(); });

    /* -------------------------------- tick --------------------------------- */
    /* 在屋里待着也按离线同样的速度缓慢消耗（-1 / 10 分钟，最低 10），睡觉时快速回电。 */
    var DECAY_PER_SEC = 1 / 600;
    var tickN = 0;
    function tick() {
      if (dead) return;
      tickN++;
      ['fullness', 'joy', 'clean'].forEach(function (n) {
        if (st[n] > 10) st[n] = Math.max(10, st[n] - DECAY_PER_SEC);
      });
      if (st.sleeping) st.energy = Math.min(100, st.energy + 0.42);
      else if (st.energy > 10) st.energy = Math.max(10, st.energy - DECAY_PER_SEC);
      if (st.sleeping) {
        var m = meters.energy;
        m.fill.style.width = clamp(st.energy, 0, 100) + '%';
        m.fill.style.background = meterColor('energy', st.energy);
        m.fill.classList.toggle('low', st.energy < 25);
        m.num.textContent = Math.round(st.energy);
      }
      if (tickN % 20 === 0) { st.lastTick = Date.now(); save(); }
    }
    intervals.push(setInterval(tick, 1000));
    intervals.push(setInterval(paintSky, 60000));
    intervals.push(setInterval(renderMeters, 4000));

    /* -------------------------------- start -------------------------------- */
    paintSky();
    renderMeters();
    layout();
    if (st.sleeping) setAngle(180);
    later(function () { say(feelLine(st), 4200); }, 620);
    scheduleSay();
    st.lastTick = Date.now();
    save();

    return function cleanup() {
      dead = true;
      clearTimeout(fidgetTimer);
      clearTimeout(bubbleTimer);
      intervals.forEach(clearInterval);
      timeouts.forEach(clearTimeout);
      listeners.forEach(function (off) { try { off(); } catch (e) {} });
      if (ro) ro.disconnect();
      clearGhost();
      drag = null;
      if (root.parentNode) root.parentNode.removeChild(root);
    };
  }

  NW.register({
    id: ID,
    order: 5,
    name: '奶蛙小屋',
    en: 'Mochi Home',
    desc: '喂食洗澡，把奶蛙养在身边',
    angle: 0,
    accent: '#ec9e38',
    mount: mount
  });
})();
