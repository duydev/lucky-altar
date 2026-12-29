//! Lucky Altar as a floating desktop widget.
//!
//! The interface is the web app in `web/`, embedded at build time. This crate only provides what a
//! page cannot do itself: a transparent window, always on top, a tray icon and start at login.

// Do not open a console window next to the app.
#![windows_subsystem = "windows"]

mod commands;
mod settings;
mod tray;
mod updater;
mod window;

use std::{thread, time::Duration};

use tauri::{Manager, RunEvent, WindowEvent};

use settings::Store;

const SAVE_INTERVAL: Duration = Duration::from_secs(2);

fn main() {
    // Wayland does not let apps place themselves or stay on top, so prefer X11/XWayland.
    #[cfg(target_os = "linux")]
    if std::env::var_os("GDK_BACKEND").is_none() {
        std::env::set_var("GDK_BACKEND", "x11,*");
    }

    tauri::Builder::default()
        // Starting the app again brings the running one to the front.
        .plugin(tauri_plugin_single_instance::init(|app, _, _| {
            window::show(app)
        }))
        .plugin(tauri_plugin_autostart::Builder::new().build())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .invoke_handler(tauri::generate_handler![
            commands::check_update,
            commands::drag,
            commands::get_autostart,
            commands::get_settings,
            commands::get_version,
            commands::hide,
            commands::install_update,
            commands::open_link,
            commands::set_autostart,
            commands::set_check_updates,
            commands::set_pinned,
            commands::set_transparent,
            commands::zoom,
        ])
        .setup(|app| {
            // A widget belongs in the menu bar, not in the Dock.
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

            let path = app.path().app_config_dir()?.join("settings.json");
            app.manage(Store::load(path));
            tray::build(app.handle())?;
            window::open(app.handle())?;

            // Dragging changes the position constantly, so write at most once per interval.
            let handle = app.handle().clone();
            thread::spawn(move || loop {
                thread::sleep(SAVE_INTERVAL);
                handle.state::<Store>().flush();
            });
            Ok(())
        })
        .on_window_event(|window, event| match event {
            WindowEvent::Moved(position) => window::remember_position(window, *position),
            // Alt+F4 only hides the altar. Quit from the tray menu.
            WindowEvent::CloseRequested { api, .. } => {
                api.prevent_close();
                let _ = window.hide();
            }
            _ => {}
        })
        .build(tauri::generate_context!())
        .expect("failed to start Tauri")
        .run(|app, event| {
            if let RunEvent::Exit = event {
                app.state::<Store>().flush();
            }
        });
}
