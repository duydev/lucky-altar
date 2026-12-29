//! Size and position of the widget, and keeping the interface in step with the settings.

use tauri::{AppHandle, LogicalSize, Manager, Monitor, PhysicalPosition, WebviewWindow, Window};

use crate::{
    settings::{next_scale, Settings, Store},
    tray,
};

/// Side of the scene at scale 1, in logical pixels.
const SCENE_SIZE: f64 = 320.0;
/// Counter strip under the scene. Must match `HUD_HEIGHT` in `web/js/platform/desktop.js`.
const HUD_HEIGHT: f64 = 34.0;
/// Gap to the screen corner on the first start.
const MARGIN: i32 = 16;

/// A rectangle in physical pixels.
#[derive(Clone, Copy, Debug, PartialEq)]
struct Area {
    x: i32,
    y: i32,
    width: i32,
    height: i32,
}

impl Area {
    fn of_monitor(monitor: &Monitor) -> Self {
        Self {
            x: monitor.position().x,
            y: monitor.position().y,
            width: monitor.size().width as i32,
            height: monitor.size().height as i32,
        }
    }

    /// The monitor without the taskbar or Dock.
    fn work_area(monitor: &Monitor) -> Self {
        let area = monitor.work_area();
        Self {
            x: area.position.x,
            y: area.position.y,
            width: area.size.width as i32,
            height: area.size.height as i32,
        }
    }

    fn contains(&self, x: i32, y: i32) -> bool {
        (self.x..self.x + self.width).contains(&x) && (self.y..self.y + self.height).contains(&y)
    }

    fn contains_center_of(&self, inner: &Area) -> bool {
        self.contains(inner.x + inner.width / 2, inner.y + inner.height / 2)
    }

    /// Moves `inner` the least needed to fit. If it is too big, its top-left corner stays visible.
    fn keep_inside(&self, inner: Area) -> Area {
        Area {
            x: inner.x.min(self.x + self.width - inner.width).max(self.x),
            y: inner.y.min(self.y + self.height - inner.height).max(self.y),
            ..inner
        }
    }

    fn bottom_right(&self, (width, height): (i32, i32)) -> Area {
        Area {
            x: self.x + self.width - width - MARGIN,
            y: self.y + self.height - height - MARGIN,
            width,
            height,
        }
    }

    /// Same bottom centre, new size: the altar grows and shrinks where it stands.
    fn resized(&self, (width, height): (i32, i32)) -> Area {
        Area {
            x: self.x + (self.width - width) / 2,
            y: self.y + self.height - height,
            width,
            height,
        }
    }

    fn position(&self) -> PhysicalPosition<i32> {
        PhysicalPosition::new(self.x, self.y)
    }
}

fn logical_size(scale: f64) -> LogicalSize<f64> {
    LogicalSize::new(SCENE_SIZE * scale, SCENE_SIZE * scale + HUD_HEIGHT)
}

fn physical_size(scale: f64, monitor: &Monitor) -> (i32, i32) {
    let size = logical_size(scale).to_physical::<i32>(monitor.scale_factor());
    (size.width, size.height)
}

pub fn main_window(app: &AppHandle) -> WebviewWindow {
    app.get_webview_window("main")
        .expect("window \"main\" is defined in tauri.conf.json")
}

pub fn show(app: &AppHandle) {
    let window = main_window(app);
    let _ = window.unminimize();
    let _ = window.show();
    let _ = window.set_focus();
}

/// Places and shows the window when the app starts.
pub fn open(app: &AppHandle) -> tauri::Result<()> {
    let window = main_window(app);
    let settings = app.state::<Store>().get();
    if let Some(area) = starting_area(&window, &settings)? {
        // Move first: the size in pixels depends on the monitor the window is on.
        window.set_position(area.position())?;
        window.set_size(logical_size(settings.scale))?;
    }
    apply_settings(app);
    window.show()
}

/// The last position, or the bottom right corner if that monitor is gone.
fn starting_area(window: &WebviewWindow, settings: &Settings) -> tauri::Result<Option<Area>> {
    if let Some((x, y)) = settings.pos {
        for monitor in window.available_monitors()? {
            let (width, height) = physical_size(settings.scale, &monitor);
            let area = Area {
                x,
                y,
                width,
                height,
            };
            if Area::of_monitor(&monitor).contains_center_of(&area) {
                return Ok(Some(Area::work_area(&monitor).keep_inside(area)));
            }
        }
    }
    Ok(window.primary_monitor()?.map(|monitor| {
        let work_area = Area::work_area(&monitor);
        work_area.keep_inside(work_area.bottom_right(physical_size(settings.scale, &monitor)))
    }))
}

/// Applies the settings to the window, the tray menu and the interface.
pub fn apply_settings(app: &AppHandle) {
    let settings = app.state::<Store>().get();
    let window = main_window(app);
    let _ = window.set_always_on_top(settings.pinned);
    tray::update(app, &settings);
    send(app, "desktop:settings-changed", &settings);
}

/// Dispatches a DOM event in the page. See `web/js/platform/desktop.js` for the listeners.
pub fn send(app: &AppHandle, event: &str, detail: &impl serde::Serialize) {
    let event = serde_json::to_string(event).expect("a string is valid JSON");
    let detail = serde_json::to_string(detail).expect("event details are plain data");
    let _ = main_window(app).eval(format!(
        "dispatchEvent(new CustomEvent({event}, {{ detail: {detail} }}))"
    ));
}

/// Resizes by one step. Returns false if there is no further size or it does not fit the screen.
pub fn zoom(window: &WebviewWindow, store: &Store, step: i32) -> tauri::Result<bool> {
    let Some(scale) = next_scale(store.get().scale, step) else {
        return Ok(false);
    };
    let Some(monitor) = window.current_monitor()? else {
        return Ok(false);
    };
    let work_area = Area::work_area(&monitor);
    let size = physical_size(scale, &monitor);
    if step > 0 && (size.0 > work_area.width || size.1 > work_area.height) {
        return Ok(false);
    }
    let (position, old_size) = (window.outer_position()?, window.outer_size()?);
    let old = Area {
        x: position.x,
        y: position.y,
        width: old_size.width as i32,
        height: old_size.height as i32,
    };
    window.set_size(logical_size(scale))?;
    window.set_position(work_area.keep_inside(old.resized(size)).position())?;
    store.edit(|s| s.scale = scale);
    Ok(true)
}

/// Windows reports minimised windows at a far-away position, so those are ignored.
pub fn remember_position(window: &Window, position: PhysicalPosition<i32>) {
    let on_screen = window.is_visible().unwrap_or(false) && !window.is_minimized().unwrap_or(false);
    if let (true, Some(store)) = (on_screen, window.try_state::<Store>()) {
        store.edit(|s| s.pos = Some((position.x, position.y)));
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const SCREEN: Area = Area {
        x: -1920,
        y: 0,
        width: 1920,
        height: 1040,
    };

    fn area(x: i32, y: i32, width: i32, height: i32) -> Area {
        Area {
            x,
            y,
            width,
            height,
        }
    }

    #[test]
    fn keep_inside_moves_only_when_needed() {
        let inside = area(-500, 100, 320, 354);
        assert_eq!(SCREEN.keep_inside(inside), inside);
        let outside = area(-100, 900, 320, 354);
        assert_eq!(SCREEN.keep_inside(outside), area(-320, 686, 320, 354));
    }

    #[test]
    fn oversized_window_keeps_its_top_left_visible() {
        let huge = area(-1000, 50, 3000, 2000);
        assert_eq!(SCREEN.keep_inside(huge), area(-1920, 0, 3000, 2000));
    }

    #[test]
    fn resizing_keeps_the_bottom_centre() {
        let before = area(100, 100, 320, 354);
        assert_eq!(before.resized((400, 434)), area(60, 20, 400, 434));
    }

    #[test]
    fn a_window_belongs_to_the_monitor_holding_its_centre() {
        assert!(SCREEN.contains_center_of(&area(-200, 500, 320, 354)));
        assert!(!SCREEN.contains_center_of(&area(-100, 500, 320, 354)));
    }
}
