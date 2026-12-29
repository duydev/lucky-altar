/** Returns a function that fills a rectangle snapped to whole art pixels. */
export const painter =
  (ctx) =>
  (color, x, y, w = 1, h = 1) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };

/**
 * Paints a wall of any size plus the floor below `ground`.
 * `kind` is the value of a shop item in the `bg` slot; `moon` is the centre of the crescent.
 */
export function paintBackground(px, { kind, width, height, ground, moon, time }) {
  if (kind === 'wood') {
    px('#3A2326', 0, 0, width, height);
    for (let x = 0; x < width; x += 32) {
      px('#24151B', x, 0, 2, height);
      for (let y = (x * 7) % 23; y < height; y += 46) px('#572D2A', x + 6, y, 18, 2);
    }
  } else if (kind === 'tet') {
    px('#701F2A', 0, 0, width, height);
    for (let y = 8; y < height; y += 32) {
      for (let x = 8 + ((y / 32) & 1) * 16; x < width; x += 32) {
        px('#A12E31', x, y - 3, 2, 8);
        px('#A12E31', x - 3, y, 8, 2);
        px('#D69A32', x, y, 2, 2);
      }
    }
  } else {
    px('#24192f', 0, 0, width, height);
    for (let i = 0; i < (width * height) / 2600; i++) {
      const twinkling = (time / 700 + i) % 7 < 1;
      const x = (i * 97 + ((i * i) % 31)) % width;
      const y = (i * 53 + ((i * i) % 47)) % Math.max(1, ground - 30);
      px(twinkling ? '#FFF4BD' : '#5a4a70', x, y);
    }
    for (let y = -7; y <= 7; y++) {
      for (let x = -7; x <= 7; x++) {
        const lit = x * x + y * y <= 44 && (x - 4) ** 2 + (y + 2) ** 2 > 34;
        if (lit) px('#F8D5A1', moon.x + x, moon.y + y);
      }
    }
  }
  px('#1a1020', 0, ground, width, height - ground);
}
