// Everything a player can do, and the clickable areas that trigger it.
import { sfx } from './audio.js';
import { FORTUNES, MO_TEXTS, QUOTES } from './content.js';
import { $, SCENE_SIZE } from './dom.js';
import { animate, glitter, isAnimating, rainCoins } from './effects.js';
import { gain, pop, say, spend, toast } from './hud.js';
import { platform } from './platform/index.js';
import { TOAD_WAIT_MS } from './scene.js';
import { LAUNCH_COST, showBook, showFortune, showLaunch, showShop } from './screens.js';
import { TOOLBAR } from './sprites.js';
import { dayKey, save, state } from './state.js';

const TEA_WAIT_MS = 10 * 60 * 1000;
const BELL_WAIT_MS = 15 * 1000;
const EXTRA_FORTUNE_COST = 10;
/** Beads on a Buddhist rosary. */
const MO_ROUND = 108;

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const lastRun = {};

/** True at most once every `ms`, so held keys and double taps do not count twice. */
function throttle(name, ms) {
  const now = performance.now();
  if (now - (lastRun[name] ?? -Infinity) < ms) return false;
  lastRun[name] = now;
  return true;
}

async function zoom(direction) {
  const changed = await platform.zoom(direction);
  if (!changed) toast(direction > 0 ? 'Màn hình này hết chỗ phóng to rồi.' : 'Nhỏ nhất rồi.');
}

const ACTIONS = {
  bow() {
    if (!throttle('bow', 700)) return;
    animate('bow', 600);
    state.lay++;
    sfx.bow();
    if (state.lay % 3 === 0) {
      gain(3, 160, 270);
      glitter(160, 285);
      say(160, 255, 'Đủ ba lạy. Lòng thành đã được ghi nhận.');
    } else {
      gain(1, 160, 270);
    }
  },

  mo() {
    if (!throttle('mo', 60)) return;
    animate('mo', 110);
    state.mo++;
    sfx.mo();
    gain(1);
    pop(62, 262, MO_TEXTS[state.mo % MO_TEXTS.length]);
    if (state.mo % MO_ROUND === 0) {
      gain(30, 62, 240);
      sfx.bell();
      rainCoins(30, 62, 260);
      say(100, 250, `Tròn ${MO_ROUND} tiếng mõ. Thưởng 30 công đức!`);
    }
  },

  incense() {
    const empty = state.nhang.findIndex((litAt) => !litAt);
    if (empty < 0) {
      say(160, 165, 'Đủ ba nén rồi, thắp nữa là khói um nhà.');
      return;
    }
    state.nhang[empty] = Date.now();
    sfx.incense();
    gain(5, 161, 170);
    if (state.nhang.every(Boolean)) {
      gain(10, 161, 155);
      glitter(102, 150);
      glitter(217, 150);
      say(160, 120, 'Đủ ba nén, hai ngài chứng giám.');
    }
  },

  fortune() {
    if (isAnimating('sticks')) return;
    const today = dayKey(new Date());
    const free = state.queDay !== today;
    if (!free && state.cd < EXTRA_FORTUNE_COST) {
      sfx.denied();
      say(123, 200, `Xin thêm cần ${EXTRA_FORTUNE_COST} công đức. Gõ mõ đi nào.`);
      return;
    }
    state.queDay = today;
    spend(free ? 0 : EXTRA_FORTUNE_COST);
    animate('sticks', 1100);
    sfx.shake();
    setTimeout(() => {
      const index = Math.floor(Math.random() * FORTUNES.length);
      if (!state.seen.includes(index)) state.seen.push(index);
      save();
      showFortune(index);
      if (FORTUNES[index].rank.startsWith('Thượng')) {
        rainCoins(24);
        sfx.coin();
      }
    }, 1150);
  },

  toad() {
    const wait = TOAD_WAIT_MS - (Date.now() - state.toad);
    if (wait > 0) {
      say(255, 262, `Cóc đang đếm tiền. ${Math.ceil(wait / 60000)} phút nữa quay lại.`);
      return;
    }
    state.toad = Date.now();
    animate('toad', 700);
    sfx.coin();
    rainCoins(18, 260, 275);
    gain(8, 260, 262);
  },

  tea() {
    if (Date.now() - state.tea < TEA_WAIT_MS) {
      say(160, 230, 'Trà còn đầy, chưa cần châm.');
      return;
    }
    state.tea = Date.now();
    sfx.coin();
    gain(3, 160, 232);
    say(160, 230, 'Đã châm trà, kèm ly sữa đá cho tỉnh.');
  },

  thanTai() {
    say(105, 108, pick(QUOTES.thanTai));
    glitter(102, 150, 5);
  },

  ongDia() {
    say(215, 108, pick(QUOTES.ongDia));
    glitter(217, 150, 5);
  },

  rocket() {
    if (isAnimating('rocket')) return;
    if (state.cd < LAUNCH_COST) {
      sfx.denied();
      toast(`Khai trương tốn ${LAUNCH_COST} công đức. Gom thêm chút nữa.`);
      return;
    }
    spend(LAUNCH_COST);
    animate('rocket', 1200);
    sfx.rocket();
    setTimeout(showLaunch, 1200);
  },

  bell() {
    animate('bell', 900);
    sfx.bell();
    if (Date.now() - state.chuong > BELL_WAIT_MS) {
      state.chuong = Date.now();
      gain(2, 230, 40);
    }
  },

  shop: showShop,
  grid: showBook,
  pin: () => toast(platform.togglePin()),
  minus: () => zoom(-1),
  plus: () => zoom(1),
  close: () => platform.hide(),
};

export function runAction(name) {
  animate(`press-${name}`, 120);
  ACTIONS[name]();
}

/** Clickable areas in scene coordinates: x, y, width, height. */
const HOTSPOTS = [
  { action: 'thanTai', area: [72, 110, 60, 74], label: 'Thần Tài' },
  { action: 'ongDia', area: [188, 118, 60, 78], label: 'Ông Địa' },
  { action: 'fortune', area: [111, 197, 25, 47], label: 'Xin quẻ' },
  { action: 'incense', area: [137, 166, 48, 68], label: 'Thắp nhang' },
  { action: 'tea', area: [114, 238, 92, 34], label: 'Châm trà' },
  { action: 'mo', area: [36, 266, 80, 50], label: 'Gõ mõ' },
  { action: 'toad', area: [232, 266, 58, 52], label: 'Cóc ngậm tiền' },
  { action: 'bow', area: [140, 276, 40, 42], label: 'Lạy' },
];

const TOOLBAR_HOTSPOTS = TOOLBAR.map(({ action, label }, i) => ({
  action,
  label,
  area: [49 + i * 28, 1, 27, 28],
}));

export function createHotspots() {
  const spots = platform.toolbarInScene ? [...HOTSPOTS, ...TOOLBAR_HOTSPOTS] : HOTSPOTS;
  for (const { action, area, label } of spots) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'hot';
    button.dataset.act = action;
    button.title = label;
    button.setAttribute('aria-label', label);
    const [left, top, width, height] = area.map((v) => `${(v / SCENE_SIZE) * 100}%`);
    Object.assign(button.style, { left, top, width, height });
    button.addEventListener('click', () => runAction(action));
    $('#hots').append(button);
  }
}
