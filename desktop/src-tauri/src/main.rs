// Không mở cửa sổ console trên Windows ở bản phát hành.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Manager, WindowEvent,
};
use tauri_plugin_window_state::StateFlags;

fn show(app: &AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        // Một số trình quản lý cửa sổ đặt lại chỗ khi hiện lại, nên nhớ vị trí cũ.
        let hidden_at = match w.is_visible() {
            Ok(false) => w.outer_position().ok(),
            _ => None,
        };
        let _ = w.unminimize();
        let _ = w.show();
        if let Some(p) = hidden_at {
            let _ = w.set_position(p);
        }
        let _ = w.set_focus();
    }
}

fn tray(app: &AppHandle) -> tauri::Result<()> {
    let open = MenuItem::with_id(app, "show", "Hiện bàn thờ", true, None::<&str>)?;
    let center = MenuItem::with_id(app, "center", "Đưa về giữa màn hình", true, None::<&str>)?;
    let quit = MenuItem::with_id(app, "quit", "Thoát", true, None::<&str>)?;
    let menu = Menu::with_items(app, &[&open, &center, &quit])?;
    let mut builder = TrayIconBuilder::new()
        .tooltip("Bàn thờ pixel")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, e| match e.id.as_ref() {
            "show" => show(app),
            "center" => {
                show(app);
                if let Some(w) = app.get_webview_window("main") {
                    let _ = w.center();
                }
            }
            "quit" => app.exit(0),
            _ => {}
        })
        .on_tray_icon_event(|tray, e| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = e
            {
                show(tray.app_handle());
            }
        });
    if let Some(icon) = app.default_window_icon() {
        builder = builder.icon(icon.clone());
    }
    builder.build(app)?;
    Ok(())
}

fn main() {
    tauri::Builder::default()
        // Mở app lần nữa thì hiện lại cửa sổ đang ẩn (phòng khi máy không có khay hệ thống).
        .plugin(tauri_plugin_single_instance::init(|app, _, _| show(app)))
        .plugin(
            tauri_plugin_window_state::Builder::new()
                .with_state_flags(StateFlags::POSITION)
                .build(),
        )
        .setup(|app| {
            if let Err(e) = tray(app.handle()) {
                eprintln!("Không tạo được biểu tượng khay: {e}");
            }
            Ok(())
        })
        .on_window_event(|window, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                let _ = window.hide();
            }
        })
        .build(tauri::generate_context!())
        .expect("không khởi động được ứng dụng")
        .run(|_app, _event| {
            // macOS: bấm biểu tượng trên Dock thì hiện lại.
            #[cfg(target_os = "macos")]
            if let tauri::RunEvent::Reopen { .. } = _event {
                show(_app);
            }
        });
}
