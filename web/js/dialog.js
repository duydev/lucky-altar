// The single modal dialog. Its contents come from screens.js and platform/desktop.js.
import { $ } from './dom.js';

const dialog = $('#dlg');
export const dialogBody = $('#dlgBody');

/** `html` must be built from our own content, never from user input. */
export function openDialog(html) {
  dialogBody.innerHTML = html;
  if (!dialog.open) dialog.showModal();
}

export const closeDialog = () => dialog.close();
export const isDialogOpen = () => dialog.open;

$('#dlgClose').addEventListener('click', closeDialog);
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) closeDialog();
});
