// Text around the scene: counters, floating numbers, speech bubbles and toasts.
import { $, SCENE_SIZE } from './dom.js';
import { addMerit, save, state } from './state.js';

const TOAST_MS = 3200;
let toastTimer;

function float(className, x, y, text, duration) {
  const el = document.createElement('span');
  el.className = className;
  el.textContent = text;
  el.style.left = `${(x / SCENE_SIZE) * 100}%`;
  el.style.top = `${(y / SCENE_SIZE) * 100}%`;
  $('#fx').append(el);
  setTimeout(() => el.remove(), duration);
}

/** Small text that drifts up from a point in the scene. */
export const pop = (x, y, text) => float('pop', x, y, text, 900);

/** Speech bubble. Only one is shown at a time. */
export function say(x, y, text) {
  document.querySelectorAll('.say').forEach((el) => el.remove());
  float('say', x, y, text, 3200);
}

export function toast(text) {
  const el = $('#toast');
  el.textContent = text;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), TOAST_MS);
}

export function updateHud() {
  $('#cd').textContent = state.cd.toLocaleString('vi-VN');
  $('#streak').textContent = state.streak;
  const lit = state.nhang.filter(Boolean).length;
  $('#lit').textContent = lit ? `Nhang đang cháy: ${lit}/3` : 'Chạm vào bát hương để thắp nhang';
}

/** Awards merit and shows it at a point in the scene, if one is given. */
export function gain(amount, x, y) {
  addMerit(state, amount);
  save();
  updateHud();
  if (x !== undefined) pop(x, y, `+${amount}`);
}

/** Spends merit. The caller checks the balance first. */
export function spend(amount) {
  state.cd -= amount;
  save();
  updateHud();
}
