// Player progress. Kept in localStorage; there is no server.
//
// The short Vietnamese field names are the on-disk format of existing saves. Do not rename them
// without a migration:
//   cd      merit available to spend      tong    merit earned in total
//   lay     bows made                     mo      wooden fish strikes
//   nhang   start time of each incense stick (0 = empty)
//   queDay  day of the last free fortune  seen    indexes of fortunes already drawn
//   toad, tea, chuong  time of the last toad / tea / bell reward
//   streak  consecutive days played       day     last day played
import { SHOP } from './content.js';

const STORAGE_KEY = 'banTho.v1';
const DAY_MS = 24 * 60 * 60 * 1000;
export const DAILY_BONUS = 10;

export const defaults = () => ({
  cd: 0,
  tong: 0,
  lay: 0,
  mo: 0,
  nhang: [0, 0, 0],
  queDay: '',
  seen: [],
  toad: 0,
  tea: 0,
  chuong: 0,
  owned: SHOP.filter((item) => item.price === 0).map((item) => item.id),
  eq: { bg: 'bg-night', smoke: 'sm-white', flame: 'fl-orange', lantern: '' },
  streak: 0,
  day: '',
  sound: true,
});

/** Merges a parsed save over the defaults, so saves from older versions keep working. */
export function restore(saved) {
  const base = defaults();
  if (!saved || typeof saved !== 'object') return base;
  const merged = { ...base, ...saved, eq: { ...base.eq, ...saved.eq } };
  for (const [slot, id] of Object.entries(merged.eq)) {
    const known = SHOP.some((item) => item.id === id && item.slot === slot);
    if (!known) merged.eq[slot] = base.eq[slot] ?? '';
  }
  return merged;
}

export const dayKey = (date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

/** Starts a new day: extends or resets the streak and grants the bonus. False if already done. */
export function startDay(target, now = new Date()) {
  const today = dayKey(now);
  if (target.day === today) return false;
  const yesterday = dayKey(new Date(now.getTime() - DAY_MS));
  target.streak = target.day === yesterday ? target.streak + 1 : 1;
  target.day = today;
  addMerit(target, DAILY_BONUS);
  return true;
}

export function addMerit(target, amount) {
  target.cd += amount;
  target.tong += amount;
}

/**
 * Buys an item if needed, then equips it. Lanterns are optional, so picking them again removes them.
 * Returns 'poor' when the player cannot afford it, otherwise 'bought' or 'equipped'.
 */
export function buyOrEquip(target, item) {
  let result = 'equipped';
  if (item.price > 0 && !target.owned.includes(item.id)) {
    if (target.cd < item.price) return 'poor';
    target.cd -= item.price;
    target.owned.push(item.id);
    result = 'bought';
  }
  const takeOff = item.slot === 'lantern' && target.eq.lantern === item.id;
  target.eq[item.slot] = takeOff ? '' : item.id;
  return result;
}

function load() {
  try {
    return restore(JSON.parse(localStorage.getItem(STORAGE_KEY)));
  } catch {
    return defaults();
  }
}

export const state = load();

export function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or a full disk: the game still works, it just will not remember.
  }
}

/** Erases progress but keeps the sound preference. */
export function reset() {
  Object.assign(state, defaults(), { sound: state.sound });
  save();
}

/** Value of the item worn in a slot, such as a colour or a background name. */
export const equipped = (slot) => SHOP.find((item) => item.id === state.eq[slot])?.value;
