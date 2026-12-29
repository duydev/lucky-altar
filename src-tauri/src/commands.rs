//! Commands the page can call. See `web/js/platform/desktop.js`.

use tauri::{AppHandle, Manager, State, WebviewWindow};
use tauri_plugin_autostart::ManagerExt;

use crate::{
    settings::{Settings, Store},
    tray, window,
};

#[tauri::command]
pub fn get_settings(store: State<Store>) -> Settings {
    store.get()
}

#[tauri::command]
pub fn drag(window: WebviewWindow) {
    let _ = window.start_dragging();
}

#[tauri::command]
pub fn hide(window: WebviewWindow) {
    let _ = window.hide();
}

#[tauri::command]
pub fn set_pinned(app: AppHandle, on: bool) {
    app.state::<Store>().edit(|s| s.pinned = on);
    window::apply_settings(&app);
}

#[tauri::command]
pub fn set_transparent(app: AppHandle, on: bool) {
    app.state::<Store>().edit(|s| s.transparent = on);
    window::apply_settings(&app);
}

#[tauri::command]
pub fn zoom(window: WebviewWindow, store: State<Store>, step: i32) -> Result<bool, String> {
    window::zoom(&window, &store, step).map_err(|e| e.to_string())
}

/// Asks the system each time, because the user can also change this elsewhere (e.g. Task Manager).
pub fn autostart_enabled(app: &AppHandle) -> bool {
    app.autolaunch().is_enabled().unwrap_or(false)
}

#[tauri::command]
pub fn get_autostart(app: AppHandle) -> bool {
    let enabled = autostart_enabled(&app);
    tray::update_autostart(&app, enabled);
    enabled
}

#[tauri::command]
pub fn set_autostart(app: AppHandle, on: bool) -> Result<(), String> {
    let autostart = app.autolaunch();
    let result = match (autostart_enabled(&app), on) {
        (false, true) => autostart.enable(),
        (true, false) => autostart.disable(),
        _ => Ok(()),
    };
    // Show what the system actually did, even if the change failed.
    tray::update_autostart(&app, autostart_enabled(&app));
    window::apply_settings(&app);
    result.map_err(|e| e.to_string())
}
