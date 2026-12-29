// Floating desktop widget: talks to the window code in src-tauri/.
import { closeDialog, dialogBody, isDialogOpen, openDialog } from '../dialog.js';
import { $, SCENE_SIZE } from '../dom.js';
import { call } from './bridge.js';
import { fitCanvas } from './canvas.js';
import { startUpdateChecks } from './updates.js';

/** Height of the counter strip under the scene. Must match HUD_HEIGHT in src-tauri/src/window.rs. */
const HUD_HEIGHT = 34;
/** How far the mouse moves before a press becomes a drag. */
const DRAG_THRESHOLD = 5;

const root = document.documentElement;

let pinned = true;
let transparent = true;
let checkUpdates = false; // until the settings arrive
let hovered = false;

function fit() {
  const size = Math.min(innerWidth, innerHeight - HUD_HEIGHT);
  $('#stage').style.width = `${size}px`;
  fitCanvas((size * (devicePixelRatio || 1)) / SCENE_SIZE);
}

/** The window side owns these settings. The tray, the pin icon and the dialog all follow them. */
function applySettings(settings) {
  ({ pinned, transparent, check_updates: checkUpdates } = settings);
  root.classList.toggle('clear', transparent);
  const button = $('.hot[data-act=pin]');
  if (button) {
    button.title = pinned ? 'Bỏ ghim' : 'Ghim luôn nổi trên cùng';
    button.setAttribute('aria-label', 'Ghim luôn nổi trên cùng');
    button.setAttribute('aria-pressed', pinned);
  }
  refreshSettings();
}

const option = (name) => $(`[data-opt=${name}]`, dialogBody);

async function refreshSettings() {
  if (!option('pinned')) return;
  option('pinned').checked = pinned;
  option('updates').checked = checkUpdates;
  const autostart = await call('get_autostart');
  // The dialog may have moved on to another screen while waiting.
  if (option('autostart')) option('autostart').checked = autostart;
}

function optionRow(name, title, hint) {
  return `<label class="opt"><span>${title}<small>${hint}</small></span>
    <input type="checkbox" role="switch" data-opt="${name}"></label>`;
}

function openSettings() {
  openDialog(`<h2>Cài đặt</h2>
    ${optionRow('pinned', 'Luôn nổi trên cùng', 'Không bị cửa sổ khác che mất')}
    ${optionRow('autostart', 'Khởi động cùng máy', 'Tự mở bàn thờ khi bật máy')}
    ${optionRow('updates', 'Tự tìm bản mới', 'Mỗi ngày hỏi GitHub một lần')}
    <p class="fail" role="alert"></p>
    <p class="row"><button data-about>Giới thiệu</button></p>`);
  return refreshSettings();
}

async function openAbout() {
  const version = await call('get_version');
  // Same heart as the credit line of the web page.
  const heart = $('.credit svg').outerHTML;
  openDialog(`<div class="about">
    <img src="sprites/coc_vang.png" alt="">
    <h2>Bàn thờ pixel</h2>
    <p class="khuyen">Phiên bản ${version}</p>
    <p class="made">Made with ${heart} by <a href="https://duydev.io.vn" data-link="author">Trần Nhật Duy</a></p>
    <p><a href="https://github.com/duydev/lucky-altar" data-link="source">Mã nguồn trên GitHub</a></p>
    <p class="fail" role="alert"></p>
    <p><button data-update-check>Kiểm tra cập nhật</button></p>
    <p class="khuyen" role="status" data-update-status></p>
  </div>`);
}

/** Links open in the user's browser; the widget itself must never navigate away. */
async function followLink(event) {
  const link = event.target.closest('[data-link]');
  if (!link) return;
  event.preventDefault();
  try {
    await call('open_link', { name: link.dataset.link });
  } catch {
    $('.fail', dialogBody).textContent = `Không mở được trình duyệt. Địa chỉ: ${link.href}`;
  }
}

const OPTION_COMMANDS = {
  pinned: 'set_pinned',
  autostart: 'set_autostart',
  updates: 'set_check_updates',
};

async function changeOption({ target }) {
  const command = OPTION_COMMANDS[target.dataset.opt];
  if (!command) return;
  const error = $('.fail', dialogBody);
  error.textContent = '';
  try {
    await call(command, { on: target.checked });
  } catch {
    error.textContent = 'Hệ điều hành không cho đổi mục này.';
    refreshSettings();
  }
}

/** Press and move anywhere to drag the window; a press without movement stays a click. */
function enableDragging() {
  let start = null;
  addEventListener('pointerdown', (event) => {
    const draggable = event.button === 0 && !event.target.closest('dialog');
    start = draggable ? { x: event.screenX, y: event.screenY } : null;
  });
  addEventListener('pointerup', () => (start = null));
  addEventListener('pointermove', (event) => {
    if (!start || !(event.buttons & 1)) return;
    const moved = Math.hypot(event.screenX - start.x, event.screenY - start.y);
    if (moved < DRAG_THRESHOLD) return;
    start = null;
    call('drag');
  });
}

export const desktop = {
  toolbarInScene: true,
  openSettings,
  toolbarVisible: () => hovered,
  sceneHasBackground: () => !transparent,
  isPinned: () => pinned,

  init() {
    root.classList.add('desktop', 'clear');
    for (const type of ['pointerenter', 'pointermove']) {
      root.addEventListener(type, () => (hovered = true));
    }
    root.addEventListener('pointerleave', () => (hovered = false));
    enableDragging();
    dialogBody.addEventListener('change', changeOption);
    dialogBody.addEventListener('click', followLink);
    dialogBody.addEventListener('auxclick', followLink); // middle click
    dialogBody.addEventListener('click', (event) => {
      if (event.target.closest('[data-about]')) openAbout();
    });
    addEventListener('contextmenu', (event) => {
      event.preventDefault();
      if (!isDialogOpen()) openSettings();
    });
    // Sent by src-tauri/src/window.rs.
    addEventListener('desktop:settings-changed', (event) => applySettings(event.detail));
    addEventListener('desktop:open-settings', openSettings);
    addEventListener('desktop:open-about', openAbout);
    startUpdateChecks(() => checkUpdates, closeDialog);
    addEventListener('resize', fit);
    fit();
    call('get_settings').then(applySettings);
  },

  zoom: (direction) => call('zoom', { step: direction }),

  togglePin() {
    call('set_pinned', { on: !pinned });
    return pinned ? 'Đã bỏ ghim: cửa sổ khác có thể che lên.' : 'Đã ghim: luôn nổi trên cùng.';
  },

  hide() {
    if (isDialogOpen()) closeDialog();
    call('hide');
  },

  /** A background is pointless while the widget is transparent, so turn it on. */
  backgroundPicked: () => call('set_transparent', { on: false }),
};
