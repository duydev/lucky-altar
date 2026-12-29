//! Window settings, stored as JSON in the user's config directory.

use std::{fs, path::PathBuf, sync::Mutex};

use serde::{Deserialize, Serialize};

/// Available sizes, as multiples of the 320 px scene.
pub const SCALES: [f64; 7] = [0.75, 1.0, 1.25, 1.5, 2.0, 2.5, 3.0];

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct Settings {
    /// Always on top.
    pub pinned: bool,
    pub transparent: bool,
    /// Look for new versions once a day.
    pub check_updates: bool,
    pub scale: f64,
    /// Top-left corner in physical pixels. `None` until the window is first moved.
    pub pos: Option<(i32, i32)>,
}

impl Default for Settings {
    fn default() -> Self {
        Self {
            pinned: true,
            transparent: true,
            check_updates: true,
            scale: 1.0,
            pos: None,
        }
    }
}

impl Settings {
    /// Never fails: a missing, damaged or outdated file yields usable settings.
    fn parse(text: &str) -> Self {
        let mut settings: Self = serde_json::from_str(text).unwrap_or_default();
        if !SCALES.contains(&settings.scale) {
            settings.scale = Self::default().scale;
        }
        settings
    }
}

/// The next size up (`step > 0`) or down, or `None` at either end.
pub fn next_scale(current: f64, step: i32) -> Option<f64> {
    let index = SCALES.iter().position(|&scale| scale == current)?;
    let next = index.checked_add_signed(step.signum() as isize)?;
    SCALES.get(next).copied()
}

pub struct Store {
    path: PathBuf,
    current: Mutex<Settings>,
    saved: Mutex<Settings>,
}

impl Store {
    pub fn load(path: PathBuf) -> Self {
        let settings = Settings::parse(&fs::read_to_string(&path).unwrap_or_default());
        Self {
            path,
            current: Mutex::new(settings.clone()),
            saved: Mutex::new(settings),
        }
    }

    pub fn get(&self) -> Settings {
        self.current.lock().unwrap().clone()
    }

    pub fn edit(&self, change: impl FnOnce(&mut Settings)) {
        change(&mut self.current.lock().unwrap());
    }

    /// Writes to disk if anything changed since the last write.
    pub fn flush(&self) {
        let current = self.get();
        let mut saved = self.saved.lock().unwrap();
        if *saved == current {
            return;
        }
        if let Some(dir) = self.path.parent() {
            let _ = fs::create_dir_all(dir);
        }
        let json = serde_json::to_string_pretty(&current).expect("settings are plain data");
        // On failure `saved` stays old, so the next flush tries again.
        if fs::write(&self.path, json).is_ok() {
            *saved = current;
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn damaged_file_gives_defaults() {
        assert_eq!(Settings::parse(""), Settings::default());
        assert_eq!(Settings::parse("{not json"), Settings::default());
    }

    #[test]
    fn missing_fields_and_unknown_scale_are_repaired() {
        let settings = Settings::parse(r#"{"pinned":false,"scale":9.0}"#);
        assert!(!settings.pinned);
        assert!(settings.transparent);
        assert_eq!(settings.scale, 1.0);
    }

    #[test]
    fn scale_stops_at_both_ends() {
        assert_eq!(next_scale(1.0, 1), Some(1.25));
        assert_eq!(next_scale(1.0, -1), Some(0.75));
        assert_eq!(next_scale(0.75, -1), None);
        assert_eq!(next_scale(3.0, 1), None);
    }

    #[test]
    fn settings_survive_a_restart() {
        let path =
            std::env::temp_dir().join(format!("lucky-altar-test-{}.json", std::process::id()));
        let store = Store::load(path.clone());
        store.edit(|s| s.pos = Some((-5, 7)));
        store.flush();
        let reloaded = Store::load(path.clone()).get();
        let _ = fs::remove_file(path);
        assert_eq!(reloaded, store.get());
    }
}
