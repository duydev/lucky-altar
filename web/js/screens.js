// What the dialog can show: a fortune, the shop, the merit book and the launch ritual.
import { sfx } from './audio.js';
import { FORTUNES, SHOP } from './content.js';
import { closeDialog, dialogBody, openDialog } from './dialog.js';
import { rainCoins } from './effects.js';
import { toast, updateHud } from './hud.js';
import { platform } from './platform/index.js';
import { buyOrEquip, DAILY_BONUS, reset, save, startDay, state } from './state.js';

const LAUNCH_SUCCESS_RATE = 0.85;
export const LAUNCH_COST = 30;

export function showFortune(index) {
  const { rank, title, poem, advice } = FORTUNES[index];
  const number = index + 1;
  openDialog(`<div class="que">
    <div class="the"><img src="sprites/the_xam.png" alt=""><b>${number}</b></div>
    <div>
      <p class="hang ${rank === 'Hạ' ? 'ha' : ''}">Quẻ số ${number} · ${rank}</p>
      <h2>${title}</h2>
      <p class="tho">${poem.replaceAll('\n', '<br>')}</p>
      <p class="khuyen">${advice}</p>
    </div>
  </div>`);
}

function shopRow(item) {
  const owned = item.price === 0 || state.owned.includes(item.id);
  const inUse = state.eq[item.slot] === item.id;
  const removable = item.slot === 'lantern';
  let label = `${item.price} công đức`;
  if (inUse) label = removable ? 'Cất đi' : 'Đang dùng';
  else if (owned) label = 'Dùng';
  const attributes = [
    inUse && !removable ? 'disabled' : '',
    !owned && state.cd < item.price ? 'class="thieu"' : '',
  ].join(' ');
  return `<li><span>${item.name}</span><button data-buy="${item.id}" ${attributes}>${label}</button></li>`;
}

export function showShop() {
  openDialog(`<h2>Cửa hàng</h2>
    <p>Bạn đang có <b>${state.cd}</b> công đức.</p>
    <ul class="shop">${SHOP.map(shopRow).join('')}</ul>`);
}

export function showBook() {
  const seen = [...state.seen]
    .sort((a, b) => a - b)
    .map((n) => `<button data-fortune="${n}" title="${FORTUNES[n].title}">${n + 1}</button>`)
    .join('');
  openDialog(`<h2>Sổ công đức</h2>
    <dl>
      <dt>Tổng đã tích</dt><dd>${state.tong}</dd>
      <dt>Số lần lạy</dt><dd>${state.lay}</dd>
      <dt>Tiếng mõ</dt><dd>${state.mo}</dd>
      <dt>Ngày liên tiếp</dt><dd>${state.streak}</dd>
      <dt>Quẻ đã gặp</dt><dd>${state.seen.length}/${FORTUNES.length}</dd>
    </dl>
    <div class="seen">${seen || 'Chưa xin quẻ nào.'}</div>
    <p class="row">
      <button data-sound>Âm thanh: ${state.sound ? 'Bật' : 'Tắt'}</button>
      ${platform.openSettings ? '<button data-settings>Cài đặt</button>' : ''}
      <button data-reset>Làm lại từ đầu</button>
    </p>`);
}

/** Resolves the launch paid for with LAUNCH_COST. A failed launch is refunded. */
export function showLaunch() {
  const success = Math.random() < LAUNCH_SUCCESS_RATE;
  const result = success
    ? 'Hồng phát! Việc trôi chảy, lộc về đầy.'
    : `Trời đổ mưa, xin dời giờ đẹp. Hoàn lại ${LAUNCH_COST} công đức.`;
  openDialog(`<h2>Khai trương</h2>
    <ol class="pipe">
      <li>Chọn giờ lành</li>
      <li>Thắp nhang, khấn nhẹ</li>
      <li>Đốt pháo giấy, mở cửa</li>
      <li class="${success ? 'ok' : 'fail'}">${result}</li>
    </ol>
    <p class="khuyen">Cúng cho vui, thành bại vẫn do mình.</p>`);
  if (success) {
    rainCoins(40);
    sfx.coin();
  } else {
    state.cd += LAUNCH_COST;
    save();
    updateHud();
    sfx.denied();
  }
}

function confirmReset() {
  openDialog(`<h2>Xoá hết công đức?</h2>
    <p>Điểm, quẻ và đồ đã mua sẽ mất, không lấy lại được.</p>
    <p class="row"><button data-reset-yes>Xoá</button><button data-reset-no>Thôi</button></p>`);
}

function pickItem(id) {
  const item = SHOP.find((entry) => entry.id === id);
  const result = buyOrEquip(state, item);
  if (result === 'poor') {
    sfx.denied();
    return;
  }
  if (result === 'bought') sfx.coin();
  save();
  updateHud();
  showShop();
  if (item.slot === 'bg') platform.backgroundPicked();
}

export function greetNewDay() {
  if (!startDay(state)) return;
  save();
  setTimeout(
    () => toast(`Chào ngày mới, tặng ${DAILY_BONUS} công đức. Chuỗi ${state.streak} ngày.`),
    400,
  );
}

dialogBody.addEventListener('click', (event) => {
  const data = event.target.closest('button')?.dataset;
  if (!data) return;
  if (data.buy) pickItem(data.buy);
  else if (data.fortune) showFortune(Number(data.fortune));
  else if ('sound' in data) {
    state.sound = !state.sound;
    save();
    showBook();
  } else if ('settings' in data) platform.openSettings();
  else if ('reset' in data) confirmReset();
  else if ('resetNo' in data) showBook();
  else if ('resetYes' in data) {
    reset();
    greetNewDay();
    updateHud();
    closeDialog();
  }
});
