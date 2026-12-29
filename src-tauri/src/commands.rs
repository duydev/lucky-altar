//! Commands the page can call. See `web/js/platform/desktop.js`.

use tauri::{AppHandle, Manager, State, WebviewWindow};
use tauri_plugin_autostart::ManagerExt;
use tauri_plugin_opener::OpenerExt;

use crate::{
    settings::{Settings, Store},
    tray, updater, window,
};

#[tauri::command]
pub fn get_settings(store: State<Store>) -> Settings {
    store.get()
}

#[tauri::command]
pub fn get_version(app: AppHandle) -> String {
    app.package_info().version.to_string()
}

/// Opens one of the project's links in the default browser. The page picks a name, never a URL,
/// so it cannot be used to open anything else.
#[tauri::command]
pub fn open_link(app: AppHandle, name: &str) -> Result<(), String> {
    let url = match name {
        "author" => "https://duydev.io.vn",
        "source" => "https://github.com/duydev/lucky-altar",
        "release" => "https://github.com/duydev/lucky-altar/releases/latest",
        _ => return Err(format!("unknown link: {name}")),
    };
    app.opener()
        .open_url(url, None::<&str>)
        .map_err(|e| e.to_string())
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
pub fn set_check_updates(app: AppHandle, on: bool) {
    app.state::<Store>().edit(|s| s.check_updates = on);
    window::apply_settings(&app);
}

#[tauri::command]
pub async fn check_update(app: AppHandle) -> Result<Option<updater::UpdateInfo>, String> {
    updater::check(&app).await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn install_update(app: AppHandle) -> Result<(), String> {
    updater::install(&app).await.map_err(|e| e.to_string())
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
