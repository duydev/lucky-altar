// Short-lived visual effects. Actions start them, scene.js draws them.

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** End time (performance.now) of each running animation. */
const until = {};
export const animate = (name, duration) => (until[name] = performance.now() + duration);
export const isAnimating = (name, time = performance.now()) => time < (until[name] ?? 0);
/** Milliseconds left in an animation; only meaningful while it is running. */
export const remaining = (name, time) => until[name] - time;

let smoke = [];
let coins = [];
let sparks = [];

export function rainCoins(count, x = 160, y = 120) {
  for (let i = 0; i < (reducedMotion ? 3 : count); i++) {
    const vx = (Math.random() - 0.5) * 3;
    coins.push({ x, y, vx, vy: -1 - Math.random() * 2.5, life: 90 });
  }
}

export function glitter(x, y, count = 10) {
  for (let i = 0; i < count; i++) {
    sparks.push({
      x: x + (Math.random() - 0.5) * 40,
      y: y + (Math.random() - 0.5) * 30,
      life: 20 + Math.random() * 25,
    });
  }
}

/** Called once per frame for each burning stick. */
export function maybeSmoke(x, y) {
  if (Math.random() < (reducedMotion ? 0.03 : 0.14)) {
    smoke.push({ x, y, phase: Math.random() * 6, age: 0 });
  }
}

export function drawSmoke(ctx, px, color) {
  smoke = smoke.filter((p) => p.age < 150);
  for (const p of smoke) {
    p.age++;
    p.y -= 0.45;
    const x = p.x + Math.sin(p.age / 18 + p.phase) * (p.age / 18);
    const size = p.age > 60 ? 2 : 1;
    ctx.globalAlpha = 0.6 * (1 - p.age / 150);
    px(color, x, p.y, size, size);
  }
  ctx.globalAlpha = 1;
}

export function drawParticles(px) {
  for (const s of sparks) {
    s.life--;
    s.y -= 0.3;
    if (s.life % 6 < 4) {
      px('#FFF4BD', s.x, s.y - 1, 1, 3);
      px('#FFF4BD', s.x - 1, s.y, 3, 1);
    }
  }
  sparks = sparks.filter((s) => s.life > 0);

  for (const c of coins) {
    c.life--;
    c.vy += 0.12;
    c.x += c.vx;
    c.y += c.vy;
    px('#A46C26', c.x, c.y, 5, 5);
    px('#F4C553', c.x + 1, c.y + 1, 3, 3);
    px('#FFF4BD', c.x + 1, c.y + 1);
  }
  coins = coins.filter((c) => c.life > 0 && c.y < 320);
}
