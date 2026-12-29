import { $, SCENE_SIZE } from '../dom.js';

/** Renders at a whole multiple of the art size, then lets the browser scale it down if needed. */
export function fitCanvas(devicePixelsPerArtPixel, limit = Infinity) {
  const canvas = $('#cv');
  const multiple = Math.min(limit, Math.max(1, Math.ceil(devicePixelsPerArtPixel - 0.01)));
  // Setting the size wipes the canvas, even to the same value.
  const size = SCENE_SIZE * multiple;
  if (canvas.width !== size) canvas.width = canvas.height = size;
  const exact = Math.abs(devicePixelsPerArtPixel - multiple) < 0.02;
  canvas.style.imageRendering = exact ? 'pixelated' : 'auto';
}
