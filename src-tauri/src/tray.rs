//! Tray icon and its menu.

use tauri::{
    menu::{CheckMenuItem, Menu, MenuItem, PredefinedMenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Manager, Wry,
};

use crate::{
    commands,
    settings::{Settings, Store},
    window,
};

/// Menu items whose check mark follows the settings.
struct Checks {
    pinned: CheckMenuItem<Wry>,
    transparent: CheckMenuItem<Wry>,
    autostart: CheckMenuItem<Wry>,
}

pub fn build(app: &AppHandle) -> tauri::Result<()> {
    let settings = app.state::<Store>().get();
    let item = |id: &str, text: &str| MenuItem::with_id(app, id, text, true, None::<&str>);
    let check = |id: &str, text: &str, checked: bool| {
        CheckMenuItem::with_id(app, id, text, true, checked, None::<&str>)
    };

    let checks = Checks {
        pinned: check("pinned", "Luôn nổi trên cùng", settings.pinned)?,
        transparent: check("transparent", "Nền trong suốt", settings.transparent)?,
        autostart: check(
            "autostart",
            "Khởi động cùng máy",
            commands::autostart_enabled(app),
        )?,
    };
    let menu = Menu::with_items(
        app,
        &[
            &item("show", "Hiện bàn thờ")?,
            &item("hide", "Ẩn bàn thờ")?,
            &PredefinedMenuItem::separator(app)?,
            &checks.pinned,
            &checks.transparent,
            &checks.autostart,
            &item("settings", "Cài đặt…")?,
            &item("about", "Giới thiệu…")?,
            &PredefinedMenuItem::separator(app)?,
            &item("quit", "Thoát")?,
        ],
    )?;
    app.manage(checks);

    let icon = app
        .default_window_icon()
        .expect("icons are set in tauri.conf.json");
    TrayIconBuilder::new()
        .icon(icon.clone())
        .tooltip("Bàn thờ pixel")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                window::show(tray.app_handle());
            }
        })
        .on_menu_event(|app, event| on_menu(app, event.id().as_ref()))
        .build(app)?;
    Ok(())
}

fn on_menu(app: &AppHandle, id: &str) {
    let settings = app.state::<Store>().get();
    match id {
        "show" => window::show(app),
        "hide" => commands::hide(window::main_window(app)),
        "pinned" => commands::set_pinned(app.clone(), !settings.pinned),
        "transparent" => commands::set_transparent(app.clone(), !settings.transparent),
        "autostart" => {
            let _ = commands::set_autostart(app.clone(), !commands::autostart_enabled(app));
        }
        "settings" => {
            window::show(app);
            window::send(app, "desktop:open-settings", &());
        }
        "about" => {
            window::show(app);
            window::send(app, "desktop:open-about", &());
        }
        "quit" => app.exit(0),
        _ => {}
    }
}

pub fn update(app: &AppHandle, settings: &Settings) {
    if let Some(checks) = app.try_state::<Checks>() {
        let _ = checks.pinned.set_checked(settings.pinned);
        let _ = checks.transparent.set_checked(settings.transparent);
    }
}

pub fn update_autostart(app: &AppHandle, enabled: bool) {
    if let Some(checks) = app.try_state::<Checks>() {
        let _ = checks.autostart.set_checked(enabled);
    }
}
