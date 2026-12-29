// Draws the altar, back to front, on a 320×320 grid.
import { paintBackground, painter } from './background.js';
import { $, SCENE_SIZE } from './dom.js';
import { drawParticles, drawSmoke, isAnimating, maybeSmoke, remaining } from './effects.js';
import { platform } from './platform/index.js';
import { images, TOOLBAR } from './sprites.js';
import { equipped, save, state } from './state.js';

const BURN_MS = 5 * 60 * 1000;
const FRAME_MS = 30;
export const TOAD_WAIT_MS = 60 * 60 * 1000;

const canvas = $('#cv');
const stage = $('#stage');
const ctx = canvas.getContext('2d');
const px = painter(ctx);

/** Draws a sprite by the middle of its bottom edge. */
function put(name, centerX, bottomY, dx = 0, dy = 0) {
  const image = images[name];
  if (!image.naturalWidth) return;
  const x = Math.round(centerX - image.naturalWidth / 2 + dx);
  ctx.drawImage(image, x, Math.round(bottomY - image.naturalHeight + dy));
}

function lantern(x, t) {
  const s = Math.round(Math.sin(t / 600 + x) * 1.5);
  px('#6E4821', x, 108, 1, 6);
  px('#D69A32', x - 5 + s, 114, 11, 2);
  px('#A12E31', x - 8 + s, 116, 17, 14);
  px('#E45D42', x - 6 + s, 116, 13, 14);
  px('#F17B58', x - 2 + s, 117, 3, 12);
  px('#D69A32', x - 5 + s, 130, 11, 2);
  px('#F4C553', x + s, 132, 1, 6);
}

function flame(x, y, t, seed) {
  const [outer, middle, core] = equipped('flame');
  const frame = Math.floor(t / 110 + seed * 2) % 3;
  px(outer, x - 2, y - 5, 5, 5);
  px(outer, x - 1 + (frame === 2), y - 8 + (frame === 1), 2, 3);
  px(middle, x - 1, y - 4, 3, 4);
  px(middle, x + (frame === 0), y - 6, 1, 2);
  px(core, x, y - 2, 1, 2);
}

function halo(cx, cy, t) {
  ctx.globalAlpha = 0.55 + Math.sin(t / 300) * 0.2;
  for (let i = 0; i < 28; i++) {
    const angle = (i / 28) * Math.PI * 2 + t / 2500;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    px(i % 2 ? '#FFE38A' : '#F4C553', cx + cos * 36, cy + sin * 46, 2, 2);
    if (i % 4 === 0) px('#FFF4BD', cx + cos * 42, cy + sin * 52);
  }
  ctx.globalAlpha = 1;
}

function incense(t, now) {
  const base = 211;
  [153, 161, 169].forEach((x, i) => {
    const litAt = state.nhang[i];
    if (!litAt) return;
    const left = 1 - (now - litAt) / BURN_MS;
    if (left <= 0) {
      state.nhang[i] = 0;
      save();
      return;
    }
    const height = Math.round(16 + 26 * left);
    const top = base - height;
    px('#24151B', x - 1, top, 4, height);
    px('#E3AE72', x, top, 1, height);
    px('#D69A32', x + 1, top, 1, height);
    px('#A12E31', x, base - 10, 2, 10);
    px('#C9DDE2', x, top - 2, 2, 2);
    px(Math.floor(t / 200 + i) % 3 ? '#F17B58' : '#FFE38A', x, top, 2, 1);
    maybeSmoke(x + 0.5, top - 3);
  });
  drawSmoke(ctx, px, equipped('smoke'));
}

function fortuneSticks(t) {
  let shake = 0;
  if (isAnimating('sticks', t)) {
    const left = remaining('sticks', t);
    shake = Math.round(Math.sin(t / 28) * 3);
    const stick = images.the_xam;
    if (shake && stick.naturalWidth) {
      const y = Math.round(182 - Math.min(14, (1 - left / 1100) * 18));
      ctx.drawImage(stick, 0, 0, stick.naturalWidth, 40, 126, y, 9, 28);
    }
  }
  put('ong_xam', 123, 244, shake);
}

function woodenFish(t) {
  const hit = isAnimating('mo', t);
  put('mo', 62, 314, 0, hit ? 2 : 0);
  put('dui_mo', 101, 314, hit ? -13 : 0, hit ? -13 : 0);
  if (hit) {
    px('#FFF4BD', 84, 268, 2, 5);
    px('#FFF4BD', 92, 273, 6, 2);
    px('#FFF4BD', 74, 265, 2, 5);
  }
}

function toad(t, now) {
  const hop = isAnimating('toad', t)
    ? -Math.round(Math.abs(Math.sin(remaining('toad', t) / 90)) * 6)
    : 0;
  put('coc_vang', 260, 316, 0, hop);
  if (now - state.toad > TOAD_WAIT_MS) {
    const bob = Math.sin(t / 250) * 2;
    px('#FFE38A', 284, 262 + bob, 3, 9);
    px('#FFE38A', 284, 273 + bob, 3, 3);
  }
}

function hands(t) {
  const bow = isAnimating('bow', t)
    ? Math.round(Math.sin((1 - remaining('bow', t) / 600) * Math.PI) * 9)
    : 0;
  put('tay_lay', 160, 316, 0, bow);
}

function toolbar(t) {
  const visible = platform.toolbarVisible();
  if (visible) {
    px('#1a1020', 44, 0, 232, 30);
    if (platform.isPinned()) px('#F4C553', 109, 28, 18, 2);
  }
  TOOLBAR.forEach(({ action }, i) => {
    const flying = action === 'rocket' && isAnimating('rocket', t);
    if (!visible && !flying) return;
    let dx = 0;
    let dy = isAnimating(`press-${action}`, t) ? 1 : 0;
    if (action === 'bell' && isAnimating('bell', t)) dx = Math.round(Math.sin(t / 40) * 3);
    if (flying) {
      const progress = 1 - remaining('rocket', t) / 1200;
      dy = -progress * progress * 60 + Math.sin(progress * 9) * 2;
      px('#F4C553', 142, 26 + dy, 4, 6);
      px('#E45D42', 143, 32 + dy, 2, 6);
    }
    put(`ic_${action}`, 62 + i * 28, 27, dx, dy);
  });
}

function draw(t) {
  const now = Date.now();
  const scale = canvas.width / SCENE_SIZE;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, SCENE_SIZE, SCENE_SIZE);
  if (platform.sceneHasBackground()) {
    paintBackground(px, {
      kind: equipped('bg'),
      width: SCENE_SIZE,
      height: SCENE_SIZE,
      ground: 300,
      moon: { x: 20, y: 50 },
      time: t,
    });
  }

  put('shrine', 160, 278);
  if (state.nhang.every(Boolean)) {
    halo(102, 154, t);
    halo(217, 158, t);
  }
  put('than_tai', 102, 197);
  put('ong_dia', 217, 197);
  if (state.eq.lantern) {
    lantern(34, t);
    lantern(286, t);
  }
  put('chan_den', 52, 244);
  put('chan_den', 268, 244);
  flame(52, 209, t, 0);
  flame(268, 209, t, 1);
  put('binh_hoa', 82, 244);
  fortuneSticks(t);
  put('mam_qua', 220, 244);
  put('bat_huong', 161, 244);
  incense(t, now);
  put('ban_tra', 160, 292);
  put('khay_nuoc', 160, 270);
  woodenFish(t);
  toad(t, now);
  hands(t);
  toolbar(t);
  drawParticles(px);
}

export function startScene() {
  let last = 0;
  let drawnWidth = 0;
  const frame = (t) => {
    // A resized canvas is blank: draw it in this same frame instead of waiting for the next one.
    if (t - last > FRAME_MS || canvas.width !== drawnWidth) {
      last = t;
      drawnWidth = canvas.width;
      if (!stage.hidden) draw(t);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
