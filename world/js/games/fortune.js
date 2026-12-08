/* 奶蛙宇宙 · 今日蛙签 (fortune). A once-a-day omikuji ritual. */
(function () {
  'use strict';

  var NW = window.NW;
  var ID = 'fortune';

  /* ------------------------------------------------------------------ */
  /* data                                                                */
  /* ------------------------------------------------------------------ */

  var LEVELS = [
    { name: '大吉', en: 'DAIKICHI', w: 10, coins: 10, glow: '#f8ce46', line: '今日份的好运，奶蛙替你兜着。' },
    { name: '中吉', en: 'CHUKICHI', w: 20, coins: 5, glow: '#f4c86a', line: '不声不响，稳稳的甜。' },
    { name: '小吉', en: 'SHOKICHI', w: 26, coins: 5, glow: '#e8c48a', line: '小小的一步，也算数。' },
    { name: '吉', en: 'KICHI', w: 30, coins: 5, glow: '#dcd0b4', line: '平平常常，就是福气。' },
    { name: '末吉', en: 'SUEKICHI', w: 14, coins: 5, glow: '#c9bda6', line: '好运在后头，慢慢来。' }
  ];

  var VERSES = [
    '檐下新雪软，炉边一颗糖。\n不急着说话，先把自己抱一抱。\n慢的东西都在长，\n比如月亮，比如你。',
    '青蛙蹲在荷叶上，\n什么也不做，也算活着。\n今天不必有用，\n今天只需要软。',
    '有风从窗的缝隙来，\n带着别人家的饭香。\n你若此刻觉得暖，\n那就是今天的答案。',
    '路两旁都是青苔，\n走快了会滑，走慢会湿鞋。\n那就停下来看看，\n青苔也有青苔的宇宙。',
    '奶糖化在舌头上之前，\n要给它三秒。\n今天的好事也这样，\n别催，它在来的路上。',
    '一只蛙喊了一整天，\n只是在练习呼吸。\n你也可以把功夫，\n全用在没什么用的事上。',
    '把手机扣过去，\n让世界等你一会儿。\n有一颗星正要路过，\n它只对你眨一次眼。',
    '今天的云很懒，\n停在半山腰不肯走。\n你若也懒，就和云并列第一，\n谁也不许加练。',
    '有人在很远的地方想你了，\n证据是你忽然觉得不冷。\n记得回一个表情包，\n宇宙靠这个运作。',
    '小石头也会做梦，\n梦见自己成了奶蛙的枕头。\n被需要不必很响，\n安静地垫着也是本事。',
    '雨水落在肩上，\n顺手就把灰洗掉了。\n今天允许你被淋一次，\n洗完记得回来喝热水。',
    '把心里的事折成小船，\n放进水沟，看它走。\n走得远的就是不必带的，\n留下的明天再说。',
    '清晨第一口空气是凉的，\n那是世界给你的开机音。\n今天从零开始，\n昨天的成绩不许带进来。',
    '奶蛙打了一个哈欠，\n整片森林安静了两秒。\n你也有这种威力，\n只是你自己不知道。',
    '别把窗关死，\n留一条缝给风。\n有些消息太轻，\n敲门的声音就是一声虫鸣。',
    '走错了路也好，\n你因此多认识了一条街。\n今天的绕路，\n会在某天变成回家的近道。',
    '荷叶上的水珠滚来滚去，\n最后总会掉下去。\n担心的东西也一样，\n到点了会自己离开。',
    '今天适合把话说软一点，\n软的东西滑进心里最快。\n硬话留到明天，\n明天也可能就不必说了。',
    '星子排队下坠，\n你许的愿有点忙。\n先许最想吃的那个，\n剩下的宇宙慢慢接单。',
    '旧毛衣的袖口起了球，\n那是它被抱过很多次的证据。\n你今天也可以起球，\n可以被生活磨出温柔。',
    '有一只奶蛙在看月亮，\n以为月亮也在看它。\n误会也行，\n这一晚它很亮。',
    '把早饭吃得像正餐，\n把小事做得像节日。\n岁数会涨，日子会短，\n认真的分量不会变。',
    '河的转弯处最慢，\n也最有力量。\n你今天别急着往前，\n先把弯转漂亮。',
    '如果今天什么也没做成，\n那就算一天好好活着。\n这笔账在你这里，\n永远都算盈利。',
    '口袋里那点甜，\n别留到化了才吃。\n好事也有保质期，\n现在拆开刚刚好。',
    '风把话吹乱了，\n意思反而更真。\n今天不必说得明白，\n笑一下就算讲完。'
  ];

  var YI = ['吃甜品', '早睡', '给朋友发奶蛙', '晒太阳', '换一条新路回家', '喝热水', '抱一下自己', '整理桌面',
    '听一首旧歌', '洗头', '给花浇水', '说真话', '散步到路灯亮起', '给家里人打电话', '买一支笔',
    '把话说软一点', '拍一张天空', '午睡二十分钟', '写三行日记', '吃一碗热汤面', '穿喜欢的颜色',
    '把手机扣过去十分钟', '去楼下绕一圈', '认真吃一次水果'];

  var JI = ['熬夜', '翻旧聊天记录', '和风讲道理', '空腹喝咖啡', '硬撑', '临时改主意', '借钱给情绪',
    '把话憋着', '比较', '半夜下决定', '跟自己较劲', '替别人猜心', '穿磨脚的鞋', '在电梯里照镜子太久',
    '边走路边看手机', '一口气喝冰水', '答应不想做的事', '把话说到最满', '睡前刷短视频', '反复检查门锁',
    '给旧账续费', '硬解释', '在饭桌上抢最后一颗丸子', '开口前先叹气'];

  var COLORS = [
    { name: '奶黄', hex: '#f8ce46' }, { name: '蜜橘', hex: '#ec9e38' }, { name: '青瓷', hex: '#7fb69a' },
    { name: '樱粉', hex: '#f4a3b3' }, { name: '雾蓝', hex: '#8fa9c8' }, { name: '墨黑', hex: '#2b2a26' },
    { name: '米白', hex: '#efe6d2' }, { name: '苔绿', hex: '#8bb06a' }, { name: '赭石', hex: '#b5714a' },
    { name: '藤紫', hex: '#9d86c4' }, { name: '湖光', hex: '#6ec0c4' }, { name: '蜜桃', hex: '#f3a07a' },
    { name: '栗棕', hex: '#8a5f3c' }, { name: '月白', hex: '#dfe6ea' }, { name: '酒红', hex: '#a83a4a' },
    { name: '松针', hex: '#4f6b4a' }, { name: '奶油', hex: '#f3e6c8' }, { name: '藕荷', hex: '#c9aecb' }
  ];

  var DIRS = ['东方', '东南方', '南方', '西南方', '西方', '西北方', '北方', '东北方', '枕边', '厨房'];

  /* ------------------------------------------------------------------ */
  /* helpers                                                             */
  /* ------------------------------------------------------------------ */

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function dateKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function dayDiff(aKey, bKey) {
    var a = new Date(aKey + 'T00:00:00'), b = new Date(bKey + 'T00:00:00');
    return Math.round((b - a) / 864e5);
  }

  function pick(rnd, arr) { return arr[Math.floor(rnd() * arr.length) % arr.length]; }

  function pickWeighted(rnd, list) {
    var total = 0, i;
    for (i = 0; i < list.length; i++) total += list[i].w;
    var t = rnd() * total;
    for (i = 0; i < list.length; i++) { t -= list[i].w; if (t <= 0) return list[i]; }
    return list[list.length - 1];
  }

  /** Deterministic card: same person + same date => same card. */
  function buildCard(name, key) {
    var rnd = NW.rng('fortune:' + key + ':' + (name || 'anon'));
    var level = pickWeighted(rnd, LEVELS);
    var verse = pick(rnd, VERSES);
    var yi = [], pool = YI.slice();
    for (var i = 0; i < 2; i++) yi.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
    var jiPool = JI.slice();
    var ji = jiPool.splice(Math.floor(rnd() * jiPool.length), 1)[0];
    var color = pick(rnd, COLORS);
    var number = 1 + Math.floor(rnd() * 9);
    var dir = pick(rnd, DIRS);
    var angle = Math.round(rnd() * 360 / 22.5) * 22.5;
    var seedNo = 1 + Math.floor(rnd() * 9999);
    return {
      date: key, name: name || '', level: level.name, levelIdx: LEVELS.indexOf(level),
      en: level.en, glow: level.glow, line: level.line, verse: verse,
      yi: yi, ji: ji, color: color, number: number, dir: dir, angle: angle,
      no: seedNo, coins: level.coins
    };
  }

  /** The card persisted for today, or null. Written once the user actually draws. */
  function todayCard() {
    var saved = NW.store.get(ID + '.card', null);
    if (saved && saved.date === dateKey() && saved.level) return saved;
    return null;
  }

  function historyList() {
    var h = NW.store.get(ID + '.history', []);
    return Array.isArray(h) ? h : [];
  }

  function pushHistory(card) {
    var h = historyList().filter(function (r) { return r.date !== card.date; });
    h.push({ date: card.date, level: card.level, idx: card.levelIdx });
    h.sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    if (h.length > 60) h = h.slice(0, 60);
    NW.store.set(ID + '.history', h);
    return h;
  }

  function distinctDays() {
    var seen = {}, n = 0;
    historyList().forEach(function (r) { if (!seen[r.date]) { seen[r.date] = 1; n++; } });
    return n;
  }

  function countdownText() {
    var now = new Date();
    var next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
    var ms = Math.max(0, next - now);
    var h = Math.floor(ms / 36e5), m = Math.floor((ms % 36e5) / 6e4), s = Math.floor((ms % 6e4) / 1000);
    return pad2(h) + ':' + pad2(m) + ':' + pad2(s);
  }

  /* ------------------------------------------------------------------ */
  /* css                                                                 */
  /* ------------------------------------------------------------------ */

  var CSS = [
    '.g-fortune{position:absolute;inset:0;overflow:hidden;background:radial-gradient(120% 90% at 50% 0%,#20233a 0%,#16182a 45%,#101220 100%);color:var(--paper);font-family:var(--sans);display:flex;flex-direction:column;}',
    '.g-fortune *{box-sizing:border-box;}',
    '.g-fortune .fc-stars{position:absolute;inset:0;pointer-events:none;opacity:.75;}',
    '.g-fortune .fc-glow{position:absolute;left:50%;top:34%;width:min(80vh,640px);height:min(80vh,640px);transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(248,206,70,.2),rgba(248,206,70,.05) 46%,transparent 68%);pointer-events:none;transition:opacity .8s var(--ease);}',
    '.g-fortune .fc-stage{position:relative;flex:1;display:flex;align-items:flex-end;justify-content:center;gap:clamp(10px,5vw,86px);padding:clamp(12px,4vh,56px) clamp(12px,5vw,64px) clamp(14px,4vh,46px);min-height:0;}',
    '.g-fortune .fc-frog{position:relative;display:flex;align-items:flex-end;justify-content:center;}',
    '.g-fortune .fc-frog .nw-frog{--size:clamp(110px,29vh,290px);}',
    '.g-fortune .fc-frog .nw-frog-shadow{display:none;}',
    '.g-fortune .fc-frog .nw-frog-body{animation:fcBob 5s ease-in-out infinite;transform-origin:50% 97%;}',
    '@keyframes fcBob{0%,100%{transform:translateY(0) scale(1,1);}50%{transform:translateY(-2.5%) scale(.985,1.015);}}',
    '.g-fortune .fc-frog.bounce .nw-frog-body{animation:fcBounce .9s var(--spring);}',
    '@keyframes fcBounce{0%{transform:scale(1,1);}22%{transform:translateY(-14%) scale(.9,1.12);}48%{transform:scale(1.14,.88);}72%{transform:translateY(-4%) scale(.96,1.05);}100%{transform:none;}}',
    '.g-fortune .fc-shadow{position:absolute;left:50%;bottom:-1%;width:74%;height:9%;transform:translateX(-50%);border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.55),transparent 72%);}',
    '.g-fortune .fc-cylinder{position:relative;width:clamp(78px,14vh,146px);height:clamp(140px,30vh,290px);cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;transform-origin:50% 96%;will-change:transform;}',
    '.g-fortune .fc-cylinder svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;display:block;}',
    '.g-fortune .fc-cylinder:active{cursor:grabbing;}',
    '.g-fortune .fc-cylinder:focus-visible{outline:2px solid rgba(248,206,70,.7);outline-offset:6px;border-radius:8px;}',
    '.g-fortune .fc-cylinder.rattling{animation:fcRattle .34s ease-in-out infinite;}',
    '@keyframes fcRattle{0%,100%{transform:translate(0,0) rotate(-2deg);}20%{transform:translate(-4px,-2px) rotate(-5.5deg);}45%{transform:translate(4px,1px) rotate(4deg);}70%{transform:translate(-2px,-1px) rotate(-1.5deg);}}',
    '.g-fortune .fc-stick{position:absolute;left:50%;bottom:78%;width:10%;height:0;transform:translateX(-50%);opacity:0;transition:height .6s var(--spring),opacity .35s;}',
    '.g-fortune .fc-stick.out{height:48%;opacity:1;}',
    '.g-fortune .fc-stick i{display:block;width:100%;height:100%;border-radius:3px 3px 1px 1px;background:linear-gradient(180deg,#fff8e4,#e6d6b4 72%,#c9b48c);box-shadow:0 0 16px rgba(248,206,70,.6);}',
    '.g-fortune .fc-stick span{position:absolute;top:8%;left:50%;transform:translateX(-50%) rotate(90deg);font-size:9px;color:#a8342f;font-family:var(--serif);letter-spacing:.1em;}',
    '.g-fortune .fc-hud{position:relative;flex:none;padding:0 clamp(14px,4vw,48px) clamp(12px,3vh,24px);display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;}',
    '.g-fortune .fc-hint{font-family:var(--serif);font-size:clamp(13px,1.6vw,16px);color:rgba(245,239,227,.66);letter-spacing:.06em;min-height:1.45em;}',
    '.g-fortune .fc-bar{width:min(280px,60vw);height:4px;border-radius:99px;background:rgba(245,239,227,.14);overflow:hidden;}',
    '.g-fortune .fc-bar i{display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#f8ce46,#fff0b8);transition:width .16s linear;box-shadow:0 0 12px rgba(248,206,70,.8);}',
    '.g-fortune .fc-meta{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;}',
    '.g-fortune .fc-chip{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 12px;border-radius:99px;border:1px solid rgba(245,239,227,.18);background:rgba(245,239,227,.05);font-size:11px;letter-spacing:.12em;color:rgba(245,239,227,.72);font-variant-numeric:tabular-nums;}',
    '.g-fortune .fc-chip b{font-family:var(--serif);font-size:12px;color:var(--paper);}',
    '.g-fortune .fc-ov{position:absolute;inset:0;display:grid;place-items:center;padding:clamp(12px,3vw,32px);z-index:12;background:radial-gradient(70% 60% at 50% 45%,rgba(20,22,31,.5),rgba(12,13,20,.88));backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:0;pointer-events:none;transition:opacity .45s var(--ease);}',
    '.g-fortune .fc-ov.on{opacity:1;pointer-events:auto;}',
    '.g-fortune .fc-panel{width:min(560px,100%);max-height:100%;overflow:auto;border-radius:26px;padding:clamp(20px,3.4vw,34px);background:linear-gradient(170deg,rgba(38,41,60,.96),rgba(23,25,38,.98));border:1px solid rgba(248,206,70,.2);box-shadow:0 40px 80px -40px rgba(0,0,0,.9);color:var(--paper);text-align:center;transform:translateY(14px) scale(.97);transition:transform .55s var(--spring);}',
    '.g-fortune .fc-ov.on .fc-panel{transform:none;}',
    '.g-fortune .fc-k{font-size:10.5px;letter-spacing:.4em;text-transform:uppercase;color:rgba(248,206,70,.72);font-weight:700;}',
    '.g-fortune .fc-h1{font-family:var(--serif);font-size:clamp(23px,4vw,32px);margin:10px 0 6px;letter-spacing:.04em;}',
    '.g-fortune .fc-p{font-size:13.5px;line-height:1.85;color:rgba(245,239,227,.68);margin:0 auto;max-width:34em;}',
    '.g-fortune .fc-rules{display:grid;gap:8px;margin:20px 0 22px;text-align:left;}',
    '.g-fortune .fc-rule{display:flex;gap:10px;align-items:flex-start;font-size:12.5px;line-height:1.6;color:rgba(245,239,227,.72);}',
    '.g-fortune .fc-rule i{flex:none;width:18px;height:18px;border-radius:50%;display:grid;place-items:center;background:rgba(248,206,70,.16);color:var(--mochi);font-size:10px;font-style:normal;font-weight:700;margin-top:1px;}',
    '.g-fortune .fc-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:46px;padding:0 26px;border-radius:99px;background:var(--mochi);color:#1c1a15;font-weight:700;font-size:14px;letter-spacing:.04em;box-shadow:0 16px 30px -16px rgba(248,206,70,.9);transition:transform .35s var(--spring),box-shadow .3s;}',
    '.g-fortune .fc-btn:hover{transform:translateY(-2px);}',
    '.g-fortune .fc-btn:active{transform:scale(.96);}',
    '.g-fortune .fc-btn.ghost{background:transparent;color:rgba(245,239,227,.85);border:1px solid rgba(245,239,227,.24);box-shadow:none;}',
    '.g-fortune .fc-btn.ghost:hover{border-color:rgba(248,206,70,.7);color:var(--paper);}',
    '.g-fortune .fc-row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:22px;}',
    '.g-fortune .fc-flip{width:min(320px,84%,calc((100vh - 372px)/1.49));min-width:232px;perspective:1400px;margin:0 auto;}',
    '.g-fortune .fc-card{position:relative;width:100%;aspect-ratio:9/13.4;transform-style:preserve-3d;transition:transform 1.05s cubic-bezier(.6,.02,.24,1);}',
    '.g-fortune .fc-flip.flipped .fc-card{transform:rotateY(180deg);}',
    '.g-fortune .fc-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:18px;overflow:hidden;}',
    '.g-fortune .fc-back{background:linear-gradient(160deg,#2c2f45,#1a1c2c);border:1px solid rgba(248,206,70,.24);display:grid;place-items:center;box-shadow:0 30px 60px -30px rgba(0,0,0,.9);}',
    '.g-fortune .fc-back .fc-seal{width:44%;aspect-ratio:1;border-radius:50%;border:1.5px solid rgba(248,206,70,.4);display:grid;place-items:center;font-family:var(--serif);font-size:clamp(19px,3vw,25px);letter-spacing:.28em;color:rgba(248,206,70,.8);text-indent:.28em;}',
    '.g-fortune .fc-back .fc-mono{position:absolute;bottom:11%;left:0;right:0;text-align:center;font-size:8.5px;letter-spacing:.5em;color:rgba(248,206,70,.4);}',
    '.g-fortune .fc-face.fc-front{transform:rotateY(180deg);background:linear-gradient(168deg,#fffaf0,#f2e8d5 58%,#ecdfc6);color:#1c1a15;padding:clamp(12px,2.2vw,18px);display:flex;flex-direction:column;box-shadow:0 30px 60px -30px rgba(0,0,0,.85);}',
    '.g-fortune .fc-face.fc-front:before{content:"";position:absolute;inset:6px;border:1px solid rgba(28,26,21,.14);border-radius:12px;pointer-events:none;}',
    '.g-fortune .fc-top{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;}',
    '.g-fortune .fc-lv{font-family:var(--serif);font-size:clamp(24px,6vw,32px);font-weight:700;letter-spacing:.08em;line-height:1;}',
    '.g-fortune .fc-lven{font-size:7.5px;letter-spacing:.4em;color:#9a917f;margin-top:6px;text-transform:uppercase;}',
    '.g-fortune .fc-no{font-size:8.5px;letter-spacing:.14em;color:#9a917f;text-align:right;font-variant-numeric:tabular-nums;line-height:1.6;}',
    '.g-fortune .fc-no b{display:block;font-family:var(--serif);font-size:14px;color:#5b554a;letter-spacing:.06em;}',
    '.g-fortune .fc-frogmini{position:relative;height:clamp(66px,17vw,96px);display:flex;align-items:flex-end;justify-content:center;margin:2px 0 0;}',
    '.g-fortune .fc-frogmini .nw-frog{--size:clamp(66px,17vw,96px);}',
    '.g-fortune .fc-frogmini .nw-frog-shadow{display:none;}',
    '.g-fortune .fc-verse{font-family:var(--serif);font-size:clamp(11.5px,2.6vw,13.5px);line-height:1.9;white-space:pre-line;text-align:center;color:#2b2a26;letter-spacing:.02em;flex:1;display:flex;flex-direction:column;justify-content:center;padding:2px 0;}',
    '.g-fortune .fc-split{height:1px;background:linear-gradient(90deg,transparent,rgba(28,26,21,.18),transparent);margin:6px 0;}',
    '.g-fortune .fc-yiji{display:grid;gap:4px;font-size:clamp(10px,2.2vw,11.5px);line-height:1.5;}',
    '.g-fortune .fc-yiji div{display:flex;gap:8px;align-items:flex-start;}',
    '.g-fortune .fc-yiji b{flex:none;font-family:var(--serif);font-weight:400;width:1.5em;height:1.5em;display:grid;place-items:center;border-radius:4px;font-size:.9em;}',
    '.g-fortune .fc-yiji .yi b{background:#7fbf8a;color:#fff;}',
    '.g-fortune .fc-yiji .ji b{background:#c98383;color:#fff;}',
    '.g-fortune .fc-yiji span{color:#3d3a33;}',
    '.g-fortune .fc-lucky{display:flex;justify-content:space-between;gap:4px;margin-top:8px;}',
    '.g-fortune .fc-lucky div{flex:1;text-align:center;display:flex;flex-direction:column;gap:3px;align-items:center;}',
    '.g-fortune .fc-lucky em{font-style:normal;letter-spacing:.14em;color:#9a917f;font-size:8.5px;}',
    '.g-fortune .fc-lucky b{font-family:var(--serif);font-size:clamp(10.5px,2.3vw,12.5px);color:#1c1a15;font-weight:600;}',
    '.g-fortune .fc-sw{display:inline-block;width:11px;height:11px;border-radius:50%;border:1px solid rgba(28,26,21,.2);vertical-align:-1px;margin-right:4px;}',
    '.g-fortune .fc-result-meta{display:flex;justify-content:center;gap:18px;flex-wrap:wrap;margin-top:18px;font-size:12px;color:rgba(245,239,227,.6);font-variant-numeric:tabular-nums;}',
    '.g-fortune .fc-result-meta b{font-family:var(--serif);color:var(--mochi);font-size:15px;}',
    '.g-fortune .fc-hist{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:14px;}',
    '.g-fortune .fc-hist span{height:22px;padding:0 9px;border-radius:99px;display:inline-flex;align-items:center;font-size:10px;letter-spacing:.06em;background:rgba(245,239,227,.07);border:1px solid rgba(245,239,227,.14);color:rgba(245,239,227,.62);font-variant-numeric:tabular-nums;}',
    '.g-fortune .fc-hist span.today{background:rgba(248,206,70,.2);border-color:rgba(248,206,70,.5);color:var(--mochi);}',
    '.g-fortune .fc-note{margin-top:12px;font-size:11px;letter-spacing:.14em;color:rgba(245,239,227,.4);}',
    '@media (max-width:560px){.g-fortune .fc-stage{gap:8px;padding-bottom:10px;}.g-fortune .fc-cylinder{width:70px;height:clamp(116px,22vh,176px);}}',
    '@media (max-height:560px){.g-fortune .fc-hud{gap:6px;padding-bottom:8px;}.g-fortune .fc-meta{display:none;}}'
  ].join('\n');

  function injectCSS() {
    if (document.getElementById('style-' + ID)) return;
    var s = document.createElement('style');
    s.id = 'style-' + ID;
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ------------------------------------------------------------------ */
  /* markup pieces                                                       */
  /* ------------------------------------------------------------------ */

  function svgCylinder() {
    return '<svg viewBox="0 0 100 220" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="fcLac" x1="0" x2="1">' +
          '<stop offset="0" stop-color="#3a1418"/><stop offset=".16" stop-color="#8e2b2c"/>' +
          '<stop offset=".48" stop-color="#c8463a"/><stop offset=".8" stop-color="#7e2326"/>' +
          '<stop offset="1" stop-color="#3a1418"/>' +
        '</linearGradient>' +
        '<linearGradient id="fcGold" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#ffe9a8"/><stop offset=".45" stop-color="#e0b45c"/>' +
          '<stop offset="1" stop-color="#a97c33"/>' +
        '</linearGradient>' +
        '<radialGradient id="fcMouth" cx=".5" cy=".4" r=".7">' +
          '<stop offset="0" stop-color="#1b0c0c"/><stop offset="1" stop-color="#3d1616"/>' +
        '</radialGradient>' +
      '</defs>' +
      '<path d="M14 44 h72 v138 a36 22 0 0 1 -72 0 Z" fill="url(#fcLac)"/>' +
      '<ellipse cx="50" cy="182" rx="36" ry="22" fill="#2c1012"/>' +
      '<ellipse cx="50" cy="180" rx="35" ry="20" fill="url(#fcGold)" opacity=".3"/>' +
      '<path d="M22 50 h9 v130 a14 10 0 0 1 -9 -7 Z" fill="#fff" opacity=".14"/>' +
      '<rect x="14" y="70" width="72" height="5" fill="url(#fcGold)" opacity=".85"/>' +
      '<rect x="14" y="148" width="72" height="5" fill="url(#fcGold)" opacity=".85"/>' +
      '<circle cx="50" cy="110" r="21" fill="none" stroke="url(#fcGold)" stroke-width="1.6" opacity=".8"/>' +
      '<circle cx="50" cy="110" r="16" fill="none" stroke="url(#fcGold)" stroke-width=".8" opacity=".45"/>' +
      '<text x="50" y="117" text-anchor="middle" font-size="17" font-family="Songti SC,Noto Serif SC,serif" fill="url(#fcGold)" opacity=".95">\u7c64</text>' +
      '<ellipse cx="50" cy="44" rx="36" ry="13" fill="#2a0f11"/>' +
      '<ellipse cx="50" cy="44" rx="30" ry="10" fill="url(#fcMouth)"/>' +
      '<rect x="40" y="26" width="4" height="18" rx="2" fill="#f3e5c6" transform="rotate(-9 42 35)"/>' +
      '<rect x="52" y="24" width="4" height="20" rx="2" fill="#e8d5ae" transform="rotate(7 54 34)"/>' +
      '<rect x="60" y="30" width="3.4" height="14" rx="1.7" fill="#fff6e2" transform="rotate(-4 61 37)"/>' +
      '<ellipse cx="50" cy="45" rx="30" ry="9" fill="none" stroke="url(#fcGold)" stroke-width="2"/>' +
      '<ellipse cx="50" cy="44" rx="36" ry="13" fill="none" stroke="#5c1c1e" stroke-width="1"/>' +
    '</svg>';
  }

  function cardFrontHTML(card, frogMountId) {
    return '<div class="fc-face fc-front">' +
        '<div class="fc-top">' +
          '<div><div class="fc-lv">' + card.level + '</div><div class="fc-lven">' + card.en + '</div></div>' +
          '<div class="fc-no"><b>\u7b2c ' + card.no + ' \u53f7</b>' + card.date + '</div>' +
        '</div>' +
        '<div class="fc-frogmini" data-frog="' + frogMountId + '"></div>' +
        '<div class="fc-verse">' + card.verse + '</div>' +
        '<div class="fc-split"></div>' +
        '<div class="fc-yiji">' +
          '<div class="yi"><b>\u5b9c</b><span>' + card.yi.join('\u3001') + '</span></div>' +
          '<div class="ji"><b>\u5fcc</b><span>' + card.ji + '</span></div>' +
        '</div>' +
        '<div class="fc-lucky">' +
          '<div><em>\u5e78\u8fd0\u8272</em><b><i class="fc-sw" style="background:' + card.color.hex + '"></i>' + card.color.name + '</b></div>' +
          '<div><em>\u5e78\u8fd0\u6570\u5b57</em><b>' + card.number + '</b></div>' +
          '<div><em>\u5e78\u8fd0\u65b9\u4f4d</em><b>' + card.dir + '</b></div>' +
        '</div>' +
      '</div>';
  }

  function flipHTML(card, mountId, flipped) {
    return '<div class="fc-flip' + (flipped ? ' flipped' : '') + '">' +
        '<div class="fc-card">' +
          '<div class="fc-face fc-back"><div class="fc-seal">\u7c64</div><div class="fc-mono">NAIWA ORACLE</div></div>' +
          cardFrontHTML(card, mountId) +
        '</div>' +
      '</div>';
  }
  /* ------------------------------------------------------------------ */
  /* mount                                                               */
  /* ------------------------------------------------------------------ */

  var LEVEL_SCORE = [100, 80, 65, 55, 45];
  var NEED = 22;

  function mount(el) {
    injectCSS();

    var alive = true;
    var timers = [];
    var listens = [];
    var ro = null;
    var raf = 0;
    var lastT = 0;
    var mode = 'intro';          // intro | shake | drawn
    var prog = 0;
    var holding = false;
    var card = null;
    var cdTimer = 0;
    var motionBound = false;
    var lastMotion = null;
    var shakeStamp = 0;
    var frogShakeAcc = 0;

    function later(fn, ms) {
      var t = setTimeout(function () { if (alive) fn(); }, ms);
      timers.push(t);
      return t;
    }
    function on(target, ev, fn, opts) {
      target.addEventListener(ev, fn, opts);
      listens.push([target, ev, fn, opts]);
    }

    /* ---------------- shell ---------------- */

    var root = document.createElement('div');
    root.className = 'g-fortune';
    root.innerHTML =
      '<canvas class="fc-stars" aria-hidden="true"></canvas>' +
      '<div class="fc-glow"></div>' +
      '<div class="fc-stage">' +
        '<div class="fc-frog">' +
          '<div class="fc-shadow"></div>' +
          '<div class="fc-frogslot"></div>' +
        '</div>' +
        '<div class="fc-cylinder" role="button" tabindex="0" aria-label="\u6447\u4e00\u6447\u7b7e\u7b52">' +
          '<div class="fc-stick"><i></i><span>\u5409</span></div>' +
          svgCylinder() +
        '</div>' +
      '</div>' +
      '<div class="fc-hud">' +
        '<div class="fc-hint"></div>' +
        '<div class="fc-bar"><i></i></div>' +
        '<div class="fc-meta"></div>' +
      '</div>' +
      '<div class="fc-ov fc-intro on"></div>' +
      '<div class="fc-ov fc-cards"></div>';
    el.appendChild(root);

    var $ = function (s) { return root.querySelector(s); };
    var starsCv = $('.fc-stars');
    var sctx = starsCv.getContext('2d');
    var cyl = $('.fc-cylinder');
    var stick = $('.fc-stick');
    var frogWrap = $('.fc-frog');
    var hintEl = $('.fc-hint');
    var barEl = $('.fc-bar');
    var barFill = $('.fc-bar i');
    var metaEl = $('.fc-meta');
    var introOv = $('.fc-intro');
    var cardOv = $('.fc-cards');

    var frog = NW.makeFrog({ angle: 0, pokeable: false, shadow: false });
    $('.fc-frogslot').appendChild(frog);

    /* ---------------- stars ---------------- */

    var stars = [];
    function sizeStars() {
      var d = Math.min(2, window.devicePixelRatio || 1);
      var w = root.clientWidth || 360, h = root.clientHeight || 480;
      starsCv.width = Math.round(w * d);
      starsCv.height = Math.round(h * d);
      starsCv.style.width = w + 'px';
      starsCv.style.height = h + 'px';
      sctx.setTransform(d, 0, 0, d, 0, 0);
      stars = [];
      var n = Math.round(Math.min(120, (w * h) / 9000));
      for (var i = 0; i < n; i++) {
        stars.push({
          x: Math.random() * w, y: Math.random() * h * 0.9,
          r: 0.4 + Math.random() * 1.5, a: 0.15 + Math.random() * 0.6,
          ph: Math.random() * 6.28, sp: 0.5 + Math.random() * 1.4
        });
      }
    }
    function drawStars(t) {
      var w = starsCv.clientWidth, h = starsCv.clientHeight;
      sctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var tw = 0.55 + 0.45 * Math.sin(t * 0.001 * s.sp + s.ph);
        sctx.globalAlpha = s.a * tw;
        sctx.fillStyle = i % 11 === 0 ? '#f8ce46' : '#fff6dc';
        sctx.beginPath();
        sctx.arc(s.x, s.y, s.r, 0, 6.2832);
        sctx.fill();
      }
      sctx.globalAlpha = 1;
    }

    /* ---------------- frame loop ---------------- */

    function loop(t) {
      if (!alive) return;
      var dt = lastT ? Math.min(64, t - lastT) : 16;
      lastT = t;
      drawStars(t);
      if (holding && mode === 'shake') {
        prog = Math.min(NEED, prog + dt * 0.0075);
        paintProgress();
        if (prog >= NEED) finishDraw();
      }
      raf = requestAnimationFrame(loop);
    }

    function paintProgress() {
      barFill.style.width = (prog / NEED * 100).toFixed(1) + '%';
    }

    /* ---------------- copy ---------------- */

    function setHint(text) { hintEl.textContent = text; }

    var HINTS = ['\u6309\u4f4f\u7b7e\u7b52\u6447\u4e00\u6447', '\u518d\u7528\u70b9\u529b', '\u9a6c\u4e0a\u5c31\u8981\u51fa\u6765\u4e86'];
    function hintFor() {
      if (prog <= 0) return HINTS[0];
      var k = prog / NEED;
      return k < 0.34 ? HINTS[0] : k < 0.72 ? HINTS[1] : HINTS[2];
    }

    /* ---------------- meta chips ---------------- */

    function renderMeta() {
      var days = distinctDays();
      var best = NW.best(ID);
      metaEl.innerHTML =
        '<span class="fc-chip">\u7d2f\u8ba1 <b>' + days + '</b> \u5929</span>' +
        '<span class="fc-chip">\u6700\u4f73 <b>' + (best || '\u2014') + '</b></span>' +
        '<span class="fc-chip fc-cd">\u660e\u5929 <b>' + countdownText() + '</b></span>';
    }

    function tickCountdown() {
      var cdEl = metaEl.querySelector('.fc-cd b');
      if (cdEl) cdEl.textContent = countdownText();
      var cardCd = cardOv.querySelector('.fc-cd2 b');
      if (cardCd) cardCd.textContent = countdownText();
    }

    /* ---------------- intro ---------------- */

    function showIntro() {
      var best = NW.best(ID);
      var days = distinctDays();
      introOv.innerHTML =
        '<div class="fc-panel">' +
          '<div class="fc-k">NAIWA ORACLE \u00b7 \u4e00\u65e5\u4e00\u7b7e</div>' +
          '<h2 class="fc-h1">\u4eca\u65e5\u86d9\u7b7e</h2>' +
          '<p class="fc-p">\u6447\u52a8\u7b7e\u7b52\uff0c\u8ba9\u5976\u86d9\u770b\u4e00\u773c\u4f60\u7684\u4eca\u5929\u3002<br>\u540c\u4e00\u5929\u540c\u4e00\u4e2a\u4eba\uff0c\u7b7e\u6587\u6c38\u8fdc\u4e00\u6837\u3002</p>' +
          '<div class="fc-rules">' +
            '<div class="fc-rule"><i>1</i><span>\u6309\u4f4f\u7b7e\u7b52\u6216\u8fde\u70b9\u5b83\uff0c\u4e5f\u53ef\u4ee5\u6447\u624b\u673a</span></div>' +
            '<div class="fc-rule"><i>2</i><span>\u7b7e\u68cd\u8df3\u51fa\u6765\uff0c\u4eca\u65e5\u7684\u7b7e\u5c31\u7ffb\u5f00\u4e86</span></div>' +
            '<div class="fc-rule"><i>3</i><span>\u9996\u6b21\u62bd\u7b7e +5 \u5976\u8c46\uff0c\u5927\u5409 +10\uff0c\u53ef\u4ee5\u5b58\u6210\u56fe\u7247</span></div>' +
          '</div>' +
          '<button class="fc-btn fc-go" type="button">\u5f00\u59cb\u6447\u7b7e</button>' +
          '<div class="fc-note">' + (best ? '\u4f60\u7684\u6700\u4f73\u7b7e\u8fd0 \u00b7 ' + best : '\u7b2c ' + (days + 1) + ' \u6b21\u6c42\u7b7e') + '</div>' +
        '</div>';
      introOv.querySelector('.fc-go').addEventListener('click', startShake);
      introOv.classList.add('on');
    }

    /* ---------------- card view ---------------- */

    function mountCardFrog() {
      var slot = cardOv.querySelector('[data-frog]');
      if (!slot || slot.dataset.done) return;
      slot.dataset.done = '1';
      var f = NW.makeFrog({ angle: card.angle, pokeable: false, shadow: false });
      f.style.setProperty('--size', 'clamp(66px,17vw,96px)');
      slot.appendChild(f);
    }

    function renderCard(opts) {
      opts = opts || {};
      var earned = opts.earned || 0;
      var score = LEVEL_SCORE[card.levelIdx] || 50;
      var hist = historyList().slice(0, 7);
      var chips = hist.length
        ? hist.map(function (r) {
            return '<span' + (r.date === card.date ? ' class="today"' : '') + '>' +
              r.date.slice(5) + ' ' + r.level + '</span>';
          }).join('')
        : '<span>\u8fd8\u6ca1\u6709\u5386\u53f2</span>';

      cardOv.innerHTML =
        '<div class="fc-panel fc-cardpanel">' +
          flipHTML(card, 'A', false) +
          '<div class="fc-result-meta">' +
            '<span>\u4eca\u65e5\u7b7e\u8fd0 <b>' + score + '</b></span>' +
            '<span>\u5976\u8c46 <b>' + (earned ? '+' + earned : '\u00b7') + '</b></span>' +
            '<span class="fc-cd2">\u660e\u5929 <b>' + countdownText() + '</b></span>' +
          '</div>' +
          '<div class="fc-row">' +
            '<button class="fc-btn fc-save" type="button">\u4fdd\u5b58\u6210\u56fe\u7247</button>' +
            '<button class="fc-btn ghost fc-close" type="button">\u6536\u597d\u4e86</button>' +
          '</div>' +
          '<div class="fc-hist">' + chips + '</div>' +
          '<div class="fc-note">\u540c\u4e00\u5929\u540c\u4e00\u4e2a\u4eba\uff0c\u7b7e\u6587\u4e0d\u4f1a\u53d8\u3002\u660e\u5929\u518d\u6765\u3002</div>' +
        '</div>';

      mountCardFrog();
      cardOv.querySelector('.fc-save').addEventListener('click', function () { savePNG(card); });
      cardOv.querySelector('.fc-close').addEventListener('click', closeCard);
      cardOv.classList.add('on');

      var flip = cardOv.querySelector('.fc-flip');
      var settle = opts.instant ? 60 : 420;
      later(function () { if (alive) flip.classList.add('flipped'); }, settle);
      if (!opts.instant) {
        later(function () {
          if (alive) NW.fx.burst(window.innerWidth / 2, window.innerHeight * 0.42,
            { count: 26, shape: 'star', colors: ['#f8ce46', '#fff0b8', '#ec9e38'], speed: 7, size: 10 });
        }, settle + 380);
      }
    }

    function closeCard() {
      cardOv.classList.remove('on');
      NW.sfx.play('tap');
    }

    /* ---------------- shake ---------------- */

    function ensureMotion() {
      if (motionBound) return;
      var D = window.DeviceMotionEvent;
      function bind() {
        if (motionBound) return;
        motionBound = true;
        on(window, 'devicemotion', onMotion);
      }
      try {
        if (D && typeof D.requestPermission === 'function') {
          D.requestPermission().then(function (r) { if (r === 'granted') bind(); }).catch(function () {});
        } else if (D) bind();
      } catch (e) { /* fail silently */ }
    }

    function onMotion(e) {
      if (mode !== 'shake' || !alive) return;
      var a = e.accelerationIncludingGravity || e.acceleration;
      if (!a || a.x == null) return;
      if (!lastMotion) { lastMotion = { x: a.x, y: a.y, z: a.z }; return; }
      var d = Math.abs(a.x - lastMotion.x) + Math.abs(a.y - lastMotion.y) + Math.abs(a.z - lastMotion.z);
      lastMotion = { x: a.x, y: a.y, z: a.z };
      if (d > 16) {
        var now = Date.now();
        if (now - shakeStamp > 110) { shakeStamp = now; shake(1.6 + Math.min(1.6, d / 40)); }
      }
    }

    function startShake() {
      if (mode === 'drawn') { openCard(); return; }
      card = buildCard(NW.profile.name || '', dateKey());
      NW.sfx.unlock();
      NW.sfx.play('tap');
      introOv.classList.remove('on');
      mode = 'shake';
      prog = 0;
      paintProgress();
      setHint(hintFor());
      root.classList.add('shaking');
      ensureMotion();
      cyl.focus({ preventScroll: true });
    }

    var rattleT = 0;
    function shake(amount) {
      if (mode !== 'shake' || !alive) return;
      prog = Math.min(NEED, prog + amount);
      paintProgress();
      cyl.classList.add('rattling');
      clearTimeout(rattleT);
      rattleT = setTimeout(function () { if (alive) cyl.classList.remove('rattling'); }, 300);
      setHint(hintFor());
      NW.sfx.tone(300 + Math.random() * 260, 0.05, 'triangle', 0.06);
      frogShakeAcc += amount;
      if (frogShakeAcc > 3.5) {
        frogShakeAcc = 0;
        frog.setAngle(NW.rng(Date.now())() > 0.5 ? 22.5 : -22.5);
        bounceFrog();
        frog.poke();
      }
      if (prog >= NEED) finishDraw();
    }

    function bounceFrog() {
      frogWrap.classList.remove('bounce');
      void frogWrap.offsetWidth;
      frogWrap.classList.add('bounce');
      later(function () { if (alive) frogWrap.classList.remove('bounce'); }, 950);
    }

    function finishDraw() {
      if (mode === 'drawn') return;
      mode = 'drawn';
      holding = false;
      prog = NEED;
      paintProgress();
      clearTimeout(rattleT);
      cyl.classList.remove('rattling');
      root.classList.remove('shaking');
      stick.classList.add('out');
      frogWrap.classList.remove('bounce');
      bounceFrog();
      frog.setAngle(180);
      NW.sfx.play('pop');
      NW.sfx.tone(660, 0.18, 'sine', 0.14, 990);
      setHint('\u7b7e\u51fa\u6765\u4e86\u3002');
      barEl.style.opacity = '0';

      var key = card.date;
      var already = historyList().some(function (r) { return r.date === key; });
      var earned = already ? 0 : card.coins;
      NW.store.set(ID + '.card', card);
      later(function () {
        if (!alive) return;
        pushHistory(card);
        NW.recordScore(ID, LEVEL_SCORE[card.levelIdx] || 50);
        if (earned) { NW.addCoins(earned); NW.sfx.play('coin'); }
        renderMeta();
        renderCard({ earned: earned });
        NW.award('fortune.first', '\u521d\u6b21\u6c42\u7b7e', '\u7b2c\u4e00\u6b21\u6447\u51fa\u4eca\u65e5\u86d9\u7b7e');
        if (card.level === '\u5927\u5409') NW.award('fortune.daji', '\u5927\u5409\u5927\u5229', '\u62bd\u5230\u4e00\u6b21\u5927\u5409');
        if (distinctDays() >= 7) NW.award('fortune.week', '\u4e03\u65e5\u6709\u7b7e', '\u7d2f\u8ba1\u62bd\u7b7e 7 \u5929');
        NW.fx.confetti();
      }, 620);
    }

    function openCard() {
      if (!card) return;
      renderCard({ instant: true });
      NW.sfx.play('tap');
    }

    /* ---------------- save png ---------------- */

    function savePNG(c) {
      if (!c) return;
      var btn = cardOv.querySelector('.fc-save');
      if (btn) { btn.disabled = true; btn.textContent = '\u6b63\u5728\u751f\u6210\u2026'; }
      NW.loadImages().then(function (imgs) {
        if (!alive) return;
        var W = 900, H = 1440;
        var cv = document.createElement('canvas');
        cv.width = W; cv.height = H;
        var x = cv.getContext('2d');
        var serif = '"Noto Serif SC","Source Han Serif SC","Songti SC","STSong",serif';
        var sans = '-apple-system,"PingFang SC","Microsoft YaHei","Segoe UI",sans-serif';

        var g = x.createLinearGradient(0, 0, W * 0.4, H);
        g.addColorStop(0, '#fffaf0'); g.addColorStop(0.58, '#f2e8d5'); g.addColorStop(1, '#ecdfc6');
        x.fillStyle = g; x.fillRect(0, 0, W, H);
        x.strokeStyle = 'rgba(28,26,21,.16)'; x.lineWidth = 2;
        x.strokeRect(26, 26, W - 52, H - 52);
        x.strokeStyle = 'rgba(28,26,21,.1)'; x.lineWidth = 1;
        x.strokeRect(34, 34, W - 68, H - 68);

        x.textAlign = 'left'; x.textBaseline = 'alphabetic';
        x.fillStyle = '#1c1a15';
        x.font = '700 74px ' + serif;
        x.fillText(c.level, 78, 168);
        x.fillStyle = '#9a917f';
        x.font = '600 17px ' + sans;
        x.fillText(c.en.split('').join(' '), 82, 200);

        x.textAlign = 'right';
        x.fillStyle = '#5b554a';
        x.font = '700 26px ' + serif;
        x.fillText('\u7b2c ' + c.no + ' \u53f7', W - 78, 140);
        x.fillStyle = '#9a917f';
        x.font = '400 16px ' + sans;
        x.fillText(c.date, W - 78, 172);

        x.fillStyle = 'rgba(60,40,10,.14)';
        x.beginPath(); x.ellipse(W / 2, 566, 118, 16, 0, 0, 6.2832); x.fill();
        NW.drawFrog(x, imgs, W / 2, 560, 300, c.angle, 1);

        var lines = String(c.verse).split('\n');
        x.textAlign = 'center';
        x.fillStyle = '#2b2a26';
        x.font = '400 30px ' + serif;
        var y0 = 700;
        for (var i = 0; i < lines.length; i++) x.fillText(lines[i], W / 2, y0 + i * 54);

        var yb = y0 + lines.length * 54 + 26;
        var lg = x.createLinearGradient(120, 0, W - 120, 0);
        lg.addColorStop(0, 'rgba(28,26,21,0)'); lg.addColorStop(0.5, 'rgba(28,26,21,.22)'); lg.addColorStop(1, 'rgba(28,26,21,0)');
        x.fillStyle = lg; x.fillRect(120, yb, W - 240, 1.5);

        x.textAlign = 'left';
        x.font = '400 24px ' + serif;
        var yy = yb + 56;
        [['\u5b9c', '#7fbf8a', c.yi.join('\u3001')], ['\u5fcc', '#c98383', c.ji]].forEach(function (row) {
          x.fillStyle = row[1];
          roundRect(x, 78, yy - 22, 34, 34, 6); x.fill();
          x.fillStyle = '#fff'; x.textAlign = 'center';
          x.font = '400 20px ' + serif;
          x.fillText(row[0], 95, yy + 2);
          x.textAlign = 'left';
          x.fillStyle = '#3d3a33';
          x.font = '400 24px ' + serif;
          x.fillText(row[2], 128, yy + 3);
          yy += 52;
        });

        var yl = yy + 46;
        var cols = [
          ['\u5e78\u8fd0\u8272', c.color.name, c.color.hex],
          ['\u5e78\u8fd0\u6570\u5b57', String(c.number), null],
          ['\u5e78\u8fd0\u65b9\u4f4d', c.dir, null]
        ];
        cols.forEach(function (col, k) {
          var cx = 78 + k * ((W - 156) / 3) + (W - 156) / 6;
          x.textAlign = 'center';
          x.fillStyle = '#9a917f'; x.font = '400 15px ' + sans;
          x.fillText(col[0], cx, yl);
          x.fillStyle = '#1c1a15'; x.font = '600 26px ' + serif;
          x.fillText(col[1], cx, yl + 38);
          if (col[2]) {
            x.fillStyle = col[2];
            x.beginPath(); x.arc(cx - 42, yl + 30, 10, 0, 6.2832); x.fill();
            x.strokeStyle = 'rgba(28,26,21,.2)'; x.lineWidth = 1; x.stroke();
          }
        });

        x.textAlign = 'left';
        x.fillStyle = '#9a917f';
        x.font = '600 14px ' + sans;
        x.fillText('NAIWA WORLD \u00b7 \u5976\u86d9\u5b87\u5b99', 78, H - 62);
        x.textAlign = 'right';
        x.fillText(c.name ? '\u7ed9 ' + c.name : '\u4eca\u65e5\u86d9\u7b7e', W - 78, H - 62);

        try {
          var url = cv.toDataURL('image/png');
          var a = document.createElement('a');
          a.href = url;
          a.download = 'naiwa-fortune-' + c.date + '.png';
          document.body.appendChild(a);
          a.click();
          a.remove();
          NW.toast('\u5df2\u4fdd\u5b58\u4eca\u65e5\u86d9\u7b7e');
          NW.sfx.play('coin');
        } catch (e) {
          NW.toast('\u56fe\u7247\u6ca1\u5b58\u8d77\u6765\uff0c\u6362\u4e2a\u6d4f\u89c8\u5668\u8bd5\u8bd5');
        }
        if (alive && btn) { btn.disabled = false; btn.textContent = '\u4fdd\u5b58\u6210\u56fe\u7247'; }
      }).catch(function () {
        if (btn) { btn.disabled = false; btn.textContent = '\u4fdd\u5b58\u6210\u56fe\u7247'; }
        NW.toast('\u56fe\u7247\u6ca1\u5b58\u8d77\u6765');
      });
    }

    function roundRect(c, x0, y0, w, h, r) {
      c.beginPath();
      c.moveTo(x0 + r, y0);
      c.lineTo(x0 + w - r, y0); c.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
      c.lineTo(x0 + w, y0 + h - r); c.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
      c.lineTo(x0 + r, y0 + h); c.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r);
      c.lineTo(x0, y0 + r); c.quadraticCurveTo(x0, y0, x0 + r, y0);
      c.closePath();
    }

    /* ---------------- input ---------------- */

    function onCylDown(e) {
      if (mode === 'intro') { startShake(); return; }
      if (mode === 'drawn') { openCard(); return; }
      e.preventDefault();
      holding = true;
      shake(1.1);
      try { cyl.setPointerCapture(e.pointerId); } catch (err) {}
      ensureMotion();
    }
    function onCylUp() { holding = false; }
    function onCylKey(e) {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault();
      if (mode === 'intro') { startShake(); return; }
      if (mode === 'drawn') { openCard(); return; }
      shake(1.4);
    }
    function onFrogDown(e) {
      if (mode === 'shake') { shake(1.6); e.preventDefault(); }
    }

    on(cyl, 'pointerdown', onCylDown);
    on(window, 'pointerup', onCylUp);
    on(window, 'pointercancel', onCylUp);
    on(cyl, 'keydown', onCylKey);
    on(frogWrap, 'pointerdown', onFrogDown);
    on(window, 'resize', function () { sizeStars(); });
    on(document, 'visibilitychange', function () {
      if (document.hidden) { holding = false; }
      tickCountdown();
    });

    /* ---------------- boot state ---------------- */

    var saved = todayCard();
    card = saved || buildCard(NW.profile.name || '', dateKey());
    sizeStars();
    renderMeta();
    raf = requestAnimationFrame(loop);
    cdTimer = setInterval(function () { if (alive) tickCountdown(); }, 1000);
    timers.push(cdTimer);

    if (saved) {
      mode = 'drawn';
      stick.classList.add('out');
      frog.setAngle(180);
      barEl.style.opacity = '0';
      setHint('\u4eca\u65e5\u5df2\u7ecf\u62bd\u8fc7\u4e86\uff0c\u660e\u5929\u518d\u6765\u3002');
      renderCard({ instant: true });
    } else {
      setHint(HINTS[0]);
      showIntro();
    }

    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(function () { sizeStars(); });
      ro.observe(root);
    }

    /* ---------------- cleanup ---------------- */

    return function cleanup() {
      alive = false;
      holding = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      for (var i = 0; i < timers.length; i++) { clearTimeout(timers[i]); clearInterval(timers[i]); }
      timers.length = 0;
      for (var j = 0; j < listens.length; j++) {
        try { listens[j][0].removeEventListener(listens[j][1], listens[j][2], listens[j][3]); } catch (e) {}
      }
      listens.length = 0;
      if (ro) { try { ro.disconnect(); } catch (e) {} ro = null; }
      clearTimeout(rattleT);
      if (root.parentNode) root.parentNode.removeChild(root);
      frog = null; card = null; stars = [];
    };
  }

  NW.register({
    id: ID,
    order: 6,
    name: '\u4eca\u65e5\u86d9\u7b7e',
    en: 'Daily Oracle',
    desc: '\u6447\u4e00\u6447\u7b7e\u7b52\uff0c\u770b\u4eca\u5929\u5976\u86d9\u600e\u4e48\u8bf4',
    angle: 337.5,
    accent: '#f8ce46',
    mount: mount
  });
})();
