/* 立牌漂流记 · Standee Odyssey — pass the acrylic 奶蛙 standee on, collect travel photos & passport stamps. */
(function () {
  'use strict';
  const NW = window.NW;
  const ID = 'standee';
  const KEY = 'standee.state';
  const TRIP_MS = 4 * 3600 * 1000; // one hand-off = a 4-hour journey
  const REWARD = 5, SPEED_COST = 10;
  const PW = 900, PH = 675; // logical travel-photo size (4:3)
  const SERIF = '"Noto Serif SC","Source Han Serif SC","Songti SC","STSong",serif';
  const SANS = '-apple-system,"PingFang SC","Microsoft YaHei","Segoe UI",sans-serif';
  const HAND = 'italic 500 {s}px "Kaiti SC","STKaiti","KaiTi","楷体",' + SERIF;
  const TAU = Math.PI * 2;

  /* ---------------- places (map: abstract 1000×560 plane) ---------------- */
  // r: cn | abroad | campus ; t: scene type ; m: map point
  const PLACES = [
    { id: 'thu', n: '清华大学二校门', s: '清华', en: 'TSINGHUA', r: 'cn', t: 'gate', m: [762, 196] },
    { id: 'pku', n: '北大未名湖', s: '未名湖', en: 'PEKING U', r: 'cn', t: 'pagoda', m: [742, 184] },
    { id: 'fdu', n: '复旦光华楼', s: '复旦', en: 'FUDAN', r: 'cn', t: 'twin', m: [838, 300] },
    { id: 'zju', n: '浙大紫金港', s: '紫金港', en: 'ZHEJIANG U', r: 'cn', t: 'lawn', m: [816, 326] },
    { id: 'whu', n: '武大樱花大道', s: '武大', en: 'WUHAN U', r: 'cn', t: 'sakura', m: [728, 318] },
    { id: 'xmu', n: '厦大芙蓉湖', s: '厦大', en: 'XIAMEN U', r: 'cn', t: 'palmlake', m: [800, 396] },
    { id: 'nju', n: '南大北大楼', s: '南大', en: 'NANJING U', r: 'cn', t: 'clock', m: [800, 284] },
    { id: 'sjtu', n: '交大老图书馆', s: '交大', en: 'SJTU', r: 'cn', t: 'hall', m: [826, 312] },
    { id: 'sysu', n: '中大怀士堂', s: '中大', en: 'SUN YAT-SEN U', r: 'cn', t: 'hall', m: [738, 420] },
    { id: 'scu', n: '川大望江楼', s: '川大', en: 'SICHUAN U', r: 'cn', t: 'pagoda', m: [612, 330] },
    { id: 'hit', n: '哈工大主楼', s: '哈工大', en: 'HIT', r: 'cn', t: 'twin', m: [846, 118] },
    { id: 'tongji', n: '同济衷和楼', s: '同济', en: 'TONGJI', r: 'cn', t: 'modern', m: [848, 288] },
    { id: 'nku', n: '南开新开湖', s: '南开', en: 'NANKAI', r: 'cn', t: 'lake', m: [772, 224] },
    { id: 'xjtu', n: '西交樱花道', s: '西交', en: "XI'AN JIAOTONG", r: 'cn', t: 'sakura', m: [656, 280] },
    { id: 'hust', n: '华科森林校园', s: '华科', en: 'HUST', r: 'cn', t: 'forest', m: [748, 334] },
    { id: 'ustc', n: '中科大郭沫若广场', s: '科大', en: 'USTC', r: 'cn', t: 'modern', m: [784, 298] },
    { id: 'hku', n: '港大本部大楼', s: '港大', en: 'HKU', r: 'cn', t: 'clock', m: [760, 438] },
    { id: 'ntu', n: '台大椰林大道', s: '台大', en: 'NTU TAIPEI', r: 'cn', t: 'palms', m: [856, 392] },
    { id: 'oxf', n: 'Oxford Radcliffe Camera', s: 'OXFORD', en: 'OXFORD', r: 'abroad', t: 'dome', m: [388, 150] },
    { id: 'cam', n: "Cambridge King's Chapel", s: 'CAMBRIDGE', en: 'CAMBRIDGE', r: 'abroad', t: 'chapel', m: [412, 132] },
    { id: 'eth', n: 'ETH Zürich 主楼', s: 'ETH', en: 'ZÜRICH', r: 'abroad', t: 'alps', m: [452, 186] },
    { id: 'mit', n: 'MIT Great Dome', s: 'MIT', en: 'MIT', r: 'abroad', t: 'dome', m: [232, 190] },
    { id: 'harv', n: 'Harvard Yard', s: 'HARVARD', en: 'HARVARD', r: 'abroad', t: 'hall', m: [246, 172] },
    { id: 'colu', n: 'Columbia Low Library', s: 'COLUMBIA', en: 'COLUMBIA', r: 'abroad', t: 'dome', m: [222, 212] },
    { id: 'stan', n: 'Stanford Hoover Tower', s: 'STANFORD', en: 'STANFORD', r: 'abroad', t: 'palmtower', m: [92, 232] },
    { id: 'berk', n: 'Berkeley Sather Tower', s: 'BERKELEY', en: 'BERKELEY', r: 'abroad', t: 'clock', m: [80, 206] },
    { id: 'uoft', n: 'U of Toronto 主楼', s: 'TORONTO', en: 'TORONTO', r: 'abroad', t: 'hall', m: [198, 150] },
    { id: 'utok', n: '东京大学赤门', s: '東大', en: 'U TOKYO', r: 'abroad', t: 'redgate', m: [944, 228] },
    { id: 'kyoto', n: '京都大学钟楼', s: '京大', en: 'KYOTO U', r: 'abroad', t: 'clock', m: [926, 250] },
    { id: 'snu', n: '首尔大学正门', s: 'SNU', en: 'SEOUL', r: 'abroad', t: 'gate', m: [892, 210] },
    { id: 'nus', n: '新加坡国立大学', s: 'NUS', en: 'SINGAPORE', r: 'abroad', t: 'palms', m: [708, 512] },
    { id: 'usyd', n: '悉尼大学方庭', s: 'SYDNEY', en: 'SYDNEY', r: 'abroad', t: 'hall', m: [912, 520] },
    { id: 'eiffel', n: '巴黎索邦广场', s: 'SORBONNE', en: 'PARIS', r: 'abroad', t: 'dome', m: [372, 176] },
    { id: 'canteen', n: '食堂三楼', s: '食堂', en: 'CANTEEN 3F', r: 'campus', t: 'canteen', m: [130, 440] },
    { id: 'lib', n: '图书馆自习室', s: '自习室', en: 'LIBRARY', r: 'campus', t: 'library', m: [200, 412] },
    { id: 'dorm', n: '宿舍楼道', s: '宿舍', en: 'DORM HALL', r: 'campus', t: 'dorm', m: [262, 436] },
    { id: 'track', n: '操场看台', s: '操场', en: 'STADIUM', r: 'campus', t: 'stadium', m: [158, 492] },
    { id: 'parcel', n: '快递驿站', s: '驿站', en: 'PARCEL', r: 'campus', t: 'shop', m: [232, 508] },
    { id: 'tea', n: '校门口奶茶店', s: '奶茶', en: 'MILK TEA', r: 'campus', t: 'shop', m: [300, 488] },
    { id: 'roof', n: '教学楼天台', s: '天台', en: 'ROOFTOP', r: 'campus', t: 'roof', m: [92, 476] },
    { id: 'class', n: '阶梯教室最后一排', s: '教室', en: 'LECTURE HALL', r: 'campus', t: 'classroom', m: [312, 430] },
    { id: 'lab', n: '实验楼走廊', s: '实验楼', en: 'LAB WING', r: 'campus', t: 'dorm', m: [186, 456] },
    { id: 'bench', n: '湖边长椅', s: '长椅', en: 'LAKESIDE', r: 'campus', t: 'lake', m: [276, 466] },
  ];
  const BY_ID = Object.fromEntries(PLACES.map((p) => [p.id, p]));
  const HOME = [214, 462]; // the owner's desk, inside the campus inset

  const FINDERS = ['化学系的奶家人', '食堂打饭阿姨', '值夜班的保安大叔', '一位熬夜的研究生', '学生会宣传部', '隔壁宿舍的阿杰',
    '交换生 Tom', '图书馆管理员', '路过的猫猫协会会长', '摄影社社长', '考研党小林', '大一新生', '奶茶店店员', '数学系助教',
    '晨跑的体育生', '社团招新摊主', '迷路的游客', '一位不愿透露姓名的奶家人'];
  const CAPS = {
    any: ['它一直在笑，我们也跟着笑了', '捡到时它正对着我得意', '传给下一位了，别让它停下', '齁齁齁，它比我还像这里的学生',
      '拍完照它好像更得意了', '它坐了一路的车，一点都不累', '谁的立牌？笑得也太嚣张了', '我发誓它刚刚眨了一下眼'],
    canteen: ['在食堂捡到的，它一直在笑', '三楼的麻辣烫它好像很满意', '它占了一整张桌子'],
    library: ['自习室最后一排，它比我认真', '它陪我刷完了一套卷子', '安静区，但它在心里笑'],
    dorm: ['半夜在楼道里看到它，吓一跳', '它被贴上了“请勿带走”', '查寝阿姨说它可以留下'],
    stadium: ['它在看台上看了一场八百米', '体测时它在终点线等我'],
    shop: ['它被放在取件架上，笑得很开心', '老板说它是今日招牌', '它要了一杯全糖'],
    roof: ['天台风很大，它纹丝不动', '它在看城市的灯'],
    classroom: ['最后一排的风水宝地，它懂', '老师点名，它答到了'],
    lake: ['它在湖边坐了一下午', '鸭子绕着它游了三圈'],
    sakura: ['花瓣落了它一身', '樱花季人太多，它最显眼'],
    abroad: ['It kept laughing. 它一直在笑', 'Found it in the quad. 它很得意', '它在这里也有奶家人', 'Passing it on. 继续漂流吧'],
  };
  const TIMES = [
    { k: 'dawn', n: '清晨', sky: ['#f6c9a8', '#f9e2c2', '#fdf3df'], sun: '#fff1cf', dark: false },
    { k: 'day', n: '白天', sky: ['#9cc9e6', '#c6e1ef', '#eef4ec'], sun: '#fffbea', dark: false },
    { k: 'gold', n: '午后', sky: ['#f3cf8a', '#f6e0ad', '#fbf0d6'], sun: '#fff6d6', dark: false },
    { k: 'dusk', n: '黄昏', sky: ['#5b5d8e', '#d98e8a', '#f6c38a'], sun: '#ffe0a8', dark: false },
    { k: 'night', n: '夜晚', sky: ['#11142a', '#24284a', '#3a3a5e'], sun: '#fff3cf', dark: true },
  ];
  const INK = { cn: '#b8402e', abroad: '#2d4f8a', campus: '#2f6b48' };

  /* ---------------- state ---------------- */
  function freshState() {
    return { serial: 1000 + Math.floor(Math.random() * 9000), trips: [], cur: null, visited: {}, unseen: null };
  }
  function load() {
    const s = NW.store.get(KEY, null);
    if (!s || typeof s !== 'object' || !Array.isArray(s.trips)) return freshState();
    s.visited = s.visited || {};
    return s;
  }

  /* ---------------- small helpers ---------------- */
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function lin(c, stops, x0, y0, x1, y1) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g;
  }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function fmtDate(ts) { const d = new Date(ts); return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()); }
  function fmtLeft(ms) {
    ms = Math.max(0, ms); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60;
    return pad2(h) + ':' + pad2(m) + ':' + pad2(s);
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])); }
  function owner() { return (NW.profile && NW.profile.name) || '奶家人'; }
  function pick(r, arr) { return arr[Math.floor(r() * arr.length)]; }
  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  /** Decide the next destination when the standee is passed on (seeded, favours unvisited spots). */
  function planTrip(st) {
    const r = NW.rng(st.serial * 7919 + st.trips.length * 104729 + 17);
    const fresh = PLACES.filter((p) => !st.visited[p.id]);
    // first trip stays on campus, a hint that the journey is just beginning
    let pool = st.trips.length === 0 ? fresh.filter((p) => p.r === 'campus') : (fresh.length && r() < 0.8 ? fresh : PLACES);
    if (!pool.length) pool = PLACES;
    const last = st.trips.length ? st.trips[st.trips.length - 1].p : '';
    let place = pick(r, pool);
    if (place.id === last && pool.length > 1) place = pool[(pool.indexOf(place) + 1) % pool.length];
    const seed = Math.floor(r() * 1e9);
    const r2 = NW.rng(seed);
    const kind = BY_ID[place.id].t;
    const capPool = CAPS[place.r === 'abroad' ? 'abroad' : ({ palmlake: 'lake', library: 'library', canteen: 'canteen', dorm: 'dorm', stadium: 'stadium', shop: 'shop', roof: 'roof', classroom: 'classroom', lake: 'lake', sakura: 'sakura' }[kind] || 'any')] || CAPS.any;
    return {
      p: place.id, seed, sent: Date.now(), due: Date.now() + TRIP_MS,
      time: kind === 'roof' ? 4 : Math.floor(r2() * TIMES.length),
      finder: pick(r2, FINDERS),
      cap: r2() < 0.7 ? pick(r2, capPool) : pick(r2, CAPS.any),
      hops: 2 + Math.floor(r2() * 9),
    };
  }

  /* ---------------- travel photo: flat editorial scenes ---------------- */
  const GY = PH * 0.7; // horizon / ground line
  function sky(c, T, r) {
    c.fillStyle = lin(c, T.sky, 0, 0, 0, GY); c.fillRect(0, 0, PW, GY + 2);
    const sx = PW * (0.15 + r() * 0.7), sy = PH * (T.k === 'dusk' ? 0.52 : 0.12 + r() * 0.16);
    const g = c.createRadialGradient(sx, sy, 0, sx, sy, 200); g.addColorStop(0, hexA(T.sun, 0.55)); g.addColorStop(1, hexA(T.sun, 0));
    c.fillStyle = g; c.fillRect(0, 0, PW, GY);
    c.fillStyle = T.sun; c.beginPath(); c.arc(sx, sy, T.k === 'night' ? 26 : 38, 0, TAU); c.fill();
    if (T.k === 'night') {
      c.fillStyle = 'rgba(200,190,160,.35)'; [[-8, -6, 6], [7, 5, 4], [-2, 10, 3]].forEach(([dx, dy, rad]) => { c.beginPath(); c.arc(sx + dx, sy + dy, rad, 0, TAU); c.fill(); });
      for (let i = 0; i < 90; i++) { c.globalAlpha = 0.3 + r() * 0.7; c.fillStyle = '#fffaf0'; c.fillRect(r() * PW, r() * GY * 0.8, 1.8, 1.8); }
      c.globalAlpha = 1;
    } else {
      c.fillStyle = 'rgba(255,255,255,.7)';
      for (let i = 0; i < 3; i++) cloud(c, r() * PW, 40 + r() * GY * 0.35, 50 + r() * 60);
    }
  }
  function cloud(c, x, y, s) {
    c.beginPath(); c.arc(x, y, s * 0.42, 0, TAU); c.arc(x + s * 0.45, y + s * 0.08, s * 0.32, 0, TAU);
    c.arc(x - s * 0.45, y + s * 0.1, s * 0.28, 0, TAU); c.rect(x - s * 0.72, y + s * 0.1, s * 1.5, s * 0.28); c.fill();
  }
  function hills(c, col, base, amp, r) {
    c.fillStyle = col; c.beginPath(); c.moveTo(0, PH);
    const n = 6, ph = r() * 6;
    for (let i = 0; i <= 60; i++) { const x = (i / 60) * PW; c.lineTo(x, base - amp * (0.6 + 0.4 * Math.sin(i / 60 * n + ph)) * (0.7 + 0.3 * Math.sin(i * 0.37 + ph))); }
    c.lineTo(PW, PH); c.closePath(); c.fill();
  }
  function tree(c, x, y, s, kind, r) {
    c.fillStyle = '#6b5440'; c.fillRect(x - s * 0.05, y - s * 0.55, s * 0.1, s * 0.55);
    if (kind === 'palm') {
      c.strokeStyle = '#7a6448'; c.lineWidth = s * 0.07; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + s * 0.12, y - s * 0.7, x + s * 0.05, y - s * 1.4); c.stroke();
      c.fillStyle = '#4f8a5a';
      for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.55; c.save(); c.translate(x + s * 0.05, y - s * 1.4); c.rotate(a + Math.PI / 2); c.beginPath(); c.ellipse(0, -s * 0.32, s * 0.09, s * 0.36, 0, 0, TAU); c.fill(); c.restore(); }
      return;
    }
    if (kind === 'pine') {
      c.fillStyle = '#3f6a4a'; for (let i = 0; i < 3; i++) { const w = s * (0.5 - i * 0.12), yy = y - s * (0.4 + i * 0.32); c.beginPath(); c.moveTo(x - w, yy); c.lineTo(x + w, yy); c.lineTo(x, yy - s * 0.5); c.fill(); }
      return;
    }
    const cols = kind === 'sakura' ? ['#f3b7c3', '#f7cdd5', '#eaa0b2'] : ['#6f9a5c', '#5d8a50', '#86ab6a'];
    for (let i = 0; i < 4; i++) { c.fillStyle = cols[i % 3]; c.beginPath(); c.arc(x + (r() - 0.5) * s * 0.5, y - s * (0.75 + r() * 0.3), s * (0.28 + r() * 0.14), 0, TAU); c.fill(); }
  }
  function ground(c, col, col2) {
    c.fillStyle = col; c.fillRect(0, GY, PW, PH - GY);
    c.fillStyle = col2; c.beginPath(); c.moveTo(PW * 0.3, PH); c.lineTo(PW * 0.46, GY); c.lineTo(PW * 0.54, GY); c.lineTo(PW * 0.7, PH); c.fill();
  }
  function water(c, T, y0) {
    c.fillStyle = lin(c, [T.dark ? '#28305a' : '#8fb8cc', T.dark ? '#1a1f3a' : '#6d9cb3'], 0, y0, 0, PH); c.fillRect(0, y0, PW, PH - y0);
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2;
    for (let i = 0; i < 14; i++) { const y = y0 + 10 + i * ((PH - y0) / 14), x = (i * 137) % PW; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40 + (i % 3) * 20, y); c.stroke(); }
  }
  function windows(c, x, y, w, h, cols, rows, lit, r) {
    const cw = w / cols, ch = h / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      c.fillStyle = lit && r() < 0.6 ? '#ffd98a' : 'rgba(40,46,60,.55)';
      c.fillRect(x + i * cw + cw * 0.25, y + j * ch + ch * 0.22, cw * 0.5, ch * 0.56);
    }
  }
  function building(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y - h, w, h); }
  function roofTri(c, x, y, w, h, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x - 8, y); c.lineTo(x + w / 2, y - h); c.lineTo(x + w + 8, y); c.fill(); }
  function dome(c, cx, y, rad, col) { c.fillStyle = col; c.beginPath(); c.arc(cx, y, rad, Math.PI, 0); c.fill(); }
  function columns(c, x, y, w, h, n, col) {
    c.fillStyle = col; const step = w / n;
    for (let i = 0; i < n; i++) c.fillRect(x + i * step + step * 0.3, y - h, step * 0.4, h);
  }

  const LANDMARK = {
    gate(c, T, r) { // white four-pillar arch
      const x = PW * 0.5 - 170, y = GY + 6;
      c.fillStyle = '#efeae0'; c.fillRect(x, y - 230, 340, 230);
      c.fillStyle = '#d8d0c0'; c.fillRect(x - 10, y - 245, 360, 22);
      c.fillStyle = T.sky[2]; rr(c, x + 125, y - 170, 90, 172, 45); c.fill();
      c.fillStyle = '#c9c0ae'; for (let i = 0; i < 4; i++) c.fillRect(x + 20 + i * 95 - (i > 1 ? 20 : 0), y - 225, 18, 225);
      c.fillStyle = '#1c1a15'; c.font = '600 22px ' + SERIF; c.textAlign = 'center'; c.fillText('清華園', PW * 0.5, y - 192);
    },
    pagoda(c, T, r) {
      water(c, T, GY + 30);
      const x = PW * 0.72, y = GY + 10;
      for (let i = 0; i < 9; i++) { const w = 70 - i * 5, yy = y - i * 30; c.fillStyle = '#9d8a74'; c.fillRect(x - w / 2, yy - 26, w, 26); c.fillStyle = '#5f5446'; c.fillRect(x - w / 2 - 8, yy - 30, w + 16, 6); }
      c.fillStyle = '#5f5446'; c.beginPath(); c.moveTo(x - 10, y - 270); c.lineTo(x, y - 300); c.lineTo(x + 10, y - 270); c.fill();
      c.globalAlpha = 0.25; c.fillStyle = '#5f5446'; c.fillRect(x - 30, GY + 34, 60, 120); c.globalAlpha = 1;
      tree(c, PW * 0.14, GY + 20, 150, 'round', r); tree(c, PW * 0.9, GY + 24, 110, 'round', r);
    },
    twin(c, T, r) {
      const y = GY + 4;
      [PW * 0.32, PW * 0.6].forEach((x) => { building(c, x, y, 120, 360, '#d9d4c8'); windows(c, x + 6, y - 350, 108, 340, 6, 16, T.dark, r); });
      building(c, PW * 0.32 + 120, y - 120, PW * 0.28 - 120, 40, '#c8c2b4');
      building(c, PW * 0.1, y, 130, 120, '#e2ddd2'); windows(c, PW * 0.1, y - 115, 130, 110, 5, 4, T.dark, r);
    },
    lawn(c, T, r) {
      building(c, PW * 0.08, GY, 300, 120, '#e6e1d6'); windows(c, PW * 0.08, GY - 116, 300, 110, 12, 4, T.dark, r);
      building(c, PW * 0.6, GY, 280, 160, '#c9d2d6'); windows(c, PW * 0.6, GY - 156, 280, 150, 10, 5, T.dark, r);
      water(c, T, GY + 70); c.fillStyle = '#86ab6a'; c.fillRect(0, GY, PW, 70);
    },
    sakura(c, T, r) {
      building(c, PW * 0.3, GY - 20, 360, 150, '#d8d0bc'); roofTri(c, PW * 0.3, GY - 170, 360, 70, '#4e6b72');
      c.fillStyle = '#4e6b72'; c.fillRect(PW * 0.3 + 160, GY - 260, 40, 90); windows(c, PW * 0.3, GY - 165, 360, 140, 9, 3, T.dark, r);
      for (let i = 0; i < 7; i++) { tree(c, 40 + i * 50, GY + 30 + i * 18, 170 - i * 8, 'sakura', r); tree(c, PW - 40 - i * 50, GY + 30 + i * 18, 170 - i * 8, 'sakura', r); }
    },
    palmlake(c, T, r) {
      building(c, PW * 0.18, GY + 6, 520, 130, '#efe7d8'); c.fillStyle = '#b8563d';
      for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(PW * 0.18 + i * 104 - 6, GY - 124); c.quadraticCurveTo(PW * 0.18 + i * 104 + 52, GY - 170, PW * 0.18 + i * 104 + 110, GY - 124); c.fill(); }
      windows(c, PW * 0.18, GY - 115, 520, 100, 13, 3, T.dark, r); water(c, T, GY + 40);
      tree(c, PW * 0.08, GY + 50, 160, 'palm', r); tree(c, PW * 0.9, GY + 44, 140, 'palm', r);
    },
    clock(c, T, r) {
      const x = PW * 0.5 - 45, y = GY + 4;
      building(c, PW * 0.18, y, 560, 150, '#b9644a'); windows(c, PW * 0.18, y - 145, 560, 140, 14, 3, T.dark, r);
      building(c, x, y, 90, 320, '#a95a42'); roofTri(c, x, y - 320, 90, 70, '#3f4a4c');
      c.fillStyle = '#f4efe6'; c.beginPath(); c.arc(x + 45, y - 260, 28, 0, TAU); c.fill();
      c.strokeStyle = '#1c1a15'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 45, y - 260); c.lineTo(x + 45, y - 280); c.moveTo(x + 45, y - 260); c.lineTo(x + 58, y - 254); c.stroke();
      c.fillStyle = 'rgba(80,120,70,.55)'; for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(PW * 0.18 + r() * 140, y - r() * 140, 10 + r() * 14, 0, TAU); c.fill(); }
    },
    hall(c, T, r) {
      const x = PW * 0.18, y = GY + 4;
      building(c, x, y, 560, 190, '#c47a55'); roofTri(c, x + 180, y - 190, 200, 70, '#e8e0cf');
      columns(c, x + 180, y, 200, 190, 6, '#efe7d8'); windows(c, x, y - 180, 170, 170, 4, 4, T.dark, r); windows(c, x + 390, y - 180, 170, 170, 4, 4, T.dark, r);
      tree(c, PW * 0.06, GY + 30, 170, 'round', r); tree(c, PW * 0.95, GY + 26, 150, 'round', r);
    },
    modern(c, T, r) {
      const y = GY + 4;
      building(c, PW * 0.2, y, 230, 300, '#9fb8c8'); building(c, PW * 0.46, y, 300, 200, '#dcd8ce');
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(PW * 0.2, y - i * 25); c.lineTo(PW * 0.2 + 230, y - i * 25); c.stroke(); }
      windows(c, PW * 0.46, y - 195, 300, 190, 10, 6, T.dark, r);
      c.fillStyle = '#e8e2d4'; c.fillRect(0, GY + 20, PW, 10);
    },
    lake(c, T, r) {
      hills(c, '#8aa77e', GY + 10, 60, r); water(c, T, GY + 24);
      for (let i = 0; i < 4; i++) tree(c, 50 + i * 70, GY + 30, 130 + r() * 40, 'round', r);
      c.fillStyle = '#6a5642'; c.fillRect(PW * 0.62, GY + 140, 200, 12); c.fillRect(PW * 0.64, GY + 150, 10, 40); c.fillRect(PW * 0.62 + 180, GY + 150, 10, 40);
      c.fillStyle = '#f4efe6'; c.beginPath(); c.ellipse(PW * 0.78, GY + 70, 18, 9, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(PW * 0.79 + 12, GY + 58, 7, 0, TAU); c.fill();
    },
    forest(c, T, r) {
      hills(c, '#5d7f55', GY - 40, 50, r);
      building(c, PW * 0.42, GY, 220, 140, '#e6dfd0'); windows(c, PW * 0.42, GY - 136, 220, 130, 7, 4, T.dark, r);
      for (let i = 0; i < 16; i++) tree(c, r() * PW, GY + 10 + r() * 50, 110 + r() * 90, r() < 0.5 ? 'pine' : 'round', r);
    },
    palms(c, T, r) {
      building(c, PW * 0.36, GY - 10, 260, 140, '#e9dfcc'); roofTri(c, PW * 0.36, GY - 150, 260, 50, '#b8563d');
      windows(c, PW * 0.36, GY - 145, 260, 130, 7, 3, T.dark, r);
      for (let i = 0; i < 5; i++) { tree(c, 40 + i * 60, GY + 40 + i * 24, 220 - i * 16, 'palm', r); tree(c, PW - 40 - i * 60, GY + 40 + i * 24, 220 - i * 16, 'palm', r); }
    },
    palmtower(c, T, r) {
      const x = PW * 0.6, y = GY + 4;
      building(c, x, y, 80, 330, '#e8dcc0'); dome(c, x + 40, y - 330, 40, '#b8563d');
      windows(c, x, y - 320, 80, 300, 2, 10, T.dark, r);
      building(c, PW * 0.1, y, 380, 110, '#e8dcc0'); c.fillStyle = '#b8563d'; c.fillRect(PW * 0.1 - 6, y - 120, 392, 14);
      tree(c, PW * 0.88, GY + 40, 210, 'palm', r); tree(c, PW * 0.06, GY + 50, 190, 'palm', r);
    },
    dome(c, T, r) {
      const cx = PW * 0.55, y = GY + 4;
      building(c, cx - 170, y, 340, 140, '#e9e1cf'); columns(c, cx - 170, y, 340, 140, 12, '#d6ccb6');
      building(c, cx - 120, y - 140, 240, 60, '#e1d7c2'); dome(c, cx, y - 200, 120, '#9da7a8');
      c.fillStyle = '#e1d7c2'; c.fillRect(cx - 14, y - 340, 28, 30); dome(c, cx, y - 340, 16, '#9da7a8');
      tree(c, PW * 0.08, GY + 30, 170, 'round', r);
    },
    chapel(c, T, r) {
      const x = PW * 0.24, y = GY + 4;
      building(c, x, y, 460, 230, '#d9cdb2'); windows(c, x + 30, y - 210, 400, 170, 8, 1, T.dark, r);
      [x, x + 440].forEach((px) => { building(c, px - 10, y, 40, 300, '#cfc2a5'); c.fillStyle = '#cfc2a5'; c.beginPath(); c.moveTo(px - 10, y - 300); c.lineTo(px + 10, y - 360); c.lineTo(px + 30, y - 300); c.fill(); });
      c.fillStyle = '#86ab6a'; c.fillRect(0, GY, PW, 60);
    },
    alps(c, T, r) {
      c.fillStyle = '#9aa8b8'; c.beginPath(); c.moveTo(0, GY - 40); c.lineTo(160, GY - 260); c.lineTo(330, GY - 80); c.lineTo(520, GY - 300); c.lineTo(720, GY - 90); c.lineTo(840, GY - 220); c.lineTo(PW, GY - 120); c.lineTo(PW, GY); c.lineTo(0, GY); c.fill();
      c.fillStyle = '#f4f2ee'; [[160, 260], [520, 300], [840, 220]].forEach(([x, h]) => { c.beginPath(); c.moveTo(x - 50, GY - h + 70); c.lineTo(x, GY - h); c.lineTo(x + 50, GY - h + 70); c.fill(); });
      building(c, PW * 0.3, GY + 4, 380, 130, '#e9e1cf'); dome(c, PW * 0.3 + 190, GY - 126, 50, '#7f8c8c'); windows(c, PW * 0.3, GY - 122, 380, 120, 12, 3, T.dark, r);
    },
    redgate(c, T, r) {
      const cx = PW * 0.5, y = GY + 4;
      c.fillStyle = '#e2dccf'; c.fillRect(0, y - 90, PW, 90); c.fillStyle = '#4a4a52'; c.fillRect(0, y - 98, PW, 10);
      c.fillStyle = '#c0392b'; c.fillRect(cx - 130, y - 210, 260, 210);
      c.fillStyle = '#3a3438'; c.beginPath(); c.moveTo(cx - 190, y - 210); c.quadraticCurveTo(cx, y - 250, cx + 190, y - 210); c.lineTo(cx + 150, y - 270); c.lineTo(cx - 150, y - 270); c.fill();
      c.fillStyle = '#2b2326'; c.fillRect(cx - 70, y - 160, 140, 160);
      tree(c, PW * 0.12, GY + 30, 180, 'pine', r); tree(c, PW * 0.9, GY + 30, 160, 'round', r);
    },
  };

  function interior(c, T, wall, floor, r) {
    c.fillStyle = wall; c.fillRect(0, 0, PW, GY + 40);
    c.fillStyle = floor; c.fillRect(0, GY + 40, PW, PH);
    c.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(i * 120 - 300, PH); c.lineTo(PW / 2 + (i - 5) * 30, GY + 40); c.lineTo(PW / 2 + (i - 5) * 30 + 2, GY + 40); c.lineTo(i * 120 - 296, PH); c.fill(); }
    const lamp = c.createRadialGradient(PW / 2, 0, 0, PW / 2, 0, 520); lamp.addColorStop(0, T.dark ? 'rgba(255,220,150,.35)' : 'rgba(255,255,255,.25)'); lamp.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = lamp; c.fillRect(0, 0, PW, PH);
  }
  function windowView(c, T, x, y, w, h, r) {
    c.save(); rr(c, x, y, w, h, 6); c.clip(); c.fillStyle = lin(c, T.sky, 0, y, 0, y + h); c.fillRect(x, y, w, h);
    c.fillStyle = 'rgba(80,90,90,.35)'; for (let i = 0; i < 4; i++) c.fillRect(x + i * w / 4 + 6, y + h * (0.45 + r() * 0.3), w / 5, h);
    c.restore(); c.strokeStyle = '#f7f2e8'; c.lineWidth = 10; c.strokeRect(x, y, w, h); c.lineWidth = 6; c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.stroke();
  }
  const INTERIOR = {
    canteen(c, T, r) {
      interior(c, T, '#efe2c8', '#d6c6a8', r); windowView(c, T, 60, 60, 260, 200, r); windowView(c, T, PW - 320, 60, 260, 200, r);
      c.fillStyle = '#b8563d'; c.fillRect(PW * 0.38, 70, PW * 0.24, 60); c.fillStyle = '#fff6e0'; c.font = '700 30px ' + SERIF; c.textAlign = 'center'; c.fillText('三楼 · 风味档口', PW / 2, 112);
      for (let i = 0; i < 3; i++) { c.fillStyle = '#c99a62'; c.fillRect(80 + i * 280, GY + 10 - i * 0, 220, 18); c.fillRect(100 + i * 280, GY + 28, 10, 50); c.fillRect(280 + i * 280, GY + 28, 10, 50); }
      c.fillStyle = '#f4efe6'; c.beginPath(); c.ellipse(PW * 0.3, GY + 6, 34, 10, 0, 0, TAU); c.fill(); c.fillStyle = '#e3a33b'; c.beginPath(); c.ellipse(PW * 0.3, GY + 2, 24, 6, 0, 0, TAU); c.fill();
    },
    library(c, T, r) {
      interior(c, T, '#e4dccb', '#b99b74', r);
      const cols = ['#b8563d', '#2d4f8a', '#2f6b48', '#d9a441', '#6b5440', '#8a6aa0'];
      for (let s = 0; s < 2; s++) { const x0 = s ? PW - 330 : 30; c.fillStyle = '#7a5a3c'; c.fillRect(x0, 40, 300, GY - 10);
        for (let j = 0; j < 5; j++) { let x = x0 + 12; while (x < x0 + 285) { const w = 10 + r() * 14, h = 60 + r() * 26; c.fillStyle = pick(r, cols); c.fillRect(x, 40 + (j + 1) * ((GY - 10) / 5) - h - 6, w, h); x += w + 2; } c.fillStyle = '#5c4230'; c.fillRect(x0, 40 + (j + 1) * ((GY - 10) / 5) - 6, 300, 8); } }
      c.fillStyle = '#a77d52'; c.fillRect(PW * 0.2, GY + 20, PW * 0.6, 22); c.fillStyle = '#2f6b48'; c.beginPath(); c.moveTo(PW * 0.7, GY + 20); c.lineTo(PW * 0.72, GY - 30); c.lineTo(PW * 0.78, GY - 30); c.lineTo(PW * 0.8, GY + 20); c.fill();
      c.fillStyle = '#f4efe6'; c.fillRect(PW * 0.28, GY + 6, 90, 14); c.fillRect(PW * 0.29, GY - 4, 80, 10);
    },
    dorm(c, T, r) { // one-point perspective corridor
      const bl = PW / 2 - 110, br = PW / 2 + 110, bt = GY - 170, bb = GY + 40;
      const L = (a, b, t) => a + (b - a) * t;
      const quad = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach((p) => c.lineTo(p[0], p[1])); c.closePath(); c.fill(); };
      quad([[0, 0], [PW, 0], [br, bt], [bl, bt]], '#f1eee6');
      quad([[0, PH], [PW, PH], [br, bb], [bl, bb]], '#c9c3b3');
      quad([[0, 0], [bl, bt], [bl, bb], [0, PH]], '#e4e0d4');
      quad([[PW, 0], [br, bt], [br, bb], [PW, PH]], '#dcd7ca');
      c.fillStyle = '#f7f4ec'; c.fillRect(bl, bt, br - bl, bb - bt);
      windowView(c, T, PW / 2 - 50, bt + 30, 100, 90, r);
      for (let side = 0; side < 2; side++) for (let i = 0; i < 3; i++) {
        const t0 = 0.12 + i * 0.28, t1 = t0 + 0.14, sx = side ? PW : 0, ex = side ? br : bl;
        const p = (t, f) => { const x = L(sx, ex, t), yb = L(PH, bb, t), yt = L(0, bt, t); return [x, yb - (yb - yt) * f]; };
        quad([p(t0, 0), p(t1, 0), p(t1, 0.62), p(t0, 0.62)], '#8f6c4a');
        const m = p((t0 + t1) / 2, 0.55); c.fillStyle = '#f4efe6'; c.textAlign = 'center';
        c.font = Math.round(L(22, 10, t0)) + 'px ' + SANS; c.fillText(String(301 + i * 2 + side), m[0], m[1]);
      }
      c.fillStyle = 'rgba(255,250,230,.95)'; for (let i = 0; i < 4; i++) { const t = 0.1 + i * 0.24, w = L(220, 50, t); c.fillRect(PW / 2 - w / 2, L(14, bt - 8, t), w, L(10, 3, t)); }
      c.fillStyle = '#65c47b'; c.fillRect(PW / 2 - 40, bt - 30, 80, 24); c.fillStyle = '#fff'; c.font = '700 14px ' + SANS; c.textAlign = 'center'; c.fillText('安全出口', PW / 2, bt - 13);
    },
    classroom(c, T, r) {
      interior(c, T, '#e8e1cf', '#b99b74', r);
      c.fillStyle = '#2f4a3a'; c.fillRect(PW * 0.2, 60, PW * 0.6, 200); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3;
      c.font = 'italic 34px ' + SERIF; c.fillStyle = 'rgba(255,255,255,.8)'; c.textAlign = 'center'; c.fillText('∫ 齁(x) dx = 齁齁齁 + C', PW / 2, 170);
      for (let j = 0; j < 3; j++) { c.fillStyle = '#9a7650'; c.fillRect(0, GY - 40 + j * 60, PW, 20); }
    },
    stadium(c, T, r) {
      sky(c, T, r);
      c.fillStyle = '#c9c3b5'; for (let i = 0; i < 6; i++) c.fillRect(0, GY - 160 + i * 28, PW, 20);
      c.fillStyle = '#b8563d'; c.fillRect(0, GY, PW, PH); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3;
      for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, GY + 30 + i * 40); c.lineTo(PW, GY + 22 + i * 44); c.stroke(); }
      c.fillStyle = '#6f9a5c'; c.fillRect(0, GY - 6, PW, 10);
    },
    shop(c, T, r) {
      sky(c, T, r); c.fillStyle = '#d6cfc0'; c.fillRect(0, GY, PW, PH);
      building(c, PW * 0.12, GY + 4, PW * 0.76, 300, '#f2e6cf');
      c.fillStyle = '#ec9e38'; for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#f4efe6' : '#ec9e38'; c.beginPath(); c.moveTo(PW * 0.12 + i * PW * 0.076, GY - 230); c.lineTo(PW * 0.12 + (i + 1) * PW * 0.076, GY - 230); c.lineTo(PW * 0.12 + (i + 1) * PW * 0.076, GY - 200); c.arc(PW * 0.12 + (i + 0.5) * PW * 0.076, GY - 200, PW * 0.038, 0, Math.PI); c.fill(); }
      windowView(c, T, PW * 0.18, GY - 170, PW * 0.3, 150, r);
      c.fillStyle = '#c99a62'; for (let j = 0; j < 3; j++) c.fillRect(PW * 0.55, GY - 160 + j * 50, PW * 0.28, 8);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) { c.fillStyle = pick(r, ['#c49a6c', '#e0c497', '#b58758']); c.fillRect(PW * 0.56 + i * 46, GY - 196 + j * 50, 38, 36); }
    },
    roof(c, T, r) {
      sky(c, T, r);
      for (let i = 0; i < 18; i++) { const w = 40 + r() * 60, h = 80 + r() * 220, x = i * 52 - 10; c.fillStyle = '#2a2d45'; c.fillRect(x, GY - h, w, h); windows(c, x, GY - h + 6, w, h - 10, 3, Math.floor(h / 22), true, r); }
      c.fillStyle = '#4a4a52'; c.fillRect(0, GY, PW, PH); c.fillStyle = '#6a6a72'; c.fillRect(0, GY, PW, 16);
    },
  };

  /** Render a full travel photo (scene + standee) into ctx at logical PW×PH. */
  function drawScene(c, trip, imgs, standee) {
    const place = BY_ID[trip.p]; const T = TIMES[trip.time] || TIMES[1];
    const r = NW.rng(trip.seed);
    c.save();
    if (INTERIOR[place.t]) INTERIOR[place.t](c, T, r);
    else {
      sky(c, T, r);
      hills(c, T.dark ? '#2a3048' : '#b9c6b0', GY - 20, 50, r);
      ground(c, T.dark ? '#3c4a3e' : '#9dbb82', T.dark ? '#5a5a58' : '#e4dcc8');
      (LANDMARK[place.t] || LANDMARK.lake)(c, T, r);
    }
    if (T.k === 'dusk' || T.dark) { c.globalCompositeOperation = 'multiply'; c.fillStyle = T.dark ? 'rgba(70,80,140,.5)' : 'rgba(230,160,150,.35)'; c.fillRect(0, 0, PW, PH); c.globalCompositeOperation = 'source-over'; }
    if (place.t === 'sakura') { c.fillStyle = '#f7cdd5'; for (let i = 0; i < 60; i++) { c.save(); c.translate(r() * PW, r() * PH); c.rotate(r() * 6); c.beginPath(); c.ellipse(0, 0, 6, 3, 0, 0, TAU); c.fill(); c.restore(); } }
    // the standee stands in the scene (shadow first)
    // stand off to one side so the landmark stays visible (landmarks that sit right push it left)
    const left = place.t === 'pagoda' || place.t === 'palmtower' || r() < 0.55;
    const sx = PW * (left ? 0.26 : 0.74) + (r() - 0.5) * PW * 0.06, baseY = PH - 40, sh = PH * 0.5;
    c.fillStyle = 'rgba(20,16,8,.28)'; c.beginPath(); c.ellipse(sx + 10, baseY + 6, sh * 0.34, 14, 0, 0, TAU); c.fill();
    if (standee) c.drawImage(standee.cv, sx - standee.ax * sh / standee.h, baseY - sh, standee.cv.width * sh / standee.h, sh);
    // film grain + vignette
    const vg = c.createRadialGradient(PW / 2, PH / 2, PH * 0.4, PW / 2, PH / 2, PH * 0.95); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(30,20,10,.28)');
    c.fillStyle = vg; c.fillRect(0, 0, PW, PH);
    for (let i = 0; i < 1400; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.07)'; c.fillRect(r() * PW, r() * PH, 1.6, 1.6); }
    c.restore();
  }

  /* ---------------- the acrylic standee (built once per owner/serial) ---------------- */
  function mask(img, ox, oy, rad, w, h) {
    const m = document.createElement('canvas'); m.width = w; m.height = h; const c = m.getContext('2d');
    const n = rad > 0 ? 28 : 1;
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU; c.drawImage(img, ox + Math.cos(a) * rad, oy + Math.sin(a) * rad); }
    if (rad > 0) for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; c.drawImage(img, ox + Math.cos(a) * rad * 0.55, oy + Math.sin(a) * rad * 0.55); }
    c.globalCompositeOperation = 'source-in'; c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
    return m;
  }
  function tinted(m, fill) {
    const t = document.createElement('canvas'); t.width = m.width; t.height = m.height; const c = t.getContext('2d');
    c.drawImage(m, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = typeof fill === 'function' ? fill(c) : fill; c.fillRect(0, 0, t.width, t.height);
    return t;
  }
  function buildStandee(imgs, name, serial) {
    const img = imgs.front; const P = 34, W = img.width + P * 2, BASE = 84, H = img.height + P + BASE;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
    const outer = mask(img, P, P, 24, W, H), inner = mask(img, P, P, 19, W, H), hair = mask(img, P, P, 26, W, H);
    c.drawImage(tinted(hair, 'rgba(40,36,28,.22)'), 0, 0);
    // bevel rim: bright top-left, cool shade bottom-right
    const rim = tinted(outer, (tc) => lin(tc, ['rgba(255,255,255,.98)', 'rgba(236,242,246,.85)', 'rgba(150,166,178,.75)'], 0, 0, W, H));
    const rc = rim.getContext('2d'); rc.globalCompositeOperation = 'destination-out'; rc.drawImage(inner, 0, 0);
    // clear acrylic body with soft sheen stripes (only visible in the margin around the sprite)
    const body = tinted(inner, 'rgba(240,247,250,.34)'); const bc = body.getContext('2d'); bc.globalCompositeOperation = 'source-atop';
    bc.fillStyle = 'rgba(255,255,255,.5)';
    [[0.18, 26], [0.3, 10], [0.7, 18]].forEach(([f, w]) => { bc.save(); bc.translate(W * f, 0); bc.rotate(0.5); bc.fillRect(0, -H, w, H * 3); bc.restore(); });
    c.drawImage(body, 0, 0); c.drawImage(rim, 0, 0);
    c.drawImage(img, P, P); // the original sprite, untouched
    // printed base
    const by = img.height + P - 22, bw = 330, bx = (W - bw) / 2, bh = BASE + 14;
    c.fillStyle = 'rgba(30,24,12,.22)'; rr(c, bx + 4, by + 10, bw, bh - 6, 16); c.fill();
    c.fillStyle = lin(c, ['#fffaf0', '#efe0c2'], 0, by, 0, by + bh); rr(c, bx, by, bw, bh - 8, 16); c.fill();
    c.fillStyle = 'rgba(255,255,255,.9)'; rr(c, bx + 6, by + 4, bw - 12, 10, 5); c.fill();
    c.fillStyle = 'rgba(28,26,21,.55)'; rr(c, W / 2 - 60, by + 2, 120, 6, 3); c.fill(); // slot
    c.textAlign = 'center'; c.fillStyle = '#1c1a15'; c.font = '700 30px ' + SERIF;
    let nm = String(name); c.font = '700 30px ' + SERIF; while (c.measureText(nm).width > bw - 40 && nm.length > 1) nm = nm.slice(0, -1);
    c.fillText(nm, W / 2, by + 50);
    c.fillStyle = '#9a917f'; c.font = '600 14px ' + SANS; c.fillText('No.' + serial + '  ·  NAIWA WORLD', W / 2, by + 74);
    c.strokeStyle = 'rgba(28,26,21,.1)'; c.lineWidth = 1; rr(c, bx + 0.5, by + 0.5, bw - 1, bh - 9, 16); c.stroke();
    return { cv, h: H, ax: W / 2 };
  }
  function drawHand(c, x, y, s, flip) { // a stylised editorial hand (sleeve + palm), reaching in
    c.save(); c.translate(x, y); c.scale(flip ? -s : s, s);
    c.fillStyle = '#2b2a33'; rr(c, 60, -40, 260, 80, 18); c.fill();
    c.fillStyle = '#f4efe6'; rr(c, 46, -44, 26, 88, 8); c.fill();
    c.fillStyle = '#f1c9a5'; rr(c, -30, -34, 90, 66, 30); c.fill();
    for (let i = 0; i < 3; i++) { rr(c, -62, -30 + i * 20, 56, 18, 9); c.fill(); }
    rr(c, -20, -56, 22, 40, 11); c.fill();
    c.restore();
  }

  /* ---------------- passport stamps ---------------- */
  function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
  function arcText(c, text, rad, mid, inward) {
    const chars = [...text]; const step = Math.min(0.32, 2.6 / chars.length);
    chars.forEach((ch, i) => {
      const a = mid + (i - (chars.length - 1) / 2) * step * (inward ? -1 : 1);
      c.save(); c.rotate(a); c.translate(0, inward ? rad : -rad); if (inward) c.rotate(Math.PI); c.fillText(ch, 0, 0); c.restore();
    });
  }
  const stampCache = new Map();
  function makeStamp(place, dateTs) {
    const key = place.id + '|' + (dateTs || 0);
    if (stampCache.has(key)) return stampCache.get(key);
    const S = 240, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d');
    const r = NW.rng(hashStr(key)); const ink = INK[place.r];
    c.translate(S / 2, S / 2); c.strokeStyle = c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
    const date = dateTs ? fmtDate(dateTs) : '';
    if (place.r === 'cn') {
      c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 108, 0, TAU); c.stroke(); c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, 92, 0, TAU); c.stroke();
      c.font = '700 20px ' + SERIF; arcText(c, place.n.length > 8 ? place.n.slice(0, 8) : place.n, 74, 0, false);
      c.font = '700 13px ' + SANS; arcText(c, place.en, 72, Math.PI, true);
      c.font = '900 40px ' + SERIF; c.fillText(place.s.slice(0, 3), 0, -4);
      c.font = '600 13px ' + SANS; c.fillText(date, 0, 30); c.beginPath(); c.moveTo(-40, 14); c.lineTo(40, 14); c.lineWidth = 2; c.stroke();
    } else if (place.r === 'abroad') {
      c.lineWidth = 6; rr(c, -110, -78, 220, 156, 14); c.stroke(); c.lineWidth = 2; rr(c, -98, -66, 196, 132, 8); c.stroke();
      c.font = '800 13px ' + SANS; c.fillText('✈ ARRIVED · 入境', 0, -46);
      let f = 34; c.font = '900 ' + f + 'px ' + SERIF; while (c.measureText(place.s).width > 176 && f > 14) { f -= 2; c.font = '900 ' + f + 'px ' + SERIF; }
      c.fillText(place.s, 0, -6); c.font = '600 13px ' + SANS; c.fillText(date + '  ·  NAIWA', 0, 30);
      c.fillRect(-80, 46, 160, 3);
    } else {
      const n = 8; c.lineWidth = 5; c.beginPath();
      for (let i = 0; i < n; i++) { const a = (i / n) * TAU + Math.PI / 8; c.lineTo(Math.cos(a) * 104, Math.sin(a) * 92); } c.closePath(); c.stroke();
      c.font = '700 13px ' + SANS; c.fillText('ON CAMPUS · 校内', 0, -50);
      c.font = '900 40px ' + SERIF; c.fillText(place.s.slice(0, 3), 0, -6); c.font = '600 13px ' + SANS; c.fillText(date, 0, 34);
      c.beginPath(); c.arc(0, 60, 4, 0, TAU); c.fill();
    }
    // ink roughness: speckle dropout, worn arc, uneven pressure
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 520; i++) { c.globalAlpha = 0.3 + r() * 0.7; c.beginPath(); c.arc(r() * S, r() * S, r() * 2.4 + 0.4, 0, TAU); c.fill(); }
    const wa = r() * TAU; c.globalAlpha = 0.55; c.lineWidth = 18 + r() * 16; c.beginPath(); c.arc(S / 2, S / 2, 90 + r() * 20, wa, wa + 0.6 + r() * 0.8); c.stroke();
    const pg = c.createLinearGradient(0, 0, S, S); pg.addColorStop(0, 'rgba(0,0,0,0)'); pg.addColorStop(r() < 0.5 ? 0 : 1, 'rgba(0,0,0,.35)'); pg.addColorStop(0.5, 'rgba(0,0,0,0)');
    c.globalAlpha = 1; c.fillStyle = pg; c.fillRect(0, 0, S, S);
    c.globalCompositeOperation = 'source-over';
    const out = { cv, rot: (r() - 0.5) * 0.5, dx: (r() - 0.5) * 0.12, dy: (r() - 0.5) * 0.12 };
    stampCache.set(key, out);
    return out;
  }
  function drawStamp(c, place, ts, x, y, size, alpha) {
    const st = makeStamp(place, ts);
    c.save(); c.translate(x + st.dx * size, y + st.dy * size); c.rotate(st.rot); c.globalAlpha = (alpha == null ? 0.88 : alpha);
    c.globalCompositeOperation = 'multiply'; c.drawImage(st.cv, -size / 2, -size / 2, size, size); c.restore();
  }

  /* ---------------- handwritten caption ---------------- */
  function handText(c, text, x, y, size, color, seed, maxW) {
    const r = NW.rng(seed); c.save(); c.fillStyle = color; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    c.font = HAND.replace('{s}', size);
    const chars = [...text]; let w = 0; const ws = chars.map((ch) => c.measureText(ch).width * 0.96); ws.forEach((v) => (w += v));
    let k = 1; if (maxW && w > maxW) k = maxW / w;
    let cx = x - (w * k) / 2;
    chars.forEach((ch, i) => {
      c.save(); c.translate(cx, y + (r() - 0.5) * size * 0.12 + Math.sin(i * 0.7) * size * 0.04); c.rotate((r() - 0.5) * 0.12); c.scale(k, k);
      c.fillText(ch, 0, 0); c.restore(); cx += ws[i] * k;
    });
    c.restore();
  }

  /** Polaroid-style print of a trip: photo + handwritten caption + stamp. Returns a canvas at `scale`. */
  function renderPrint(trip, imgs, standee, scale) {
    const M = 44, CH = 220, W = PW + M * 2, H = PH + M + CH;
    const cv = document.createElement('canvas'); cv.width = Math.round(W * scale); cv.height = Math.round(H * scale);
    const c = cv.getContext('2d'); c.scale(scale, scale);
    c.fillStyle = '#fbf8f1'; c.fillRect(0, 0, W, H);
    c.save(); c.translate(M, M); c.beginPath(); c.rect(0, 0, PW, PH); c.clip(); drawScene(c, trip, imgs, standee); c.restore();
    const place = BY_ID[trip.p];
    handText(c, '“' + trip.cap + '”', W / 2 - 60, PH + M + 82, 40, '#2a2620', trip.seed + 3, W - 320);
    handText(c, '—— ' + trip.finder, W / 2 - 60, PH + M + 138, 26, '#5b554a', trip.seed + 5, W - 320);
    c.fillStyle = '#9a917f'; c.font = '600 15px ' + SANS; c.textAlign = 'left';
    c.fillText(place.n + '  ·  ' + fmtDate(trip.back || trip.due) + '  ·  ' + (TIMES[trip.time] || TIMES[1]).n + '  ·  No.' + (trip.serial || ''), M, H - 30);
    drawStamp(c, place, trip.back || trip.due, W - 150, PH + M + 100, 170, 0.8);
    return cv;
  }

  /* ---------------- route map (abstract, not geographic) ---------------- */
  const LAND = [
    // [cx, cy, r] blobs; unions read as soft continents
    [90, 200, 60], [150, 170, 70], [210, 190, 60], [240, 150, 46], [130, 250, 50], [190, 240, 40], [170, 120, 50],
    [380, 150, 40], [420, 140, 42], [450, 185, 36], [400, 190, 30], [470, 150, 30],
    [600, 200, 80], [680, 170, 90], [760, 200, 80], [800, 270, 70], [720, 300, 80], [640, 310, 60], [760, 360, 60], [830, 130, 50], [700, 400, 40], [760, 420, 30],
    [890, 212, 16], [930, 232, 18], [950, 214, 14], [856, 392, 12], [700, 505, 22], [720, 490, 14], [910, 515, 40], [870, 520, 26],
  ];
  const REGIONS = [['北美 · AMERICAS', 150, 92], ['欧洲 · EUROPE', 420, 92], ['中国 · CHINA', 690, 92], ['日韩', 930, 186], ['南洋 · OCEANIA', 820, 478]];
  const INSET = [52, 390, 300, 150];
  /** Fit the 1000×560 plane; on narrow screens zoom in and pan horizontally around plane-x `pan`. */
  function mapFit(w, h, pan) {
    let k = Math.min(w / 1000, h / 560);
    if (w < 640) k = Math.min(h / 560, k * 2.2);
    const full = 1000 * k; let ox = (w - full) / 2;
    if (full > w) ox = Math.min(0, Math.max(w - full, w / 2 - (pan == null ? 500 : pan) * k));
    return { k, ox, oy: (h - 560 * k) / 2, pans: full > w };
  }
  function routePoints(st) { const pts = [HOME.slice()]; st.trips.forEach((t) => pts.push(BY_ID[t.p].m)); return pts; }
  function drawMap(c, w, h, st, t, pan) {
    const { k, ox, oy } = mapFit(w, h, pan);
    c.clearRect(0, 0, w, h);
    c.save(); c.translate(ox, oy); c.scale(k, k);
    c.strokeStyle = 'rgba(28,26,21,.07)'; c.lineWidth = 1 / k; c.setLineDash([2, 6]);
    for (let x = 0; x <= 1000; x += 100) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 560); c.stroke(); }
    for (let y = 40; y <= 560; y += 80) { c.beginPath(); c.moveTo(0, y); c.lineTo(1000, y); c.stroke(); }
    c.setLineDash([]);
    c.fillStyle = '#ddcfb2'; LAND.forEach(([x, y, r]) => { c.beginPath(); c.arc(x + 3, y + 4, r + 3, 0, TAU); c.fill(); });
    c.fillStyle = '#efe4cc'; LAND.forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); });
    c.fillStyle = 'rgba(28,26,21,.38)'; c.font = 'italic 600 15px ' + SERIF; c.textAlign = 'center';
    REGIONS.forEach(([n, x, y]) => c.fillText(n, x, y));
    // campus inset
    const [ix, iy, iw, ih] = INSET;
    c.fillStyle = 'rgba(255,252,244,.85)'; rr(c, ix, iy, iw, ih, 22); c.fill();
    c.strokeStyle = 'rgba(28,26,21,.25)'; c.setLineDash([5, 5]); c.lineWidth = 1.2; rr(c, ix, iy, iw, ih, 22); c.stroke(); c.setLineDash([]);
    c.fillStyle = 'rgba(28,26,21,.4)'; c.font = '700 10px ' + SANS; c.textAlign = 'left'; c.fillText('本校 · ON CAMPUS', ix + 16, iy + 20);
    // unvisited dots
    PLACES.forEach((p) => { if (st.visited[p.id]) return; c.strokeStyle = 'rgba(28,26,21,.28)'; c.lineWidth = 1.4; c.beginPath(); c.arc(p.m[0], p.m[1], 3.2, 0, TAU); c.stroke(); });
    // route
    const pts = routePoints(st);
    c.lineCap = 'round'; c.lineWidth = 2.2; c.setLineDash([0.1, 7]); c.lineDashOffset = -t * 0.012;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - Math.min(120, Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.28);
      c.strokeStyle = i === pts.length - 1 ? 'rgba(184,64,46,.9)' : 'rgba(28,26,21,.55)';
      c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(mx, my, b[0], b[1]); c.stroke();
    }
    if (st.cur) { // en route: heading somewhere unknown
      const a = pts[pts.length - 1], q = [a[0] + 40, a[1] - 46];
      c.strokeStyle = 'rgba(236,158,56,.95)'; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(a[0] + 4, a[1] - 40, q[0], q[1]); c.stroke();
      c.setLineDash([]); const pu = 1 + Math.sin(t / 300) * 0.12;
      c.fillStyle = '#f8ce46'; c.beginPath(); c.arc(q[0], q[1], 11 * pu, 0, TAU); c.fill();
      c.fillStyle = '#1c1a15'; c.font = '800 13px ' + SERIF; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', q[0], q[1] + 1); c.textBaseline = 'alphabetic';
    }
    c.setLineDash([]);
    // pins
    const last = st.trips.length ? st.trips[st.trips.length - 1].p : null;
    PLACES.forEach((p) => {
      if (!st.visited[p.id]) return;
      const [x, y] = p.m, on = p.id === last;
      c.fillStyle = INK[p.r]; c.beginPath(); c.arc(x, y, on ? 7 : 5, 0, TAU); c.fill();
      c.strokeStyle = '#fffaf0'; c.lineWidth = 2; c.stroke();
      if (on) { c.strokeStyle = hexA(INK[p.r], 0.35); c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 12 + (t / 40) % 10, 0, TAU); c.stroke(); }
      if (k > 0.55 || on) { c.fillStyle = '#1c1a15'; c.font = (on ? '700 ' : '500 ') + Math.round(11.5 / Math.max(k, 0.6)) + 'px ' + SANS; c.textAlign = 'left'; c.fillText(p.s, x + 9, y - 6); }
    });
    // home
    c.fillStyle = '#1c1a15'; c.beginPath(); for (let i = 0; i < 10; i++) { const rr2 = i % 2 ? 4 : 10, a = (i * Math.PI) / 5 - Math.PI / 2; c.lineTo(HOME[0] + Math.cos(a) * rr2, HOME[1] + Math.sin(a) * rr2); } c.fill();
    c.font = '700 11px ' + SANS; c.textAlign = 'center'; c.fillText('HOME', HOME[0], HOME[1] + 22);
    c.restore();
  }

  /* ---------------- passport pages ---------------- */
  const SLOTS = 6;
  const PAGE_COUNT = 2 + Math.ceil(PLACES.length / SLOTS) + ((2 + Math.ceil(PLACES.length / SLOTS)) % 2);
  function paper(c, w, h, idx) {
    c.fillStyle = lin(c, ['#fbf6ea', '#f3ead6'], 0, 0, 0, h); c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(101,196,123,.13)'; c.lineWidth = 1;
    for (let j = 0; j < 22; j++) { c.beginPath(); for (let x = 0; x <= w; x += 6) c.lineTo(x, h * 0.08 + j * (h / 22) + Math.sin(x / 26 + j * 0.8) * 6); c.stroke(); }
    const sh = c.createLinearGradient(idx % 2 ? 0 : w, 0, idx % 2 ? 30 : w - 30, 0); sh.addColorStop(0, 'rgba(60,40,10,.14)'); sh.addColorStop(1, 'rgba(60,40,10,0)');
    c.fillStyle = sh; c.fillRect(0, 0, w, h);
    c.fillStyle = '#9a917f'; c.font = '600 ' + Math.round(w * 0.028 + 3) + 'px ' + SANS; c.textAlign = 'center'; c.fillText('— ' + (idx + 1) + ' —', w / 2, h - 14);
  }
  function drawPage(c, w, h, idx, st, standee) {
    paper(c, w, h, idx);
    const u = w / 100; c.textAlign = 'left';
    if (idx === 0) {
      c.fillStyle = '#9a917f'; c.font = '700 ' + Math.round(u * 2.6) + 'px ' + SANS; c.fillText('PASSPORT · 奶蛙立牌护照', u * 7, u * 10);
      c.fillStyle = '#1c1a15'; c.font = '700 ' + Math.round(u * 6.4) + 'px ' + SERIF; c.fillText('漂流护照', u * 7, u * 20);
      const px = u * 7, py = u * 27, pw = u * 36, ph = pw * 1.3;
      c.fillStyle = '#e6dcc6'; rr(c, px, py, pw, ph, u * 2); c.fill();
      if (standee) { const sh = ph * 0.92; c.drawImage(standee.cv, px + pw / 2 - standee.ax * sh / standee.h, py + ph - sh - u, standee.cv.width * sh / standee.h, sh); }
      const rows = [['持有人 / HOLDER', owner()], ['编号 / No.', String(st.serial)], ['签发 / ISSUED', fmtDate(st.trips.length ? st.trips[0].sent : Date.now())],
        ['漂流 / TRIPS', st.trips.length + ' 次'], ['印章 / STAMPS', Object.keys(st.visited).length + ' / ' + PLACES.length]];
      rows.forEach(([k, v], i) => {
        const y = py + u * 3 + i * u * 9.6;
        c.fillStyle = '#9a917f'; c.font = '600 ' + Math.round(u * 2.3) + 'px ' + SANS; c.fillText(k, u * 48, y);
        c.fillStyle = '#1c1a15'; c.font = '700 ' + Math.round(u * 4.2) + 'px ' + SERIF; c.fillText(i === 0 && v.length > 8 ? v.slice(0, 8) + '…' : v, u * 48, y + u * 5);
      });
      c.fillStyle = '#5b554a'; c.font = Math.round(u * 2.9) + 'px ui-monospace,Consolas,monospace';
      const mrz = ('P<NAIWA<<' + String(st.serial) + '<<HOHOHO').padEnd(36, '<');
      c.fillText(mrz, u * 7, h - u * 18); c.fillText(('NW' + st.serial + '<<STANDEE<<ODYSSEY').padEnd(36, '<'), u * 7, h - u * 13);
      return;
    }
    const slotPage = idx - 1, start = slotPage * SLOTS;
    if (start >= PLACES.length) { // back pages: rules, handwritten
      c.fillStyle = '#1c1a15'; c.font = '700 ' + Math.round(u * 5) + 'px ' + SERIF; c.fillText('漂流守则', u * 8, u * 16);
      ['一、立牌不属于任何人，只属于路上。', '二、捡到请拍照，然后传给下一位奶家人。', '三、戳它会笑，笑完请继续赶路。', '四、不许给它戴帽子。它很得意，不需要。', '五、齁齁齁。'].forEach((l, i) =>
        handText(c, l, w / 2, u * 30 + i * u * 11, Math.round(u * 4), '#3b362d', 77 + i, w - u * 16));
      return;
    }
    c.fillStyle = '#9a917f'; c.font = '700 ' + Math.round(u * 2.6) + 'px ' + SANS; c.fillText('VISAS · 签证页 ' + pad2(slotPage + 1), u * 7, u * 9);
    const gx = u * 6, gy = u * 13, cw = (w - gx * 2) / 2, ch = (h - gy - u * 10) / 3;
    for (let i = 0; i < SLOTS; i++) {
      const p = PLACES[start + i]; const x = gx + (i % 2) * cw, y = gy + Math.floor(i / 2) * ch;
      c.strokeStyle = 'rgba(28,26,21,.12)'; c.setLineDash([3, 4]); c.lineWidth = 1; rr(c, x + u, y + u, cw - u * 2, ch - u * 2, u * 2); c.stroke(); c.setLineDash([]);
      if (!p) continue;
      const v = st.visited[p.id];
      const size = Math.min(cw, ch) * 0.78;
      if (v) {
        drawStamp(c, p, v.first, x + cw / 2, y + ch / 2 - u * 1.4, size);
        c.fillStyle = '#5b554a'; c.font = '600 ' + Math.round(u * 2.3) + 'px ' + SANS; c.textAlign = 'center';
        c.fillText(p.n.length > 11 ? p.n.slice(0, 11) + '…' : p.n, x + cw / 2, y + ch - u * 2.8);
        if (v.n > 1) { c.fillStyle = INK[p.r]; c.font = '800 ' + Math.round(u * 2.6) + 'px ' + SANS; c.fillText('×' + v.n, x + cw - u * 6, y + u * 6); }
        c.textAlign = 'left';
      } else {
        c.fillStyle = 'rgba(28,26,21,.2)'; c.textAlign = 'center'; c.font = 'italic 600 ' + Math.round(u * 3.4) + 'px ' + SERIF;
        c.fillText('待盖章', x + cw / 2, y + ch / 2);
        c.font = '600 ' + Math.round(u * 2.1) + 'px ' + SANS; c.fillText({ cn: '国内 · 某名校', abroad: '海外 · OVERSEAS', campus: '校园 · 某角落' }[p.r], x + cw / 2, y + ch / 2 + u * 5);
        c.textAlign = 'left';
      }
    }
  }

  /* ---------------- styles ---------------- */
  const CSS = `
.g-standee{position:absolute;inset:0;overflow:hidden;background:radial-gradient(120% 80% at 70% 0%,#fbf3df,var(--paper) 60%);color:var(--ink);-webkit-tap-highlight-color:transparent}
.g-standee .sd-wrap{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column;padding:14px clamp(12px,3vw,36px) 18px;gap:14px}
.g-standee .sd-tabs{align-self:center;display:flex;gap:4px;padding:4px;border-radius:999px;background:rgba(255,252,244,.75);border:1px solid var(--line);backdrop-filter:blur(10px);box-shadow:0 10px 30px -20px rgba(60,40,10,.4)}
.g-standee .sd-tabs button{position:relative;height:36px;padding:0 clamp(12px,2.4vw,20px);border-radius:999px;font-size:14px;color:var(--ink-2);transition:background .3s var(--ease),color .3s}
.g-standee .sd-tabs button.on{background:var(--ink);color:var(--paper)}
.g-standee .sd-tabs button i{position:absolute;top:6px;right:8px;width:7px;height:7px;border-radius:50%;background:var(--rose);display:none}
.g-standee .sd-tabs button.dot i{display:block}
.g-standee .sd-view{flex:1;display:none;min-height:0}
.g-standee .sd-view.on{display:flex;animation:sdIn .5s var(--ease)}
@keyframes sdIn{from{opacity:0;transform:translateY(10px)}}
.g-standee .sd-home{gap:clamp(14px,3vw,40px);align-items:stretch}
.g-standee .sd-stage{position:relative;flex:1.25;min-height:320px;border-radius:var(--r);overflow:hidden;background:linear-gradient(170deg,#f8efdb,#efe1c4);box-shadow:var(--shadow);cursor:pointer;touch-action:manipulation}
.g-standee .sd-stage canvas{position:absolute;inset:0;width:100%;height:100%}
.g-standee .sd-stage .sd-hint{position:absolute;left:18px;top:16px;font-size:10.5px;letter-spacing:.24em;color:var(--ink-3);pointer-events:none}
.g-standee .sd-card{flex:1;max-width:460px;align-self:center;display:flex;flex-direction:column;gap:14px;padding:clamp(20px,3vw,34px);border-radius:var(--r);background:rgba(255,252,244,.72);border:1px solid rgba(255,255,255,.8);backdrop-filter:blur(14px);box-shadow:var(--shadow)}
.g-standee .sd-card h2{font-size:clamp(26px,3.2vw,38px);margin:2px 0 0}
.g-standee .sd-card p{color:var(--ink-2);font-size:14.5px;line-height:1.75;margin:0}
.g-standee .sd-rumor{font:italic 15px var(--serif);color:var(--ink);min-height:1.6em}
.g-standee .sd-count{font:700 clamp(34px,4.4vw,48px)/1 var(--serif);font-variant-numeric:tabular-nums;letter-spacing:.02em}
.g-standee .sd-bar{height:6px;border-radius:9px;background:rgba(28,26,21,.08);overflow:hidden}
.g-standee .sd-bar b{display:block;height:100%;width:0;border-radius:inherit;background:linear-gradient(90deg,var(--mochi),var(--amber));transition:width 1s linear}
.g-standee .sd-btns{display:flex;flex-wrap:wrap;gap:10px}
.g-standee .sd-btns .nw-btn{flex:1 1 auto}
.g-standee .sd-stats{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--line);padding-top:14px}
.g-standee .sd-stats b{display:block;font:700 24px var(--serif);font-variant-numeric:tabular-nums}
.g-standee .sd-stats span{font-size:11px;letter-spacing:.16em;color:var(--ink-3)}
.g-standee .sd-small{font-size:12px;color:var(--ink-3)}
.g-standee .sd-pass{flex-direction:column;align-items:center;justify-content:center;gap:14px}
.g-standee .sd-book{position:relative;display:flex;perspective:1800px;box-shadow:0 30px 50px -26px rgba(60,40,10,.55);padding:10px;border-radius:18px;background:linear-gradient(160deg,#2f4a3a,#1f3328)}
.g-standee .sd-book::after{content:"";position:absolute;left:50%;top:10px;bottom:10px;width:2px;background:rgba(0,0,0,.18);transform:translateX(-1px)}
.g-standee .sd-book.single::after{display:none}
.g-standee .sd-book canvas{display:block;border-radius:6px;backface-visibility:hidden}
.g-standee .sd-book canvas.l{transform-origin:right center;border-radius:8px 2px 2px 8px}
.g-standee .sd-book canvas.r{transform-origin:left center;border-radius:2px 8px 8px 2px}
.g-standee .sd-book.single canvas.l{transform-origin:left center;border-radius:6px}
.g-standee .sd-nav{display:flex;align-items:center;gap:14px;font-variant-numeric:tabular-nums;color:var(--ink-2);font-size:13px}
.g-standee .sd-nav button{width:44px;height:44px;border-radius:50%;border:1.5px solid var(--line);font-size:18px;transition:border-color .25s,transform .3s var(--spring)}
.g-standee .sd-nav button:hover{border-color:var(--ink)}.g-standee .sd-nav button:disabled{opacity:.3}
.g-standee .sd-map{flex-direction:column;gap:10px}
.g-standee .sd-mapbox{position:relative;flex:1;min-height:260px;border-radius:var(--r);background:linear-gradient(170deg,#fbf6ea,#f1e6cf);box-shadow:var(--shadow);overflow:hidden}
.g-standee .sd-mapbox canvas{position:absolute;inset:0;width:100%;height:100%;cursor:pointer;touch-action:pan-y}
.g-standee .sd-legend{display:flex;flex-wrap:wrap;gap:16px;justify-content:space-between;align-items:center;font-size:12.5px;color:var(--ink-2)}
.g-standee .sd-legend span{display:inline-flex;align-items:center;gap:6px;margin-right:14px}
.g-standee .sd-legend i{width:9px;height:9px;border-radius:50%;display:inline-block}
.g-standee .sd-gal{flex-direction:column;gap:14px}
.g-standee .sd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(46%,190px),1fr));gap:clamp(10px,2vw,22px)}
.g-standee .sd-shot{display:flex;flex-direction:column;gap:6px;text-align:left;transition:transform .5s var(--spring)}
.g-standee .sd-shot:hover{transform:translateY(-4px) rotate(-.6deg)}
.g-standee .sd-shot canvas{width:100%;height:auto;border-radius:4px;box-shadow:0 14px 26px -16px rgba(60,40,10,.55)}
.g-standee .sd-shot b{font:600 14px var(--serif)}.g-standee .sd-shot span{font-size:11.5px;color:var(--ink-3);font-variant-numeric:tabular-nums}
.g-standee .sd-empty{margin:auto;text-align:center;color:var(--ink-2);font:italic 17px var(--serif);padding:40px 10px}
.g-standee .nw-overlay{background:rgba(28,26,21,.38);backdrop-filter:blur(6px);animation:sdFade .3s var(--ease)}
@keyframes sdFade{from{opacity:0}}
.g-standee .sd-panel{max-width:min(760px,96vw);max-height:calc(100% - 8px);overflow:auto;padding:clamp(16px,3vw,28px);text-align:left}
.g-standee .sd-panel h3{font-size:clamp(22px,3vw,30px);margin:6px 0 12px}
.g-standee .sd-print{position:relative;width:fit-content;max-width:100%;margin:0 auto}
.g-standee .sd-print canvas.p{display:block;width:auto;height:auto;max-width:100%;max-height:calc(100vh - 300px);border-radius:4px;box-shadow:0 20px 40px -22px rgba(60,40,10,.6)}
.g-standee .sd-print.dev canvas.p{animation:sdDev 1.1s var(--ease) both}
@keyframes sdDev{from{opacity:0;transform:translateY(40px) rotate(-2deg) scale(.96)}}
.g-standee .sd-thump{position:absolute;right:-6px;top:-18px;width:clamp(80px,18%,130px);pointer-events:none;animation:sdThump .55s .9s var(--spring) both}
@keyframes sdThump{from{opacity:0;transform:scale(1.9) rotate(-18deg)}}
.g-standee .sd-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;align-items:center}
.g-standee .sd-row .grow{flex:1;font-size:13px;color:var(--ink-2)}
@media (max-width:760px){.g-standee .sd-home{flex-direction:column}.g-standee .sd-stage{flex:none;height:min(56vh,420px);min-height:280px}.g-standee .sd-card{max-width:none;align-self:stretch}}
`;

  /* ---------------- module ---------------- */
  const RUMORS = ['有人说在一辆校车上看到它，笑得很大声', '它好像被夹进了一本高数课本', '某个群里出现了它的照片，配文：齁齁齁',
    '它在一个书包侧袋里晃了一路', '据说它被放上了快递架，没人敢拿', '它刚刚被拍了九张连拍', '一位奶家人说：它在看我，它在得意',
    '它被借去社团招新当吉祥物了', '它路过了三个食堂，都没吃饭', '目击报告：它在排队，但不打算买东西'];

  function mount(el) {
    if (!document.getElementById('style-' + ID)) {
      const s = document.createElement('style'); s.id = 'style-' + ID; s.textContent = CSS; document.head.appendChild(s);
    }
    let st = load();
    let alive = true, imgs = null, standee = null, view = 'home', raf = 0, anim = null, laughT0 = -1, pg = 0, wide = false, flipping = false;
    const DPR = Math.min(2, window.devicePixelRatio || 1);
    const offs = [];
    const thumbs = new Map();
    const save = () => NW.store.set(KEY, st);
    const listen = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); offs.push(() => t.removeEventListener(ev, fn, o)); };

    const root = document.createElement('div'); root.className = 'g-' + ID;
    root.innerHTML = `<div class="sd-wrap">
      <nav class="sd-tabs" role="tablist">
        <button data-v="home" class="on">立牌<i></i></button><button data-v="pass">护照</button><button data-v="map">地图</button><button data-v="gal">相册<i></i></button>
      </nav>
      <section class="sd-view sd-home on" data-view="home">
        <div class="sd-stage" tabindex="0" aria-label="奶蛙立牌，戳一下会笑"><canvas></canvas><div class="sd-hint">ACRYLIC · 戳它会笑</div></div>
        <div class="sd-card"></div>
      </section>
      <section class="sd-view sd-pass" data-view="pass">
        <div class="sd-book"><canvas class="l"></canvas><canvas class="r"></canvas></div>
        <div class="sd-nav"><button data-f="-1" aria-label="上一页">←</button><span class="sd-pn"></span><button data-f="1" aria-label="下一页">→</button></div>
      </section>
      <section class="sd-view sd-map" data-view="map">
        <div class="sd-mapbox"><canvas></canvas></div>
        <div class="sd-legend"><div><span><i style="background:${INK.cn}"></i>国内名校</span><span><i style="background:${INK.abroad}"></i>海外校园</span><span><i style="background:${INK.campus}"></i>校园角落</span></div><div class="sd-mapinfo sd-small">点按印记，翻出那一次的旅行照</div></div>
      </section>
      <section class="sd-view sd-gal" data-view="gal"><div class="sd-grid"></div></section>
    </div>`;
    el.appendChild(root);
    const $ = (q) => root.querySelector(q);
    const tabs = [...root.querySelectorAll('.sd-tabs button')];
    const stageEl = $('.sd-stage'), hc = stageEl.querySelector('canvas'), hx = hc.getContext('2d');
    const card = $('.sd-card');
    const book = $('.sd-book'), leaves = [...book.querySelectorAll('canvas')], pn = $('.sd-pn');
    const mapBox = $('.sd-mapbox'), mc = mapBox.querySelector('canvas'), mx = mc.getContext('2d');
    const grid = $('.sd-grid');
    let hw = 0, hh = 0, mw = 0, mh = 0;

    /* ----- data ops ----- */
    function visitedCount() { return Object.keys(st.visited).length; }
    function abroadCount() { return PLACES.filter((p) => p.r === 'abroad' && st.visited[p.id]).length; }
    function complete() {
      if (!st.cur) return null;
      const now = Date.now();
      const trip = Object.assign({}, st.cur, { back: Math.min(now, Math.max(st.cur.due, st.cur.sent)), serial: st.serial });
      if (trip.back < trip.sent) trip.back = now;
      st.trips.push(trip); st.cur = null;
      const v = st.visited[trip.p] || { n: 0, first: trip.back }; v.n++; st.visited[trip.p] = v;
      st.unseen = st.trips.length - 1; pan = null;
      save();
      NW.addCoins(REWARD);
      NW.recordScore(ID, visitedCount());
      NW.award('standee.first', '第一次漂流', '立牌第一次被传出去，又平安笑着回来');
      if (visitedCount() >= 10) NW.award('standee.10', '集齐10个印章', '护照上盖满 10 个不同地点的印章');
      if (BY_ID[trip.p].r === 'abroad') NW.award('standee.abroad', '立牌出海', '立牌漂到了海外校园，奶家人遍布全球');
      thumbs.delete(st.trips.length - 1);
      return trip;
    }
    function pass() {
      if (st.cur || anim || !standee) return;
      if (st.unseen != null) { openReveal(st.unseen); return; }
      st.cur = planTrip(st); save();
      anim = { type: 'out', t0: performance.now(), dur: 2100 };
      NW.sfx.play('pop'); setTimeout(() => alive && NW.sfx.play('whoosh'), 900);
      NW.toast('立牌已传出 · 预计 4 小时后带着照片回来');
      renderCard(); kick();
    }
    function speedUp() {
      if (!st.cur || anim) return;
      if (!NW.spendCoins(SPEED_COST)) { NW.sfx.play('fail'); NW.toast('奶豆不够 · 加急需要 ' + SPEED_COST + ' 颗'); return; }
      NW.sfx.play('coin'); st.cur.due = Date.now(); arrive();
    }
    function arrive() {
      const trip = complete(); if (!trip) return;
      renderCard(); badge();
      if (view === 'home' && standee) { anim = { type: 'in', t0: performance.now(), dur: 2000 }; NW.sfx.play('whoosh'); kick(); }
      else { NW.toast('立牌回来了 · 带了一张旅行照'); }
    }

    /* ----- home canvas ----- */
    function deskY() { return hh * 0.8; }
    function standeeH() { if (!standee) return 0; return Math.min(hh * 0.72, (hw * 0.86) * standee.h / standee.cv.width); }
    function drawStandeeAt(c, x, baseY, h, rot, sq, alpha) {
      const s = h / standee.h;
      c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.translate(x, baseY); c.rotate(rot || 0); c.scale(1 / Math.sqrt(sq || 1), sq || 1);
      c.drawImage(standee.cv, -standee.ax * s, -h, standee.cv.width * s, h); c.restore();
    }
    function ease(p) { return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }
    function drawHome(now) {
      const c = hx, w = hw, h = hh; if (!w) return;
      c.setTransform(DPR, 0, 0, DPR, 0, 0); c.clearRect(0, 0, w, h);
      const g = c.createRadialGradient(w * 0.5, h * 0.35, 10, w * 0.5, h * 0.4, Math.max(w, h) * 0.7);
      g.addColorStop(0, 'rgba(255,248,226,.95)'); g.addColorStop(1, 'rgba(255,248,226,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      const dy = deskY();
      c.fillStyle = lin(c, ['#e6d4b2', '#d7c29b'], 0, dy, 0, h); c.fillRect(0, dy, w, h - dy);
      c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(0, dy, w, 2);
      c.fillStyle = 'rgba(120,90,50,.12)'; for (let i = 0; i < 5; i++) c.fillRect(0, dy + 14 + i * (h - dy) / 5, w, 1);
      if (!standee) return;
      const sh = standeeH(), cx = w / 2, by = dy + sh * 0.03;
      let x = cx, y = by, rot = 0, sq = 1, hand = null, show = !st.cur;
      if (anim) {
        const p = Math.min(1, (now - anim.t0) / anim.dur);
        if (anim.type === 'out') {
          show = true;
          const reachX = cx + sh * 0.2;
          if (p < 0.35) hand = [w + sh * 0.6 - (w + sh * 0.6 - reachX) * ease(p / 0.35), by - sh * 0.42];
          else if (p < 0.5) { hand = [reachX, by - sh * 0.42 - (p - 0.35) / 0.15 * 10]; y = by - (p - 0.35) / 0.15 * 10; }
          else { const q = ease((p - 0.5) / 0.5), d = q * (w * 0.6 + sh); x = cx + d; y = by - 10 - q * 30; rot = q * 0.18; hand = [reachX + d, by - sh * 0.42 - 10 - q * 30]; }
        } else {
          show = true;
          const reachX = cx - sh * 0.2;
          if (p < 0.55) { const q = ease(p / 0.55), d = (1 - q) * (w * 0.6 + sh); x = cx - d; y = by - 12 - (1 - q) * 30; rot = -(1 - q) * 0.18; hand = [reachX - d, by - sh * 0.42 - 12 - (1 - q) * 30]; }
          else if (p < 0.7) { const q = (p - 0.55) / 0.15; y = by - 12 * (1 - q); hand = [reachX, by - sh * 0.42 - 12 * (1 - q)]; sq = 1 - 0.04 * Math.sin(q * Math.PI); }
          else hand = [reachX - ease((p - 0.7) / 0.3) * (w * 0.5 + sh), by - sh * 0.42];
        }
        if (p >= 1) {
          const done = anim.type; anim = null;
          if (done === 'in') { laughT0 = now; NW.laugh({ x: stageEl.getBoundingClientRect().left + hw / 2, y: stageEl.getBoundingClientRect().top + dy - sh * 0.8 }, { text: '齁齁齁，我回来了' }); setTimeout(() => alive && st.unseen != null && openReveal(st.unseen), 700); }
          renderCard();
        }
      }
      if (laughT0 >= 0) {
        const t = (now - laughT0) / 1000;
        if (t >= 1) laughT0 = -1; else { const s = NW.laughShake(t); x += s.dx * sh / 120; y += s.dy * sh / 120; rot += s.rot; sq *= s.squash; }
      }
      if (show) {
        c.fillStyle = 'rgba(40,28,10,.22)'; c.beginPath(); c.ellipse(x + sh * 0.03, by + 4, sh * 0.36, sh * 0.035, 0, 0, TAU); c.fill();
        drawStandeeAt(c, x, y, sh, rot, sq);
      } else {
        drawStandeeAt(c, cx, by, sh, 0, 1, 0.08);
        c.save(); c.translate(cx + sh * 0.02, dy + (h - dy) * 0.42); c.rotate(-0.04);
        const nw = Math.min(w * 0.6, 320), nh = Math.max(56, (h - dy) * 0.5);
        c.fillStyle = 'rgba(40,28,10,.16)'; c.fillRect(-nw / 2 + 3, -nh / 2 + 4, nw, nh);
        c.fillStyle = '#fff9e8'; c.fillRect(-nw / 2, -nh / 2, nw, nh);
        c.fillStyle = 'rgba(248,206,70,.75)'; c.fillRect(-24, -nh / 2 - 7, 48, 14);
        handText(c, '立牌外出漂流中，勿念。', 0, -nh * 0.02, Math.round(Math.min(20, nw / 13)), '#2a2620', 9, nw - 30);
        handText(c, '—— 奶蛙', nw * 0.24, nh * 0.34, Math.round(Math.min(15, nw / 18)), '#5b554a', 11, nw);
        c.restore();
      }
      if (hand) drawHand(c, hand[0] + (anim && anim.type === 'in' ? -sh * 0.12 : sh * 0.12), hand[1], sh / 430, anim && anim.type === 'in');
    }
    function loop(now) {
      raf = 0; if (!alive) return;
      if (view === 'home') drawHome(now);
      if (view === 'map') { mx.setTransform(DPR, 0, 0, DPR, 0, 0); drawMap(mx, mw, mh, st, now, mapPan()); }
      if (view === 'home' && (anim || laughT0 >= 0) || view === 'map') raf = requestAnimationFrame(loop);
    }
    function kick() { if (!raf && alive) raf = requestAnimationFrame(loop); }

    listen(stageEl, 'pointerdown', (e) => {
      NW.sfx.unlock();
      if (!standee || anim || st.cur) { if (st.cur) NW.floatText(e.clientX, e.clientY, '它不在家'); return; }
      const r = stageEl.getBoundingClientRect(), sh = standeeH(), lx = e.clientX - r.left, ly = e.clientY - r.top;
      if (Math.abs(lx - hw / 2) < sh * 0.4 && ly > deskY() - sh && ly < deskY() + 10) {
        laughT0 = performance.now(); NW.laugh({ x: e.clientX, y: r.top + deskY() - sh * 0.85 }); NW.emit('poke'); kick();
      }
    });
    listen(stageEl, 'keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && standee && !st.cur && !anim) { e.preventDefault(); laughT0 = performance.now(); const r = stageEl.getBoundingClientRect(); NW.laugh({ x: r.left + hw / 2, y: r.top + deskY() - standeeH() * 0.85 }); kick(); } });

    /* ----- status card ----- */
    let rumorIdx = 0;
    function renderCard() {
      const vc = visitedCount();
      const stats = `<div class="sd-stats"><div><b>${st.trips.length}</b><span>漂流次数</span></div><div><b>${vc}<small style="font-size:13px;color:var(--ink-3)"> / ${PLACES.length}</small></b><span>护照印章</span></div><div><b>${abroadCount()}</b><span>海外站</span></div></div>`;
      if (st.unseen != null && !anim) {
        const t = st.trips[st.unseen];
        card.innerHTML = `<div class="nw-kicker">RETURNED · 漂流归来</div><h2 class="nw-title">它回来了，<br>还带了一张照片</h2>
          <p>信封上写着：${esc(t.finder)} 寄回。里面好像有什么东西在笑。</p>
          <div class="sd-btns"><button class="nw-btn mochi" data-a="open">拆开信封</button></div>${stats}`;
      } else if (st.cur) {
        card.innerHTML = `<div class="nw-kicker">EN ROUTE · 漂流中</div><h2 class="nw-title sd-hops">已经传了 1 手</h2>
          <div class="sd-rumor"></div><div class="sd-count">--:--:--</div><div class="sd-bar"><b></b></div>
          <p class="sd-small">归来时会带一张旅行照、一个印章，外加 ${REWARD} 颗奶豆。</p>
          <div class="sd-btns"><button class="nw-btn mochi" data-a="speed">加急召回 · ${SPEED_COST} 奶豆</button></div>${stats}`;
        tickCard();
      } else {
        card.innerHTML = `<div class="nw-kicker">STANDEE · No.${st.serial}</div><h2 class="nw-title">它在你桌上，<br>得意得不行</h2>
          <p>奶家人之间的立牌接力：把它传出去，它会在别人的校园里笑上一阵，再带着一张旅行照回来。每趟约 4 小时。</p>
          <div class="sd-btns"><button class="nw-btn mochi" data-a="pass"${anim ? ' disabled' : ''}>传递给下一位奶家人</button></div>
          <p class="sd-small">${st.trips.length ? '上一站：' + esc(BY_ID[st.trips[st.trips.length - 1].p].n) + '。' : '它还没出过门，有点跃跃欲试。'}戳立牌，它会笑。</p>${stats}`;
      }
    }
    function tickCard() {
      if (!st.cur) return;
      const now = Date.now(), left = st.cur.due - now, prog = Math.min(1, Math.max(0, (now - st.cur.sent) / (st.cur.due - st.cur.sent || 1)));
      const cnt = card.querySelector('.sd-count'); if (!cnt) return;
      cnt.textContent = fmtLeft(left);
      card.querySelector('.sd-bar b').style.width = (prog * 100).toFixed(2) + '%';
      card.querySelector('.sd-hops').textContent = '已经传了 ' + Math.max(1, Math.ceil(prog * st.cur.hops)) + ' 手';
      const rumor = RUMORS[(st.cur.seed + Math.floor(now / 15000)) % RUMORS.length];
      const rEl = card.querySelector('.sd-rumor'), rq = '“' + rumor + '”'; if (rEl.textContent !== rq) rEl.textContent = rq;
    }
    listen(card, 'click', (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return; NW.sfx.unlock();
      const a = b.dataset.a;
      if (a === 'pass') pass(); else if (a === 'speed') speedUp(); else if (a === 'open') openReveal(st.unseen);
    });

    /* ----- passport ----- */
    function sizeBook() {
      const vw = root.clientWidth - 40, vh = Math.max(300, root.clientHeight - 150);
      wide = vw >= 700;
      book.classList.toggle('single', !wide);
      leaves[1].style.display = wide ? '' : 'none';
      const n = wide ? 2 : 1;
      let pw = Math.min((vw - 20) / n, 420), ph = pw * 1.38;
      if (ph > vh - 20) { ph = vh - 20; pw = ph / 1.38; }
      leaves.forEach((cv) => { cv.width = Math.round(pw * DPR); cv.height = Math.round(ph * DPR); cv.style.width = pw + 'px'; cv.style.height = ph + 'px'; });
      if (wide) pg -= pg % 2;
    }
    function renderPages() {
      const n = wide ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const cv = leaves[i], c = cv.getContext('2d'); c.setTransform(DPR, 0, 0, DPR, 0, 0);
        const w = cv.width / DPR, h = cv.height / DPR; c.clearRect(0, 0, w, h);
        if (pg + i < PAGE_COUNT) drawPage(c, w, h, pg + i, st, standee);
      }
      pn.textContent = wide ? (pg + 1) + '–' + Math.min(PAGE_COUNT, pg + 2) + ' / ' + PAGE_COUNT : (pg + 1) + ' / ' + PAGE_COUNT;
      root.querySelector('[data-f="-1"]').disabled = pg <= 0;
      root.querySelector('[data-f="1"]').disabled = pg + (wide ? 2 : 1) >= PAGE_COUNT;
    }
    async function flip(dir) {
      const step = wide ? 2 : 1, np = pg + dir * step;
      if (flipping || np < 0 || np >= PAGE_COUNT) return;
      flipping = true; NW.sfx.play('whoosh');
      try {
        const out = wide ? (dir > 0 ? leaves[1] : leaves[0]) : leaves[0];
        const a1 = out.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(' + (dir > 0 ? -90 : 90) + 'deg)' }], { duration: 230, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
        await a1.finished; if (!alive) return;
        pg = np; renderPages(); a1.cancel();
        const inn = wide ? (dir > 0 ? leaves[0] : leaves[1]) : leaves[0];
        const a2 = inn.animate([{ transform: 'rotateY(' + (dir > 0 ? 90 : -90) + 'deg)' }, { transform: 'rotateY(0deg)' }], { duration: 280, easing: 'cubic-bezier(.22,1,.36,1)' });
        await a2.finished;
      } catch (err) { /* animation cancelled on unmount */ }
      flipping = false;
    }
    function gotoStampPage(pid) {
      const idx = PLACES.findIndex((p) => p.id === pid); if (idx < 0) return;
      pg = 1 + Math.floor(idx / SLOTS); if (wide) pg -= pg % 2;
      setView('pass');
    }
    listen($('.sd-nav'), 'click', (e) => { const b = e.target.closest('[data-f]'); if (b) flip(+b.dataset.f); });
    let swipe = null;
    listen(book, 'pointerdown', (e) => { swipe = e.clientX; });
    listen(book, 'pointerup', (e) => {
      if (swipe == null) return; const d = e.clientX - swipe; swipe = null;
      if (Math.abs(d) > 40) flip(d < 0 ? 1 : -1);
      else { const r = book.getBoundingClientRect(); flip(e.clientX > r.left + r.width / 2 ? 1 : -1); }
    });

    /* ----- map ----- */
    let pan = null, drag = null;
    function mapPan() {
      if (pan == null) { const pts = routePoints(st); pan = pts[pts.length - 1][0]; }
      return pan;
    }
    listen(mc, 'pointerdown', (e) => { drag = { x: e.clientX, p: mapPan(), moved: 0 }; try { mc.setPointerCapture(e.pointerId); } catch (err) { /* noop */ } });
    listen(mc, 'pointermove', (e) => {
      if (!drag) return; const f = mapFit(mw, mh, pan); const dx = e.clientX - drag.x;
      drag.moved = Math.max(drag.moved, Math.abs(dx));
      if (f.pans) { const half = mw / 2 / f.k; pan = Math.max(half, Math.min(1000 - half, drag.p - dx / f.k)); }
    });
    listen(mc, 'pointercancel', () => { drag = null; });
    listen(mc, 'pointerup', (e) => {
      const moved = drag ? drag.moved : 0; drag = null; if (moved > 6) return;
      const r = mc.getBoundingClientRect(), { k, ox, oy } = mapFit(mw, mh, mapPan());
      const px = (e.clientX - r.left - ox) / k, py = (e.clientY - r.top - oy) / k;
      let best = null, bd = 26 / Math.max(k, 0.5);
      PLACES.forEach((p) => { if (!st.visited[p.id]) return; const d = Math.hypot(p.m[0] - px, p.m[1] - py); if (d < bd) { bd = d; best = p; } });
      const info = $('.sd-mapinfo');
      if (!best) { info.textContent = Math.hypot(px - HOME[0], py - HOME[1]) < 20 ? '这是你的桌面，一切漂流的起点' : (mapFit(mw, mh).pans ? '左右拖动看地图，点按印记翻出旅行照' : '点按印记，翻出那一次的旅行照'); return; }
      NW.sfx.play('tap');
      let ti = -1; st.trips.forEach((t, i) => { if (t.p === best.id) ti = i; });
      info.textContent = best.n + ' · 到访 ' + st.visited[best.id].n + ' 次';
      if (ti >= 0) openViewer(ti);
    });

    /* ----- gallery ----- */
    function thumb(i) {
      if (!thumbs.has(i)) thumbs.set(i, renderPrint(st.trips[i], imgs, standee, 0.3));
      return thumbs.get(i);
    }
    function renderGallery() {
      grid.innerHTML = '';
      if (!st.trips.length) { grid.innerHTML = '<div class="sd-empty" style="grid-column:1/-1">相册还是空的。<br>先把立牌传出去，它会给你寄照片。</div>'; return; }
      if (!standee) return;
      for (let i = st.trips.length - 1; i >= 0; i--) {
        const t = st.trips[i], p = BY_ID[t.p];
        const b = document.createElement('button'); b.className = 'sd-shot'; b.dataset.i = i;
        b.appendChild(thumb(i));
        const cap = document.createElement('div'); cap.innerHTML = `<b>${esc(p.n)}</b><br><span>No.${pad2(i + 1)} · ${fmtDate(t.back)}</span>`;
        b.appendChild(cap); grid.appendChild(b);
      }
    }
    listen(grid, 'click', (e) => { const b = e.target.closest('.sd-shot'); if (b) { NW.sfx.play('tap'); openViewer(+b.dataset.i); } });

    function download(i) {
      const t = st.trips[i]; if (!t || !standee) return;
      const cv = renderPrint(t, imgs, standee, 1.5), name = 'naiwa-standee-' + pad2(i + 1) + '-' + t.p + '.png';
      const go = (url) => { const a = document.createElement('a'); a.href = url; a.download = name; a.click(); };
      try {
        cv.toBlob((b) => {
          if (!b) { go(cv.toDataURL('image/png')); return; }
          const url = URL.createObjectURL(b); go(url); setTimeout(() => URL.revokeObjectURL(url), 4000);
        }, 'image/png');
        NW.toast('旅行照已保存');
      } catch (err) { NW.toast('导出失败，请重试'); }
    }

    /* ----- overlays ----- */
    let overlay = null;
    function closeOverlay() { if (overlay) { overlay.remove(); overlay = null; } }
    function showOverlay(html) {
      closeOverlay();
      overlay = document.createElement('div'); overlay.className = 'nw-overlay';
      overlay.innerHTML = `<div class="nw-panel sd-panel" role="dialog">${html}</div>`;
      overlay.addEventListener('pointerdown', (e) => { if (e.target === overlay) closeOverlay(); });
      root.appendChild(overlay);
      return overlay.firstElementChild;
    }
    function openReveal(i) {
      const t = st.trips[i]; if (!t || !standee) return;
      const p = BY_ID[t.p], v = st.visited[p.id];
      st.unseen = null; save(); badge(); renderCard();
      const panel = showOverlay(`<div class="nw-kicker">RETURNED · 第 ${i + 1} 次漂流</div>
        <h3 class="nw-title">它从「${esc(p.n)}」回来了</h3>
        <div class="sd-print dev"></div>
        <div class="sd-row"><div class="grow">+${REWARD} 奶豆 · ${v.n > 1 ? '老地方，印章 ×' + v.n : '新印章已盖进护照'}</div>
        <button class="nw-btn ghost" data-o="dl">下载照片</button><button class="nw-btn mochi" data-o="pass">收进护照</button></div>`);
      const pr = panel.querySelector('.sd-print'), cv = renderPrint(t, imgs, standee, Math.min(2, Math.max(1, DPR)) * 0.8);
      cv.className = 'p'; pr.appendChild(cv);
      const sc = document.createElement('canvas'); sc.width = sc.height = 260; sc.className = 'sd-thump';
      drawStamp(sc.getContext('2d'), p, v.first, 130, 130, 240, 0.92); pr.appendChild(sc);
      const tm = setTimeout(() => { if (!alive) return; NW.sfx.play('squish'); const b = sc.getBoundingClientRect(); NW.fx.burst(b.left + b.width / 2, b.top + b.height / 2, { count: 22 }); }, 950);
      offs.push(() => clearTimeout(tm));
      panel.addEventListener('click', (e) => {
        const b = e.target.closest('[data-o]'); if (!b) return;
        if (b.dataset.o === 'dl') download(i); else { closeOverlay(); gotoStampPage(p.id); }
      });
    }
    function openViewer(i) {
      const t = st.trips[i]; if (!t || !standee) return;
      const p = BY_ID[t.p];
      const panel = showOverlay(`<div class="nw-kicker">PHOTO No.${pad2(i + 1)} · ${fmtDate(t.back)} · ${(TIMES[t.time] || TIMES[1]).n}</div>
        <h3 class="nw-title">${esc(p.n)}</h3><div class="sd-print"></div>
        <div class="sd-row"><button class="nw-btn ghost" data-o="prev" ${i <= 0 ? 'disabled' : ''} aria-label="上一张">←</button>
        <div class="grow">由 ${esc(t.finder)} 拍摄 · 戳照片里的它也会笑</div>
        <button class="nw-btn ghost" data-o="next" ${i >= st.trips.length - 1 ? 'disabled' : ''} aria-label="下一张">→</button>
        <button class="nw-btn mochi" data-o="dl">下载 PNG</button><button class="nw-btn ghost" data-o="x">关闭</button></div>`);
      const cv = renderPrint(t, imgs, standee, Math.min(2, Math.max(1, DPR)) * 0.8); cv.className = 'p';
      panel.querySelector('.sd-print').appendChild(cv);
      cv.addEventListener('pointerdown', (e) => NW.laugh({ x: e.clientX, y: e.clientY }));
      panel.viewerIdx = i;
      panel.addEventListener('click', (e) => {
        const b = e.target.closest('[data-o]'); if (!b) return; const o = b.dataset.o; NW.sfx.play('tap');
        if (o === 'dl') download(i); else if (o === 'x') closeOverlay(); else if (o === 'prev') openViewer(i - 1); else if (o === 'next') openViewer(i + 1);
      });
    }

    /* ----- views / layout ----- */
    function badge() {
      tabs[0].classList.toggle('dot', st.unseen != null);
      tabs[3].classList.toggle('dot', st.unseen != null);
    }
    function setView(v) {
      view = v;
      tabs.forEach((b) => b.classList.toggle('on', b.dataset.v === v));
      root.querySelectorAll('.sd-view').forEach((s) => s.classList.toggle('on', s.dataset.view === v));
      layout();
      if (v === 'gal') renderGallery();
      kick();
    }
    listen($('.sd-tabs'), 'click', (e) => { const b = e.target.closest('[data-v]'); if (!b || b.dataset.v === view) return; NW.sfx.play('tap'); closeOverlay(); setView(b.dataset.v); });
    function layout() {
      if (!alive) return;
      if (view === 'home') {
        const r = stageEl.getBoundingClientRect(); hw = r.width; hh = r.height;
        hc.width = Math.round(hw * DPR); hc.height = Math.round(hh * DPR); drawHome(performance.now());
      } else if (view === 'pass') { sizeBook(); renderPages(); }
      else if (view === 'map') {
        const r = mapBox.getBoundingClientRect(); mw = r.width; mh = r.height;
        mc.width = Math.round(mw * DPR); mc.height = Math.round(mh * DPR); mx.setTransform(DPR, 0, 0, DPR, 0, 0); drawMap(mx, mw, mh, st, performance.now(), mapPan());
        $('.sd-mapinfo').textContent = mapFit(mw, mh).pans ? '左右拖动看地图，点按印记翻出旅行照' : '点按印记，翻出那一次的旅行照';
      }
    }
    const ro = new ResizeObserver(() => layout()); ro.observe(root);
    offs.push(() => ro.disconnect());

    listen(window, 'keydown', (e) => {
      if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      if (overlay) {
        const pnl = overlay.firstElementChild;
        if (pnl.viewerIdx != null && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { const n = pnl.viewerIdx + (e.key === 'ArrowLeft' ? -1 : 1); if (st.trips[n]) openViewer(n); }
        return;
      }
      if (/^[1-4]$/.test(e.key)) { setView(['home', 'pass', 'map', 'gal'][+e.key - 1]); return; }
      if (view === 'pass' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); flip(e.key === 'ArrowLeft' ? -1 : 1); }
      if (view === 'home' && (e.key === 'p' || e.key === 'P')) pass();
    });

    const iv = setInterval(() => {
      if (!alive) return;
      if (st.cur && Date.now() >= st.cur.due && !anim) arrive();
      else if (view === 'home') tickCard();
    }, 1000);
    offs.push(() => clearInterval(iv));

    offs.push(NW.on('profile', () => { if (imgs) { standee = buildStandee(imgs, owner(), st.serial); thumbs.clear(); layout(); } }));

    // trips that finished while we were away come back now
    if (st.cur && Date.now() >= st.cur.due) complete();
    badge(); renderCard(); layout();
    NW.loadImages().then((res) => {
      if (!alive) return;
      imgs = res; standee = buildStandee(imgs, owner(), st.serial);
      if (view === 'gal') renderGallery();
      layout(); kick();
      if (st.unseen != null) setTimeout(() => alive && st.unseen != null && !overlay && openReveal(st.unseen), 500);
    });

    return function cleanup() {
      alive = false;
      cancelAnimationFrame(raf); raf = 0;
      offs.forEach((f) => { try { f(); } catch (e) { /* noop */ } });
      closeOverlay();
      root.getAnimations && root.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      thumbs.clear();
      root.remove();
    };
  }

  NW.register({
    id: ID, order: 16, name: '立牌漂流记', en: 'Standee Odyssey',
    desc: '把立牌传给下一位奶家人', angle: 22.5, accent: '#65c47b',
    mount,
  });
})();
