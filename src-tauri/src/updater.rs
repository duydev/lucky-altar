//! Updates from GitHub Releases.
//!
//! Packages are verified against the public key in `tauri.conf.json` before they are installed.
//! Copies that cannot replace themselves only learn that a new version exists.

use serde::Serialize;
use tauri::{AppHandle, Manager};
use tauri_plugin_updater::{Update, UpdaterExt};

use crate::{settings::Store, window};

#[derive(Serialize)]
pub struct UpdateInfo {
    version: String,
    notes: String,
    /// False if the player has to download the new version by hand.
    installable: bool,
}

async fn find(app: &AppHandle) -> tauri_plugin_updater::Result<Option<Update>> {
    let handle = app.clone();
    app.updater_builder()
        // On Windows the app exits to let the installer run, which skips the normal shutdown.
        .on_before_exit(move || handle.state::<Store>().flush())
        .build()?
        .check()
        .await
}

pub async fn check(app: &AppHandle) -> tauri_plugin_updater::Result<Option<UpdateInfo>> {
    let update = find(app).await?;
    Ok(update.map(|update| UpdateInfo {
        installable: has_public_key(app) && can_replace_itself(),
        notes: update.body.unwrap_or_default(),
        version: update.version,
    }))
}

/// Downloads, verifies and installs the latest version, then restarts.
pub async fn install(app: &AppHandle) -> tauri_plugin_updater::Result<()> {
    let Some(update) = find(app).await? else {
        return Ok(());
    };
    let mut received = 0;
    let mut shown = None;
    let on_chunk = |chunk: usize, total: Option<u64>| {
        received += chunk as u64;
        let percent = total.filter(|&t| t > 0).map(|t| received * 100 / t);
        if percent.is_some() && percent != shown {
            shown = percent;
            window::send(app, "desktop:update-progress", &percent);
        }
    };
    update.download_and_install(on_chunk, || {}).await?;
    app.state::<Store>().flush();
    app.restart()
}

/// Forks without their own signing key leave the key empty.
fn has_public_key(app: &AppHandle) -> bool {
    app.config()
        .plugins
        .0
        .get("updater")
        .and_then(|updater| updater.get("pubkey")?.as_str())
        .is_some_and(|key| !key.is_empty())
}

/// Only the installed app, not the one unpacked from the zip file.
#[cfg(windows)]
fn can_replace_itself() -> bool {
    std::env::current_exe().is_ok_and(|exe| exe.with_file_name("uninstall.exe").exists())
}

/// Only the AppImage. The system package manager owns files installed from the deb package.
#[cfg(target_os = "linux")]
fn can_replace_itself() -> bool {
    std::env::var_os("APPIMAGE").is_some()
}

#[cfg(target_os = "macos")]
fn can_replace_itself() -> bool {
    true
}
