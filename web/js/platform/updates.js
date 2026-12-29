// Finding and installing new versions of the desktop app. See src-tauri/src/updater.rs.
import { dialogBody, isDialogOpen, openDialog } from '../dialog.js';
import { $ } from '../dom.js';
import { call } from './bridge.js';

const FIRST_CHECK_MS = 15 * 1000;
const CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;

/** Version the player chose to postpone; asked again after a restart. */
let postponed = null;

function showUpdate({ version, notes, installable }) {
  const action = installable
    ? '<button data-update-install>Cập nhật</button>'
    : '<button data-link="release">Tải bản mới</button>';
  openDialog(`<h2>Có bản mới</h2>
    <p>Phiên bản <b data-update-version></b> đã sẵn sàng.</p>
    <p class="notes"></p>
    <p class="fail" role="alert"></p>
    <p class="row">${action}<button data-update-later>Để sau</button></p>`);
  // These come from the network, so they are inserted as text and never as HTML.
  $('[data-update-version]', dialogBody).textContent = version;
  $('.notes', dialogBody).textContent = notes;
  $('[data-update-later]', dialogBody).value = version;
}

async function checkFromAbout(button) {
  const status = $('[data-update-status]', dialogBody);
  button.disabled = true;
  status.textContent = 'Đang tìm…';
  try {
    const update = await call('check_update');
    if (!status.isConnected) return; // the player moved on
    if (update) showUpdate(update);
    else status.textContent = 'Bạn đang dùng bản mới nhất.';
  } catch {
    status.textContent = 'Chưa kiểm tra được. Thử lại khi có mạng nhé.';
  }
  button.disabled = false;
}

async function install(button) {
  const error = $('.fail', dialogBody);
  const later = $('[data-update-later]', dialogBody);
  error.textContent = '';
  button.disabled = later.disabled = true;
  button.textContent = 'Đang tải…';
  const showProgress = (event) => (button.textContent = `Đang tải ${event.detail}%`);
  addEventListener('desktop:update-progress', showProgress);
  try {
    await call('install_update'); // restarts the app on success
  } catch {
    error.textContent = 'Cập nhật không thành công. Bản đang dùng vẫn giữ nguyên.';
    button.textContent = 'Thử lại';
    button.disabled = later.disabled = false;
  } finally {
    removeEventListener('desktop:update-progress', showProgress);
  }
}

/** Looks for updates in the background while `enabled()` is true. Failures stay silent. */
export function startUpdateChecks(enabled, closeDialog) {
  dialogBody.addEventListener('click', ({ target }) => {
    const button = target.closest('button');
    if (!button) return;
    if ('updateCheck' in button.dataset) checkFromAbout(button);
    else if ('updateInstall' in button.dataset) install(button);
    else if ('updateLater' in button.dataset) {
      postponed = button.value;
      closeDialog();
    }
  });

  const checkQuietly = async () => {
    if (!enabled() || isDialogOpen()) return;
    const update = await call('check_update').catch(() => null);
    if (update && update.version !== postponed && !isDialogOpen()) showUpdate(update);
  };
  setTimeout(checkQuietly, FIRST_CHECK_MS);
  setInterval(checkQuietly, CHECK_INTERVAL_MS);
}
