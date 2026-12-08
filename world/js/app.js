/* 奶蛙宇宙 · app shell: hero turntable, bento, today, hall, stage router. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* ---------- achievement catalogue (shown in the hall, locked until earned) ---------- */
  const CATALOGUE = [
    ['named', '有名有姓', '告诉奶蛙你的昵称'],
    ['poke100', '齁齁不止', '在首页把奶蛙逗笑 100 次'],
    ['dossier', '奶蛙学家', '在档案里看完全部九种情绪'],
    ['spin', '转转转', '把奶蛙转满 10 圈'],
    ['explorer', '奶蛙探险家', '玩过 3 种不同玩法'],
    ['master', '全能奶蛙', '玩过 6 种不同玩法'],
    ['rich', '奶豆富翁', '累计持有 500 颗奶豆'],
    ['stack.10', '有点东西', '叠叠奶蛙叠到 10 层'],
    ['stack.25', '奶蛙摩天楼', '叠叠奶蛙叠到 25 层'],
    ['stack.perfect5', '笑到脱力', '连续 5 次正中靶心'],
    ['whack.30', '戳蛙三十', '戳戳奶蛙单局 30 分'],
    ['whack.combo15', '齁声不断', '戳戳奶蛙单局 15 连击'],
    ['whack.gold', '抽象高光', '戳中金色光圈里的奶蛙'],
    ['jump.1000', '云雾之上', '奶蛙跳跳一局高度 1000'],
    ['jump.5000', '笑到外太空', '奶蛙跳跳一局高度 5000'],
    ['jump.beans20', '奶豆扫荡机', '一局收集 20 颗奶豆'],
    ['spot.10', '十连不眨眼', '谁转身了一局连过 10 关'],
    ['spot.20', '奶蛙博物馆馆长', '谁转身了一局连过 20 关'],
    ['spot.fast', '一眼抓包', '1 秒内揪出转身的奶蛙'],
    ['pet.lv5', '亲密度 5 级', '和奶蛙的亲密度达到 5 级'],
    ['pet.feed20', '投喂 20 次', '亲手喂奶蛙吃过 20 次零食'],
    ['pet.streak3', '连续签到 3 天', '连续三天回小屋看看奶蛙'],
    ['fortune.first', '初次求签', '第一次摇出今日蛙签'],
    ['fortune.daji', '大吉大利', '抽到一次大吉'],
    ['fortune.week', '七日有签', '累计抽签 7 天'],
    ['studio.first', '第一张明信片', '在相馆导出明信片'],
    ['studio.crowd', '一张图里放 10 只奶蛙', '十只得意脸挤一张相纸'],
    ['choir.record', '录音棚开张', '自由演奏：录下一段旋律'],
    ['choir.simon8', '耳朵比奶蛙灵', '跟我唱：一口气跟唱 8 个音'],
    ['choir.song', '奶蛙指挥家', '曲谱模式：完整演奏一首曲子'],
    ['memory.mirror', '镜中奶蛙', '首次配对一对镜像角度的奶蛙'],
    ['memory.3star', '三星通关', '翻翻乐里以三星完成一局'],
    ['memory.hard', '通关困难', '翻开困难难度的全部 15 对'],
    ['zen.first', '第一次冥想', '抱着手手坐进呼吸里'],
    ['zen.30', '累计冥想 30 分钟', '奶蛙陪你坐满半小时'],
    ['zen.focus', '完成一个专注番茄', '奶蛙背对你整整一个番茄'],
    ['factory.shift', '第一个班次', '奶蛙出厂：完成第一个班次'],
    ['factory.perfect10', '十只完美', '一个班次 10 个完美'],
    ['factory.turn', '转身款师傅', '完成一张转身款订单'],
    ['tree.wish', '第一个愿望', '在许愿树上挂上第一张愿望'],
    ['tree.wish10', '愿望满枝', '在许愿树上挂满 10 张愿望'],
    ['tree.swing', '集体蹦迪', '让 10 只奶蛙同时摇摆'],
    ['laugh.1k', '笑点破千', '累计笑点突破 1,000'],
    ['laugh.1m', '笑点百万', '累计笑点突破 100 万'],
    ['laugh.fever', '触发狂笑时刻', '戳到奶蛙笑得停不下来'],
    ['laugh.crowd', '立牌军团', '拥有 20 个奶蛙立牌'],
    ['meme.first', '第一张表情包', '导出第一张奶蛙表情包'],
    ['meme.gif', '导出动图', '把奶蛙的笑做成会动的表情包'],
    ['meme.battle', '斗图全胜', '十回合全部接住'],
    ['museum.visit', '参观全部展品', '十一件奶蛙化名作全部看完'],
    ['museum.guide', '听一段语音导览', '听完一整段策展人导览'],
    ['museum.postcard', '带走一张馆藏明信片', '下载一张名作明信片'],
    ['standee.first', '第一次漂流', '立牌第一次被传出去又回来'],
    ['standee.10', '集齐10个印章', '护照上盖满 10 个不同地点的印章'],
    ['standee.abroad', '立牌出海', '立牌漂到了海外校园'],
  ];

  /* Card spans, in catalogue order. Sparse auto-placement only ever moves its
   cursor forward, so a wide card that does not fit the tail of a row is pushed
   down and the cells it skipped stay empty — that left a visible hole under the
   flagship. This sequence is solved against the real placement rules at BOTH
   breakpoints, including that a .big card is 2x2 (the ≤960px rule keeps
   `grid-row: span 2`), not 2x1: 4 columns → 2 flagships × 4 + 6 wide × 2 + 8
   single = 28 cells = 7 full rows; 2 columns → lines up the same way. Order
   stays 01→16 and no hole is left, which is why the grid needs no `dense`,
   since dense would renumber the catalogue to backfill. Runs of at most two
   wide cards keep the wall from reading as a solid block. A filtered subset can
   still end ragged; that is the honest result of hiding cards. */
  const LAYOUT = {
    stack: 'big', whack: '', jump: '', spot: 'wide', pet: 'wide', fortune: '',
    studio: '', factory: 'wide', tree: 'wide', choir: '', zen: '', memory: 'wide',
    laugh: 'big', meme: '', museum: '', standee: 'wide',
  };
  const CATS = [
    ['all', '全部'],
    ['ip', '奶蛙特辑', ['laugh', 'meme', 'museum', 'standee', 'factory']],
    ['game', '小游戏', ['stack', 'whack', 'jump', 'spot', 'memory']],
    ['life', '陪伴', ['pet', 'fortune', 'tree', 'zen']],
    ['make', '创作', ['studio', 'choir']],
  ];
  const catOf = (id) => CATS.find((c) => c[2] && c[2].includes(id)) || null;

  const QUOTES = [
    '笑不出来的时候，就先齁两声，剩下的交给肚子。',
    '被 AI 画歪了也没关系，歪着歪着就火了。',
    '我没有脖子，所以从来不低头。',
    '抱着手不是生气，是在得意。',
    '没有剧情也没关系，今天你就是我的剧情。',
    '眼白有点绿，是因为看你看久了。',
    '世界很吵，那就笑得比它更吵。齁齁齁。',
    '肚子大，装得下所有的“笑死”。',
    '有人在宿舍门口给我拍照，我假装很淡定。',
    '不必完美，能把人逗笑就够了。',
    '今天辛苦了，奶家人。给你留了一颗奶豆。',
    '抽象不是乱来，是认真地开心。',
  ];

  const LINES = ['齁齁齁！', '你再戳我就要笑岔气了', '笑死，根本停不下来', '……（得意地抱手手）', '别转啦，眼睛更凸了', '奶家人你来啦', '我只是一只画歪的青蛙', '要不要去玩一局？', '奶豆奶豆奶豆', '齁……齁……没力气了'];

  /* 九种情绪：只用原图 + 动作 / 角度 / 文字演出，不画新奶蛙 */
  const MOODS = [
    ['laugh', '大笑', 0, '齁齁齁！'],
    ['smug', '得意', 0, '哼哼'],
    ['happy', '开心', 0, '耶～'],
    ['angry', '生气', 0, '气鼓鼓'],
    ['speechless', '无语', 0, '……'],
    ['facepalm', '捂脸', 180, '别看我'],
    ['wronged', '委屈', 22.5, '呜…'],
    ['cute', '卖萌', 337.5, '♡'],
    ['think', '思考', 90, '？'],
  ];

  /* ---------- small helpers ---------- */
  function today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function syncCoins() {
    const v = NW.coins();
    $$('[data-coins]').forEach((el) => { if (el.textContent !== String(v)) { el.textContent = v; const chip = el.closest('.coin-chip'); if (chip) { chip.classList.remove('bump'); void chip.offsetWidth; chip.classList.add('bump'); } } });
  }
  const ICON_ON = '<svg viewBox="0 0 24 24"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  const ICON_OFF = '<svg viewBox="0 0 24 24"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M16 9l6 6M22 9l-6 6"/></svg>';
  function syncMute() { $$('[data-mute]').forEach((b) => { b.innerHTML = NW.sfx.muted ? ICON_OFF : ICON_ON; }); }

  /* ---------- profile ---------- */
  function syncProfile() {
    const n = NW.profile.name;
    $('#heroGreeting').textContent = NW.greeting() + (n ? '，' : '');
    $('#heroName').textContent = n ? n + ' 的奶蛙宇宙' : '欢迎来到奶蛙宇宙';
    $('#heroNameBtn').textContent = n ? '改个昵称' : '设置我的昵称';
    $('#footName').textContent = n || 'you';
    document.title = (n ? n + ' 的' : '') + '奶蛙宇宙 · NAIWA WORLD';
  }
  function openName() {
    const d = $('#nameDialog'); d.classList.add('open'); d.setAttribute('aria-hidden', 'false');
    const inp = $('#nameInput'); inp.value = NW.profile.name; setTimeout(() => inp.focus(), 200);
  }
  function closeName() { const d = $('#nameDialog'); d.classList.remove('open'); d.setAttribute('aria-hidden', 'true'); NW.store.set('askedName', true); }

  /* ---------- hero turntable ---------- */
  function initTurntable() {
    const stage = $('#turntable');
    const frog = NW.makeFrog({ angle: 0, shadow: false });
    $('#ttFrogSlot').appendChild(frog);
    const readout = $('#angleReadout');
    const bubble = $('#heroBubble');
    let angle = 0, vel = 0, dragging = false, lastX = 0, moved = 0, idleAt = performance.now(), spunTotal = NW.store.get('spun', 0);
    let bubbleTimer = 0;

    function say(text) {
      bubble.textContent = text; bubble.classList.add('show');
      clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => bubble.classList.remove('show'), 2400);
    }

    stage.addEventListener('pointerdown', (e) => {
      dragging = true; moved = 0; lastX = e.clientX; vel = 0; stage.classList.add('dragging');
      stage.setPointerCapture(e.pointerId); NW.sfx.unlock();
    });
    stage.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
      angle += dx * 0.9; vel = dx * 0.9; idleAt = performance.now();
      spunTotal += Math.abs(dx * 0.9);
    });
    const end = (e) => {
      if (!dragging) return;
      dragging = false; stage.classList.remove('dragging');
      if (moved < 6) { // tap → the signature helpless laugh
        frog.laugh();
        NW.fx.burst(e.clientX, e.clientY, { count: 10, colors: ['#f8ce46', '#ec9e38', '#fff6c8'] });
        const pokes = NW.store.get('pokes', 0) + 1; NW.store.set('pokes', pokes); $('#statPokes').textContent = pokes;
        if (pokes % 10 === 0) NW.addCoins(1);
        if (pokes >= 100) NW.award('poke100', '齁齁不止', '在首页把奶蛙逗笑 100 次');
        say(LINES[Math.floor(Math.random() * LINES.length)]);
      }
      NW.store.set('spun', spunTotal);
      if (spunTotal >= 3600) NW.award('spin', '转转转', '把奶蛙转满 10 圈');
    };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    stage.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') vel = -8; if (e.key === 'ArrowRight') vel = 8; });
    stage.tabIndex = 0;

    let lastFrame = -1;
    (function tick(now) {
      if (!dragging) {
        angle += vel; vel *= 0.94;
        if (Math.abs(vel) < 0.05 && now - idleAt > 2600) angle += 0.18; // slow showroom spin
      }
      const a = ((angle % 360) + 360) % 360;
      const frame = Math.round(a / 22.5);
      if (frame !== lastFrame) { frog.setAngle(a); lastFrame = frame; if (dragging || Math.abs(vel) > 1) NW.sfx.tone(600 + (frame % 16) * 30, 0.03, 'sine', 0.03); }
      readout.textContent = String(Math.round(a)).padStart(3, '0') + '°';
      requestAnimationFrame(tick);
    })(performance.now());

    setTimeout(() => say(NW.profile.name ? NW.profile.name + '，你来啦！齁齁' : '点我一下试试？'), 900);
  }

  /* ---------- dossier ---------- */
  function initDossier() {
    const spec = NW.makeFrog({ angle: 0 });
    $('#specimenFrog').appendChild(spec);
    spec.addEventListener('click', () => spec.laugh());
    $('.hoho-word').addEventListener('click', (e) => NW.laugh({ x: e.clientX, y: e.clientY - 20 }));

    const first = new Date(NW.store.get('firstVisit', Date.now()));
    $('#tlNow').textContent = (NW.profile.name || '你') + ' 在 ' + first.getFullYear() + '.' + (first.getMonth() + 1) + '.' + first.getDate() + ' 成为了奶家人。';

    const stage = $('.moods-stage'), mf = NW.makeFrog({ angle: 0 }), prop = $('#moodProp'), chips = $('#moodChips');
    $('#moodFrog').appendChild(mf);
    const seen = new Set(NW.store.get('moodsSeen', []));
    let auto = 0, idx = 0;
    function show(i, user) {
      idx = i; const key = MOODS[i][0];
      stage.dataset.mood = key; mf.setAngle(MOODS[i][2]);
      prop.textContent = MOODS[i][3]; prop.classList.remove('pop'); void prop.offsetWidth; prop.classList.add('pop');
      $$('button', chips).forEach((b, j) => b.classList.toggle('on', j === i));
      if (key === 'laugh') NW.laugh(mf, { sound: !!user }); else if (user) NW.sfx.play('pop');
      if (user) {
        seen.add(key); NW.store.set('moodsSeen', [...seen]);
        if (seen.size >= MOODS.length) NW.award('dossier', '奶蛙学家', '在档案里看完全部九种情绪');
      }
    }
    MOODS.forEach((m, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = m[1];
      b.addEventListener('click', () => { clearInterval(auto); NW.sfx.unlock(); show(i, true); });
      chips.appendChild(b);
    });
    show(1, false);
    auto = setInterval(() => {
      const r = stage.getBoundingClientRect();
      if (!current && !document.hidden && r.bottom > 0 && r.top < innerHeight) show((idx + 1) % MOODS.length, false);
    }, 3200);
    mf.addEventListener('click', () => mf.laugh());
  }

  /* ---------- filters ---------- */
  let filter = 'all';
  function renderFilters() {
    const box = $('#filters'); box.innerHTML = '';
    CATS.forEach(([key, label, ids]) => {
      const n = key === 'all' ? NW.modules.length : NW.modules.filter((m) => ids.includes(m.id)).length;
      if (!n) return;
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab');
      b.innerHTML = label + '<b>' + n + '</b>'; b.classList.toggle('on', key === filter);
      b.addEventListener('click', () => { filter = key; NW.sfx.play('tap'); renderFilters(); applyFilter(); });
      box.appendChild(b);
    });
  }
  function applyFilter() {
    $$('#bento .card').forEach((c) => {
      const cat = catOf(c.dataset.id);
      c.classList.toggle('hide', !(filter === 'all' || (cat && cat[0] === filter)));
    });
    /* The span sequence tiles the full 16-card wall, but a 4- or 5-card subset
       is a different arithmetic problem — e.g. 陪伴 ends a row with a single
       free cell that no remaining 2-column card can fill. Rather than solve a
       layout per category, drop to uniform cards when filtered: a short
       category then reads as a tidy grid instead of a puzzle with one hole. */
    $('#bento').classList.toggle('flat', filter !== 'all');
  }

  /* ---------- bento ---------- */
  function renderBento() {
    const box = $('#bento'); box.innerHTML = '';
    NW.modules.forEach((m, i) => {
      const a = document.createElement('a');
      a.href = '#/play/' + m.id; a.dataset.id = m.id;
      a.className = 'card reveal ' + (LAYOUT[m.id] || '');
      const cat = catOf(m.id);
      a.style.setProperty('--accent', m.accent || 'var(--mochi)');
      const b = NW.best(m.id);
      a.innerHTML =
        (cat ? '<span class="tag">' + cat[1] + '</span>' : '') +
        '<div><span class="num">' + String(i + 1).padStart(2, '0') + '</span><p class="en">' + m.en + '</p><h3>' + m.name + '</h3></div>' +
        '<div><p class="desc">' + m.desc + '</p><div class="meta" style="margin-top:14px"><span class="go"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>' +
        (b ? '<span class="best">最佳 ' + b + '</span>' : '<span>还没玩过</span>') + '</div></div>';
      const cover = document.createElement('div'); cover.className = 'cover';
      const f = NW.makeFrog({ angle: m.angle || 0, shadow: false }); cover.appendChild(f); a.appendChild(cover);
      let spinT = 0;
      a.addEventListener('mouseenter', () => { let k = 0; clearInterval(spinT); spinT = setInterval(() => { k += 22.5; f.setAngle((m.angle || 0) + k); if (k >= 360) clearInterval(spinT); }, 45); });
      a.addEventListener('click', (e) => { const r = a.getBoundingClientRect(); const st = $('#stage'); st.style.setProperty('--ox', (r.left + r.width / 2) + 'px'); st.style.setProperty('--oy', (r.top + r.height / 2) + 'px'); NW.sfx.play('whoosh'); });
      box.appendChild(a);
    });
    renderFilters(); applyFilter();
    observeReveal();
  }

  /* ---------- today ---------- */
  function renderToday() {
    const r = NW.rng(today() + NW.profile.name);
    $('#dailyQuote').textContent = '「' + QUOTES[Math.floor(r() * QUOTES.length)] + '」';
    $('#dailyDate').textContent = today().replace(/-/g, '.');
    const list = $('#recordList'); list.innerHTML = '';
    NW.modules.forEach((m) => {
      const li = document.createElement('li');
      li.innerHTML = '<span>' + m.name + '</span><b>' + (NW.best(m.id) || '—') + '</b>';
      list.appendChild(li);
    });
    const nine = $('#nineGrid'); nine.innerHTML = '';
    NW.ANGLE_KEYS.forEach((k, i) => {
      const im = document.createElement('img'); im.src = NW.sprites[k]; im.alt = '奶蛙 ' + (i * 22.5) + '°'; im.title = (i * 22.5) + '°';
      im.addEventListener('click', () => { NW.sfx.tone(520 + i * 60, 0.12, 'triangle', 0.1); im.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.15,.85)' }, { transform: 'scale(.92,1.1)' }, { transform: 'scale(1)' }], { duration: 500, easing: 'ease-out' }); });
      nine.appendChild(im);
    });
  }

  /* ---------- hall ---------- */
  function renderHall() {
    const got = NW.achievements();
    const box = $('#medals'); box.innerHTML = '';
    const known = new Set(CATALOGUE.map((c) => c[0]));
    // module achievements outside the static catalogue still appear once earned
    const all = CATALOGUE.concat(Object.keys(got).filter((id) => !known.has(id)).map((id) => [id, got[id].title || id, got[id].desc || '']));
    let n = 0;
    all.forEach(([id, title, desc], i) => {
      const ok = !!got[id]; if (ok) n++;
      const d = document.createElement('div'); d.className = 'medal reveal' + (ok ? '' : ' locked');
      d.innerHTML = '<div class="disc">' + (ok ? '<img alt="" src="' + NW.sprites[NW.ANGLE_KEYS[i % 9]] + '">' : '<span style="font:700 22px var(--serif);color:var(--ink-3)">?</span>') + '</div><b>' + (ok ? title : '？？？') + '</b><span>' + desc + '</span>';
      box.appendChild(d);
    });
    $('#hallSub').textContent = '已点亮 ' + n + ' / ' + all.length + ' 枚奶蛙勋章。';
    $('#statAch').textContent = n;
    observeReveal();
  }

  /* ---------- reveal on scroll ---------- */
  let io = null;
  function observeReveal() {
    if (!('IntersectionObserver' in window)) { $$('.reveal').forEach((e) => e.classList.add('in')); return; }
    io = io || new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: 0.12 });
    $$('.reveal:not(.in)').forEach((e, i) => { e.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(e); });
  }

  /* ---------- ticker ---------- */
  function renderTicker() {
    const words = ['齁齁齁', 'NAIWA', '笑死', 'HOHOHO', '奶家人', '抱手手', '黄色抽象宇宙', '凸眼睛'];
    let html = '';
    for (let r = 0; r < 2; r++) words.forEach((w, i) => { html += '<span>' + w + '</span><img alt="" src="' + NW.sprites[NW.ANGLE_KEYS[(i * 2) % 9]] + '">'; });
    $('#ticker').innerHTML = html;
  }

  /* ---------- wallpaper from studio ---------- */
  function syncWallpaper() {
    const w = NW.store.get('studio.wallpaper', null); const el = $('#wallpaper');
    if (w) { el.style.backgroundImage = 'url("' + w + '")'; el.classList.add('on'); } else el.classList.remove('on');
  }

  /* ---------- stage router ---------- */
  let cleanup = null, current = null;
  function route() {
    const m = location.hash.match(/^#\/play\/([\w-]+)/);
    const stage = $('#stage');
    if (m) {
      const mod = NW.modules.find((x) => x.id === m[1]);
      if (!mod) { location.hash = '#/'; return; }
      if (current === mod.id) return;
      unmount();
      current = mod.id;
      $('#stageName').textContent = mod.name; $('#stageEn').textContent = mod.en;
      const body = $('#stageBody'); body.innerHTML = '';
      const host = document.createElement('div'); body.appendChild(host);
      document.body.classList.add('in-stage'); stage.classList.add('open'); stage.setAttribute('aria-hidden', 'false');
      try { cleanup = mod.mount(host) || null; } catch (err) { console.error(err); NW.toast('这个玩法出了点小问题'); }
    } else {
      if (!current) return;
      unmount();
      document.body.classList.remove('in-stage'); stage.classList.remove('open'); stage.setAttribute('aria-hidden', 'true');
      renderBento(); renderToday(); renderHall();
      const anchor = location.hash.slice(1);
      if (anchor && anchor !== '/') { const t = document.getElementById(anchor); if (t) t.scrollIntoView(); }
    }
  }
  function unmount() {
    if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } }
    cleanup = null; current = null;
    setTimeout(() => { if (!current) $('#stageBody').innerHTML = ''; }, 800);
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && current && !$('#nameDialog').classList.contains('open')) location.hash = '#/'; });

  /* ---------- boot ---------- */
  function boot() {
    // days together
    let first = NW.store.get('firstVisit', null); if (!first) { first = Date.now(); NW.store.set('firstVisit', first); }
    $('#statDays').textContent = (Math.floor((Date.now() - first) / 864e5) + 1) + ' 天';
    $('#statPokes').textContent = NW.store.get('pokes', 0);
    const d = new Date();
    $('#heroDate').textContent = 'NAIWA WORLD · ' + d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');

    syncProfile(); syncCoins(); syncMute(); syncWallpaper();
    initTurntable(); initDossier(); renderTicker(); renderBento(); renderToday(); renderHall();

    NW.on('coins', syncCoins);
    NW.on('muted', syncMute);
    NW.on('profile', () => { syncProfile(); renderToday(); });
    NW.on('achievement', renderHall);
    NW.on('wallpaper', syncWallpaper);

    $$('[data-mute]').forEach((b) => b.addEventListener('click', () => { NW.sfx.muted = !NW.sfx.muted; NW.sfx.play('tap'); }));
    $('#profileBtn').addEventListener('click', openName);
    $('#heroNameBtn').addEventListener('click', openName);
    $('#nameSkip').addEventListener('click', closeName);
    $('#nameDialog').addEventListener('click', (e) => { if (e.target.id === 'nameDialog') closeName(); });
    $('#nameForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = $('#nameInput').value.trim();
      NW.profile.name = v; closeName();
      if (v) { NW.toast('你好呀，' + v); NW.award('named', '有名有姓', '告诉奶蛙你的昵称'); NW.fx.confetti(); }
    });
    // anchor links inside home should not leave the stage state confused
    $$('.toplinks a, .hero-cta a').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); const t = document.getElementById(a.getAttribute('href').slice(1)); if (t) t.scrollIntoView({ behavior: 'smooth' }); }));
    $('.brand').addEventListener('click', (e) => { if (!current) { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); } });

    addEventListener('hashchange', route);
    route();
    if (!NW.profile.name && !NW.store.get('askedName', false)) setTimeout(openName, 1400);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
